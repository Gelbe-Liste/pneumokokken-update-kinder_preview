import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";

import { project } from "../src/project.js";
test("All project content outside chapters 02, 08, 12 and 13 and original ten sources match v0.43", () => {
  const stable={...project,sources:project.sources.slice(0,10),meta:{...project.meta,contentVersion:undefined,cmeUrl:undefined},pages:project.pages.filter(p=>!["02","08","12","13"].includes(p.number))};
  assert.equal(crypto.createHash("sha256").update(JSON.stringify(stable)).digest("hex"), "c224a3d61594e3b11155cdfa2ee94e94479e60748e3e47254ba9cc588647068b");
});
test("Project identifier is stable and shared tracking modules are wired",()=> {
  const src=fs.readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.match(src, /project\.meta\.projectId/);
  assert.match(src, /standalone_mode: getStandaloneMode\(\)/);
  assert.match(src, /<AnalyticsConsent projectId=/);
  assert.match(src, /<PosthogDiagnostics \/>/);
});
