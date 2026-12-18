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
assert.ok(html.includes("function fitCameraToObject("), "camera is automatically fitted to the full model bounds");
assert.ok(html.includes("new THREE.Box3().setFromObject(object)"), "camera fitting uses Three.js bounding box");
assert.ok(html.includes("controls.minDistance = Math.max(sphere.radius"), "OrbitControls minimum distance scales with model size");
assert.ok(html.includes("controls.maxDistance = Math.max(sphere.radius"), "OrbitControls maximum distance scales with model size");
assert.ok(html.includes("fitCameraToObject(scene)"), "camera is refitted after viewport resize");
assert.ok(html.includes('localStorage.setItem("mc_res_demo"'), "resource checklist persists locally");

const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1].trim())
  .filter(Boolean);
assert.ok(scripts.length >= 1, "inline application script exists");
for (const [index, source] of scripts.entries()) {
  new vm.Script(source, { filename: `index-inline-${index}.js` });
}

console.log("Smoke checks passed: Telegram integration, 3D viewer, layer slider, checklist, persistence, and inline JavaScript syntax.");
