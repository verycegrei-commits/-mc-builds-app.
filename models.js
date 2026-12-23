const materialNames = new Set([
  "cobblestone", "stone_bricks", "stone_brick_stairs", "oak_log", "oak_planks",
  "spruce_planks", "spruce_stairs", "glass", "glass_pane", "red_wool",
  "white_concrete", "quartz", "quartz_stairs", "dark_oak_planks",
  "oak_door_bottom", "oak_door_top", "lantern", "ladder",
  "crafting_table", "furnace", "chest"
]);

function createBuilder() {
  const blocks = new Map();

  function put(x, y, z, material, options = {}) {
    const key = x + "," + y + "," + z + "," + material + "," +
      (options.size || [0.96, 0.96, 0.96]).join(",") + "," +
      (options.offset || [0, 0, 0]).join(",");
    blocks.set(key, {
      x, y, z, material, layer: y + 1,
      size: options.size || [0.96, 0.96, 0.96],
      offset: options.offset || [0, 0, 0]
    });
  }

  function fill(x1, x2, y, z1, z2, material) {
    for (let x = x1; x <= x2; x++) {
      for (let z = z1; z <= z2; z++) put(x, y, z, material);
    }
  }

  function doorZ(x, z, bottomY, material = "oak_door") {
    put(x, bottomY, z, material + "_bottom", { size: [0.88, 0.98, 0.075] });
    put(x, bottomY + 1, z, material + "_top", { size: [0.88, 0.98, 0.075] });
  }

  function paneZ(x, y, z, width = 0.88, height = 0.88) {
    put(x, y, z, "glass_pane", { size: [width, height, 0.055] });
  }

  function paneX(x, y, z, width = 0.88, height = 0.88) {
    put(x, y, z, "glass_pane", { size: [0.055, height, width] });
  }

  return { put, fill, doorZ, paneZ, paneX, finish: () => Array.from(blocks.values()) };
}

function forestCabin() {
  const b = createBuilder();

  // Stone foundation and a complete timber floor.
  b.fill(-4, 4, 0, -4, 4, "cobblestone");
  b.fill(-3, 3, 1, -3, 3, "oak_planks");

  // Front and rear walls. The openings are intentional and are filled with
  // separate, thin door and glass-pane geometry below.
  for (let y = 1; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) {
      if (!(x === 0 && y <= 2)) b.put(x, y, 3, "oak_planks");
      if (!(x === -2 || x === 2) || y !== 2) b.put(x, y, -3, "oak_planks");
    }
    for (let z = -2; z <= 2; z++) {
      if (!(z === 0 && y === 2)) {
        b.put(-3, y, z, "oak_planks");
        b.put(3, y, z, "oak_planks");
      }
    }
  }

  // Heavy corner posts and lintels.
  for (const x of [-3, 3]) {
    for (const z of [-3, 3]) {
      for (let y = 1; y <= 4; y++) b.put(x, y, z, "oak_log");
    }
  }
  for (let x = -2; x <= 2; x++) {
    b.put(x, 3, 3, "oak_log");
    b.put(x, 3, -3, "oak_log");
  }

  // Framed front windows and a proper two-block entrance door.
  b.doorZ(0, 3, 1);
  for (const x of [-2, 2]) {
    b.paneZ(x, 2, 3);
    b.put(x, 1, 3, "oak_planks", { size: [0.98, 0.12, 0.06], offset: [0, -0.42, 0] });
    b.put(x, 3, 3, "oak_planks", { size: [0.98, 0.12, 0.06], offset: [0, 0.42, 0] });
  }
  b.paneZ(0, 2, -3);
  b.paneX(-3, 2, 0);
  b.paneX(3, 2, 0);

  // Stepped spruce gable roof, with overhang and a raised ridge.
  for (let z = -4; z <= 4; z++) {
    const roofY = 4 + Math.max(0, 2 - Math.floor(Math.abs(z) / 2));
    for (let x = -4; x <= 4; x++) b.put(x, roofY, z, "spruce_planks");
  }
  for (let x = -4; x <= 4; x++) b.put(x, 6, 0, "spruce_stairs", { size: [0.98, 0.5, 0.98], offset: [0, 0.25, 0] });

  // Furnished interior: bed, storage, crafting and warm ceiling lights.
  b.put(-2, 1, -2, "red_wool");
  b.put(-1, 1, -2, "red_wool");
  b.put(2, 1, -2, "chest");
  b.put(1, 1, -2, "crafting_table");
  b.put(2, 1, -1, "furnace");
  b.put(0, 3, 0, "lantern", { size: [0.34, 0.52, 0.34] });
  return b.finish();
}

