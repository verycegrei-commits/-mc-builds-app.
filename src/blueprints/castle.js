import { createBlueprintBuilder, compileBlueprint } from "../blueprint-core.js";

function weatheredStone(x, y, z) {
  const h = Math.abs((x * 17 + y * 31 + z * 13) % 19);
  if (h === 0 || h === 7) return "cracked_stone_bricks";
  if (y <= 5 && (h === 2 || h === 11)) return "mossy_stone_bricks";
  if (h === 5) return "andesite";
  return "stone_bricks";
}

function fillWeatheredWall(b, x1, x2, y1, y2, z1, z2) {
  const [ax, bx] = x1 <= x2 ? [x1, x2] : [x2, x1];
  const [ay, by] = y1 <= y2 ? [y1, y2] : [y2, y1];
  const [az, bz] = z1 <= z2 ? [z1, z2] : [z2, z1];
  for (let y = ay; y <= by; y++) {
    for (let x = ax; x <= bx; x++) {
      for (let z = az; z <= bz; z++) {
        b.put(x, y, z, weatheredStone(x, y, z));
      }
    }
  }
}

export const CASTLE_SPEC = {
  id: "asymmetric-castle",
  title: "Цитадель Чёрного Утёса",
  subtitle: "Большой асимметричный средневековый замок-комплекс",
  description: "Монументальный асимметричный замок из 8 связанных секций: барбакан с воротами, зубчатые крепостные стены, четыре разнотипные башни, многоуровневый донжон с тронным залом, фахверковый жилой корпус, кузница, каменный переход и мощёный двор.",
  category: "castle",
  categories: ["castle", "medieval", "complex"],
  tag: "ЗАМКИ И КРЕПОСТИ",
  difficulty: "expert",
  previewImage: "./src/assets/images/preview_asymmetric_castle_1798026716477.jpg",
  colors: ["#47534d", "#18211e"],
  frontFacing: "+Z (Юг — главные ворота барбакана)",
  architectureMeta: {
    type: "author-design",
    accuracyLabel: "Авторский архитектурный комплекс (точные координаты 1:1)",
    realWorldDimensions: null,
    scale: "1 блок = 1 м (масштаб Minecraft)",
    references: [
      { label: "Пропорции средневековых концентрических крепостей", status: "author-design" }
    ]
  },
  sections: [
    { id: "site-courtyard", name: "Основание и внутренний двор", description: "Каменная терраса, мощёные дороги, колодец и дворцовый сад." },
    { id: "curtain-walls", name: "Крепостные стены", description: "Асимметричный периметр стен толщиной 3 блока с боевым ходом и бойницами." },
    { id: "barbican-gate", name: "Главные ворота и барбакан", description: "Выдвинутая надвратная крепость с решёткой-герсой и двумя башнями." },
    { id: "towers", name: "Оборонительные башни", description: "4 разные башни: круглая юго-западная, высокая дозорная, восточная угловая и северная." },
    { id: "great-keep", name: "Главный донжон", description: "Четырёхуровневая цитадель с оружейной, тронным залом, покоями и шпилем." },
    { id: "residential-wing", name: "Жилой корпус", description: "Двухэтажный каменный и фахверковый корпус с балконом и библиотекой." },
    { id: "craft-quarter", name: "Кузница и хоздвор", description: "Ремесленная мастерская с печами, верстаками и конюшнями." },
    { id: "bridges-walkways", name: "Переходы и лестницы", description: "Арочный переход к донжону, парадная лестница и выходы на стены." }
  ],
  stages: [
    {
      id: "stage-site",
      title: "1. Разметка площадки и фундамент",
      description: "Подготовка каменного плато 128×96, контуры крепостных стен и фундаменты всех секций.",
      camera: { yaw: 0.72, pitch: 0.78, distanceFactor: 1.15 }
    },
    {
      id: "stage-walls",
      title: "2. Крепостные стены и боевой ход",
      description: "Возведение асимметричного кольца стен с цоколем из сланца, боевым ходом и зубцами.",
      camera: { yaw: 0.48, pitch: 0.56, distanceFactor: 1.18 }
    },
    {
      id: "stage-gate",
      title: "3. Главные ворота и барбакан",
      description: "Строительство южных ворот, двух фланговых башен барбакана и надвратной галереи.",
      camera: { yaw: 0.12, pitch: 0.42, distanceFactor: 0.95 }
    },
    {
      id: "stage-towers",
      title: "4. Угловые и дозорные башни",
      description: "Четыре разные по форме и высоте башни: круглая юго-западная, дозорная, северная и восточная.",
      camera: { yaw: 1.15, pitch: 0.48, distanceFactor: 1.15 }
    },
    {
      id: "stage-keep-shell",
      title: "5. Стены и перекрытия донжона",
      description: "Основной объём главного замка высотой до 56 блоков с этажами и верхней башней.",
      camera: { yaw: -0.55, pitch: 0.44, distanceFactor: 1.05 }
    },
    {
      id: "stage-wings",
      title: "6. Жилой корпус, кузница и переходы",
      description: "Фахверковый жилой корпус на западе, кузница с конюшнями на востоке, арочный мост и парадная лестница.",
      camera: { yaw: -1.1, pitch: 0.5, distanceFactor: 1.05 }
    },
    {
      id: "stage-roofs",
      title: "7. Кровли и шпили из глубинного сланца",
      description: "Крутые двускатные и шатровые крыши донжона, жилого корпуса, башен и барбакана.",
      camera: { yaw: 0.65, pitch: 0.52, distanceFactor: 1.15 }
    },
    {
      id: "stage-openings-interior",
      title: "8. Окна, решётки, двери и интерьеры",
      description: "Установка витражей, решёток герсы, тронного ковра, книжных полок, печей, сундуков и освещения.",
      camera: { yaw: 0.35, pitch: 0.46, distanceFactor: 1.0 }
    },
    {
      id: "stage-courtyard",
      title: "9. Мощение двора, сад и знамёна",
      description: "Гравийные и каменные дорожки, каменный колодец, дубы во дворе, фонари и замковые знамёна.",
      camera: { yaw: 0.72, pitch: 0.5, distanceFactor: 1.18 }
    }
  ],
  floors: [
    { id: "fl-base", label: "Фундамент и двор (Y 0–3)", yFrom: 0, yTo: 3, planY: 2 },
    { id: "fl-ground", label: "1-й ярус: ворота, дворы, залы (Y 4–11)", yFrom: 4, yTo: 11, planY: 6 },
    { id: "fl-battlements", label: "2-й ярус: стены, переходы, тронный зал (Y 12–21)", yFrom: 12, yTo: 21, planY: 14 },
    { id: "fl-upper", label: "3-й ярус: верхние покои и башни (Y 22–34)", yFrom: 22, yTo: 34, planY: 25 },
    { id: "fl-spires", label: "Кровли, дозорная башня и шпиль (Y 35–55)", yFrom: 35, yTo: 55, planY: 38 }
  ],
  interiorLocations: [
    {
      id: "gatehouse",
      name: "Ворота барбакана",
      shortName: "Ворота",
      description: "Сводчатый проезд под железной решёткой-герсой прямо во внутренний двор.",
      x: 54.5,
      y: 2,
      z: 92.5,
      yaw: 0,
      pitch: 0.04
    },
    {
      id: "courtyard",
      name: "Внутренний двор",
      shortName: "Двор",
      description: "Мощёная дорога перед парадной лестницей донжона, садом и каменным колодцем.",
      x: 56.5,
      y: 2,
      z: 68.5,
      yaw: -0.25,
      pitch: 0.08
    },
    {
      id: "throne-hall",
      name: "Тронный зал донжона",
      shortName: "Тронный зал",
      description: "Большой зал с каменными колоннами, витражами, люстрами и золотым троном.",
      x: 66.5,
      y: 13,
      z: 37.5,
      yaw: 0,
      pitch: 0.03
    },
    {
      id: "royal-chambers",
      name: "Королевские покои",
      shortName: "Покои",
      description: "Верхние жилые покои донжона с библиотекой, кроватями и очагом.",
      x: 66.5,
      y: 23,
      z: 34.5,
      yaw: 0.35,
      pitch: 0.0
    },
    {
      id: "lower-vault",
      name: "Оружейная и подземелье",
      shortName: "Оружейная",
      description: "Нижний каменный свод под тронным залом с колоннами, сундуками и печами.",
      x: 66.5,
      y: 4,
      z: 36.5,
      yaw: 0,
      pitch: 0.02
    },
    {
      id: "residential-hall",
      name: "Жилой корпус",
      shortName: "Жилой дом",
      description: "Фахверковый зал с библиотекой, ковром и лестницей на переход к донжону.",
      x: 26.5,
      y: 3,
      z: 54.5,
      yaw: 0,
      pitch: 0.02
    },
    {
      id: "smithy",
      name: "Кузница и мастерская",
      shortName: "Кузница",
      description: "Восточный хоздвор с кирпичным горном, печами, верстаками и фонарями.",
      x: 94.5,
      y: 3,
      z: 56.5,
      yaw: -Math.PI / 2,
      pitch: 0.02
    },
    {
      id: "battlements",
      name: "Боевой ход стен",
      shortName: "Стена",
      description: "Верхний патрульный проход по южной крепостной стене с видом на всю цитадель.",
      x: 30.5,
      y: 13,
      z: 80.5,
      yaw: -0.65,
      pitch: -0.06
    }
  ]
};

