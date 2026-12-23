import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createBuildBlocks, BUILD_MODEL_IDS } from "../models.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const catalog = JSON.parse(await readFile(new URL("../data/builds.json", import.meta.url), "utf8"));

for (const id of ["build-grid", "build-count", "search-input", "category-row", "build-dialog",
  "viewer", "layer-slider", "layer-value", "resource-list", "resource-progress", "save-build"]) {
  assert.ok(html.includes('id="' + id + '"'), "Required catalog UI element exists: " + id);
}
assert.ok(html.includes('type="module" src="./app.js"'), "Catalog application module is loaded");
assert.ok(html.includes("telegram-web-app.js"), "Telegram Web Apps SDK is loaded");
assert.ok(css.includes(".build-grid") && css.includes(".build-dialog"), "Catalog and detail styles exist");
assert.ok(app.includes("telegram.ready()") && app.includes("telegram.expand()"), "Telegram Web App is initialized");
assert.ok(app.includes("createBuildBlocks(build.id)"), "Each catalog entry maps to a 3D block model");
assert.ok(app.includes("THREE.InstancedMesh"), "3D block rendering uses instanced meshes");
assert.ok(app.includes("NearestFilter"), "Pixel-art texture filtering is enabled");
assert.ok(app.includes("https://verycegrei-commits.github.io/-mc-builds-app./resource-pack/assets/minecraft/textures/"), "Preview uses the live bundled Minecraft resource-pack textures");
assert.ok(app.includes("pointerdown") && app.includes("pointermove") && app.includes("wheel"), "Viewer supports touch and mouse controls");
assert.ok(app.includes("craftix:favorites") && app.includes("craftix:checklists"), "Favorites and material checklists persist locally");

assert.deepEqual(BUILD_MODEL_IDS, ["forest-cabin", "watchtower", "modern-villa"]);
assert.equal(catalog.length, 3, "Catalog contains three published builds");
const modelStats = new Map();
for (const build of catalog) {
  const blocks = createBuildBlocks(build.id);
  assert.ok(blocks.length > 100, build.id + " has a substantial 3D block model");
  assert.ok(blocks.every((block) =>
    Number.isInteger(block.x) && Number.isInteger(block.y) && Number.isInteger(block.z) &&
    Number.isInteger(block.layer) && block.layer >= 1 && block.layer <= build.levels &&
    typeof block.material === "string"
  ), build.id + " has valid block positions, materials and layer indexes");
  const materials = new Set(blocks.map((block) => block.material));
  modelStats.set(build.id, { blocks: blocks.length, materials: materials.size, layers: Math.max(...blocks.map((block) => block.layer)) });
}
assert.notEqual(modelStats.get("forest-cabin").blocks, modelStats.get("watchtower").blocks, "Models have different geometries");
assert.notEqual(modelStats.get("watchtower").blocks, modelStats.get("modern-villa").blocks, "Models have different geometries");
assert.ok(createBuildBlocks("forest-cabin").some((block) => block.material === "red_wool"), "Cabin includes interior furnishings");
assert.ok(createBuildBlocks("watchtower").some((block) => block.material === "stone_bricks"), "Tower uses stone-brick construction");
assert.ok(createBuildBlocks("modern-villa").some((block) => block.material === "glass"), "Villa includes panoramic glazing");

console.log("Craftix catalog smoke checks passed:", Object.fromEntries(modelStats));
