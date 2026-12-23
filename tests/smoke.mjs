import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createBuildBlocks, BUILD_MODEL_IDS } from "../models.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const textureScript = await readFile(new URL("../scripts/prepare-vanilla-texture-index.py", import.meta.url), "utf8");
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

assert.ok(app.includes("quartz_block_top.png") && app.includes("oak_log_top.png"), "Block faces use distinct vanilla top and side textures");
assert.ok(app.includes("toneMappingExposure"), "Viewer avoids washing out pale block textures");
assert.ok(app.includes("new THREE.BoxGeometry(size[0], size[1], size[2])"), "Renderer supports non-cubic panes, doors and slabs");
assert.ok(app.includes("viewer-texture-status"), "Viewer surfaces texture loading failures instead of silently hiding them");

assert.ok(app.includes("./vanilla-textures.json"), "Viewer loads the generated official vanilla texture index");
assert.ok(app.includes('index.version !== "26.4"') && textureScript.includes('VERSION = "26.4"'), "Viewer and generated vanilla texture index use the same exact asset version");
assert.ok(textureScript.includes("https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/"), "Block PNGs are loaded directly from exact-version vanilla asset archive");
assert.ok(!app.includes("VanillaHD") && !app.includes("verycegrei-commits.github.io/-mc-builds-app./resource-pack/"), "No third-party texture pack or locally mirrored texture files are used");
assert.ok(app.includes("setCrossOrigin(\"anonymous\")"), "Official Mojang CDN textures use anonymous CORS loading");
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
    typeof block.material === "string" &&
    Array.isArray(block.size) && block.size.length === 3 && block.size.every((value) => value > 0 && value <= 1) &&
    Array.isArray(block.offset) && block.offset.length === 3
  ), build.id + " has valid block positions, dimensions, materials and layer indexes");
  assert.ok(blocks.some((block) => block.material === "oak_door_bottom"), build.id + " includes a lower door half");
  assert.ok(blocks.some((block) => block.material === "oak_door_top"), build.id + " includes an upper door half");
  assert.ok(blocks.some((block) => block.material === "glass_pane"), build.id + " includes thin framed glass panes");
  const materials = new Set(blocks.map((block) => block.material));
  modelStats.set(build.id, { blocks: blocks.length, materials: materials.size, layers: Math.max(...blocks.map((block) => block.layer)), materialNames: [...materials].sort() });
}
assert.notDeepEqual(modelStats.get("forest-cabin").materialNames, modelStats.get("watchtower").materialNames, "Cabin and tower use distinct construction materials");
assert.notDeepEqual(modelStats.get("watchtower").materialNames, modelStats.get("modern-villa").materialNames, "Tower and villa use distinct construction materials");
assert.ok(createBuildBlocks("forest-cabin").some((block) => block.material === "red_wool"), "Cabin includes interior furnishings");
assert.ok(createBuildBlocks("watchtower").some((block) => block.material === "stone_bricks"), "Tower uses stone-brick construction");
assert.ok(createBuildBlocks("modern-villa").some((block) => block.material === "glass_pane"), "Villa includes panoramic glazing");

console.log("Craftix catalog smoke checks passed:", Object.fromEntries(modelStats));
