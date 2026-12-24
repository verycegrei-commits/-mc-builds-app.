import assert from "node:assert/strict";
import { BLUEPRINT_IDS, getCompiledBlueprint } from "../src/blueprints/index.js";
import { generateCastleBlueprint } from "../src/blueprints/castle.js";
import { generateManorBlueprint } from "../src/blueprints/manor.js";
import { generateCliffFortressBlueprint } from "../src/blueprints/cliff-fortress.js";
import { generateCathedralBlueprint } from "../src/blueprints/cathedral.js";
import { generateSkyArchipelagoBlueprint } from "../src/blueprints/sky-archipelago.js";
import {
  extractTopPlan,
  extractFrontProjection,
  extractSideProjection
} from "../src/blueprint-core.js";
import { BLOCK_PALETTE } from "../src/palette.js";
import { createBuildBlocks } from "../models.js";

const summary = [];

for (const id of BLUEPRINT_IDS) {
  const bp = getCompiledBlueprint(id);
  const { count, xs, ys, zs, materialIdx, stageIdx, sectionIdx, paletteIds, chunks } = bp.geometry;

  // Invariant 1 & 5 & 7: Strict bounds, normalized origin (0,0,0), zero duplicates, exact dimensions
  assert.equal(count, bp.totalBlocks, `${id}: geometry.count equals totalBlocks`);
  assert.ok(count > 0, `${id}: blueprint has at least 1 block`);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  const seenCoords = new Set();
  const actualMaterialCounts = new Map();
  const actualStageCounts = new Map();
  const actualSectionCounts = new Map();
  const actualLayerCounts = new Map();

  for (let i = 0; i < count; i++) {
    const x = xs[i];
    const y = ys[i];
    const z = zs[i];

    assert.ok(Number.isInteger(x) && x >= 0 && x < bp.dimensions.x, `${id}: x=${x} within [0..${bp.dimensions.x - 1}]`);
    assert.ok(Number.isInteger(y) && y >= 0 && y < bp.dimensions.y, `${id}: y=${y} within [0..${bp.dimensions.y - 1}]`);
    assert.ok(Number.isInteger(z) && z >= 0 && z < bp.dimensions.z, `${id}: z=${z} within [0..${bp.dimensions.z - 1}]`);

    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;

    const key = `${x},${y},${z}`;
    assert.ok(!seenCoords.has(key), `${id}: duplicate coordinate found at ${key}`);
    seenCoords.add(key);

    // Invariant 2: Material exists in verified BLOCK_PALETTE with texture URLs
    const matId = paletteIds[materialIdx[i]];
    assert.ok(matId && BLOCK_PALETTE[matId], `${id}: material ${matId} exists in BLOCK_PALETTE`);
    const def = BLOCK_PALETTE[matId];
    const hasUniformTex = typeof def.path === "string" && def.path.endsWith(".png");
    const hasMultiFaceTex = Boolean(
      def.faces &&
      typeof def.faces.top === "string" && def.faces.top.endsWith(".png") &&
      typeof def.faces.side === "string" && def.faces.side.endsWith(".png") &&
      typeof def.faces.bottom === "string" && def.faces.bottom.endsWith(".png")
    );
    assert.ok(hasUniformTex || hasMultiFaceTex, `${id}: material ${matId} has valid .png texture path(s)`);
    actualMaterialCounts.set(matId, (actualMaterialCounts.get(matId) || 0) + 1);

    const stIdx = stageIdx[i];
    const secIdx = sectionIdx[i];
    actualStageCounts.set(stIdx, (actualStageCounts.get(stIdx) || 0) + 1);
    actualSectionCounts.set(secIdx, (actualSectionCounts.get(secIdx) || 0) + 1);
    actualLayerCounts.set(y, (actualLayerCounts.get(y) || 0) + 1);
  }

  // Normalized origin (0, 0, 0) & exact dimensions match
  assert.equal(minX, 0, `${id}: minX normalized to 0`);
  assert.equal(minY, 0, `${id}: minY normalized to 0`);
  assert.equal(minZ, 0, `${id}: minZ normalized to 0`);
  assert.equal(maxX - minX + 1, bp.dimensions.x, `${id}: exact X dimension matches`);
  assert.equal(maxY - minY + 1, bp.dimensions.y, `${id}: exact Y dimension matches`);
  assert.equal(maxZ - minZ + 1, bp.dimensions.z, `${id}: exact Z dimension matches`);
  assert.equal(bp.dimensionsLabel, `${bp.dimensions.x} × ${bp.dimensions.y} × ${bp.dimensions.z}`, `${id}: dimensionsLabel matches exact dimensions`);

  // Invariant 9: Explicit origin and front-facing orientation
  assert.deepEqual(
    { x: bp.origin.x, y: bp.origin.y, z: bp.origin.z },
    { x: 0, y: 0, z: 0 },
    `${id}: explicit origin (0,0,0)`
  );
  assert.ok(typeof bp.origin.frontFacing === "string" && bp.origin.frontFacing.length > 0, `${id}: explicit frontFacing`);

  // Invariant 3: Exact material totals and stack math
  const sumMaterials = bp.materials.reduce((acc, m) => acc + m.count, 0);
  assert.equal(sumMaterials, bp.totalBlocks, `${id}: sum of materials equals totalBlocks`);
  assert.equal(bp.materials.length, actualMaterialCounts.size, `${id}: material manifest length equals unique materials`);
  for (const m of bp.materials) {
    assert.equal(m.count, actualMaterialCounts.get(m.id), `${id}: material ${m.id} exact count matches geometry`);
    const def = BLOCK_PALETTE[m.id];
    assert.equal(m.stackSize, def.stackSize, `${id}: material ${m.id} stackSize matches Minecraft rules`);
    if (m.stackSize > 1) {
      assert.equal(m.stacks * m.stackSize + m.remainder, m.count, `${id}: stack calculation matches for ${m.id}`);
      assert.ok(m.remainder >= 0 && m.remainder < m.stackSize, `${id}: remainder within bounds for ${m.id}`);
    } else {
      assert.equal(m.stacks, m.count, `${id}: non-stackable item slots equal count for ${m.id}`);
      assert.equal(m.remainder, 0, `${id}: non-stackable remainder is 0 for ${m.id}`);
    }
  }

  // Invariant 4: Stages partition the entire model completely with zero missing or double-counted blocks
  assert.ok(bp.stages.length >= 3, `${id}: has at least 3 construction stages`);
  let stageSum = 0;
  for (const st of bp.stages) {
    assert.equal(st.blockCount, actualStageCounts.get(st.index), `${id}: stage ${st.id} blockCount matches`);
    const stMatSum = st.materials.reduce((acc, m) => acc + m.count, 0);
    assert.equal(stMatSum, st.blockCount, `${id}: stage ${st.id} materials sum equals stage blockCount`);
    stageSum += st.blockCount;
  }
  assert.equal(stageSum, bp.totalBlocks, `${id}: union of all stages equals totalBlocks with zero missing blocks`);

  // Sections partition the entire model completely
  const sectionSum = bp.sections.reduce((acc, sec) => acc + sec.blockCount, 0);
  assert.equal(sectionSum, bp.totalBlocks, `${id}: union of all sections equals totalBlocks`);

  // Spatial chunk partition completeness
  let chunkedCount = 0;
  for (const ch of chunks) {
    chunkedCount += ch.indices.length;
  }
  assert.equal(chunkedCount, bp.totalBlocks, `${id}: spatial chunks contain every single block exactly once`);

  // Invariant 6: 2D Top Plan for EVERY Y layer matches exact geometry; Front & Side projections stay in bounds
  let totalTopCells = 0;
  for (let y = 0; y < bp.dimensions.y; y++) {
    const plan = extractTopPlan(bp, y);
    const expectedLayerCount = actualLayerCounts.get(y) || 0;
    assert.equal(plan.cells.length, expectedLayerCount, `${id}: top plan Y=${y} matches exact block count`);
    assert.equal(plan.width, bp.dimensions.x, `${id}: top plan width matches X`);
    assert.equal(plan.height, bp.dimensions.z, `${id}: top plan height matches Z`);
    for (const cell of plan.cells) {
      assert.ok(seenCoords.has(`${cell.x},${y},${cell.z}`), `${id}: top plan cell (${cell.x},${y},${cell.z}) exists in 3D geometry`);
    }
    totalTopCells += plan.cells.length;
  }
  assert.equal(totalTopCells, bp.totalBlocks, `${id}: sum of all 2D layer plans equals totalBlocks`);

  const front = extractFrontProjection(bp);
  assert.equal(front.width, bp.dimensions.x);
  assert.equal(front.height, bp.dimensions.y);
  assert.ok(front.cells.length > 0);
  for (const cell of front.cells) {
    assert.ok(seenCoords.has(`${cell.x},${cell.y},${cell.z}`), `${id}: front projection cell exists in 3D geometry`);
  }

  const side = extractSideProjection(bp);
  assert.equal(side.width, bp.dimensions.z);
  assert.equal(side.height, bp.dimensions.y);
  assert.ok(side.cells.length > 0);
  for (const cell of side.cells) {
    assert.ok(seenCoords.has(`${cell.x},${cell.y},${cell.z}`), `${id}: side projection cell exists in 3D geometry`);
  }

  // Invariant 8: Floors match exact block counts & bounds within [yFrom..yTo]
  assert.ok(bp.floors.length >= 2, `${id}: defines structured floor bands`);
  for (const fl of bp.floors) {
    let expectedFloorBlocks = 0;
    for (let y = fl.yFrom; y <= fl.yTo; y++) {
      expectedFloorBlocks += actualLayerCounts.get(y) || 0;
    }
    assert.equal(fl.blockCount, expectedFloorBlocks, `${id}: floor ${fl.id} blockCount matches layers ${fl.yFrom}..${fl.yTo}`);
    assert.ok(fl.planY >= fl.yFrom && fl.planY <= fl.yTo, `${id}: floor ${fl.id} planY inside range`);
  }

  summary.push({
    id: bp.id,
    dimensions: bp.dimensionsLabel,
    blocks: bp.totalBlocks,
    materials: bp.materials.length,
    stages: bp.stages.length,
    sections: bp.sections.length,
    floors: bp.floors.length,
    chunks: chunks.length
  });
}

