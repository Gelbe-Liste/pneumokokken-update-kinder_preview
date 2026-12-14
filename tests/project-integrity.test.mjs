import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";

const project = fs.readFileSync(new URL("../src/project.js", import.meta.url));
test("Editorial project source matches reviewed v0.39.2", () => {
  assert.equal(crypto.createHash("sha256").update(project.toString().replace('contentVersion: "v0.40"','contentVersion: "v0.39.2"')).digest("hex"), "5209cd971ea27c90e3a8de853b8a5e0523cff2c68792cd9981add1305786e354");
});
test("Project identifier is stable and shared tracking modules are wired",()=> {
  const src=fs.readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.match(src, /project\.meta\.projectId/);
  assert.match(src, /standalone_mode: getStandaloneMode\(\)/);
  assert.match(src, /<AnalyticsConsent projectId=/);
  assert.match(src, /<PosthogDiagnostics \/>/);
});
