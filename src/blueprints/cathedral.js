import { createBlueprintBuilder, compileBlueprint } from "../blueprint-core.js";

export const CATHEDRAL_SPEC = {
  id: "gothic-cathedral",
  title: "Собор Святого Ориона",
  subtitle: "Монументальный крестообразный готический собор",
  description: "Детальная готическая архитектура с крестообразной (непрямоугольной) планировкой: продольный неф с боковыми приделами, выступающий трансепт, полукруглая апсида, две западные колокольни со шпилями, аркбутаны и контрфорсы, цветное окно-роза и просторный внутренний зал.",
  category: "gothic",
  categories: ["gothic", "religious", "historical", "complex"],
  tag: "ГОТИЧЕСКАЯ АРХИТЕКТУРА",
  difficulty: "expert",
  previewImage: "./src/assets/images/preview_gothic_cathedral_1798026718048.jpg",
  colors: ["#4e515c", "#191b22"],
  frontFacing: "+Z (Юг — главный портал с окном-розой и двумя башнями)",
  architectureMeta: {
    type: "author-design",
    accuracyLabel: "Готическая каноническая композиция (точные поблочные размеры)",
    realWorldDimensions: null,
    scale: "1 блок = 1 м (масштаб Minecraft)",
    references: [
      { label: "Крестообразная базилика с аркбутанами и двухбашенным вестверком", status: "author-design" }
    ]
  },
  sections: [
    { id: "plinth", name: "Стилобат и пол собора", description: "Крестообразный каменный фундамент со ступенями главного портала." },
    { id: "nave", name: "Продольный неф и приделы", description: "Главный неф с рядами колонн, аркадами и верхним ярусом окон." },
    { id: "transept-apse", name: "Трансепт и апсида", description: "Поперечный неф (крылья креста) и многогранная алтарная апсида." },
    { id: "buttresses", name: "Контрфорсы и аркбутаны", description: "Наружные опорные столбы и перекидные каменные арки по флангам нефа." },
    { id: "westwork-towers", name: "Две башни-колокольни", description: "Парные высокие башни главного фасада со стрельчатыми шпилями." },
    { id: "roof-crossing", name: "Кровля и средокрестие", description: "Крутая сланцевая крыша над нефом и трансептом с башней средокрестия." },
    { id: "stained-glass-interior", name: "Окно-роза, витражи и интерьер", description: "Цветное фасадное окно-роза, витражи, алтарь, скамьи и люстры." }
  ],
  stages: [
    {
      id: "gc-foundation",
      title: "1. Крестообразный фундамент и ступени",
      description: "Разметка латинского креста (неф, трансепт, апсида, башни) и укладка мозаичного пола.",
      camera: { yaw: 0.62, pitch: 0.8, distanceFactor: 1.2 }
    },
    {
      id: "gc-nave-transept",
      title: "2. Стены нефа, трансепта, апсиды и колоннада",
      description: "Возведение продольных стен, поперечных крыльев, апсиды и внутренних колонн базилики.",
      camera: { yaw: 0.85, pitch: 0.48, distanceFactor: 1.15 }
    },
    {
      id: "gc-buttresses",
      title: "3. Наружные контрфорсы и аркбутаны",
      description: "Монтаж опорных столбов вдоль нефа и перекидных готических арок-аркбутанов.",
      camera: { yaw: 1.25, pitch: 0.45, distanceFactor: 1.1 }
    },
    {
      id: "gc-towers",
      title: "4. Западный фасад и башни-колокольни",
      description: "Тройной входной портал и две высокие башни вестверка до основания шпилей.",
      camera: { yaw: 0.2, pitch: 0.42, distanceFactor: 1.08 }
    },
    {
      id: "gc-roofs-spires",
      title: "5. Сланцевые кровли, средокрестие и шпили",
      description: "Крутые крыши нефа и трансепта, башня средокрестия и два высоких сланцевых шпиля.",
      camera: { yaw: 0.55, pitch: 0.48, distanceFactor: 1.2 }
    },
    {
      id: "gc-glass-interior",
      title: "6. Витражное окно-роза, алтарь и убранство",
      description: "Сборка цветного витража-розы, стрельчатых окон, алтаря, рядов скамей и люстр.",
      camera: { yaw: 0.12, pitch: 0.38, distanceFactor: 1.02 }
    }
  ],
  floors: [
    { id: "gc-fl-0", label: "Фундамент и пол нефа (Y 0–2)", yFrom: 0, yTo: 2, planY: 1 },
    { id: "gc-fl-1", label: "Нижний ярус аркад и порталы (Y 3–13)", yFrom: 3, yTo: 13, planY: 5 },
    { id: "gc-fl-2", label: "Окно-роза, аркбутаны и клересторий (Y 14–24)", yFrom: 14, yTo: 24, planY: 17 },
    { id: "gc-fl-3", label: "Крыша, звонницы и шпили (Y 25–43)", yFrom: 25, yTo: 43, planY: 28 }
  ]
};