// Explicit dimensional & interior-walkability checks for flagship Black Cliff Citadel
const castle = getCompiledBlueprint("asymmetric-castle");
assert.deepEqual(castle.dimensions, { x: 128, y: 56, z: 96 }, "Castle matches exact 128x56x96 target footprint");
assert.ok(castle.totalBlocks >= 60000, "Castle is a true large-scale multi-section structure");
assert.ok(castle.sections.length >= 8, "Castle exposes >= 8 independent architectural sections");
assert.ok(castle.interiorLocations.length >= 8, "Castle exposes >= 8 walkable interior locations");

// Invariant 11: Every interior teleport point has solid floor underneath and 2 blocks of open headroom (feet + head)
const castleOccupied = new Set();
for (let i = 0; i < castle.geometry.count; i++) {
  castleOccupied.add(`${castle.geometry.xs[i]},${castle.geometry.ys[i]},${castle.geometry.zs[i]}`);
}
for (const loc of castle.interiorLocations) {
  const bx = Math.floor(loc.x);
  const by = Math.floor(loc.y);
  const bz = Math.floor(loc.z);
  assert.ok(
    castleOccupied.has(`${bx},${by - 1},${bz}`),
    `Interior location "${loc.id}" (${bx},${by},${bz}) has solid floor block at Y=${by - 1}`
  );
  assert.ok(
    !castleOccupied.has(`${bx},${by},${bz}`),
    `Interior location "${loc.id}" (${bx},${by},${bz}) feet cell is open air`
  );
  assert.ok(
    !castleOccupied.has(`${bx},${by + 1},${bz}`),
    `Interior location "${loc.id}" (${bx},${by},${bz}) head cell is open air`
  );
}

