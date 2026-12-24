import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createBuildBlocks, BUILD_MODEL_IDS } from "../models.js";
import { getLayerMaterials } from "../src/blueprint-core.js";
import { generateCastleBlueprint } from "../src/blueprints/castle.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const viewer3d = await readFile(new URL("../src/viewer-3d.js", import.meta.url), "utf8");
const palette = await readFile(new URL("../src/palette.js", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const catalog = JSON.parse(await readFile(new URL("../data/builds.json", import.meta.url), "utf8"));

const clientBundle = [app, viewer3d, palette].join("\n");

// Focused Black Cliff Citadel Telegram Mini App UI elements
for (const id of [
  "tg-app", "toggle-layers-btn", "viewer", "viewer-frame", "fp-controls",
  "joystick-zone", "joystick-knob", "fp-jump-btn", "fp-auto-orbit-btn", "orbit-auto-btn",
  "mode-outside-btn", "mode-fly-btn", "mode-inside-btn", "rooms-strip",
  "layers-drawer", "layer-slider", "layer-value", "layer-prev-btn", "layer-next-btn",
  "layer-autoplay-btn", "layer-open-2d-btn", "layer-materials-summary",
  "block-inspect-toast", "plan-canvas", "stage-list-buttons",
  "wt-play-btn", "resource-list", "resource-progress", "world-offset-x", "tg-bottom-nav"
]) {
  assert.ok(html.includes('id="' + id + '"'), "Required Telegram Mini App UI element exists: " + id);
}

// Verify multi-project catalog UI is removed (app focuses exclusively on Black Cliff Citadel)
assert.ok(!html.includes('id="build-grid"'), "Multi-project catalog grid is removed");
assert.ok(!html.includes('id="category-row"'), "Multi-project category filter row is removed");
assert.ok(app.includes("generateCastleBlueprint"), "App boots directly into Black Cliff Citadel");

// Telegram WebApp + 3D + Flight + Layers + First-person engine invariants
assert.ok(html.includes('type="module" src="./app.js"'), "Application module is loaded");
assert.ok(html.includes("telegram-web-app.js"), "Telegram Web Apps SDK is loaded");
assert.ok(css.includes(".tg-bottom-nav") && css.includes(".joystick-zone") && css.includes(".layers-drawer"), "Telegram mobile, joystick, and layers drawer styles exist");
assert.ok(app.includes("telegram.ready()") && app.includes("telegram.expand()"), "Telegram Web App is initialized");
assert.ok(clientBundle.includes("THREE.InstancedMesh"), "3D block rendering uses instanced meshes");
assert.ok(clientBundle.includes("NearestFilter"), "Pixel-art texture filtering is enabled");
assert.ok(clientBundle.includes("https://verycegrei-commits.github.io/-mc-builds-app./resource-pack/assets/minecraft/textures/"), "Preview uses live bundled Minecraft resource-pack textures");
assert.ok(clientBundle.includes("pointerdown") && clientBundle.includes("pointermove") && clientBundle.includes("wheel"), "Viewer supports touch and mouse controls");
assert.ok(viewer3d.includes("setNavigationMode") && viewer3d.includes("teleportToInterior"), "3D viewer supports flight and first-person interior exploration");
assert.ok(viewer3d.includes("setAutoOrbit") && viewer3d.includes("_inspectBlockAtPointer"), "3D viewer supports auto-flight orbit and tap-to-inspect blocks");
assert.ok(app.includes("craftix:checklists"), "Material checklist persists locally");

const castle = generateCastleBlueprint();
assert.equal(castle.id, "asymmetric-castle");
assert.ok(castle.interiorLocations.length >= 8, "Castle defines >= 8 navigable interior locations");

const layerSummary = getLayerMaterials(castle, 2);
assert.equal(layerSummary.y, 2);
assert.ok(layerSummary.totalBlocks > 0, "Per-layer material summary calculates exact blocks for layer Y=2");
assert.ok(layerSummary.materials.length > 0, "Per-layer material summary lists materials for layer Y=2");

// Original repository models.js & data/builds.json remain intact on disk
assert.deepEqual(BUILD_MODEL_IDS, ["forest-cabin", "watchtower", "modern-villa"]);
assert.equal(catalog.length, 3, "Original data/builds.json remains intact");
for (const build of catalog) {
  assert.ok(createBuildBlocks(build.id).length > 100, build.id + " remains intact in models.js");
}

console.log("Craftix Black Cliff Citadel Telegram Mini App smoke checks passed:", {
  castleDimensions: castle.dimensionsLabel,
  castleBlocks: castle.totalBlocks,
  interiorLocations: castle.interiorLocations.length,
  layer2Blocks: layerSummary.totalBlocks
});
