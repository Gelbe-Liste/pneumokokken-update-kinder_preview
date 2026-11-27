import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";

const project = fs.readFileSync(new URL("../src/project.js", import.meta.url));
test("Editorial project source preserved byte-for-byte", () => {
  assert.equal(crypto.createHash("sha256").update(project).digest("hex"), "b2368c35e5be49f3951bad47fd47fca79aaea6f6bb8083d401f7810f6213cd64");
});
test("Project identifier is stable and shared tracking modules are wired",()=> {
  const src=fs.readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.match(src, /project\.meta\.projectId/);
  assert.match(src, /standalone_mode: getStandaloneMode\(\)/);
  assert.match(src, /<AnalyticsConsent projectId=/);
  assert.match(src, /<PosthogDiagnostics \/>/);
});