export function generateCastleBlueprint() {
  const b = createBlueprintBuilder({
    sections: CASTLE_SPEC.sections,
    stages: CASTLE_SPEC.stages
  });

  // --- STAGE 1: Asymmetric site plinth & foundation outline (exact 128 x 96 footprint: X 0..127, Z 0..95) ---
  b.use("site-courtyard", "stage-site");

  // Main stepped stone foundation border & courtyard perimeter (hollow/surface plinth for fast rendering)
  // South-west + south + south-east approach & foundation terrace
  b.fill(0, 127, 0, 0, 82, 84, "cobbled_deepslate");
  b.fill(40, 68, 0, 1, 84, 95, "cobblestone"); // Barbican approach apron reaching Z=95
  b.fill(0, 3, 0, 1, 14, 84, "cobbled_deepslate"); // West edge reaching X=0
  b.fill(124, 127, 0, 1, 6, 78, "cobbled_deepslate"); // East edge reaching X=127
  b.fill(10, 124, 0, 1, 0, 6, "cobbled_deepslate"); // North edge reaching Z=0

  // Courtyard stone terrace slabs (single-layer surface at Y=1..2 so model stays light & accurate)
  b.fill(8, 118, 1, 1, 8, 82, "stone");
  // Subtle elevation terrace under the Great Keep (north-central raised bailey)
  b.fill(40, 92, 2, 2, 10, 48, "cobblestone");
  b.fill(42, 90, 3, 3, 12, 46, "stone_bricks");

  // --- STAGE 2: Asymmetric Curtain Walls (Y 2..15) ---
  b.use("curtain-walls", "stage-walls");

  // Deep slate base plinth under walls
  // South wall (split for barbican gate X=44..64)
  b.fill(10, 43, 2, 3, 79, 81, "deepslate_bricks");
  b.fill(65, 112, 2, 3, 75, 77, "deepslate_bricks"); // Asymmetric offset: east south wall steps inward by 4 blocks!
  b.fill(63, 66, 2, 3, 75, 81, "deepslate_bricks"); // Jog connector
  // West wall (X=8..10, Z=16..80)
  b.fill(8, 10, 2, 3, 16, 80, "deepslate_bricks");
  // North-west stepped wall (X=10..44, Z=12..14)
  b.fill(10, 44, 2, 3, 12, 14, "deepslate_bricks");
  // North main wall behind keep (X=44..116, Z=6..8) — steps outward 6 blocks
  b.fill(44, 116, 2, 3, 6, 8, "deepslate_bricks");
  b.fill(43, 45, 2, 3, 6, 14, "deepslate_bricks");
  // East wall (X=115..117, Z=8..76)
  b.fill(115, 117, 2, 3, 8, 76, "deepslate_bricks");

  // Main weathered masonry wall shafts (Y 4..12)
  fillWeatheredWall(b, 10, 43, 4, 12, 79, 81);
  fillWeatheredWall(b, 65, 112, 4, 12, 75, 77);
  fillWeatheredWall(b, 63, 66, 4, 12, 75, 81);
  fillWeatheredWall(b, 8, 10, 4, 12, 16, 80);
  fillWeatheredWall(b, 10, 44, 4, 12, 12, 14);
  fillWeatheredWall(b, 44, 116, 4, 12, 6, 8);
  fillWeatheredWall(b, 43, 45, 4, 12, 6, 14);
  fillWeatheredWall(b, 115, 117, 4, 12, 8, 76);

  // Wall walkways (smooth stone at Y=12) + outer crenellations (Y=13..14)
  const wallSegments = [
    [12, 42, 79, 81, "south"],
    [66, 111, 75, 77, "south"],
    [8, 10, 18, 78, "west"],
    [12, 43, 12, 14, "north"],
    [46, 114, 6, 8, "north"],
    [115, 117, 10, 74, "east"]
  ];

  for (const [x1, x2, z1, z2, side] of wallSegments) {
    // Parapet base at Y=13 and alternating merlons at Y=14
    if (side === "south") {
      b.fill(x1, x2, 13, 13, z2, z2, "stone_bricks");
      for (let x = x1; x <= x2; x += 2) b.put(x, 14, z2, "chiseled_stone_bricks");
      // Buttresses every 8 blocks
      for (let x = x1 + 3; x <= x2 - 3; x += 8) b.fill(x, x, 2, 11, z2 + 1, z2 + 1, "deepslate_bricks");
    } else if (side === "north") {
      b.fill(x1, x2, 13, 13, z1, z1, "stone_bricks");
      for (let x = x1; x <= x2; x += 2) b.put(x, 14, z1, "chiseled_stone_bricks");
      for (let x = x1 + 3; x <= x2 - 3; x += 8) b.fill(x, x, 2, 11, z1 - 1, z1 - 1, "deepslate_bricks");
    } else if (side === "west") {
      b.fill(x1, x1, 13, 13, z1, z2, "stone_bricks");
      for (let z = z1; z <= z2; z += 2) b.put(x1, 14, z, "chiseled_stone_bricks");
      for (let z = z1 + 4; z <= z2 - 4; z += 8) b.fill(x1 - 1, x1 - 1, 2, 11, z, z, "deepslate_bricks");
    } else if (side === "east") {
      b.fill(x2, x2, 13, 13, z1, z2, "stone_bricks");
      for (let z = z1; z <= z2; z += 2) b.put(x2, 14, z, "chiseled_stone_bricks");
      for (let z = z1 + 4; z <= z2 - 4; z += 8) b.fill(x2 + 1, x2 + 1, 2, 11, z, z, "deepslate_bricks");
    }
  }

  // --- STAGE 3: Barbican Gatehouse (X 42..66, Z 77..94, Y 2..27) ---
  b.use("barbican-gate", "stage-gate");

  // Twin projecting gate towers
  b.hollowBox(42, 50, 2, 21, 78, 92, "stone_bricks", { thickness: 2 });
  b.hollowBox(58, 66, 2, 21, 78, 92, "stone_bricks", { thickness: 2 });
  b.hollowBox(42, 50, 2, 4, 78, 92, "deepslate_bricks", { thickness: 2 });
  b.hollowBox(58, 66, 2, 4, 78, 92, "deepslate_bricks", { thickness: 2 });

  // Central gate bridge over entry road (X 50..58, Z 79..90)
  b.hollowBox(50, 58, 9, 18, 79, 90, "stone_bricks", { thickness: 1 });
  b.fill(50, 58, 9, 9, 79, 90, "deepslate_bricks"); // Gate ceiling slab
  b.fill(50, 58, 14, 14, 79, 90, "spruce_planks"); // Upper chamber floor
  b.fill(50, 58, 18, 18, 79, 90, "stone_bricks"); // Roof deck
  b.crenellations(50, 58, 19, 79, 90, "chiseled_stone_bricks");

  // Cantilevered timber hoarding on gate towers
  b.hollowBox(41, 51, 18, 21, 77, 93, "dark_oak_planks", { thickness: 1 });
  b.hollowBox(57, 67, 18, 21, 77, 93, "dark_oak_planks", { thickness: 1 });
  // Vertical oak timber ribs
  for (const tx of [41, 46, 51, 57, 62, 67]) {
    b.fill(tx, tx, 18, 21, 77, 77, "dark_oak_log");
    b.fill(tx, tx, 18, 21, 93, 93, "dark_oak_log");
  }

  // Carve grand vaulted gate passage
  b.archOpeningZ(54, 2, 7, 7, 78, 93);
  // Floors inside gate towers
  b.fill(44, 48, 9, 9, 80, 90, "spruce_planks");
  b.fill(60, 64, 9, 9, 80, 90, "spruce_planks");
  b.fill(44, 48, 15, 15, 80, 90, "spruce_planks");
  b.fill(60, 64, 15, 15, 80, 90, "spruce_planks");

  // --- STAGE 4: Four Distinct Asymmetric Towers ---
  b.use("towers", "stage-towers");

  // 4A. Massive Southwest Cylindrical Bastion Tower (cx=12, cz=78, r=10, Y=2..32)
  b.cylinder(12, 78, 10, 2, 5, "deepslate_bricks", { hollow: true, thickness: 2 });
  b.cylinder(12, 78, 10, 6, 26, "stone_bricks", { hollow: true, thickness: 2 });
  b.cylinder(12, 78, 11, 27, 29, "stone_bricks", { hollow: true, thickness: 1.5 }); // Corbelled parapet
  b.cylinder(12, 78, 9.5, 12, 12, "spruce_planks", { hollow: false });
  b.cylinder(12, 78, 9.5, 20, 20, "spruce_planks", { hollow: false });
  b.cylinder(12, 78, 10, 27, 27, "stone_bricks", { hollow: false });
  // Circular crenellations
  for (let a = 0; a < 360; a += 18) {
    const rad = (a * Math.PI) / 180;
    const mx = Math.round(12 + Math.cos(rad) * 11);
    const mz = Math.round(78 + Math.sin(rad) * 11);
    b.put(mx, 30, mz, "chiseled_stone_bricks");
  }
  // Inner turret stairhead & flag mast
  b.hollowBox(10, 14, 28, 32, 76, 80, "stone_bricks");
  b.fill(12, 12, 32, 38, 78, 78, "spruce_log");

  // 4B. Tall Northeast Bell & Watchtower (X 108..122, Z 4..18, Y=2..46)
  b.hollowBox(108, 122, 2, 6, 4, 18, "deepslate_bricks", { thickness: 2 });
  b.hollowBox(109, 121, 7, 34, 5, 17, "stone_bricks", { thickness: 2 });
  // Corner stone pilasters
  for (const cx of [108, 122]) {
    for (const cz of [4, 18]) {
      b.fill(cx, cx, 7, 34, cz, cz, "polished_andesite");
    }
  }
  // Belfry open arches (Y 29..33)
  b.archOpeningZ(115, 29, 5, 5, 4, 18);
  b.archOpeningX(11, 29, 5, 5, 108, 122);
  // Interior timber floors
  for (const fy of [12, 20, 28, 34]) {
    b.fill(111, 119, fy, fy, 7, 15, "spruce_planks");
  }

  // 4C. Medium Southeast Cylindrical Turret (cx=114, cz=74, r=8, Y=2..26)
  b.cylinder(114, 74, 8, 2, 5, "deepslate_bricks", { hollow: true, thickness: 2 });
  b.cylinder(114, 74, 8, 6, 22, "stone_bricks", { hollow: true, thickness: 1.8 });
  b.cylinder(114, 74, 7.2, 12, 12, "spruce_planks", { hollow: false });
  b.cylinder(114, 74, 7.2, 21, 21, "spruce_planks", { hollow: false });

  // 4D. Northwest Stepped Guard Tower (X 8..22, Z 8..22, Y=2..30)
  b.hollowBox(8, 22, 2, 6, 8, 22, "deepslate_bricks", { thickness: 2 });
  b.hollowBox(9, 21, 7, 25, 9, 21, "stone_bricks", { thickness: 2 });
  b.hollowBox(8, 22, 26, 28, 8, 22, "stone_bricks", { thickness: 1 });
  b.fill(10, 20, 12, 12, 10, 20, "spruce_planks");
  b.fill(10, 20, 20, 20, 10, 20, "spruce_planks");
  b.fill(9, 21, 26, 26, 9, 21, "stone_bricks");
  b.crenellations(8, 22, 29, 8, 22, "chiseled_stone_bricks");

  // --- STAGE 5: Main Asymmetric Great Keep / Donjon (X 46..88, Z 12..44, Y=3..55) ---
  b.use("great-keep", "stage-keep-shell");

  // Main Keep body (X 48..84, Z 14..42, Y 4..34)
  b.hollowBox(48, 84, 4, 8, 14, 42, "deepslate_bricks", { thickness: 2 });
  fillWeatheredWall(b, 48, 84, 9, 32, 14, 15);
  fillWeatheredWall(b, 48, 84, 9, 32, 41, 42);
  fillWeatheredWall(b, 48, 49, 9, 32, 16, 40);
  fillWeatheredWall(b, 83, 84, 9, 32, 16, 40);

  // Asymmetric East Annex Tower fused into Keep (X 80..92, Z 18..34, Y 4..42)
  b.hollowBox(80, 92, 4, 8, 18, 34, "deepslate_bricks", { thickness: 2 });
  b.hollowBox(81, 91, 9, 38, 19, 33, "stone_bricks", { thickness: 2 });
  b.fill(82, 90, 12, 12, 20, 32, "dark_oak_planks");
  b.fill(82, 90, 22, 22, 20, 32, "dark_oak_planks");
  b.fill(82, 90, 32, 32, 20, 32, "dark_oak_planks");

  // Asymmetric West Corner Keep Turret (cx=49, cz=41, r=6, Y=4..40)
  b.cylinder(49, 41, 6, 4, 37, "stone_bricks", { hollow: true, thickness: 1.5 });
  b.cylinder(49, 41, 5, 12, 12, "spruce_planks", { hollow: false });
  b.cylinder(49, 41, 5, 22, 22, "spruce_planks", { hollow: false });
  b.cylinder(49, 41, 5, 32, 32, "spruce_planks", { hollow: false });

  // Central Upper Citadel Tower rising to roof base Y=43 (roof reaches Y=55 => height 56!)
  b.hollowBox(56, 76, 32, 42, 18, 36, "stone_bricks", { thickness: 2 });
  for (const px of [56, 76]) {
    for (const pz of [18, 36]) {
      b.fill(px, px, 32, 42, pz, pz, "chiseled_stone_bricks");
    }
  }

  // Keep interior floor decks (Grand Hall at Y=12, Royal Floor at Y=22, Upper Hall at Y=32)
  b.fill(50, 82, 12, 12, 16, 40, "dark_oak_planks");
  b.fill(50, 82, 22, 22, 16, 40, "spruce_planks");
  b.fill(50, 82, 32, 32, 16, 40, "stone_bricks");
  b.crenellations(48, 84, 33, 14, 42, "chiseled_stone_bricks");

  // Grand Hall interior stone columns
  for (const cx of [56, 76]) {
    for (const cz of [22, 30, 36]) {
      b.fill(cx, cx, 13, 21, cz, cz, "polished_andesite");
    }
  }
  // Keep main entrance portal on south face (Z=41..42, X=63..69)
  b.archOpeningZ(66, 13, 5, 6, 40, 43);
  // Lower vault entrance
  b.archOpeningZ(66, 4, 5, 5, 40, 43);

  // --- STAGE 6: Residential Wing, Craft Quarter & Bridges ---
  b.use("residential-wing", "stage-wings");

  // West Half-Timbered Residential Hall (X 14..38, Z 30..64, Y=2..17)
  b.hollowBox(14, 38, 2, 4, 30, 64, "deepslate_bricks", { thickness: 1 });
  b.hollowBox(14, 38, 5, 10, 30, 64, "stone_bricks", { thickness: 1 });
  b.fill(15, 37, 2, 2, 31, 63, "cobblestone");
  b.fill(15, 37, 10, 10, 31, 63, "oak_planks");
  // Upper overhanging half-timbered floor (X 13..39, Z 29..65, Y=11..16)
  b.hollowBox(13, 39, 11, 16, 29, 65, "birch_planks", { thickness: 1 });
  // Dark oak timber frame posts & horizontal beams
  for (let z = 29; z <= 65; z += 6) {
    b.fill(13, 13, 11, 16, z, z, "dark_oak_log");
    b.fill(39, 39, 11, 16, z, z, "dark_oak_log");
  }
  b.fill(13, 39, 11, 11, 29, 29, "dark_oak_log");
  b.fill(13, 39, 11, 11, 65, 65, "dark_oak_log");
  b.fill(13, 39, 16, 16, 29, 29, "dark_oak_log");
  b.fill(13, 39, 16, 16, 65, 65, "dark_oak_log");
  // Interior room dividers
  b.fill(15, 37, 3, 9, 46, 46, "oak_planks");
  b.clearBox(25, 27, 3, 5, 46, 46);
  b.fill(15, 37, 11, 15, 46, 46, "oak_planks");
  b.clearBox(25, 27, 11, 13, 46, 46);
  // Courtyard wooden balcony on east facade of residential wing (X 39..42, Z 40..54, Y 10..12)
  b.fill(39, 42, 10, 10, 40, 54, "spruce_planks");
  b.fill(42, 42, 11, 11, 40, 54, "dark_oak_planks");
  for (let z = 40; z <= 54; z += 7) b.fill(42, 42, 2, 12, z, z, "spruce_log");

  // Craft Quarter: Smithy & Stables on East Courtyard (X 86..109, Z 44..68)
  b.use("craft-quarter", "stage-wings");
  b.hollowBox(88, 108, 2, 8, 46, 66, "cobblestone", { thickness: 1 });
  b.fill(89, 107, 2, 2, 47, 65, "andesite");
  // Open archway facing courtyard (-X)
  b.clearBox(88, 88, 3, 6, 52, 60);
  // Stone forge chimney on east side
  b.fill(107, 109, 2, 16, 54, 58, "bricks");
  b.clearBox(108, 108, 3, 15, 55, 57);

  // Bridges & Ceremonial Staircases
  b.use("bridges-walkways", "stage-wings");
  // Elevated stone bridge linking Residential Wing (X=38, floor Y=10) to Great Keep (X=48, floor Y=12) at Z=34..38
  b.fill(38, 48, 11, 11, 34, 38, "stone_bricks");
  b.fill(46, 48, 12, 12, 35, 37, "stone_bricks"); // Smooth 1-block step into Keep floor Y=12
  b.fill(38, 48, 12, 12, 34, 34, "chiseled_stone_bricks");
  b.fill(38, 48, 12, 12, 38, 38, "chiseled_stone_bricks");
  // Bridge support arch piers
  b.fill(42, 44, 2, 10, 34, 34, "stone_bricks");
  b.fill(42, 44, 2, 10, 38, 38, "stone_bricks");
  b.clearBox(38, 39, 11, 15, 35, 37);
  b.clearBox(48, 49, 13, 16, 35, 37);

  // Grand ceremonial staircase ascending from courtyard (Z=54, Y=2) to Keep Grand Hall (Z=44, Y=12)
  for (let step = 0; step <= 10; step++) {
    const z = 54 - step;
    const y = 2 + step;
    b.fill(62, 70, 2, y, z, z, "stone_bricks");
    b.put(62, y + 1, z, "chiseled_stone_bricks");
    b.put(70, y + 1, z, "chiseled_stone_bricks");
  }
  b.fill(62, 70, 12, 12, 42, 44, "polished_andesite");

  // Courtyard stone staircase ascending onto the South Curtain Wall battlements (X 28..38, Z=77..78, Y=2..12)
  for (let step = 0; step <= 10; step++) {
    const x = 38 - step;
    const y = 2 + step;
    b.fill(x, x, 2, y, 77, 78, "stone_bricks");
  }

  // Interior Keep Staircase 1: Lower Vault (Y=4) -> Throne Hall (Y=12) along East inner wall (X=79..81)
  b.clearBox(79, 81, 12, 12, 24, 35);
  for (let step = 0; step <= 8; step++) {
    const z = 34 - step;
    const y = 4 + step;
    b.fill(79, 81, y, y, z, z, "polished_andesite");
  }

  // Interior Keep Staircase 2: Throne Hall (Y=13) -> Royal Chambers (Y=22) along West inner wall (X=51..53)
  b.clearBox(51, 53, 22, 22, 19, 31);
  for (let step = 0; step <= 9; step++) {
    const z = 30 - step;
    const y = 13 + step;
    b.fill(51, 53, y, y, z, z, "dark_oak_planks");
  }

  // Interior Residential Wing Staircase: 1st floor (Y=3) -> 2nd floor (Y=10) along X=16..18
  b.clearBox(16, 18, 10, 10, 50, 61);
  for (let step = 0; step <= 7; step++) {
    const z = 60 - step;
    const y = 3 + step;
    b.fill(16, 18, y, y, z, z, "oak_planks");
  }

  // --- STAGE 7: Complex Deepslate Roofs & Spires ---
  b.use("great-keep", "stage-roofs");
  // Upper citadel steep roof reaching Y=54 + gold spire finial at Y=55 (total height = 56)
  b.gableRoofZ(54, 78, 16, 38, 42, "deepslate_tiles", "stone_bricks");
  // Central keep turret finial reaching Y=55
  b.fill(66, 66, 53, 55, 27, 27, "gold_block");
  // East Keep Annex pyramid roof
  b.cone(86, 26, 7.5, 38, 11, "deepslate_tiles");
  b.put(86, 49, 26, "gold_block");
  // West Keep Turret conical spire
  b.cone(49, 41, 7, 37, 11, "deepslate_tiles");
  b.put(49, 48, 41, "gold_block");

  b.use("barbican-gate", "stage-roofs");
  // Barbican twin tower steep roofs
  b.cone(46, 85, 6.2, 22, 8, "deepslate_tiles");
  b.cone(62, 85, 6.2, 22, 8, "deepslate_tiles");

  b.use("towers", "stage-roofs");
  // Tall Northeast Watchtower spire
  b.cone(115, 11, 8.2, 35, 12, "deepslate_tiles");
  b.put(115, 47, 11, "gold_block");
  // Southeast Turret conical roof
  b.cone(114, 74, 9, 22, 10, "deepslate_tiles");
  b.put(114, 32, 74, "gold_block");

  b.use("residential-wing", "stage-roofs");
  // Residential hall pitched roof + cross dormer gable
  b.gableRoofZ(12, 40, 28, 66, 16, "deepslate_tiles", "birch_planks");
  // Chimney rising through residential roof
  b.fill(17, 19, 2, 31, 36, 38, "bricks");

  b.use("craft-quarter", "stage-roofs");
  // Smithy spruce roof
  b.gableRoofZ(87, 109, 45, 67, 8, "spruce_planks", "dark_oak_planks");

  // --- STAGE 8: Windows, Portcullis, Doors & Detailed Interiors ---
  b.use("barbican-gate", "stage-openings-interior");
  // Iron portcullis teeth at gate entrance
  b.fill(52, 56, 6, 8, 90, 90, "iron_bars");
  b.fill(52, 56, 6, 8, 80, 80, "iron_bars");
  // Gate tower slit windows
  for (const wx of [46, 62]) {
    b.fill(wx, wx, 11, 13, 92, 92, "iron_bars");
    b.fill(wx, wx, 19, 20, 93, 93, "glass");
  }

  b.use("great-keep", "stage-openings-interior");
  // Stained glass lancet windows on Grand Hall south & north facades
  for (const wx of [54, 60, 72, 78]) {
    b.fill(wx, wx, 15, 19, 41, 42, "blue_stained_glass");
    b.put(wx, 17, 42, "yellow_stained_glass");
    b.fill(wx, wx, 15, 19, 14, 15, "blue_stained_glass");
    b.fill(wx, wx, 25, 28, 41, 42, "glass");
    b.fill(wx, wx, 25, 28, 14, 15, "glass");
  }
  // Upper citadel windows
  for (const wx of [61, 66, 71]) {
    b.fill(wx, wx, 35, 39, 35, 36, "yellow_stained_glass");
    b.fill(wx, wx, 35, 39, 18, 19, "blue_stained_glass");
  }
  // Throne Hall flush red carpet, banquet tables & golden throne dais
  b.fill(64, 68, 12, 12, 20, 40, "red_wool");
  b.fill(63, 69, 13, 14, 17, 20, "polished_andesite");
  b.fill(65, 67, 15, 17, 17, 17, "gold_block");
  // Banquet oak tables along left & right aisles of Throne Hall
  b.fill(59, 60, 13, 13, 25, 34, "spruce_planks");
  b.fill(72, 73, 13, 13, 25, 34, "spruce_planks");
  // Grand Hall glowing chandeliers & wall lanterns
  for (const cz of [24, 34]) {
    b.fill(65, 67, 20, 20, cz, cz, "glowstone");
    b.put(66, 21, cz, "iron_bars");
  }
  for (const [lx, ly, lz] of [
    [56, 16, 23], [76, 16, 23], [56, 16, 35], [76, 16, 35],
    [63, 16, 18], [69, 16, 18]
  ]) {
    b.put(lx, ly, lz, "lantern");
  }

  // Lower Vault / Armory interior (Y=4..11) — stone pillars, weapon chests, furnaces & lanterns
  for (const cx of [58, 74]) {
    for (const cz of [22, 32]) {
      b.fill(cx, cx, 4, 11, cz, cz, "deepslate_bricks");
      b.put(cx, 8, cz + 1, "lantern");
    }
  }
  b.fill(64, 68, 3, 3, 18, 40, "polished_andesite");
  for (const cz of [20, 24, 28]) {
    b.put(52, 4, cz, "chest");
    b.put(52, 4, cz + 1, "crafting_table");
    b.put(76, 4, cz, "furnace");
  }
  b.fill(64, 68, 10, 10, 26, 26, "glowstone");

  // Royal apartments furniture & warm lighting (Y=23)
  b.fill(62, 70, 22, 22, 22, 34, "blue_wool");
  b.put(56, 23, 20, "oak_bed");
  b.put(57, 23, 20, "oak_bed");
  b.fill(54, 54, 23, 25, 22, 28, "bookshelf");
  b.put(78, 23, 20, "chest");
  b.put(78, 23, 22, "crafting_table");
  b.put(78, 23, 24, "furnace");
  b.fill(65, 67, 30, 30, 28, 28, "glowstone");
  b.put(66, 31, 28, "iron_bars");
  b.put(60, 26, 20, "lantern");
  b.put(74, 26, 20, "lantern");

  b.use("residential-wing", "stage-openings-interior");
  // Windows & walkable open doorway in residential wing
  for (const wz of [34, 40, 52, 58]) {
    b.fill(38, 38, 6, 8, wz, wz + 1, "glass");
    b.fill(39, 39, 13, 14, wz, wz + 1, "glass");
    b.fill(14, 14, 6, 8, wz, wz + 1, "glass");
    b.fill(13, 13, 13, 14, wz, wz + 1, "glass");
  }
  // Open courtyard archway into Residential Hall so players walk smoothly inside
  b.clearBox(38, 38, 3, 5, 48, 50);
  b.put(39, 6, 49, "lantern");
  // Residential interior furniture (flush carpet + bookshelves + ceiling lanterns)
  b.fill(16, 16, 3, 5, 33, 42, "bookshelf");
  b.fill(22, 30, 2, 2, 35, 42, "red_wool");
  b.put(26, 8, 38, "lantern");
  b.put(26, 8, 54, "lantern");
  b.put(26, 15, 38, "lantern");
  b.put(26, 15, 54, "lantern");
  b.put(20, 11, 52, "oak_bed");
  b.put(20, 11, 56, "oak_bed");
  b.put(22, 11, 60, "chest");
  b.put(24, 11, 60, "crafting_table");
  b.put(26, 3, 58, "furnace");

  b.use("craft-quarter", "stage-openings-interior");
  b.fill(104, 106, 3, 4, 54, 58, "furnace");
  b.put(94, 3, 49, "crafting_table");
  b.put(96, 3, 49, "chest");
  b.put(98, 3, 49, "chest");
  b.put(92, 7, 56, "lantern");
  b.put(102, 7, 56, "lantern");
  b.put(98, 7, 56, "glowstone");

  // --- STAGE 9: Courtyard Paving, Garden, Well, Trees, Lanterns & Banners ---
  b.use("site-courtyard", "stage-courtyard");
  // Main cobbled road from Barbican Gate (Z=94) to Ceremonial Stairs (Z=55)
  b.fill(51, 57, 1, 1, 58, 95, "cobblestone");
  b.fill(52, 56, 1, 1, 58, 95, "gravel");
  // Diagonal/stepped road branches to Residential Wing and Craft Quarter
  b.fill(39, 68, 1, 1, 56, 60, "gravel");
  b.fill(68, 88, 1, 1, 54, 58, "gravel");

  // Courtyard Garden & Stone Well (East-central courtyard X 74..85, Z 60..72)
  b.fill(74, 85, 1, 1, 60, 72, "grass_block");
  b.hollowBox(78, 81, 2, 3, 64, 67, "cobblestone");
  b.put(78, 4, 64, "oak_log");
  b.put(81, 4, 64, "oak_log");
  b.put(78, 4, 67, "oak_log");
  b.put(81, 4, 67, "oak_log");
  b.fill(78, 81, 5, 5, 64, 67, "spruce_planks");
  // Courtyard oak trees
  b.tree(75, 2, 62, "oak_log", "oak_leaves", 4, 2);
  b.tree(32, 2, 71, "oak_log", "oak_leaves", 5, 3);
  b.tree(98, 2, 24, "spruce_log", "spruce_leaves", 6, 2);

  // Courtyard & wall lanterns
  for (const [lx, ly, lz] of [
    [49, 4, 88], [59, 4, 88], [50, 4, 68], [58, 4, 68],
    [62, 14, 43], [70, 14, 43], [41, 13, 36], [45, 13, 36],
    [25, 15, 79], [90, 15, 75], [115, 15, 42]
  ]) {
    b.put(lx, ly, lz, "lantern");
  }

  // Heraldic castle banners on gatehouse & southwest tower
  b.fill(46, 46, 13, 16, 93, 93, "red_wool");
  b.fill(62, 62, 13, 16, 93, 93, "blue_wool");
  b.fill(13, 15, 36, 37, 78, 78, "blue_wool");

  return compileBlueprint(CASTLE_SPEC, b.finish());
}
