import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

assert.ok(html.includes('id="viewer"'), "3D viewer mount exists");
assert.ok(html.includes('id="layerSlider"'), "layer slider exists");
assert.ok(html.includes('id="layerLabel"'), "layer label exists");
assert.ok(html.includes('id="resourceList"'), "resource checklist mount exists");
assert.ok(html.includes('id="progressLabel"'), "resource progress label exists");
assert.ok(html.includes("telegram-web-app.js"), "Telegram WebApp SDK is loaded");
assert.ok(html.includes("tg.ready()"), "Telegram WebApp ready() is called");
assert.ok(html.includes("tg.expand()"), "Telegram WebApp expand() is called");
assert.ok(html.includes("three.min.js"), "Three.js is loaded");
assert.ok(html.includes("OrbitControls.js"), "OrbitControls is loaded");
assert.match(html, /function\s+fitCameraToObject\s*\(/, "camera is automatically fitted to the full model bounds");
assert.match(html, /const\s+house\s*=\s*new\s+THREE\.Group\s*\(/, "all build geometry is grouped");
assert.match(html, /house\s*\.\s*position\s*\.\s*sub\s*\(\s*houseCenter\s*\)/, "build group is centered at the origin");
assert.match(html, /controls\s*\.\s*target\s*\.\s*set\s*\(\s*0\s*,\s*0\s*,\s*0\s*\)/, "orbit target is fixed at the model center");
assert.match(html, /controls\s*\.\s*enablePan\s*=\s*false/, "mobile pan is disabled");
assert.match(html, /controls\s*\.\s*maxPolarAngle\s*=\s*Math\s*\.\s*PI\s*\*\s*0?\.48/, "camera cannot orbit below the foundation");
assert.match(html, /#viewer\s+canvas\s*\{[^}]*touch-action\s*:\s*none\s*;[^}]*user-select\s*:\s*none\s*;/s, "canvas disables browser touch gestures and text selection");
assert.match(html, /#viewer\s+canvas\s*\{[^}]*width\s*:\s*100%\s*;[^}]*height\s*:\s*100%\s*;/s, "WebGL canvas fills the viewer container");
assert.ok(html.includes('id="resetView"'), "reset-view button exists");
assert.match(html, /new\s+THREE\s*\.\s*BoxGeometry\s*\(\s*1\.82\s*,\s*0\.56\s*,\s*0\.88\s*\)/, "bed uses a low mattress geometry");
assert.match(html, /new\s+THREE\s*\.\s*BoxGeometry\s*\(\s*\.?875\s*,\s*\.?68\s*,\s*\.?875\s*\)/, "chest body sits below its separately textured lid");
assert.ok(html.includes('materials.workbench'), "crafting table uses face-specific materials");
assert.ok(html.includes('materials.furnace'), "furnace uses face-specific materials");
assert.match(html, /function\s+resetView\s*\(\s*\)/, "camera reset action is implemented");

assert.match(html, /new\s+THREE\s*\.\s*CanvasTexture\s*\(\s*canvas\s*\)/, "pixel textures are generated locally with CanvasTexture");
assert.match(html, /canvas\s*\.\s*width\s*=\s*canvas\s*\.\s*height\s*=\s*16/, "procedural textures use a 16x16 pixel grid");
assert.match(html, /\btex\s*\.\s*magFilter\s*=\s*THREE\s*\.\s*NearestFilter/, "pixel art uses nearest-neighbor magnification");
assert.match(html, /\btex\s*\.\s*minFilter\s*=\s*THREE\s*\.\s*NearestFilter/, "pixel art uses nearest-neighbor minification");
assert.match(html, /\btex\s*\.\s*generateMipmaps\s*=\s*false/, "pixel textures disable mipmaps");
assert.match(html, /new\s+THREE\s*\.\s*Vector3\s*\(\s*0(?:\.0)?\s*,\s*0\.42\s*,\s*1(?:\.0)?\s*\)\s*\.\s*normalize\s*\(\s*\)/, "initial camera faces the entrance facade on +Z");
assert.match(html, /kind\s*===\s*["']oak_log["']/, "oak logs use separate bark and end-grain face materials");
assert.match(html, /transparent\s*:\s*glass\s*,\s*opacity\s*:\s*1\s*,\s*alphaTest\s*:\s*glass\s*\?\s*0\.05\s*:\s*0/, "only glass uses texture alpha; opaque glass frame stays visible");
assert.ok(html.includes("THREE.NearestFilter"), "vanilla pixel textures use nearest-neighbor filtering");
assert.ok(html.includes('"./resource-pack/assets/minecraft/textures/"'), "native textures are loaded from the bundled full resource pack");
assert.ok(html.includes('block/cobblestone.png'), "resource pack cobblestone texture is mapped");
assert.ok(html.includes('block/oak_planks.png'), "resource pack oak planks texture is mapped");
assert.ok(html.includes('block/spruce_planks.png'), "resource pack spruce planks texture is mapped");
assert.ok(html.includes('block/crafting_table_top.png'), "resource pack crafting table texture is mapped");
assert.ok(html.includes('block/furnace_front.png'), "resource pack furnace texture is mapped");
assert.ok(html.includes("Resource-pack texture unavailable; keeping local fallback"), "missing pack textures safely retain local fallback");
assert.match(html, /atlas\s*\.\s*flipY\s*=\s*true/, "PNG atlas uses explicit vertical flip");
assert.match(html, /const\s+tileSize\s*=\s*16\s*,\s*atlasSize\s*=\s*64\s*,\s*inset\s*=\s*0\.5/, "atlas tile sampling uses a half-pixel inset");
assert.match(html, /const\s+uMin\s*=\s*\(\s*col\s*\*\s*tileSize\s*\+\s*inset\s*\)\s*\/\s*atlasSize/, "U sampling starts half a pixel inside each tile");
assert.match(html, /const\s+uMax\s*=\s*\(\(\s*col\s*\+\s*1\s*\)\s*\*\s*tileSize\s*-\s*inset\s*\)\s*\/\s*atlasSize/, "U sampling ends half a pixel inside each tile");
assert.match(html, /const\s+vMin\s*=\s*\(\(\s*3\s*-\s*row\s*\)\s*\*\s*tileSize\s*\+\s*inset\s*\)\s*\/\s*atlasSize/, "V sampling maps the top PNG row correctly after flipY");
assert.match(html, /const\s+vMax\s*=\s*\(\(\s*4\s*-\s*row\s*\)\s*\*\s*tileSize\s*-\s*inset\s*\)\s*\/\s*atlasSize/, "V sampling ends inside the selected flipped tile");
const atlasPng = await readFile(new URL("../textures/texture-atlas.png", import.meta.url));
assert.equal(atlasPng.readUInt32BE(16), 64, "texture atlas width is 64 pixels");
assert.equal(atlasPng.readUInt32BE(20), 64, "texture atlas height is 64 pixels");
assert.equal(atlasPng[25], 6, "texture atlas uses RGBA so glass alpha is preserved");
assert.ok(html.includes("THREE.NearestFilter"), "local atlas uses nearest-neighbor filtering");
assert.ok(html.includes("tex.generateMipmaps = false"), "local atlas disables mipmaps");
assert.ok(html.includes("bedWhite:makeMaterial"), "bed pillow uses a dedicated white textile texture");
assert.ok(html.includes("chestTop:makeMaterial") && html.includes("chestLatch:makeMaterial"), "chest has separate lid and latch textures");
assert.ok(!html.includes("raw.githubusercontent.com/Faithful-Pack"), "no external texture pack assets are referenced");

assert.match(html, /new\s+THREE\s*\.\s*Box3\s*\(\s*\)\s*\.\s*setFromObject\s*\(\s*house\s*\)/, "camera fitting uses Three.js bounding box of the build");
assert.match(html, /controls\s*\.\s*minDistance\s*=\s*Math\s*\.\s*max\s*\(\s*sphere\s*\.\s*radius/, "OrbitControls minimum distance scales with model size");
assert.match(html, /controls\s*\.\s*maxDistance\s*=\s*Math\s*\.\s*max\s*\(\s*sphere\s*\.\s*radius/, "OrbitControls maximum distance scales with model size");
assert.match(html, /fitCameraToObject\s*\(\s*house\s*\)/, "camera is fitted to the centered build on startup and resize");
assert.ok(html.includes('localStorage.setItem("mc_res_demo"'), "resource checklist persists locally");

const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1].trim())
  .filter(Boolean);
assert.ok(scripts.length >= 1, "inline application script exists");
for (const [index, source] of scripts.entries()) {
  new vm.Script(source, { filename: `index-inline-${index}.js` });
}

console.log("Smoke checks passed: Telegram integration, 3D viewer, layer slider, checklist, persistence, and inline JavaScript syntax.");
