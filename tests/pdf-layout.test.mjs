import test from 'node:test';
import assert from 'node:assert/strict';
import {project} from '../src/project.js';
import {renderChapter} from '../src/pdf/generatePdf.js';
import {measureHelvetica} from '../src/pdf/helveticaMetrics.js';

// Layout test using standard Helvetica advances, with the original 16:9
// image dimensions from the actual PDF export, including chapter 13.
// Does not replace a real jsPDF render; the second test runs it if available.
function recordingDoc(){
  let font={fontName:'helvetica',fontStyle:'normal'}, size=10, page=1;
  const records=[], links=[];
  const doc={internal:{scaleFactor:72/25.4},getFont:()=>font,
    getFontSize:()=>size,getLineHeight:()=>size*1.15,
    setFont:(fontName,fontStyle)=>{font={fontName,fontStyle}},setFontSize:n=>{size=n},
    getTextWidth(s){return measureHelvetica({...doc,getTextWidth: t=>[...t].length*size*.55/doc.internal.scaleFactor},s)},
    splitTextToSize(s,w){const lines=[];let line='';for(const word of s.split(' ')){const candidate=line?`${line} ${word}`:word;if(line&&doc.getTextWidth(candidate)>w){lines.push(line);line=word}else line=candidate}if(line)lines.push(line);return lines},
    setTextColor(){},setFillColor(){},rect(x,y,w,h){records.push({page,type:'rect',x,y,w,h})},
    roundedRect(x,y,w,h){records.push({page,type:'box',x,y,w,h})},
    addPage(){page++},getNumberOfPages:()=>page,
    text(s,x,y){records.push({page,type:'text',s:[].concat(s).join(' '),x,y})},
    textWithLink(s,x,y,{url}){links.push(url);doc.text(s,x,y)},
    getImageProperties:data=>data,
    addImage(data,type,x,y,w,h){records.push({page,type:'image',x,y,w,h})},
  };return {doc,records,links};
}
const chapters=['02','04','08','09','12','13'].map(number=>project.pages.find(p=>p.number===number));
function imageCache(page){return new Map([[page.inlineImage||page.background,page.number==='12'?{width:1386,height:864,fileType:'PNG'}:page.inlineImage?{width:1280,height:720,fileType:'PNG'}:{width:1672,height:941,fileType:'JPEG'}]])}

test('PDF: Kapitel 04 und 08 einschließlich Merksatz jeweils auf einer Seite',async()=>{
  for(const p of chapters.filter(p=>['04','08'].includes(p.number))){
    const {doc,records}=recordingDoc(), state={started:false,pageNo:0};
    await renderChapter(doc,state,p,project,null,imageCache(p));
    assert.equal(state.pageNo,1,p.number);
    const quote=records.find(r=>r.type==='box');assert.ok(quote,p.number);
    assert.ok(quote.y+quote.h<=291,`${p.number}: ${quote.y+quote.h}`);
    assert.ok(records.some(r=>r.type==='text'&&r.s===p.quote));
  }
});
test('PDF: alle elf Quellen und klickbaren URLs bleiben auf einer Seite',async()=>{
  const p=chapters.find(p=>p.number==='13'),{doc,records,links}=recordingDoc(),state={started:false,pageNo:0};
  await renderChapter(doc,state,p,project,null,imageCache(p));
  assert.equal(state.pageNo,1);
  assert.deepEqual(links,project.sources.map(s=>s.url));
  assert.ok(records.some(r=>r.type==='text'&&r.s.startsWith('[10] ')));
  assert.ok(records.some(r=>r.type==='text'&&r.s.startsWith('[11] ')));
  assert.ok(records.every(r=>r.type!=='text'||r.y<=291));
});
test('PDF: echte jsPDF-Paginierung der fünf optimierten Kapitel',async t=>{
  let jsPDF;try{({jsPDF}=await import('jspdf'))}catch(e){if(e.code==='ERR_MODULE_NOT_FOUND'){t.skip('jsPDF ist lokal nicht installiert');return}throw e}
  for(const p of chapters){
    const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
    // Real jsPDF text metrics and page breaks; reserve the original image size.
    doc.getImageProperties=data=>data;
    doc.addImage=()=>doc;
    await renderChapter(doc,{started:false,pageNo:0},p,project,null,imageCache(p));
    assert.equal(doc.getNumberOfPages(),1,p.number);
  }
});


