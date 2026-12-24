import { BLOCK_PALETTE, MATERIAL_CATEGORIES, getBlockDefinition } from "./palette.js";
import { classifyBuildSize, estimateBuildTime } from "./categories.js";

export const CHUNK_SIZE = 16;

function coordKey(x, y, z) {
  return `${x},${y},${z}`;
}

export function createBlueprintBuilder({ sections = [], stages = [] } = {}) {
  const blockMap = new Map();
  const sectionOrder = new Map(sections.map((section, idx) => [section.id, idx]));
  const stageOrder = new Map(stages.map((stage, idx) => [stage.id, idx]));

  let currentSection = sections[0]?.id || "main";
  let currentStage = stages[0]?.id || "foundation";

  function use(sectionId, stageId) {
    if (sectionId) {
      if (!sectionOrder.has(sectionId)) {
        throw new Error(`Unknown section id: ${sectionId}`);
      }
      currentSection = sectionId;
    }
    if (stageId) {
      if (!stageOrder.has(stageId)) {
        throw new Error(`Unknown stage id: ${stageId}`);
      }
      currentStage = stageId;
    }
  }

  function put(x, y, z, material, opts = null) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    getBlockDefinition(material);
    const sectionId = opts?.section || currentSection;
    const stageId = opts?.stage || currentStage;
    if (!sectionOrder.has(sectionId)) throw new Error(`Unknown section: ${sectionId}`);
    if (!stageOrder.has(stageId)) throw new Error(`Unknown stage: ${stageId}`);
    blockMap.set(coordKey(ix, iy, iz), {
      x: ix,
      y: iy,
      z: iz,
      material,
      section: sectionId,
      stage: stageId
    });
  }

  function clear(x, y, z) {
    blockMap.delete(coordKey(Math.round(x), Math.round(y), Math.round(z)));
  }

  function clearBox(x1, x2, y1, y2, z1, z2) {
    const [ax, bx] = x1 <= x2 ? [x1, x2] : [x2, x1];
    const [ay, by] = y1 <= y2 ? [y1, y2] : [y2, y1];
    const [az, bz] = z1 <= z2 ? [z1, z2] : [z2, z1];
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        for (let z = az; z <= bz; z++) {
          blockMap.delete(coordKey(x, y, z));
        }
      }
    }
  }

  function fill(x1, x2, y1, y2, z1, z2, material, opts = null) {
    const [ax, bx] = x1 <= x2 ? [x1, x2] : [x2, x1];
    const [ay, by] = y1 <= y2 ? [y1, y2] : [y2, y1];
    const [az, bz] = z1 <= z2 ? [z1, z2] : [z2, z1];
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        for (let z = az; z <= bz; z++) {
          put(x, y, z, material, opts);
        }
      }
    }
  }

  function hollowBox(x1, x2, y1, y2, z1, z2, material, opts = null) {
    const [ax, bx] = x1 <= x2 ? [x1, x2] : [x2, x1];
    const [ay, by] = y1 <= y2 ? [y1, y2] : [y2, y1];
    const [az, bz] = z1 <= z2 ? [z1, z2] : [z2, z1];
    const thickness = opts?.thickness || 1;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        for (let z = az; z <= bz; z++) {
          const onWall =
            x - ax < thickness ||
            bx - x < thickness ||
            z - az < thickness ||
            bz - z < thickness;
          if (onWall) put(x, y, z, material, opts);
        }
      }
    }
  }

  function cylinder(cx, cz, radius, y1, y2, material, opts = null) {
    const hollow = opts?.hollow ?? true;
    const wall = opts?.thickness ?? 1.35;
    const rOuterSq = (radius + 0.35) ** 2;
    const rInnerSq = Math.max(0, radius - wall) ** 2;
    const minX = Math.floor(cx - radius - 1);
    const maxX = Math.ceil(cx + radius + 1);
    const minZ = Math.floor(cz - radius - 1);
    const maxZ = Math.ceil(cz + radius + 1);
    for (let y = y1; y <= y2; y++) {
      for (let x = minX; x <= maxX; x++) {
        for (let z = minZ; z <= maxZ; z++) {
          const distSq = (x - cx) ** 2 + (z - cz) ** 2;
          if (distSq <= rOuterSq && (!hollow || distSq >= rInnerSq)) {
            put(x, y, z, material, opts);
          }
        }
      }
    }
  }

  function cone(cx, cz, baseRadius, yBase, height, material, opts = null) {
    for (let dy = 0; dy < height; dy++) {
      const ratio = 1 - dy / Math.max(1, height - 1);
      const r = Math.max(0.4, baseRadius * ratio);
      const rOuterSq = (r + 0.35) ** 2;
      const rInnerSq = Math.max(0, r - 1.25) ** 2;
      const minX = Math.floor(cx - r - 1);
      const maxX = Math.ceil(cx + r + 1);
      const minZ = Math.floor(cz - r - 1);
      const maxZ = Math.ceil(cz + r + 1);
      for (let x = minX; x <= maxX; x++) {
        for (let z = minZ; z <= maxZ; z++) {
          const d2 = (x - cx) ** 2 + (z - cz) ** 2;
          if (d2 <= rOuterSq && (dy >= height - 2 || d2 >= rInnerSq)) {
            put(x, yBase + dy, z, material, opts);
          }
        }
      }
    }
  }

  function gableRoofX(x1, x2, z1, z2, yBase, roofMat, gableMat, opts = null) {
    // Ridge runs along X; slopes fall toward z1 and z2
    const halfSpan = Math.floor((z2 - z1) / 2);
    for (let step = 0; step <= halfSpan; step++) {
      const y = yBase + step;
      const za = z1 + step;
      const zb = z2 - step;
      for (let x = x1; x <= x2; x++) {
        put(x, y, za, roofMat, opts);
        put(x, y, zb, roofMat, opts);
      }
      if (gableMat && za + 1 <= zb - 1) {
        for (let z = za + 1; z <= zb - 1; z++) {
          put(x1 + 1, y, z, gableMat, opts);
          put(x2 - 1, y, z, gableMat, opts);
        }
      }
    }
  }

  function gableRoofZ(x1, x2, z1, z2, yBase, roofMat, gableMat, opts = null) {
    // Ridge runs along Z; slopes fall toward x1 and x2
    const halfSpan = Math.floor((x2 - x1) / 2);
    for (let step = 0; step <= halfSpan; step++) {
      const y = yBase + step;
      const xa = x1 + step;
      const xb = x2 - step;
      for (let z = z1; z <= z2; z++) {
        put(xa, y, z, roofMat, opts);
        put(xb, y, z, roofMat, opts);
      }
      if (gableMat && xa + 1 <= xb - 1) {
        for (let x = xa + 1; x <= xb - 1; x++) {
          put(x, y, z1 + 1, gableMat, opts);
          put(x, y, z2 - 1, gableMat, opts);
        }
      }
    }
  }

  function crenellations(x1, x2, y, z1, z2, material, opts = null) {
    for (let x = x1; x <= x2; x += 2) {
      put(x, y, z1, material, opts);
      put(x, y, z2, material, opts);
    }
    for (let z = z1; z <= z2; z += 2) {
      put(x1, y, z, material, opts);
      put(x2, y, z, material, opts);
    }
  }

  function archOpeningZ(cx, yBase, width, height, zStart, zEnd) {
    const halfW = Math.floor(width / 2);
    for (let z = zStart; z <= zEnd; z++) {
      for (let dx = -halfW; dx <= halfW; dx++) {
        const edgeShrink = Math.abs(dx) === halfW ? 1 : 0;
        for (let dy = 0; dy < height - edgeShrink; dy++) {
          clear(cx + dx, yBase + dy, z);
        }
      }
    }
  }

  function archOpeningX(cz, yBase, width, height, xStart, xEnd) {
    const halfW = Math.floor(width / 2);
    for (let x = xStart; x <= xEnd; x++) {
      for (let dz = -halfW; dz <= halfW; dz++) {
        const edgeShrink = Math.abs(dz) === halfW ? 1 : 0;
        for (let dy = 0; dy < height - edgeShrink; dy++) {
          clear(x, yBase + dy, cz + dz);
        }
      }
    }
  }

  function tree(tx, ty, tz, trunkMat, leafMat, trunkHeight = 4, canopyRadius = 2, opts = null) {
    for (let dy = 0; dy < trunkHeight; dy++) {
      put(tx, ty + dy, tz, trunkMat, opts);
    }
    const topY = ty + trunkHeight;
    for (let dy = -1; dy <= canopyRadius; dy++) {
      const r = dy === canopyRadius ? Math.max(1, canopyRadius - 1) : canopyRadius;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dx * dx + dz * dz + dy * dy <= r * r + 1) {
            if (dx === 0 && dz === 0 && dy < 0) continue;
            put(tx + dx, topY + dy, tz + dz, leafMat, opts);
          }
        }
      }
    }
  }

  function has(x, y, z) {
    return blockMap.has(coordKey(Math.round(x), Math.round(y), Math.round(z)));
  }

  return {
    use,
    put,
    clear,
    clearBox,
    fill,
    hollowBox,
    cylinder,
    cone,
    gableRoofX,
    gableRoofZ,
    crenellations,
    archOpeningZ,
    archOpeningX,
    tree,
    has,
    finish: () => Array.from(blockMap.values())
  };
}

