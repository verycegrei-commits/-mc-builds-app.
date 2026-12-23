const materialNames = new Set([
  "cobblestone", "stone_bricks", "oak_log", "oak_planks", "spruce_planks",
  "glass", "red_wool", "white_concrete", "quartz", "dark_oak_planks",
  "crafting_table", "furnace", "chest"
]);

function createBuilder() {
  const blocks = new Map();

  function put(x, y, z, material) {
    const key = x + "," + y + "," + z;
    blocks.set(key, { x, y, z, material, layer: y + 1 });
  }

  function fill(x1, x2, y, z1, z2, material) {
    for (let x = x1; x <= x2; x++) {
      for (let z = z1; z <= z2; z++) put(x, y, z, material);
    }
  }

  return { put, fill, finish: () => Array.from(blocks.values()) };
}

function forestCabin() {
  const b = createBuilder();
  b.fill(-3, 3, 0, -3, 3, "cobblestone");

  for (let y = 1; y <= 3; y++) {
    for (let p = -3; p <= 3; p++) {
      for (const z of [-3, 3]) {
        if (z === 3 && p === 0 && y <= 2) continue;
        const isWindow = y === 2 && ((z === 3 && Math.abs(p) === 2) || (z === -3 && p === 0));
        b.put(p, y, z, isWindow ? "glass" : "oak_planks");
      }
      for (const x of [-3, 3]) {
        if (Math.abs(p) === 3) continue;
        const isWindow = y === 2 && p === 0;
        b.put(x, y, p, isWindow ? "glass" : "oak_planks");
      }
    }
  }

  for (const x of [-3, 3]) {
    for (const z of [-3, 3]) {
      for (let y = 1; y <= 4; y++) b.put(x, y, z, "oak_log");
    }
  }

  // Gabled spruce roof with overhang and a raised ridge.
  for (let z = -4; z <= 4; z++) {
    const y = 4 + (4 - Math.abs(z));
    for (let x = -4; x <= 4; x++) b.put(x, y, z, "spruce_planks");
  }
  for (let y = 4; y <= 6; y++) b.put(3, y, -2, "stone_bricks");

  // Compact interior: bed, storage chest, crafting table and furnace.
  b.put(-2, 1, -2, "red_wool");
  b.put(-1, 1, -2, "red_wool");
  b.put(2, 1, -2, "chest");
  b.put(1, 1, -2, "crafting_table");
  b.put(2, 1, -1, "furnace");

  return b.finish();
}

function watchtower() {
  const b = createBuilder();
  b.fill(-3, 3, 0, -3, 3, "stone_bricks");

  for (let y = 1; y <= 6; y++) {
    for (let p = -2; p <= 2; p++) {
      for (const edge of [-2, 2]) {
        b.put(p, y, edge, "stone_bricks");
        if (p !== -2 && p !== 2) b.put(edge, y, p, "stone_bricks");
      }
    }
    for (const x of [-2, 2]) {
      for (const z of [-2, 2]) b.put(x, y, z, "oak_log");
    }
  }

  // Narrow upper chamber, slit windows and an observation deck.
  b.fill(-2, 2, 6, -2, 2, "dark_oak_planks");
  for (let y = 7; y <= 8; y++) {
    for (let p = -2; p <= 2; p++) {
      b.put(p, y, -2, p === 0 && y === 7 ? "glass" : "stone_bricks");
      b.put(p, y, 2, "stone_bricks");
      b.put(-2, y, p, "stone_bricks");
      b.put(2, y, p, "stone_bricks");
    }
  }
  b.fill(-3, 3, 8, -3, 3, "stone_bricks");
  for (const x of [-3, -1, 1, 3]) {
    for (const z of [-3, 3]) b.put(x, 9, z, "stone_bricks");
  }
  for (const z of [-1, 1]) {
    for (const x of [-3, 3]) b.put(x, 9, z, "stone_bricks");
  }
  b.fill(-1, 1, 9, -1, 1, "spruce_planks");
  b.put(0, 10, 0, "spruce_planks");
  return b.finish();
}

function modernVilla() {
  const b = createBuilder();
  b.fill(-5, 5, 0, -4, 4, "quartz");

  // Ground floor: white concrete frame and a wide glazed garden facade.
  for (let y = 1; y <= 3; y++) {
    for (let x = -5; x <= 5; x++) {
      b.put(x, y, -4, "white_concrete");
      if (x === -5 || x === 5 || y === 1) b.put(x, y, 4, "white_concrete");
      else b.put(x, y, 4, "glass");
    }
    for (let z = -3; z <= 3; z++) {
      b.put(-5, y, z, "white_concrete");
      b.put(5, y, z, "white_concrete");
    }
  }
  b.fill(-4, 4, 1, -3, 3, "dark_oak_planks");
  b.fill(-4, 1, 4, -3, 3, "quartz");

  // Offset upper wing with a balcony and panoramic windows.
  b.fill(-1, 5, 4, -3, 3, "white_concrete");
  for (let y = 5; y <= 6; y++) {
    for (let x = -1; x <= 5; x++) {
      b.put(x, y, -3, "white_concrete");
      b.put(x, y, 3, y === 5 ? "white_concrete" : "glass");
    }
    for (let z = -2; z <= 2; z++) {
      b.put(-1, y, z, "white_concrete");
      b.put(5, y, z, "white_concrete");
    }
  }
  b.fill(-2, 6, 7, -4, 4, "quartz");
  b.fill(-5, -2, 4, 1, 3, "glass");
  b.fill(-5, -2, 5, 1, 3, "glass");
  return b.finish();
}

export function createBuildBlocks(id) {
  let blocks;
  if (id === "forest-cabin") blocks = forestCabin();
  else if (id === "watchtower") blocks = watchtower();
  else if (id === "modern-villa") blocks = modernVilla();
  else throw new Error("Unknown build model: " + id);

  for (const block of blocks) {
    if (!materialNames.has(block.material)) {
      throw new Error("Unknown block material: " + block.material);
    }
  }
  return blocks;
}

export const BUILD_MODEL_IDS = Object.freeze(["forest-cabin", "watchtower", "modern-villa"]);
