import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { writePdfMathText } from '../src/pdf/mathText.js';

test('E11: PDF-Zeichen bleiben erhalten, Symbol-Font nur für mathematische Zeichen',()=>{
  const pdfSource=fs.readFileSync(new URL('../src/pdf/generatePdf.js',import.meta.url),'utf8');
  assert.doesNotMatch(pdfSource,/\.replace\(\/[≥≤]\/g/);
  let font={fontName:'helvetica',fontStyle:'bold'}; const calls=[];
  const doc={internal:{scaleFactor:2},getFont:()=>font,getLineHeight:()=>12,getFontSize:()=>10,
    setFont:(fontName,fontStyle)=>{font={fontName,fontStyle}},getTextWidth:s=>s.length*2,
    text:(s,x,y,options)=>calls.push({s,x,y,font:font.fontName,options})};
  writePdfMathText(doc,['Kind ≥2 Jahre','≤24 Monate'],10,30);
  assert.deepEqual(calls.map(c=>[c.s,c.font,c.y]),[
    ['Kind ','helvetica',30],['\u00b3','symbol',30],['2 Jahre','helvetica',30],
    ['\u00a3','symbol',36],['24 Monate','helvetica',36]]);
  assert.equal(calls[1].x,20); assert.equal(calls[2].x,22.745);
  assert.equal(calls[1].options.flags.autoencode,false);
  assert.deepEqual(font,{fontName:'helvetica',fontStyle:'bold'});
});

test('E11: echte jsPDF-Ausgabe nutzt Symbol-Font',async t=>{
  let jsPDF; try { ({jsPDF}=await import('jspdf')); } catch(e) { if(e.code==='ERR_MODULE_NOT_FOUND') {t.skip('jsPDF ist lokal nicht installiert');return;} throw e; }
  const doc=new jsPDF({compress:false,putOnlyUsedFonts:true});
  doc.setFont('helvetica','normal');
  writePdfMathText(doc,'Alter ≥2 Jahre, ≤24 Monate',10,20);
  const pdf=doc.output();
  assert.match(pdf,/\/BaseFont \/Symbol/);
  assert.match(pdf,/\(\u00b3\)|\(\\263\)/);
  assert.match(pdf,/\(\u00a3\)|\(\\243\)/);
});