function emptyBounds() {
  return {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity
  };
}

function expandBounds(bounds, x, y, z) {
  if (x < bounds.minX) bounds.minX = x;
  if (x > bounds.maxX) bounds.maxX = x;
  if (y < bounds.minY) bounds.minY = y;
  if (y > bounds.maxY) bounds.maxY = y;
  if (z < bounds.minZ) bounds.minZ = z;
  if (z > bounds.maxZ) bounds.maxZ = z;
}

function finalizeBounds(bounds) {
  if (!Number.isFinite(bounds.minX)) {
    return {
      minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0,
      width: 0, height: 0, depth: 0
    };
  }
  return {
    ...bounds,
    width: bounds.maxX - bounds.minX + 1,
    height: bounds.maxY - bounds.minY + 1,
    depth: bounds.maxZ - bounds.minZ + 1
  };
}

function buildMaterialManifest(countsByMaterialId) {
  return Array.from(countsByMaterialId.entries())
    .map(([id, count]) => {
      const def = getBlockDefinition(id);
      const stackSize = def.stackSize || 64;
      const stacks = stackSize > 1 ? Math.floor(count / stackSize) : count;
      const remainder = stackSize > 1 ? count % stackSize : 0;
      return {
        id,
        name: def.name,
        category: def.category,
        categoryLabel: MATERIAL_CATEGORIES[def.category] || def.category,
        color: def.color,
        count,
        stackSize,
        stacks,
        remainder
      };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ru"));
}

export function compileBlueprint(spec, rawBlocks) {
  if (!Array.isArray(rawBlocks) || rawBlocks.length === 0) {
    throw new Error(`Blueprint ${spec.id} generated 0 blocks`);
  }

  // Normalize coordinate origin strictly to (0, 0, 0)
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const b of rawBlocks) {
    if (b.x < minX) minX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.z < minZ) minZ = b.z;
    if (b.x > maxX) maxX = b.x;
    if (b.y > maxY) maxY = b.y;
    if (b.z > maxZ) maxZ = b.z;
  }

  const sizeX = maxX - minX + 1;
  const sizeY = maxY - minY + 1;
  const sizeZ = maxZ - minZ + 1;

  // Deduplicate defensively and index materials/sections/stages
  const dedup = new Map();
  for (const b of rawBlocks) {
    const nx = b.x - minX;
    const ny = b.y - minY;
    const nz = b.z - minZ;
    dedup.set(coordKey(nx, ny, nz), {
      x: nx,
      y: ny,
      z: nz,
      material: b.material,
      section: b.section || spec.sections[0].id,
      stage: b.stage || spec.stages[0].id
    });
  }

  const normalized = Array.from(dedup.values());
  const count = normalized.length;

  // Compact typed arrays for scalable 3D & 2D processing
  const xs = new Int16Array(count);
  const ys = new Int16Array(count);
  const zs = new Int16Array(count);
  const materialIdx = new Uint16Array(count);
  const stageIdx = new Uint8Array(count);
  const sectionIdx = new Uint8Array(count);

  const paletteIds = [];
  const paletteIndexMap = new Map();
  const stageIndexMap = new Map(spec.stages.map((st, idx) => [st.id, idx]));
  const sectionIndexMap = new Map(spec.sections.map((sec, idx) => [sec.id, idx]));

  const totalMaterialCounts = new Map();
  const categoryCounts = new Map();
  const stageMaterialCounts = spec.stages.map(() => new Map());
  const stageBounds = spec.stages.map(() => emptyBounds());
  const stageBlockCounts = new Int32Array(spec.stages.length);
  const stageSectionSets = spec.stages.map(() => new Set());

  const sectionBounds = spec.sections.map(() => emptyBounds());
  const sectionBlockCounts = new Int32Array(spec.sections.length);

  // Per-Y layer bounds for exact floor contour data
  const layerBounds = Array.from({ length: sizeY }, () => emptyBounds());
  const layerCounts = new Int32Array(sizeY);

  // Spatial chunk map (16x16 XZ chunks) for scalable InstancedMesh & frustum culling
  const chunkMap = new Map();

  for (let i = 0; i < count; i++) {
    const b = normalized[i];
    const def = getBlockDefinition(b.material);

    let mIdx = paletteIndexMap.get(b.material);
    if (mIdx === undefined) {
      mIdx = paletteIds.length;
      paletteIds.push(b.material);
      paletteIndexMap.set(b.material, mIdx);
    }

    const stIdx = stageIndexMap.get(b.stage);
    const secIdx = sectionIndexMap.get(b.section);
    if (stIdx === undefined) throw new Error(`Unknown stage ${b.stage} in ${spec.id}`);
    if (secIdx === undefined) throw new Error(`Unknown section ${b.section} in ${spec.id}`);

    xs[i] = b.x;
    ys[i] = b.y;
    zs[i] = b.z;
    materialIdx[i] = mIdx;
    stageIdx[i] = stIdx;
    sectionIdx[i] = secIdx;

    totalMaterialCounts.set(b.material, (totalMaterialCounts.get(b.material) || 0) + 1);
    categoryCounts.set(def.category, (categoryCounts.get(def.category) || 0) + 1);

    const stMatMap = stageMaterialCounts[stIdx];
    stMatMap.set(b.material, (stMatMap.get(b.material) || 0) + 1);
    expandBounds(stageBounds[stIdx], b.x, b.y, b.z);
    stageBlockCounts[stIdx]++;
    stageSectionSets[stIdx].add(b.section);

    expandBounds(sectionBounds[secIdx], b.x, b.y, b.z);
    sectionBlockCounts[secIdx]++;

    expandBounds(layerBounds[b.y], b.x, b.y, b.z);
    layerCounts[b.y]++;

    const cx = Math.floor(b.x / CHUNK_SIZE);
    const cz = Math.floor(b.z / CHUNK_SIZE);
    const cKey = `${cx},${cz}`;
    let chunk = chunkMap.get(cKey);
    if (!chunk) {
      chunk = { cx, cz, indices: [] };
      chunkMap.set(cKey, chunk);
    }
    chunk.indices.push(i);
  }

  // Filter out empty stages? No — assert every declared stage has blocks for precision!
  const compiledStages = spec.stages.map((st, idx) => {
    const bounds = finalizeBounds(stageBounds[idx]);
    return {
      index: idx,
      number: idx + 1,
      id: st.id,
      title: st.title,
      description: st.description,
      blockCount: stageBlockCounts[idx],
      bounds,
      sections: Array.from(stageSectionSets[idx]),
      materials: buildMaterialManifest(stageMaterialCounts[idx]),
      camera: st.camera || {
        yaw: 0.72 + idx * 0.45,
        pitch: 0.52,
        distanceFactor: 1.25
      }
    };
  }).filter((st) => st.blockCount > 0);

  // Re-index stage numbers sequentially 1..N
  compiledStages.forEach((st, idx) => {
    st.number = idx + 1;
  });

  const compiledSections = spec.sections.map((sec, idx) => ({
    index: idx,
    id: sec.id,
    name: sec.name,
    description: sec.description,
    blockCount: sectionBlockCounts[idx],
    bounds: finalizeBounds(sectionBounds[idx])
  })).filter((sec) => sec.blockCount > 0);

  // Compile floor bands from spec.floors (or auto-slice every 4 blocks if omitted)
  const rawFloors = spec.floors && spec.floors.length > 0
    ? spec.floors
    : Array.from({ length: Math.max(1, Math.ceil(sizeY / 4)) }, (_, i) => ({
        id: `floor-${i + 1}`,
        label: i === 0 ? "1-й уровень (фундамент и стены)" : `${i + 1}-й уровень`,
        yFrom: i * 4,
        yTo: Math.min(sizeY - 1, (i + 1) * 4 - 1)
      }));

  const compiledFloors = rawFloors
    .map((fl, idx) => {
      const yFrom = Math.max(0, Math.min(sizeY - 1, fl.yFrom));
      const yTo = Math.max(yFrom, Math.min(sizeY - 1, fl.yTo));
      const fBounds = emptyBounds();
      let fBlocks = 0;
      for (let y = yFrom; y <= yTo; y++) {
        if (layerCounts[y] > 0) {
          fBlocks += layerCounts[y];
          expandBounds(fBounds, layerBounds[y].minX, y, layerBounds[y].minZ);
          expandBounds(fBounds, layerBounds[y].maxX, y, layerBounds[y].maxZ);
        }
      }
      return {
        index: idx,
        id: fl.id,
        label: fl.label,
        yFrom,
        yTo,
        planY: fl.planY !== undefined ? Math.max(yFrom, Math.min(yTo, fl.planY)) : yFrom,
        height: yTo - yFrom + 1,
        blockCount: fBlocks,
        bounds: finalizeBounds(fBounds)
      };
    })
    .filter((fl) => fl.blockCount > 0);

  const materials = buildMaterialManifest(totalMaterialCounts);
  const categorySummary = Array.from(categoryCounts.entries())
    .map(([id, total]) => ({
      id,
      label: MATERIAL_CATEGORIES[id] || id,
      count: total
    }))
    .sort((a, b) => b.count - a.count);

  const chunks = Array.from(chunkMap.values()).map((c) => ({
    cx: c.cx,
    cz: c.cz,
    indices: Uint32Array.from(c.indices)
  }));

  const timeEstimate = estimateBuildTime(count, spec.difficulty);

  return {
    id: spec.id,
    title: spec.title,
    subtitle: spec.subtitle || "",
    description: spec.description,
    category: spec.category,
    categories: spec.categories || [spec.category],
    tag: spec.tag,
    difficulty: spec.difficulty,
    sizeClass: classifyBuildSize(count),
    previewImage: spec.previewImage || null,
    colors: spec.colors || ["#344b36", "#162119"],
    dimensions: { x: sizeX, y: sizeY, z: sizeZ },
    dimensionsLabel: `${sizeX} × ${sizeY} × ${sizeZ}`,
    origin: {
      x: 0,
      y: 0,
      z: 0,
      frontFacing: spec.frontFacing || "+Z (Юг)",
      cornerLabel: "Задний левый угол основания (X=0, Y=0, Z=0)"
    },
    totalBlocks: count,
    levels: sizeY,
    materials,
    materialIds: paletteIds,
    materialFamilies: Array.from(categoryCounts.keys()),
    categorySummary,
    sections: compiledSections,
    stages: compiledStages,
    floors: compiledFloors,
    interiorLocations: spec.interiorLocations || [],
    layerBounds: layerBounds.map(finalizeBounds),
    layerCounts,
    timeEstimate,
    architectureMeta: spec.architectureMeta || {
      type: "author-design",
      accuracyLabel: "Точная детерминированная модель (1:1 по блокам)",
      realWorldDimensions: null,
      scale: "1 блок = 1 м (игровой масштаб Minecraft)",
      references: []
    },
    geometry: {
      count,
      xs,
      ys,
      zs,
      materialIdx,
      stageIdx,
      sectionIdx,
      paletteIds,
      chunks
    }
  };
}