const manor = getCompiledBlueprint("asymmetric-manor");
assert.deepEqual(manor.dimensions, { x: 27, y: 13, z: 19 }, "Asymmetric Manor matches exact 27x13x19 target dimensions");
// Verify manor is genuinely non-rectangular at ground floor (Y=0)
const manorY0 = extractTopPlan(manor, 0);
assert.ok(
  manorY0.cells.length < manor.dimensions.x * manor.dimensions.z * 0.78,
  "Asymmetric Manor footprint is genuinely non-rectangular (not a plain filled box)"
);

// Invariant 10: Determinism check — re-running every generator produces identical geometry & manifests
const deterministicGenerators = [
  ["asymmetric-castle", generateCastleBlueprint],
  ["asymmetric-manor", generateManorBlueprint],
  ["cliff-fortress", generateCliffFortressBlueprint],
  ["gothic-cathedral", generateCathedralBlueprint],
  ["sky-archipelago", generateSkyArchipelagoBlueprint]
];

for (const [id, generator] of deterministicGenerators) {
  const runA = generator();
  const runB = generator();
  assert.equal(runA.totalBlocks, runB.totalBlocks, `${id}: deterministic block count`);
  assert.deepEqual(runA.dimensions, runB.dimensions, `${id}: deterministic dimensions`);
  assert.deepEqual(runA.materials, runB.materials, `${id}: deterministic material manifest`);
  assert.deepEqual(runA.geometry.xs, runB.geometry.xs, `${id}: deterministic X array`);
  assert.deepEqual(runA.geometry.ys, runB.geometry.ys, `${id}: deterministic Y array`);
  assert.deepEqual(runA.geometry.zs, runB.geometry.zs, `${id}: deterministic Z array`);
  assert.deepEqual(runA.geometry.materialIdx, runB.geometry.materialIdx, `${id}: deterministic materialIdx array`);
  assert.deepEqual(runA.geometry.stageIdx, runB.geometry.stageIdx, `${id}: deterministic stageIdx array`);
}

for (const classicId of ["forest-cabin", "watchtower", "modern-villa"]) {
  assert.deepEqual(createBuildBlocks(classicId), createBuildBlocks(classicId), `${classicId}: classic generator deterministic`);
}

console.log("Craftix blueprint precision verification passed (all 10 invariants):");
console.table(summary);
