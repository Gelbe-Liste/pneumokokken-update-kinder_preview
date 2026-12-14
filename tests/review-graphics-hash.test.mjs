import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {project} from '../src/project.js';
const expected = [
  ['02_keyfacts_ipd.png', '49a8cdb9300dcc9eb0d6127e6a8c16a984f33bf26d18974f754c01ccb8a68d6a'],
  ['03_reservoir_transmission.png', '74634bac658f61bf6fd42c4e03763857988c1875a4f34884264a5df5aef666e5'],
  ['04_serotypen_im_wandel.png', '4cb9897b210f50e2c85f04211aa5786a1a5ad05857dee365af414d85d21771c4'],
  ['05_valenz_evidenz.png', 'bed25aa9f03a0bbe6ed9f562187aa7c41b1fa553cdebed748df6fa6f51cfc333'],
  ['08_risikogruppen.png', '5a9714d9355b508346c7e76d9266b48b666c1988516a1428666d0fc302c8c6be'],
];
test('Versionierte Grafikpfade verweisen auf exakt geprüfte PNG-Dateien',()=>{
 for(const [name,hash] of expected){
  const path='/assets/images/review-v0391/'+name;
  assert.ok(project.pages.some(p=>p.inlineImage===path),path);
  const bytes=fs.readFileSync(new URL('../public'+path,import.meta.url));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash,name);
 }
});