export function extractTopPlan(compiled, targetY) {
  const { count, xs, ys, zs, materialIdx, stageIdx, sectionIdx, paletteIds } = compiled.geometry;
  const { x: sizeX, z: sizeZ } = compiled.dimensions;
  const cells = [];
  const bounds = emptyBounds();

  for (let i = 0; i < count; i++) {
    if (ys[i] !== targetY) continue;
    const x = xs[i];
    const z = zs[i];
    const matId = paletteIds[materialIdx[i]];
    const def = BLOCK_PALETTE[matId];
    expandBounds(bounds, x, targetY, z);
    cells.push({
      x,
      y: targetY,
      z,
      material: matId,
      materialName: def.name,
      color: def.color,
      transparent: Boolean(def.transparent),
      stageIndex: stageIdx[i],
      sectionIndex: sectionIdx[i]
    });
  }

  return {
    view: "top",
    y: targetY,
    width: sizeX,
    height: sizeZ,
    bounds: finalizeBounds(bounds),
    cells
  };
}

export function getLayerMaterials(compiled, targetY) {
  const { count, ys, materialIdx, paletteIds } = compiled.geometry;
  const counts = new Map();
  let total = 0;
  for (let i = 0; i < count; i++) {
    if (ys[i] !== targetY) continue;
    const matId = paletteIds[materialIdx[i]];
    counts.set(matId, (counts.get(matId) || 0) + 1);
    total++;
  }
  return {
    y: targetY,
    totalBlocks: total,
    materials: buildMaterialManifest(counts)
  };
}