function watchtower() {
  const b = createBuilder();
  b.fill(-3, 3, 0, -3, 3, "stone_bricks");
  b.fill(-2, 2, 1, -2, 2, "stone_bricks");

  // Thick stone walls with a real entrance opening.
  for (let y = 1; y <= 6; y++) {
    for (let p = -2; p <= 2; p++) {
      if (!(p === 0 && y <= 2)) b.put(p, y, 2, "stone_bricks");
      b.put(p, y, -2, "stone_bricks");
      b.put(-2, y, p, "stone_bricks");
      b.put(2, y, p, "stone_bricks");
    }
    for (const x of [-2, 2]) {
      for (const z of [-2, 2]) b.put(x, y, z, "oak_log");
    }
  }
  b.doorZ(0, 2, 1);

  // Narrow arrow slits on all sides, backed with glass panes.
  for (const y of [3, 5]) {
    b.paneZ(0, y, 2, 0.22, 0.68);
    b.paneZ(0, y, -2, 0.22, 0.68);
    b.paneX(2, y, 0, 0.22, 0.68);
    b.paneX(-2, y, 0, 0.22, 0.68);
  }

  // Upper timber lookout, parapet and crenellations.
  b.fill(-2, 2, 6, -2, 2, "dark_oak_planks");
  for (let y = 7; y <= 8; y++) {
    for (let p = -2; p <= 2; p++) {
      b.put(p, y, -2, p === 0 && y === 7 ? "glass_pane" : "stone_bricks",
        p === 0 && y === 7 ? { size: [0.24, 0.72, 0.05] } : {});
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
  b.put(-1, 7, 0, "lantern", { size: [0.34, 0.52, 0.34] });
  b.put(1, 7, 0, "lantern", { size: [0.34, 0.52, 0.34] });
  for (let y = 1; y <= 5; y++) b.put(1, y, 1, "ladder", { size: [0.055, 0.94, 0.72], offset: [0, 0, 0.42] });
  return b.finish();
}

function modernVilla() {
  const b = createBuilder();

  // Full footprint and interior floor.
  b.fill(-5, 5, 0, -4, 4, "quartz");
  b.fill(-4, 4, 1, -3, 3, "dark_oak_planks");

  // Ground-floor side walls and rear facade.
  for (let y = 1; y <= 3; y++) {
    for (let z = -3; z <= 3; z++) {
      b.put(-5, y, z, "white_concrete");
      b.put(5, y, z, "white_concrete");
    }
    for (let x = -5; x <= 5; x++) b.put(x, y, -4, "white_concrete");
  }

  // Open, glazed front facade with a separate entrance and narrow mullions.
  for (let y = 1; y <= 3; y++) {
    for (let x = -5; x <= 5; x++) {
      if (x === -5 || x === 5 || x === -1 || x === 1 || y === 3) {
        b.put(x, y, 4, "white_concrete");
      } else if (x === 0 && y <= 2) {
        // Door opening.
      } else {
        b.paneZ(x, y, 4, 0.96, 0.96);
      }
    }
  }
  b.doorZ(0, 4, 1);

  // White concrete framing and broad quartz lintels.
  b.fill(-5, 5, 4, -4, 4, "quartz");
  for (const x of [-5, -1, 1, 5]) {
    b.put(x, 3, 4, "white_concrete");
  }
  for (const z of [-2, 0, 2]) {
    b.paneX(-5, 2, z, 0.92, 0.86);
    b.paneX(5, 2, z, 0.92, 0.86);
  }

  // Upper floor shifted to create a cantilevered modern silhouette.
  b.fill(-1, 5, 4, -3, 3, "white_concrete");
  b.fill(0, 5, 5, -2, 2, "dark_oak_planks");
  for (let y = 5; y <= 6; y++) {
    for (let x = -1; x <= 5; x++) {
      if (x === -1 || x === 5 || y === 6) {
        b.put(x, y, -3, "white_concrete");
        b.put(x, y, 3, "white_concrete");
      } else {
        b.paneZ(x, y, -3);
        b.paneZ(x, y, 3);
      }
    }
    for (let z = -2; z <= 2; z++) {
      b.put(-1, y, z, "white_concrete");
      b.put(5, y, z, "white_concrete");
    }
  }

  // Upper-level balcony doors, terrace and glass balustrade.
  b.put(2, 5, -3, "white_concrete");
  b.put(3, 5, -3, "white_concrete");
  b.put(2, 5, 3, "white_concrete");
  b.fill(-2, 6, 7, -4, 4, "quartz");
  for (let x = 1; x <= 4; x++) b.put(x, 5, 4, "glass_pane", { size: [0.92, 0.88, 0.055] });
  for (let z = 1; z <= 3; z++) b.put(5, 5, z, "glass_pane", { size: [0.055, 0.88, 0.92] });

  // Exterior steps, patio, lighting and landscaping accents.
  b.fill(-1, 1, 0, 5, 6, "quartz");
  b.put(-4, 1, 3, "lantern", { size: [0.34, 0.52, 0.34] });
  b.put(4, 1, 3, "lantern", { size: [0.34, 0.52, 0.34] });
  b.put(-4, 1, -3, "red_wool", { size: [0.72, 0.72, 0.72] });
  b.put(4, 1, -3, "red_wool", { size: [0.72, 0.72, 0.72] });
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
    if (!Array.isArray(block.size) || block.size.length !== 3 ||
        !block.size.every((value) => Number.isFinite(value) && value > 0 && value <= 1)) {
      throw new Error("Invalid block dimensions for " + block.material);
    }
    if (!Array.isArray(block.offset) || block.offset.length !== 3 ||
        !block.offset.every(Number.isFinite)) {
      throw new Error("Invalid block offset for " + block.material);
    }
  }
  return blocks;
}

export const BUILD_MODEL_IDS = Object.freeze(["forest-cabin", "watchtower", "modern-villa"]);