export function generateCathedralBlueprint() {
  const b = createBlueprintBuilder({
    sections: CATHEDRAL_SPEC.sections,
    stages: CATHEDRAL_SPEC.stages
  });

  // Cruciform plan: X 0..44 (45), Y 0..43 (44), Z 0..64 (65), center X = 22

  // --- STAGE 1: Cruciform Plinth & Checker Floor ---
  b.use("plinth", "gc-foundation");
  // Main nave floor (X 12..32, Z 10..62)
  b.fill(12, 32, 0, 1, 10, 62, "stone_bricks");
  // Transept cross-wings floor (X 1..43, Z 24..38)
  b.fill(1, 43, 0, 1, 24, 38, "stone_bricks");
  // Polygonal north apse (Z 0..10)
  b.cylinder(22, 10, 10, 0, 1, "stone_bricks", { hollow: false });
  // Front entry steps (Z 62..64)
  b.fill(15, 29, 0, 0, 62, 64, "polished_andesite");
  b.fill(17, 27, 1, 1, 62, 63, "smooth_stone");

  // Checker floor tiles inside nave & transept
  for (let x = 14; x <= 30; x++) {
    for (let z = 11; z <= 59; z++) {
      b.put(x, 1, z, (x + z) % 2 === 0 ? "polished_andesite" : "smooth_stone");
    }
  }
  for (let x = 3; x <= 41; x++) {
    for (let z = 26; z <= 36; z++) {
      b.put(x, 1, z, (x + z) % 2 === 0 ? "polished_andesite" : "smooth_stone");
    }
  }

  // --- STAGE 2: Nave, Side Aisles, Transept & Apse Walls ---
  b.use("nave", "gc-nave-transept");
  // Lower outer side-aisle walls (X=12 & X=32, Z 12..52, Y 2..11)
  b.fill(12, 12, 2, 11, 12, 52, "stone_bricks");
  b.fill(32, 32, 2, 11, 12, 52, "stone_bricks");
  // Side aisle flat/lean-to roofs at Y=11..12
  b.fill(12, 16, 11, 11, 12, 52, "deepslate_bricks");
  b.fill(28, 32, 11, 11, 12, 52, "deepslate_bricks");

  // Tall Upper Clerestory Nave Walls (X=16 & X=28, Z 12..54, Y 11..22)
  b.fill(16, 16, 11, 22, 12, 54, "stone_bricks");
  b.fill(28, 28, 11, 22, 12, 54, "stone_bricks");
  // Interior Nave Arcade Columns (X=16 & X=28, every 5 blocks along Z)
  for (let z = 14; z <= 50; z += 5) {
    b.fill(16, 16, 2, 11, z, z, "chiseled_stone_bricks");
    b.fill(28, 28, 2, 11, z, z, "chiseled_stone_bricks");
  }

  // Transept & Apse
  b.use("transept-apse", "gc-nave-transept");
  // Clear side-aisle intersections inside transept crossing
  b.clearBox(12, 32, 2, 21, 25, 37);
  // Transept north & south walls (X 2..42, Z=25 & Z=37, Y 2..22)
  b.fill(2, 16, 2, 22, 25, 25, "stone_bricks");
  b.fill(28, 42, 2, 22, 25, 25, "stone_bricks");
  b.fill(2, 16, 2, 22, 37, 37, "stone_bricks");
  b.fill(28, 42, 2, 22, 37, 37, "stone_bricks");
  // Transept end facades (X=2 & X=42, Z 25..37, Y 2..22)
  b.fill(2, 2, 2, 22, 25, 37, "stone_bricks");
  b.fill(42, 42, 2, 22, 25, 37, "stone_bricks");
  // Transept side entry portals
  b.archOpeningX(31, 2, 5, 6, 1, 3);
  b.archOpeningX(31, 2, 5, 6, 41, 43);

  // Semicircular North Apse wall (cx=22, cz=12, r=9, Y 2..20)
  for (let y = 2; y <= 20; y++) {
    for (let x = 12; x <= 32; x++) {
      for (let z = 1; z <= 12; z++) {
        const d = Math.hypot(x - 22, z - 12);
        if (d <= 10.2 && d >= 8.6) {
          b.put(x, y, z, y % 5 === 0 ? "chiseled_stone_bricks" : "stone_bricks");
        }
      }
    }
  }

  // --- STAGE 3: Flying Buttresses & Outer Piers ---
  b.use("buttresses", "gc-buttresses");
  for (const bz of [15, 20, 42, 47]) {
    // Left outer pier (X=9..10) + flying arch bridging X=11..15 at Y=14..18
    b.fill(9, 10, 0, 17, bz, bz, "deepslate_bricks");
    b.put(9, 18, bz, "chiseled_stone_bricks");
    b.put(9, 19, bz, "stone_bricks");
    for (let step = 0; step <= 5; step++) {
      b.put(10 + step, 13 + Math.floor(step * 0.9), bz, "stone_bricks");
      b.put(10 + step, 14 + Math.floor(step * 0.9), bz, "stone_bricks");
    }

    // Right outer pier (X=34..35) + flying arch bridging X=29..33
    b.fill(34, 35, 0, 17, bz, bz, "deepslate_bricks");
    b.put(35, 18, bz, "chiseled_stone_bricks");
    b.put(35, 19, bz, "stone_bricks");
    for (let step = 0; step <= 5; step++) {
      b.put(34 - step, 13 + Math.floor(step * 0.9), bz, "stone_bricks");
      b.put(34 - step, 14 + Math.floor(step * 0.9), bz, "stone_bricks");
    }
  }

  // --- STAGE 4: Twin Westwork Bell Towers & Grand Facade (Z 52..62) ---
  b.use("westwork-towers", "gc-towers");
  // West/Left Tower (X 9..17, Z 52..61, Y 2..31)
  b.hollowBox(9, 17, 2, 5, 52, 61, "deepslate_bricks", { thickness: 2 });
  b.hollowBox(9, 17, 6, 30, 52, 61, "stone_bricks", { thickness: 2 });
  // East/Right Tower (X 27..35, Z 52..61, Y 2..31)
  b.hollowBox(27, 35, 2, 5, 52, 61, "deepslate_bricks", { thickness: 2 });
  b.hollowBox(27, 35, 6, 30, 52, 61, "stone_bricks", { thickness: 2 });

  // Central Facade Wall between twin towers (X 17..27, Z 60..61, Y 2..25)
  b.fill(17, 27, 2, 24, 60, 61, "stone_bricks");
  // Central Triple Gothic Entrance Portal
  b.archOpeningZ(22, 2, 5, 7, 59, 62);
  b.archOpeningZ(13, 2, 3, 5, 59, 62);
  b.archOpeningZ(31, 2, 3, 5, 59, 62);
  // Tower belfry open tall lancets (Y 22..28)
  for (const cx of [13, 31]) {
    b.archOpeningZ(cx, 22, 3, 6, 51, 62);
  }
  b.archOpeningX(56, 22, 3, 6, 8, 18);
  b.archOpeningX(56, 22, 3, 6, 26, 36);
  // Corner pinnacles on towers at Y=31..33
  for (const tx of [9, 17, 27, 35]) {
    for (const tz of [52, 61]) {
      b.fill(tx, tx, 31, 33, tz, tz, "chiseled_stone_bricks");
    }
  }

  // --- STAGE 5: Steep Deepslate Roofs, Crossing Lantern & Twin Spires ---
  b.use("roof-crossing", "gc-roofs-spires");
  // Main Nave steep pitched roof (X 15..29, Z 12..60, Y 22..29)
  b.gableRoofZ(15, 29, 12, 60, 22, "deepslate_tiles", "stone_bricks");
  // Transept cross-gable roof (X 1..43, Z 24..38, Y 22..29)
  b.gableRoofX(1, 43, 24, 38, 22, "deepslate_tiles", "stone_bricks");
  // Apse semi-conical roof (cx=22, cz=12, r=10, Y=20..27)
  for (let dy = 0; dy <= 7; dy++) {
    const r = Math.max(1, 10 - dy * 1.2);
    for (let x = 12; x <= 32; x++) {
      for (let z = 1; z <= 12; z++) {
        const d = Math.hypot(x - 22, z - 12);
        if (d <= r + 0.5 && d >= Math.max(0, r - 1.3)) {
          b.put(x, 20 + dy, z, "deepslate_tiles");
        }
      }
    }
  }
  // Central Crossing Lantern Tower (X 18..26, Z 27..35, Y 28..38)
  b.hollowBox(18, 26, 28, 33, 27, 35, "stone_bricks");
  b.cone(22, 31, 4.5, 34, 6, "deepslate_tiles");
  b.put(22, 40, 31, "gold_block");

  // Twin Soaring Westwork Spires rising to Y=43 (total height = 44)
  b.use("westwork-towers", "gc-roofs-spires");
  b.cone(13, 56, 4.5, 31, 12, "deepslate_tiles");
  b.put(13, 43, 56, "gold_block");
  b.cone(31, 56, 4.5, 31, 12, "deepslate_tiles");
  b.put(31, 43, 56, "gold_block");

  // --- STAGE 6: Stained-Glass Rose Window, Tall Lancets & Cathedral Interior ---
  b.use("stained-glass-interior", "gc-glass-interior");
  // Facade Rose Window centered at (X=22, Y=16, Z=60..61), radius 4
  const roseColors = ["yellow_stained_glass", "red_stained_glass", "blue_stained_glass", "purple_stained_glass"];
  for (let dx = -4; dx <= 4; dx++) {
    for (let dy = -4; dy <= 4; dy++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 4.1) {
        const ring = Math.min(3, Math.floor(dist));
        const mat = (dx === 0 || dy === 0) && ring > 0 ? "chiseled_stone_bricks" : roseColors[ring];
        b.put(22 + dx, 16 + dy, 60, mat);
        b.put(22 + dx, 16 + dy, 61, mat);
      }
    }
  }

  // Clerestory & Side-Aisle Stained Glass Windows along Nave
  for (const wz of [17, 22, 40, 45, 50]) {
    b.fill(16, 16, 14, 19, wz, wz, "blue_stained_glass");
    b.put(16, 17, wz, "yellow_stained_glass");
    b.fill(28, 28, 14, 19, wz, wz, "blue_stained_glass");
    b.put(28, 17, wz, "yellow_stained_glass");
    b.fill(12, 12, 4, 8, wz, wz, "purple_stained_glass");
    b.fill(32, 32, 4, 8, wz, wz, "purple_stained_glass");
  }
  // Transept stained-glass windows (West & East gables)
  for (const tx of [2, 42]) {
    b.fill(tx, tx, 12, 18, 29, 33, "blue_stained_glass");
    b.fill(tx, tx, 14, 16, 30, 32, "yellow_stained_glass");
    b.put(tx, 15, 31, "red_stained_glass");
  }

  // Interior Choir Altar, Red Processional Carpet, Wooden Pews & Chandeliers
  b.fill(21, 23, 2, 2, 14, 58, "red_wool");
  b.fill(19, 25, 2, 3, 6, 12, "quartz");
  b.fill(21, 23, 4, 4, 8, 9, "gold_block");
  b.fill(22, 22, 5, 9, 7, 7, "gold_block");
  b.fill(21, 23, 7, 7, 7, 7, "gold_block");

  // Wooden pews flanking central aisle
  for (let pz = 39; pz <= 51; pz += 3) {
    b.fill(17, 19, 2, 2, pz, pz, "dark_oak_planks");
    b.fill(25, 27, 2, 2, pz, pz, "dark_oak_planks");
  }
  // Hanging nave chandeliers
  for (const cz of [20, 31, 44]) {
    b.fill(22, 22, 17, 21, cz, cz, "iron_bars");
    b.fill(21, 23, 16, 16, cz, cz, "glowstone");
    b.put(22, 15, cz, "lantern");
  }

  return compileBlueprint(CATHEDRAL_SPEC, b.finish());
}