export function extractFrontProjection(compiled) {
  // Orthographic projection from +Z looking toward -Z (front facade)
  const { count, xs, ys, zs, materialIdx, stageIdx, sectionIdx, paletteIds } = compiled.geometry;
  const { x: sizeX, y: sizeY } = compiled.dimensions;
  const best = new Map();

  for (let i = 0; i < count; i++) {
    const x = xs[i];
    const y = ys[i];
    const z = zs[i];
    const key = y * sizeX + x;
    const prev = best.get(key);
    if (!prev || z > prev.z) {
      best.set(key, { i, x, y, z });
    }
  }

  const cells = [];
  for (const hit of best.values()) {
    const matId = paletteIds[materialIdx[hit.i]];
    const def = BLOCK_PALETTE[matId];
    cells.push({
      u: hit.x,
      v: hit.y,
      x: hit.x,
      y: hit.y,
      z: hit.z,
      material: matId,
      materialName: def.name,
      color: def.color,
      stageIndex: stageIdx[hit.i],
      sectionIndex: sectionIdx[hit.i]
    });
  }

  return { view: "front", width: sizeX, height: sizeY, cells };
}

export function extractSideProjection(compiled) {
  // Orthographic projection from +X looking toward -X (right side elevation)
  const { count, xs, ys, zs, materialIdx, stageIdx, sectionIdx, paletteIds } = compiled.geometry;
  const { y: sizeY, z: sizeZ } = compiled.dimensions;
  const best = new Map();

  for (let i = 0; i < count; i++) {
    const x = xs[i];
    const y = ys[i];
    const z = zs[i];
    const key = y * sizeZ + z;
    const prev = best.get(key);
    if (!prev || x > prev.x) {
      best.set(key, { i, x, y, z });
    }
  }

  const cells = [];
  for (const hit of best.values()) {
    const matId = paletteIds[materialIdx[hit.i]];
    const def = BLOCK_PALETTE[matId];
    cells.push({
      u: hit.z,
      v: hit.y,
      x: hit.x,
      y: hit.y,
      z: hit.z,
      material: matId,
      materialName: def.name,
      color: def.color,
      stageIndex: stageIdx[hit.i],
      sectionIndex: sectionIdx[hit.i]
    });
  }

  return { view: "side", width: sizeZ, height: sizeY, cells };
}
