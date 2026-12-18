import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const catalog = JSON.parse(await readFile(new URL("../data/builds.json", import.meta.url), "utf8"));

assert.ok(html.includes('id="build-grid"'), "catalog grid mount exists");
assert.ok(html.includes('id="build-dialog"'), "build details dialog exists");
assert.ok(html.includes('id="viewer"'), "3D viewer mount exists");
assert.ok(app.includes('fetch("./data/builds.json")'), "app loads catalog JSON");
assert.ok(app.includes("createViewer"), "app contains 3D viewer setup");
assert.ok(Array.isArray(catalog) && catalog.length >= 1, "catalog has at least one build");

for (const build of catalog) {
  assert.ok(build.id && build.title, "each build has an id and title");
  assert.ok(Array.isArray(build.resources), `${build.id}: resources array exists`);
  assert.ok(Number.isInteger(build.levels) && build.levels > 0, `${build.id}: positive layer count`);
}

console.log(`Smoke checks passed: ${catalog.length} catalog entries.`);
