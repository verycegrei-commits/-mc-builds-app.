import { createBlueprintBuilder, compileBlueprint } from "../blueprint-core.js";

export const MANOR_SPEC = {
  id: "asymmetric-manor",
  title: "Усадьба «Кедровый склон»",
  subtitle: "Большой нестандартный жилой дом (27 × 13 × 19)",
  description: "Реалистичный двухэтажный дом с непрямоугольной Г-образной планировкой: основной жилой корпус, выступающий эркер и крыльцо, деревянная восточная терраса, пристроенный западный гараж-мастерская, сложная многощипцовая крыша из глубинного сланца и проработанный интерьер.",
  category: "mansion",
  categories: ["mansion", "small-house", "modern"],
  tag: "ДОМА И ОСОБНЯКИ",
  difficulty: "medium",
  previewImage: "./src/assets/images/preview_asymmetric_manor_1798026717057.jpg",
  colors: ["#63533d", "#22241d"],
  frontFacing: "+Z (Юг — фасад с эркером и воротами гаража)",
  architectureMeta: {
    type: "author-design",
    accuracyLabel: "Точная поблочная планировка 27 × 13 × 19",
    realWorldDimensions: null,
    scale: "1 блок = 1 м (масштаб Minecraft)",
    references: []
  },
  sections: [
    { id: "foundation", name: "Фундамент и подъезд", description: "Ступенчатый булыжниковый цоколь непрямоугольного контура и садовая дорожка." },
    { id: "main-wing", name: "Основной жилой корпус", description: "Двухэтажная центральная часть дома (14×13) с гостиной, кухней и спальней." },
    { id: "bay-porch", name: "Выступающий эркер и крыльцо", description: "Фасадный выступ на юге с панорамным остеклением и входной группой." },
    { id: "garage-wing", name: "Западный гараж-мастерская", description: "Пристроенное крыло (9×11) с двойными воротами и отдельной двускатной крышей." },
    { id: "terrace", name: "Восточная терраса", description: "Открытая деревянная веранда (6×11) с ограждением, ступенями и фонарями." },
    { id: "roof-chimney", name: "Сложная кровля и дымоход", description: "Пересекающиеся двускатные крыши из сланцевого плитняка и кирпичная труба." },
    { id: "interior", name: "Интерьер и освещение", description: "Внутренние перегородки, лестница на второй этаж, кухня, спальня и кабинет." }
  ],
  stages: [
    {
      id: "st-foundation",
      title: "1. Разметка непрямоугольного контура и фундамент",
      description: "Укладка булыжникового фундамента под основной корпус, эркер, западный гараж и опоры террасы.",
      camera: { yaw: 0.65, pitch: 0.82, distanceFactor: 1.2 }
    },
    {
      id: "st-main-walls",
      title: "2. Стены 1-го этажа и фасадный эркер",
      description: "Каркас из дубовых брёвен, стены из дубовых и берёзовых досок, выступающий эркер и входной тамбур.",
      camera: { yaw: 0.25, pitch: 0.45, distanceFactor: 1.15 }
    },
    {
      id: "st-garage-terrace",
      title: "3. Гараж-мастерская и восточная терраса",
      description: "Возведение западной пристройки гаража и настила открытой деревянной террасы на востоке.",
      camera: { yaw: -0.75, pitch: 0.48, distanceFactor: 1.15 }
    },
    {
      id: "st-second-floor",
      title: "4. Перекрытие и 2-й этаж основного корпуса",
      description: "Межэтажное перекрытие, внутренние перегородки и стены второго этажа с балконным проёмом.",
      camera: { yaw: 0.55, pitch: 0.48, distanceFactor: 1.15 }
    },
    {
      id: "st-roof",
      title: "5. Многощипцовая кровля и кирпичный дымоход",
      description: "Сборка основной крыши, поперечной крыши гаража, козырька эркера и кирпичной печной трубы.",
      camera: { yaw: 0.85, pitch: 0.54, distanceFactor: 1.2 }
    },
    {
      id: "st-openings-interior",
      title: "6. Окна, двери, комнаты и участок",
      description: "Монтаж панорамных окон, дверей, мебели во всех комнатах, лестницы, фонарей и гравийной дорожки.",
      camera: { yaw: 0.35, pitch: 0.44, distanceFactor: 1.12 }
    }
  ],
  floors: [
    { id: "m-fl-0", label: "Фундамент и участок (Y 0–1)", yFrom: 0, yTo: 1, planY: 0 },
    { id: "m-fl-1", label: "1-й этаж: гостиная, кухня, гараж, терраса (Y 2–5)", yFrom: 2, yTo: 5, planY: 2 },
    { id: "m-fl-2", label: "2-й этаж: спальня и кабинет (Y 6–8)", yFrom: 6, yTo: 8, planY: 6 },
    { id: "m-fl-roof", label: "Крыша и дымоход (Y 9–12)", yFrom: 9, yTo: 12, planY: 9 }
  ]
};

