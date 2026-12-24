import { createBlueprintBuilder, compileBlueprint } from "../blueprint-core.js";

function rockBlock(x, y, z) {
  const h = Math.abs((x * 19 + y * 29 + z * 11) % 13);
  if (y < 6 && h < 5) return "cobbled_deepslate";
  if (h === 1 || h === 6) return "andesite";
  if (h === 3 && y < 14) return "cobblestone";
  if (h === 9 && y > 10) return "mossy_stone_bricks";
  return "stone";
}

export const CLIFF_FORTRESS_SPEC = {
  id: "cliff-fortress",
  title: "Крепость Железного Хребта",
  subtitle: "Многоуровневая крепость, встроенная в скальный массив",
  description: "Нестандартная горная цитадель, врезанная в отвесную скалу: подземные и скальные залы, два оборонительных яруса, перекинутый через ущелье арочный каменный мост, вынесенная дозорная башня на отдельном утёсе, хвойный лес и фонарные переходы.",
  category: "castle",
  categories: ["castle", "tower", "unusual", "complex"],
  tag: "КРЕПОСТЬ В СКАЛЕ",
  difficulty: "hard",
  previewImage: "./src/assets/images/preview_cliff_fortress_1798026717226.jpg",
  colors: ["#49525a", "#191e23"],
  frontFacing: "+Z (Юг — мост через ущелье и входной бастион)",
  architectureMeta: {
    type: "author-design",
    accuracyLabel: "Точная поблочная модель горной крепости",
    realWorldDimensions: null,
    scale: "1 блок = 1 м (масштаб Minecraft)",
    references: []
  },
  sections: [
    { id: "cliff-massif", name: "Скальный массив и утёс", description: "Ступенчатый горный рельеф с высеченными внутренними залами и ущельем." },
    { id: "vault-halls", name: "Встроенные скальные залы", description: "Подземная оружейная и два яруса помещений внутри горной породы." },
    { id: "upper-citadel", name: "Верхний бастион и цитадель", description: "Командный корпус, террасы и дозорная площадка на вершине хребта." },
    { id: "ravine-bridge", name: "Арочный мост через ущелье", description: "Высокий каменный мост с аркой и фонарями, ведущий к вынесенной башне." },
    { id: "outpost-tower", name: "Вынесенная башня на утёсе", description: "Отдельная сторожевая башня на западном пике за ущельем." },
    { id: "pine-decor", name: "Горные ели, окна и интерьер", description: "Остекление, мебель казарм, фонари, знамёна и хвойные деревья." }
  ],
  stages: [
    {
      id: "cf-cliff",
      title: "1. Формирование скального массива и ущелья",
      description: "Возведение восточного горного массива, западного утёса и расщелины между ними.",
      camera: { yaw: 0.8, pitch: 0.52, distanceFactor: 1.2 }
    },
    {
      id: "cf-vaults",
      title: "2. Внутренние и подземные залы в скале",
      description: "Пробивка сводчатых галерей, казарм и подземной оружейной внутри массива.",
      camera: { yaw: 0.2, pitch: 0.44, distanceFactor: 1.05 }
    },
    {
      id: "cf-bridge-tower",
      title: "3. Арочный мост и вынесенная башня",
      description: "Строительство высокой каменной арки через ущелье и башни на западном утёсе.",
      camera: { yaw: -0.65, pitch: 0.42, distanceFactor: 1.1 }
    },
    {
      id: "cf-citadel",
      title: "4. Верхние бастионы, террасы и крыши",
      description: "Оборонительные стены, командный дом на террасе и сланцевые кровли.",
      camera: { yaw: 0.55, pitch: 0.5, distanceFactor: 1.12 }
    },
    {
      id: "cf-details",
      title: "5. Окна, интерьеры, фонари и горные ели",
      description: "Заполнение интерьеров, установка тёплого освещения, решёток и высадка елей на уступах.",
      camera: { yaw: 0.68, pitch: 0.48, distanceFactor: 1.18 }
    }
  ],
  floors: [
    { id: "cf-fl-1", label: "Основание ущелья и подземный зал (Y 0–10)", yFrom: 0, yTo: 10, planY: 4 },
    { id: "cf-fl-2", label: "Уровень моста и главных ворот (Y 11–18)", yFrom: 11, yTo: 18, planY: 13 },
    { id: "cf-fl-3", label: "Средние скальные палаты и бастион (Y 19–26)", yFrom: 19, yTo: 26, planY: 20 },
    { id: "cf-fl-4", label: "Верхняя цитадель и пик (Y 27–35)", yFrom: 27, yTo: 35, planY: 28 }
  ]
};

