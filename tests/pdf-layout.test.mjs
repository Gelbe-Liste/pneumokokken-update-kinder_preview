import test from 'node:test';
import assert from 'node:assert/strict';
import {project} from '../src/project.js';
import {renderChapter} from '../src/pdf/generatePdf.js';
import {measureHelvetica} from '../src/pdf/helveticaMetrics.js';

// Layout test using standard Helvetica advances, with the original 16:9
// image dimensions from the PDF export (including the absent sources image).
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
    getImageProperties:()=>({width:1280,height:720,fileType:'PNG'}),
    addImage(data,type,x,y,w,h){records.push({page,type:'image',x,y,w,h})},
  };return {doc,records,links};
}
const chapters=['04','08','13'].map(number=>project.pages.find(p=>p.number===number));
function imageCache(page){return new Map([[page.inlineImage||page.background,'test-image']])}

test('PDF: Kapitel 04 und 08 einschließlich Merksatz jeweils auf einer Seite',async()=>{
  for(const p of chapters.slice(0,2)){
    const {doc,records}=recordingDoc(), state={started:false,pageNo:0};
    await renderChapter(doc,state,p,project,null,imageCache(p));
    assert.equal(state.pageNo,1,p.number);
    const quote=records.find(r=>r.type==='box');assert.ok(quote,p.number);
    assert.ok(quote.y+quote.h<=279,`${p.number}: ${quote.y+quote.h}`);
    assert.ok(records.some(r=>r.type==='text'&&r.s===p.quote));
  }
});
test('PDF: alle zehn Quellen und klickbaren URLs bleiben auf einer Seite',async()=>{
  const p=chapters[2],{doc,records,links}=recordingDoc(),state={started:false,pageNo:0};
  await renderChapter(doc,state,p,project,null,imageCache(p));
  assert.equal(state.pageNo,1);
  assert.deepEqual(links,project.sources.map(s=>s.url));
  assert.ok(records.some(r=>r.type==='text'&&r.s.startsWith('[10] ')));
  assert.ok(records.every(r=>r.type!=='text'||r.y<=279));
});
test('PDF: echte jsPDF-Paginierung der drei optimierten Kapitel',async t=>{
  let jsPDF;try{({jsPDF}=await import('jspdf'))}catch(e){if(e.code==='ERR_MODULE_NOT_FOUND'){t.skip('jsPDF ist lokal nicht installiert');return}throw e}
  for(const p of chapters){
    const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
    // Real jsPDF text metrics and page breaks; reserve the original image size.
    doc.getImageProperties=()=>({width:1280,height:720,fileType:'PNG'});
    doc.addImage=()=>doc;
    await renderChapter(doc,{started:false,pageNo:0},p,project,null,imageCache(p));
    assert.equal(doc.getNumberOfPages(),1,p.number);
  }
});
