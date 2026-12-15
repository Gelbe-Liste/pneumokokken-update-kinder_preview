import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { project } from '../src/project.js';
const page = n => project.pages.find(p => p.number === n);
const text = n => JSON.stringify(page(n));
const caseText = id => page('11').accordionItems.find(c => c.id === id).answer;

test('E01/E03: deutsche IPD-Terminologie und eingeordnete Risikozahl', () => {
  assert.doesNotMatch(JSON.stringify(project.pages), /Invasive Pneumokokken Disease/);
  for(const n of ['02','03','04','08','09']) assert.match(text(n), /Pneumokokken-Erkrankungen \(IPD\)/);
  assert.match(text('02'), /US-amerikanische Abrechnungsdatenanalyse.*4,8- bis 17,8-fach/);
});
test('E02/E04 bewusst unverändert, keine neuen Poster-Zahlen oder Poster-Quellen', () => {
  assert.deepEqual(page('02').stats.map(s=>s.value), ['73 %','52,5 %']);
  assert.match(page('06').highlight, /52,5 %/);
  assert.doesNotMatch(JSON.stringify(project.pages), /Laurenz|79,7 %|10,6 %|Pfizer Pharma GmbH finanziert/);
  assert.doesNotMatch(JSON.stringify(project.sources), /Laurenz|ESPID/);
  assert.equal(project.sources.length, 11);
});
test('E06/E07/E09/E10: Serotypen, PCV20 und historischer Kontext', () => {
  assert.match(text('04'), /Serotyp 3 ist in PCV13, PCV15 und PCV20 enthalten/);
  assert.match(text('04'), /Serotyp 38.*möglicher Hinweis auf ein Serotypen-Replacement/);
  assert.match(text('05'), /8, 10A, 11A, 12F und 15B\. \[10\]/);
  assert.match(text('05'), /3\+1-Schema für alle Säuglinge derzeit nicht ausreichend belegt\. \[3\]/);
  assert.match(text('05'), /In ihrer Stellungnahme von 2023.*damaligen Serotypenverteilung/);
  assert.match(project.sources[9].url, /prevenar-20$/);
});
test('E12/E13/E14: praxisrelevante Präzisierungen', () => {
  assert.match(text('08'), /ohne Einschränkung nach Schweregrad/);
  assert.match(caseText('case-b'), /ohne Einschränkung nach Schweregrad/);
  assert.match(text('08'), /möglichst vor der Intervention erfolgen\. Ebenso vor Beginn einer immunsuppressiven Therapie\./);
  assert.match(caseText('case-c'), /möglichst vor Beginn einer immunsuppressiven Therapie/);
  assert.match(caseText('case-d'), /unter zwei Jahren.*Standard-Grundimmunisierung/);
  assert.match(caseText('case-d'), /individuell mit dem implantierenden Zentrum abgestimmt/);
});
test('Vier v0.36-Grafiken sind unter den bisherigen Pfaden in 1280 × 720 eingebunden', () => {
  for (const [chapter, name] of [['02','02_keyfacts_ipd.png'],['04','04_serotypen_im_wandel.png'],['05','05_valenz_evidenz.png'],['08','08_risikogruppen.png']]) {
    assert.equal(page(chapter).inlineImage,'/assets/images/'+name);
    const png=fs.readFileSync(new URL('../public/assets/images/'+name,import.meta.url));
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16),1280); assert.equal(png.readUInt32BE(20),720);
  }
});
