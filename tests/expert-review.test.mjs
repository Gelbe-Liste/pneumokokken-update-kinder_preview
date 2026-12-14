import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { project } from '../src/project.js';

test('Kritische IPD-Korrektur in Kapitel 02 und 03', () => {
  const facts = project.pages.find(p => p.number === '02');
  const spectrum = project.pages.find(p => p.number === '03');
  assert.ok(facts.bullets.some(t => t.includes('Nicht-bakteriämische Pneumonien sind in diesen IPD-Zahlen nicht erfasst.')));
  assert.ok(spectrum.paragraphs.some(t => t.includes('Bakteriämie/Sepsis, bakteriämischer Pneumonie und Meningitis')));
  assert.ok(spectrum.paragraphs.some(t => t.includes('Nicht-bakteriämische Pneumonien sind in IPD-Zahlen nicht erfasst;')));
  assert.doesNotMatch(JSON.stringify(project.pages), /Pneumokokken-Pneumonien sind in (?:diesen )?IPD-Zahlen nicht erfasst/);
});

test('Drei korrigierte Grafiken liegen in 1280 × 720 vor und sind eingebunden', () => {
  for (const [chapter, name] of [['02','02_keyfacts_ipd.png'], ['03','03_reservoir_transmission.png'], ['08','08_risikogruppen.png']]) {
    const page = project.pages.find(p => p.number === chapter);
    assert.equal(page.inlineImage, '/assets/images/review-v0391/' + name);
    const png = fs.readFileSync(new URL('../public/assets/images/review-v0391/' + name, import.meta.url));
    assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), 1280);
    assert.equal(png.readUInt32BE(20), 720);
  }
});
