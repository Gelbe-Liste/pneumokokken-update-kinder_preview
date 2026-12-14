import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";

const project = fs.readFileSync(new URL("../src/project.js", import.meta.url));
test("Editorial project source matches reviewed v0.38", () => {
  assert.equal(crypto.createHash("sha256").update(project).digest("hex"), "0cd0d1b2be9107b5a1afc0b2b38c04426989d8c875c05073a9aae52c3974d9cb");
});
test("Project identifier is stable and shared tracking modules are wired",()=> {
  const src=fs.readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.match(src, /project\.meta\.projectId/);
  assert.match(src, /standalone_mode: getStandaloneMode\(\)/);
  assert.match(src, /<AnalyticsConsent projectId=/);
  assert.match(src, /<PosthogDiagnostics \/>/);
});
