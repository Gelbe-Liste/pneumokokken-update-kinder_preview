import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";

const project = fs.readFileSync(new URL("../src/project.js", import.meta.url));
test("Editorial project source matches reviewed v0.39.1", () => {
  assert.equal(crypto.createHash("sha256").update(project).digest("hex"), "4640f997cc19184415be26b8bd256f3d2e3374dfad91891328a69445ad36f51d");
});
test("Project identifier is stable and shared tracking modules are wired",()=> {
  const src=fs.readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.match(src, /project\.meta\.projectId/);
  assert.match(src, /standalone_mode: getStandaloneMode\(\)/);
  assert.match(src, /<AnalyticsConsent projectId=/);
  assert.match(src, /<PosthogDiagnostics \/>/);
});