export function generateManorBlueprint() {
  const b = createBlueprintBuilder({
    sections: MANOR_SPEC.sections,
    stages: MANOR_SPEC.stages
  });

  // Exact dimensions: X = 0..26 (27), Y = 0..12 (13), Z = 0..18 (19)

  // --- STAGE 1: Non-rectangular Foundation & Yard Footprint ---
  b.use("foundation", "st-foundation");
  // Main living wing foundation (X 8..21, Z 0..12)
  b.fill(8, 21, 0, 0, 0, 12, "cobblestone");
  b.hollowBox(8, 21, 1, 1, 0, 12, "stone_bricks");
  b.fill(9, 20, 1, 1, 1, 11, "oak_planks");

  // Front bay window & porch projection (X 11..18, Z 12..16)
  b.fill(11, 18, 0, 0, 12, 16, "cobblestone");
  b.fill(11, 18, 1, 1, 12, 15, "oak_planks");

  // Garage / workshop wing on West (X 0..8, Z 3..13)
  b.fill(0, 8, 0, 0, 3, 13, "cobblestone");
  b.fill(1, 7, 1, 1, 4, 12, "polished_andesite");
  b.hollowBox(0, 8, 1, 1, 3, 13, "cobblestone");

  // East terrace foundation posts (X 21..26, Z 4..14)
  for (const tx of [22, 26]) {
    for (const tz of [4, 9, 14]) {
      b.put(tx, 0, tz, "cobblestone");
    }
  }
  // Front garden path & lawn accents reaching Z=18
  b.fill(2, 6, 0, 0, 14, 18, "gravel"); // Garage driveway to Z=18
  b.fill(14, 16, 0, 0, 16, 18, "gravel"); // Porch walk to Z=18
  b.fill(7, 13, 0, 0, 15, 18, "grass_block");
  b.fill(17, 25, 0, 0, 15, 18, "grass_block");

  // --- STAGE 2: First-Floor Main Walls & Bay Window ---
  b.use("main-wing", "st-main-walls");
  b.hollowBox(8, 21, 2, 4, 0, 12, "oak_planks");
  // Vertical corner and mid-span oak log framing
  for (const lx of [8, 14, 21]) {
    for (const lz of [0, 12]) {
      b.fill(lx, lx, 1, 4, lz, lz, "oak_log");
    }
  }
  b.fill(21, 21, 1, 4, 6, 6, "oak_log");
  b.fill(8, 8, 1, 4, 6, 6, "oak_log");

  // Protruding Bay Window & Covered Porch (South facade)
  b.use("bay-porch", "st-main-walls");
  // Open living room into bay (X 12..17, Z 12)
  b.clearBox(12, 16, 2, 4, 12, 12);
  b.hollowBox(11, 17, 2, 4, 12, 15, "birch_planks");
  b.clearBox(12, 16, 2, 4, 12, 12); // keep interior connected
  b.fill(11, 11, 1, 4, 15, 15, "oak_log");
  b.fill(17, 17, 1, 4, 15, 15, "oak_log");
  // Entry porch steps at Z=16
  b.fill(14, 16, 1, 1, 16, 16, "spruce_planks");

  // --- STAGE 3: Western Garage Wing & Eastern Terrace ---
  b.use("garage-wing", "st-garage-terrace");
  b.hollowBox(0, 8, 2, 4, 3, 13, "birch_planks");
  for (const gx of [0, 8]) {
    for (const gz of [3, 13]) {
      b.fill(gx, gx, 1, 4, gz, gz, "spruce_log");
    }
  }
  // Wide garage door opening on south face (Z=13, X 2..6)
  b.fill(2, 6, 2, 4, 13, 13, "dark_oak_planks");
  // Connecting doorway from garage to main house (X=8, Z=7..8)
  b.clearBox(8, 8, 2, 3, 7, 8);
  // Garage ceiling joists
  b.fill(1, 7, 5, 5, 4, 12, "spruce_planks");

  b.use("terrace", "st-garage-terrace");
  // Wooden deck at Y=1 (X 22..26, Z 4..14)
  b.fill(22, 26, 1, 1, 4, 14, "spruce_planks");
  // Timber railing perimeter with east garden entry gap
  b.fill(22, 26, 2, 2, 4, 4, "dark_oak_planks");
  b.fill(22, 26, 2, 2, 14, 14, "dark_oak_planks");
  b.fill(26, 26, 2, 2, 4, 14, "dark_oak_planks");
  b.clearBox(26, 26, 2, 2, 8, 10); // Terrace steps exit
  b.put(26, 3, 4, "lantern");
  b.put(26, 3, 14, "lantern");
  // Patio door opening from main wing to terrace
  b.clearBox(21, 21, 2, 3, 8, 9);

  // --- STAGE 4: Second Floor Deck & Upper Walls ---
  b.use("main-wing", "st-second-floor");
  // Second floor slab (Y=5) with stairwell opening (X 9..11, Z 2..5)
  b.fill(9, 20, 5, 5, 1, 11, "spruce_planks");
  b.clearBox(9, 10, 5, 5, 2, 5);
  // Second floor walls (Y 6..8)
  b.hollowBox(8, 21, 6, 8, 0, 12, "birch_planks");
  for (const lx of [8, 14, 21]) {
    for (const lz of [0, 12]) {
      b.fill(lx, lx, 5, 8, lz, lz, "oak_log");
    }
  }
  // Horizontal timber belt at Y=5
  b.hollowBox(8, 21, 5, 5, 0, 12, "dark_oak_log");

  // --- STAGE 5: Multi-Gable Deepslate Roofs & Brick Chimney ---
  b.use("roof-chimney", "st-roof");
  // Main house gabled roof (ridge along X, spans Z 0..12, rises Y 8..12 => peak at Y=12 -> total height 13!)
  for (let step = 0; step <= 4; step++) {
    const y = 8 + step;
    const za = step;
    const zb = 12 - step;
    for (let x = 7; x <= 22; x++) {
      b.put(x, y, za, "deepslate_tiles");
      b.put(x, y, zb, "deepslate_tiles");
    }
    if (za + 1 <= zb - 1) {
      for (let z = za + 1; z <= zb - 1; z++) {
        b.put(8, y, z, "birch_planks");
        b.put(21, y, z, "birch_planks");
      }
    }
  }
  // Flat ridge cap across center (Z 4..8 at Y=11..12)
  b.fill(7, 22, 11, 11, 5, 7, "deepslate_tiles");
  b.fill(7, 22, 12, 12, 6, 6, "deepslate_bricks");

  // Bay window roof awning (X 10..18, Z 13..16, Y=5..6)
  b.fill(10, 18, 5, 5, 13, 16, "deepslate_tiles");
  b.fill(11, 17, 6, 6, 13, 14, "deepslate_tiles");

  // Garage cross-gable roof (ridge along Z, X 0..8, Z 2..14, Y=5..9)
  b.gableRoofZ(0, 8, 2, 14, 5, "deepslate_tiles", "birch_planks");

  // Brick fireplace chimney rising to Y=12 on north wall
  b.fill(16, 17, 1, 12, 0, 1, "bricks");

  // --- STAGE 6: Windows, Doors, Interior Rooms & Landscaping ---
  b.use("interior", "st-openings-interior");
  // Bay panoramic windows
  b.fill(12, 13, 2, 3, 15, 15, "glass");
  b.fill(15, 16, 2, 3, 15, 15, "glass");
  b.fill(11, 11, 2, 3, 13, 14, "glass");
  b.fill(17, 17, 2, 3, 13, 14, "glass");
  // Main entrance door next to bay (X=18, Z=12)
  b.fill(18, 18, 2, 3, 12, 12, "oak_door");
  // Side & rear windows (1st and 2nd floors)
  b.fill(10, 12, 2, 3, 0, 0, "glass");
  b.fill(19, 20, 2, 3, 0, 0, "glass");
  b.fill(10, 12, 6, 7, 12, 12, "glass");
  b.fill(16, 19, 6, 7, 12, 12, "glass");
  b.fill(10, 12, 6, 7, 0, 0, "glass");
  b.fill(21, 21, 6, 7, 4, 5, "glass");
  b.fill(21, 21, 6, 7, 8, 9, "glass");
  b.fill(0, 0, 2, 3, 7, 9, "glass"); // Garage side window

  // 1st Floor Interior: Partition between Kitchen (north-west) and Living Room (south-east)
  b.fill(14, 14, 2, 4, 1, 6, "oak_planks");
  // Interior staircase from Y=2..5 along X=9..10, Z=2..5
  for (let s = 0; s < 4; s++) {
    b.put(9, 2 + s, 5 - s, "spruce_planks");
    b.put(10, 2 + s, 5 - s, "spruce_planks");
  }
  // Living room rug, bookshelves & hearth
  b.fill(15, 19, 2, 2, 5, 10, "red_wool");
  b.fill(19, 20, 2, 3, 1, 1, "bookshelf");
  b.put(16, 2, 2, "glowstone"); // Warm fireplace hearth
  // Kitchen counters, furnaces & crafting table
  b.put(11, 2, 1, "furnace");
  b.put(12, 2, 1, "furnace");
  b.put(13, 2, 1, "crafting_table");
  b.put(13, 2, 2, "chest");
  // Garage workbench & storage
  b.put(2, 2, 4, "crafting_table");
  b.put(3, 2, 4, "chest");
  b.put(4, 2, 4, "chest");
  b.put(5, 2, 4, "furnace");

  // 2nd Floor Interior: Bedroom + Study partition
  b.fill(14, 14, 6, 8, 1, 11, "oak_planks");
  b.clearBox(14, 14, 6, 7, 6, 7);
  b.put(18, 6, 2, "oak_bed");
  b.put(19, 6, 2, "oak_bed");
  b.fill(15, 20, 6, 6, 4, 8, "blue_wool");
  b.fill(9, 12, 6, 7, 1, 1, "bookshelf");
  b.put(10, 6, 10, "chest");
  b.put(16, 8, 6, "lantern");
  b.put(11, 8, 6, "lantern");
  b.put(15, 4, 7, "lantern");
  b.put(4, 4, 8, "lantern");

  // Garden shrubs & front lanterns
  b.fill(9, 10, 1, 1, 15, 15, "oak_leaves");
  b.fill(19, 20, 1, 1, 15, 15, "oak_leaves");
  b.put(13, 2, 16, "lantern");
  b.put(17, 2, 16, "lantern");

  return compileBlueprint(MANOR_SPEC, b.finish());
}