test('PDF: alle Kapitelbilder gleich groß, kein Überlauf am unteren Seitenrand',async()=>{
  const {doc,records}=recordingDoc(),state={started:false,pageNo:0};
  for(const p of project.pages){
    const firstRecord=records.length;
    await renderChapter(doc,state,p,project,null,imageCache(p));
    const drawn=records.slice(firstRecord);
    const images=drawn.filter(r=>r.type==='image');
    assert.equal(images.length,1,p.number);
    const image=images[0];
    assert.equal(image.h,80,p.number);
    assert.ok(Math.abs(image.w-80*(p.number==='12'?1386/864:16/9))<0.2,p.number);
    assert.ok(Math.abs(image.x+image.w/2-105)<0.01,p.number);
    assert.ok(drawn.every(r=>r.y+(r.h||0)<=291.001),`Kapitel ${p.number}: unterer Seitenrand`);
  }
  assert.equal(state.pageNo,18);
});
test('PDF: vollständiges CME-Kapitel mit Hinweis und CTA auf einer Seite (Simulation: Seite 15)',async()=>{
  const {doc,records,links}=recordingDoc(),state={started:false,pageNo:0};
  for(const p of project.pages){
    const before=state.pageNo;
    await renderChapter(doc,state,p,project,null,imageCache(p));
    if(p.number==='12'){
      assert.equal(before,14);
      assert.equal(state.pageNo,before+1);
      const texts=records.filter(r=>r.page===before+1&&r.type==='text').map(r=>r.s).join(' ');
      assert.ok(texts.includes(p.note));
      for(const expert of p.experts){assert.ok(texts.includes(expert.name));assert.ok(texts.includes(expert.focus));}
      assert.ok(records.some(r=>r.page===before+1&&r.type==='text'&&r.s===p.primaryCta.label));
      assert.ok(links.includes(p.primaryCta.url));
      return;
    }
  }
  assert.fail('CME-Kapitel fehlt');
});


test('PDF: durchgängig einheitlicher Kopf, neuer Merkkasten und STIKO-Kapitel ohne Übertrag',async()=>{
  const {doc,records}=recordingDoc(),state={started:false,pageNo:0};
  for(const p of project.pages){
    const before=state.pageNo;
    await renderChapter(doc,state,p,project,null,imageCache(p));
    if(p.number==='02'){
      assert.equal(state.pageNo,before+1);
      const image=records.find(r=>r.page===before+1&&r.type==='image');
      const chapterRecords=records.filter(r=>r.page===before+1);
      const boxes=chapterRecords.filter(r=>r.type==='box');
      const box=boxes.at(-1);
      assert.ok(box.y>=image.y+image.h);
      const lastBullet=chapterRecords.find(r=>r.type==='text'&&r.s===p.bullets.at(-1));
      assert.ok(lastBullet,'Letzter Aufzählungspunkt fehlt');
      assert.ok(box.y>lastBullet.y,'Merkkasten muss hinter dem letzten Aufzählungspunkt stehen');
      assert.ok(box.y+box.h<=291,'Merkkasten muss vollständig auf der Kapitelseite bleiben');
      const leadIndex=chapterRecords.findIndex(r=>r.type==='text'&&r.s.startsWith('Mehr als jedes vierte Kind'));
      assert.ok(leadIndex>chapterRecords.indexOf(lastBullet));
      assert.ok(chapterRecords.filter(r=>r.type==='text').at(-1).s.endsWith('[2,11]'),'Quellenangabe am Kapitelende');
      const contents=records.filter(r=>r.page===before+1&&r.type==='text').map(r=>r.s).join(' ');
      assert.ok(contents.includes(p.takeaway.lead));assert.ok(contents.includes(p.takeaway.text));
    }
    if(p.number==='09'){
      assert.equal(state.pageNo,before+1);
      assert.ok(records.filter(r=>r.page===before+1&&r.type==='text').map(r=>r.s).join(' ').includes(p.note));
    }
  }
  const headers=records.filter(r=>r.type==='text'&&r.x===40&&r.y===16);
  assert.equal(headers.length,state.pageNo);
  assert.ok(headers.every(r=>r.s==='PÄDIATRIE · IMPFPRÄVENTION'));
});
