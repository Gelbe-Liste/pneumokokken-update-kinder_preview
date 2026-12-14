import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";

import { project } from "../src/project.js";
test("All project content outside chapter 12 matches v0.42", () => {
  const stable={...project,meta:{...project.meta,contentVersion:undefined},pages:project.pages.filter(p=>p.number!=="12")};
  assert.equal(crypto.createHash("sha256").update(JSON.stringify(stable)).digest("hex"), "9a18807ec892a3ddb1bf92eed571d525303656e223677a4f2bd73e05afb85836");
});
test("Project identifier is stable and shared tracking modules are wired",()=> {
  const src=fs.readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.match(src, /project\.meta\.projectId/);
  assert.match(src, /standalone_mode: getStandaloneMode\(\)/);
  assert.match(src, /<AnalyticsConsent projectId=/);
  assert.match(src, /<PosthogDiagnostics \/>/);
});