export function generateCliffFortressBlueprint() {
  const b = createBlueprintBuilder({
    sections: CLIFF_FORTRESS_SPEC.sections,
    stages: CLIFF_FORTRESS_SPEC.stages
  });

  // Footprint: X 0..51 (52), Y 0..35 (36), Z 0..37 (38)

  // --- STAGE 1: Steep Eastern Mountain Massif + Western Pinnacle (hollow shell for lightness) ---
  b.use("cliff-massif", "cf-cliff");

  // Eastern cliff mountain (X 20..51, Z 0..34) rising toward north-east (X=51, Z=0)
  for (let x = 20; x <= 51; x++) {
    for (let z = 0; z <= 34; z++) {
      const slopeX = (x - 20) / 31;
      const slopeZ = (34 - z) / 34;
      const ridge = Math.sin(x * 0.25) * 1.5 + Math.cos(z * 0.3) * 1.2;
      const h = Math.max(2, Math.min(35, Math.round(8 + slopeX * 16 + slopeZ * 11 + ridge)));
      // Keep bottom base + top crust (3 blocks thick) + outer perimeter shell
      const isEdge = x === 20 || x === 51 || z === 0 || z === 34;
      for (let y = 0; y <= h; y++) {
        if (isEdge || y <= 1 || y >= h - 2) {
          b.put(x, y, z, rockBlock(x, y, z));
        }
      }
    }
  }

  // Western pinnacle rock pillar for Outpost Tower (X 0..11, Z 16..30, Y 0..13)
  for (let x = 0; x <= 11; x++) {
    for (let z = 16; z <= 30; z++) {
      const dx = (x - 5.5) / 6;
      const dz = (z - 23) / 7;
      const d = Math.hypot(dx, dz);
      if (d <= 1.05) {
        const h = Math.max(3, Math.min(13, Math.round(14 - d * 6)));
        for (let y = 0; y <= h; y++) {
          if (y <= 1 || y >= h - 2 || d >= 0.72) {
            b.put(x, y, z, rockBlock(x, y, z));
          }
        }
      }
    }
  }

  // Ravine floor & cold stream stones between cliff & pinnacle
  b.fill(11, 20, 0, 0, 10, 37, "cobbled_deepslate");
  b.fill(13, 18, 0, 0, 10, 37, "prismarine_bricks");

  // --- STAGE 2: Embedded Vaulted Halls & Subterranean Chambers ---
  b.use("vault-halls", "cf-vaults");

  // Subterranean armory carved at Y=3..8 (X 23..37, Z 15..26)
  b.clearBox(23, 37, 3, 8, 15, 26);
  b.fill(23, 37, 2, 2, 15, 26, "polished_andesite");
  b.hollowBox(22, 38, 3, 8, 14, 27, "deepslate_bricks");
  b.clearBox(22, 22, 3, 6, 19, 22); // Ravine overlook gallery

  // Main Bridge-Level Gate Hall carved into cliff (X 22..40, Z 14..26, Y 12..18)
  b.clearBox(22, 40, 13, 18, 14, 26);
  b.fill(21, 40, 12, 12, 14, 26, "stone_bricks");
  b.hollowBox(21, 41, 13, 18, 13, 27, "stone_bricks");
  b.archOpeningX(20, 13, 5, 5, 19, 23); // Gate opening onto the ravine bridge!
  // Interior stone pillars in gate hall
  for (const px of [27, 35]) {
    for (const pz of [16, 24]) {
      b.fill(px, px, 13, 18, pz, pz, "polished_andesite");
    }
  }

  // Mid-cliff Embedded Terrace Chambers (X 30..46, Z 6..18, Y 19..24)
  b.clearBox(30, 46, 20, 24, 6, 18);
  b.fill(29, 46, 19, 19, 6, 18, "dark_oak_planks");
  b.hollowBox(29, 47, 20, 24, 5, 19, "stone_bricks");
  // Internal staircase connecting Y=12 gate hall to Y=19 terrace hall
  for (let s = 0; s < 7; s++) {
    b.fill(36, 38, 13 + s, 13 + s, 14 + s, 14 + s, "stone_bricks");
  }

  // --- STAGE 3: Ravine Arch Bridge & Western Outpost Tower ---
  b.use("ravine-bridge", "cf-bridge-tower");
  // Bridge deck spanning X 9..21 at Z 18..22, Y 12
  b.fill(9, 21, 12, 12, 18, 22, "stone_bricks");
  b.fill(9, 21, 13, 13, 18, 18, "chiseled_stone_bricks");
  b.fill(9, 21, 13, 13, 22, 22, "chiseled_stone_bricks");
  // Parabolic stone arch underneath bridge (X 10..20)
  for (let x = 10; x <= 20; x++) {
    const t = (x - 15) / 5;
    const archY = Math.round(11 - (1 - t * t) * 7);
    for (let y = 0; y <= 11; y++) {
      if (y >= archY) {
        b.put(x, y, 18, "deepslate_bricks");
        b.put(x, y, 22, "deepslate_bricks");
        if (y === archY || y === archY + 1) {
          b.fill(x, x, y, y, 19, 21, "stone_bricks");
        }
      }
    }
  }

  b.use("outpost-tower", "cf-bridge-tower");
  // Outpost Watchtower on western pinnacle (X 2..9, Z 17..24, Y 12..27)
  b.hollowBox(2, 9, 12, 24, 17, 24, "stone_bricks");
  b.hollowBox(2, 9, 12, 14, 17, 24, "deepslate_bricks");
  b.fill(3, 8, 12, 12, 18, 23, "spruce_planks");
  b.fill(3, 8, 18, 18, 18, 23, "spruce_planks");
  b.fill(2, 9, 24, 24, 17, 24, "stone_bricks");
  b.hollowBox(1, 10, 24, 25, 16, 25, "stone_bricks");
  b.crenellations(1, 10, 26, 16, 25, "chiseled_stone_bricks");
  b.archOpeningX(20, 13, 3, 4, 8, 10); // Doorway from bridge

  // --- STAGE 4: Upper Bastion Walls, Citadel Keep & Roofs ---
  b.use("upper-citadel", "cf-citadel");
  // Lower cliffside bastion wall facing south (X 20..38, Z 27..33, Y 12..19)
  b.hollowBox(20, 38, 12, 18, 27, 33, "stone_bricks");
  b.fill(21, 37, 17, 17, 28, 32, "cobblestone");
  b.crenellations(20, 38, 19, 27, 33, "chiseled_stone_bricks");

  // Upper Citadel Keep perched on mid-cliff (X 25..39, Z 12..24, Y 19..31)
  b.hollowBox(25, 39, 19, 27, 12, 24, "stone_bricks");
  b.fill(26, 38, 19, 19, 13, 23, "oak_planks");
  b.fill(26, 38, 24, 24, 13, 23, "spruce_planks");
  b.gableRoofX(24, 40, 11, 25, 27, "deepslate_tiles", "stone_bricks");

  // High Command Watchtower at cliff peak (X 36..44, Z 4..12, Y 24..35)
  b.hollowBox(36, 44, 24, 31, 4, 12, "stone_bricks");
  b.fill(37, 43, 24, 24, 5, 11, "spruce_planks");
  b.fill(37, 43, 30, 30, 5, 11, "spruce_planks");
  b.gableRoofZ(35, 45, 3, 13, 31, "deepslate_tiles", "dark_oak_planks");

  // --- STAGE 5: Windows, Interiors, Lanterns & Mountain Pines ---
  b.use("pine-decor", "cf-details");
  // Glowing fortress windows
  for (const wx of [27, 31, 35]) {
    b.fill(wx, wx, 21, 22, 24, 24, "yellow_stained_glass");
    b.fill(wx, wx, 14, 16, 33, 33, "yellow_stained_glass");
  }
  for (const wz of [8, 12, 16]) {
    b.fill(29, 29, 21, 22, wz, wz, "glass");
  }
  // Bridge & outpost lanterns + beacon fire
  for (const lx of [10, 15, 20]) {
    b.put(lx, 14, 18, "lantern");
    b.put(lx, 14, 22, "lantern");
  }
  b.fill(5, 6, 25, 26, 20, 21, "glowstone"); // Outpost tower signal beacon
  b.put(5, 27, 20, "gold_block");

  // Interior furnishings (armory & barracks)
  b.put(25, 3, 18, "furnace");
  b.put(26, 3, 18, "furnace");
  b.put(28, 3, 18, "crafting_table");
  b.put(30, 3, 18, "chest");
  b.put(32, 3, 18, "chest");
  b.put(28, 20, 15, "oak_bed");
  b.put(31, 20, 15, "oak_bed");
  b.fill(35, 37, 20, 22, 14, 14, "bookshelf");
  b.put(30, 16, 20, "lantern");

  // Alpine pine trees on rock ledges
  b.tree(45, 28, 16, "spruce_log", "spruce_leaves", 5, 2);
  b.tree(46, 20, 26, "spruce_log", "spruce_leaves", 5, 2);
  b.tree(24, 14, 6, "spruce_log", "spruce_leaves", 6, 2);
  b.tree(3, 12, 27, "spruce_log", "spruce_leaves", 4, 2);

  return compileBlueprint(CLIFF_FORTRESS_SPEC, b.finish());
}
