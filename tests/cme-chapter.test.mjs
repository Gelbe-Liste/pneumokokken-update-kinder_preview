import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {project} from '../src/project.js';
const p=project.pages.find(p=>p.number==='12');
test('CME chapter: portraits, accurate titles, certified points and direct CME destination',()=>{
  assert.equal(p.disableGraphicOpen,true);
  assert.equal(p.inlineImage,'/assets/images/12_cme_cta_mockup.png');
  assert.equal(p.experts.length,2);
  assert.match(p.experts[0].name,/Michael Horn/); assert.match(p.experts[0].focus,/Standardimpfung und frühe Weichenstellung/);
  assert.match(p.experts[1].name,/Robert Wagner, PhD/); assert.match(p.experts[1].focus,/PCV20-Indikationsimpfung/);
  for(const expert of p.experts)assert.ok(fs.existsSync(new URL('../public'+expert.image,import.meta.url)));
  assert.ok(p.badges.includes('3 CME-Punkte* (zertifiziert)')); assert.match(p.badges.join(' '),/19\.12\.2027/);
  assert.match(p.note,/10 Fragen.*70 %/);
  assert.equal(p.primaryCta.url,'https://campus.gelbe-liste.de/kurs/pneumokokken-impfung-kinder');
  const css=fs.readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
  assert.match(css,/#cme-vertiefung \.primary-cta--cme \{ background:var\(--yellow,#ffdc00\); color:#111;/);
});
