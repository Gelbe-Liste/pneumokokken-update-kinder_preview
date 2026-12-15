import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {project} from '../src/project.js';
const page=n=>project.pages.find(p=>p.number===n);
const source=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('v0.44: Merkkasten nach der Grafik mit selektiver Hervorhebung',()=>{
  assert.equal(page('02').takeaway.lead,'Jedes vierte Kind ist zum empfohlenen Zeitpunkt laut STIKO-Empfehlung nicht oder nicht ausreichend geimpft');
  assert.equal(page('02').takeaway.text,'und stellt damit für sich, aber auch als Überträger für andere, ein erhöhtes Risiko für invasive Pneumokokken-Erkrankungen dar.');
  const component=source('src/components/StatsContent.jsx');
  assert.ok(component.indexOf('page.takeaway &&')>component.indexOf('<InlineGraphic'));
  assert.match(component,/<strong>\{page.takeaway.lead\}<\/strong>/);
  assert.match(component,/editorial-quote stats-takeaway/);
});
test('v0.44: Links, CME-Merkkasten und alle zehn Quellen ohne eigenen Scrollbereich',()=>{
  assert.equal(project.meta.cmeUrl,page('12').primaryCta.url);
  assert.equal(page('12').primaryCta.url,'https://campus.gelbe-liste.de/kurs/pneumokokken-impfung-kinder');
  assert.equal(page('13').primaryCta.url,'https://www.rki.de/DE/Themen/Infektionskrankheiten/Impfen/Impfungen-A-Z/Pneumokokken/pneumokokken-node.html');
  assert.equal(project.sources.length,10);
  const css=source('src/styles.css');
  assert.match(css,/#literatur \.sources-list \{ max-height:none; height:auto; overflow:visible/);
  assert.match(css,/#cme-vertiefung \.cme-certification-note \{[^}]*font-size:\.85rem;[^}]*background:rgba\(17,17,17,\.055\)/);
  assert.match(source('src/components/CtaContent.jsx'),/editorial-quote cme-certification-note/);
});
