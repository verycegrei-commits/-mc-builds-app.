import { createBlueprintBuilder, compileBlueprint } from "../blueprint-core.js";

function buildFloatingIsland(b, cx, cz, topY, rx, rz, depth, topMat = "grass_block") {
  for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z++) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const d = Math.hypot(nx, nz);
      const jitter = Math.sin(x * 0.45) * 0.08 + Math.cos(z * 0.45) * 0.08;
      if (d + jitter <= 1.0) {
        const localDepth = Math.max(1, Math.round(depth * Math.pow(Math.max(0, 1 - d), 1.35)));
        b.put(x, topY, z, topMat);
        b.put(x, topY - 1, z, "dirt");
        for (let dy = 2; dy <= localDepth; dy++) {
          // Hollow core for big islands to stay fast while keeping solid shell
          const isShell = dy >= localDepth - 1 || d >= 0.72 || dy === 2;
          if (isShell) {
            const rock = dy > localDepth * 0.65 ? "cobbled_deepslate" : ((x + dy + z) % 3 === 0 ? "andesite" : "stone");
            b.put(x, topY - dy, z, rock);
          }
        }
      }
    }
  }
}

export const SKY_ARCHIPELAGO_SPEC = {
  id: "sky-archipelago",
  title: "Небесный Архипелаг «Этерия»",
  subtitle: "Фантастический мегапроект из трёх парящих островов",
  description: "Трёхуровневый ансамбль парящих островов с каменными подвесными мостами: главный остров обсерватории с куполом из окисленной меди и аметистовым маяком, остров древнего мирового древа и библиотеки, а также западный остров с мельницей и причалом.",
  category: "fantasy",
  categories: ["fantasy", "unusual", "complex", "city"],
  tag: "ФАНТАСТИЧЕСКИЙ МЕГАПРОЕКТ",
  difficulty: "expert",
  previewImage: "./src/assets/images/preview_sky_archipelago_1798026717984.jpg",
  colors: ["#4a6869", "#17202a"],
  frontFacing: "+Z (Юг — обзорная панорама мостов и обсерватории)",
  architectureMeta: {
    type: "author-design",
    accuracyLabel: "Фантастический авторский комплекс (точные координаты 1:1)",
    realWorldDimensions: null,
    scale: "1 блок = 1 м (масштаб Minecraft)",
    references: []
  },
  sections: [
    { id: "central-island", name: "Главный парящий остров", description: "Центральный каменный остров с газоном, террасой и кристаллами снизу." },
    { id: "side-islands", name: "Остров Древа и Остров Мельницы", description: "Восточный садовый остров и западный ремесленный остров на разных высотах." },
    { id: "sky-bridges", name: "Арочные небесные мосты", description: "Три дугообразных моста с перилами и фонарями между островами." },
    { id: "observatory", name: "Башня-обсерватория с куполом", description: "Центральная башня из камня и сланца с медным куполом и аметистовым шпилем." },
    { id: "ancient-tree", name: "Древнее дерево и павильон", description: "Монументальное раскидистое дубовое дерево и читальный павильон." },
    { id: "windmill-decor", name: "Ветряная мельница и декор", description: "Мельница с лопастями на западном острове, кристаллы и освещение." }
  ],
  stages: [
    {
      id: "sa-central-island",
      title: "1. Главный парящий остров и кристальное основание",
      description: "Формирование перевёрнутого скального конуса главного острова и верхней площадки.",
      camera: { yaw: 0.7, pitch: 0.55, distanceFactor: 1.2 }
    },
    {
      id: "sa-side-islands",
      title: "2. Восточный и западный парящие острова",
      description: "Создание двух спутниковых островов на разных отметках высоты.",
      camera: { yaw: -0.55, pitch: 0.55, distanceFactor: 1.25 }
    },
    {
      id: "sa-bridges",
      title: "3. Небесные арочные мосты между островами",
      description: "Перекидка трёх мостов с каменными арками, дощатым настилом и фонарями.",
      camera: { yaw: 0.15, pitch: 0.48, distanceFactor: 1.15 }
    },
    {
      id: "sa-observatory",
      title: "4. Обсерватория, медный купол и аметистовый маяк",
      description: "Возведение главной башни-обсерватории с куполом из окисленной меди.",
      camera: { yaw: 0.5, pitch: 0.42, distanceFactor: 1.08 }
    },
    {
      id: "sa-tree-windmill",
      title: "5. Древнее дерево, библиотека и мельница",
      description: "Постройка гигантского дерева, садовой беседки на востоке и ветряной мельницы на западе.",
      camera: { yaw: 1.1, pitch: 0.48, distanceFactor: 1.2 }
    }
  ],
  floors: [
    { id: "sa-fl-0", label: "Нижние скальные корни и кристаллы (Y 0–13)", yFrom: 0, yTo: 13, planY: 10 },
    { id: "sa-fl-1", label: "Поверхность островов и мосты (Y 14–22)", yFrom: 14, yTo: 22, planY: 18 },
    { id: "sa-fl-2", label: "Башня, мельница и ствол древа (Y 23–34)", yFrom: 23, yTo: 34, planY: 26 },
    { id: "sa-fl-3", label: "Медный купол, крона и шпиль (Y 35–45)", yFrom: 35, yTo: 45, planY: 37 }
  ]
};

export function generateSkyArchipelagoBlueprint() {
  const b = createBlueprintBuilder({
    sections: SKY_ARCHIPELAGO_SPEC.sections,
    stages: SKY_ARCHIPELAGO_SPEC.stages
  });

  // Footprint: X 0..63 (64), Y 0..45 (46), Z 0..51 (52)

  // --- STAGE 1: Central Observatory Island (cx=31, cz=18, topY=18, rx=14, rz=12, depth=17) ---
  b.use("central-island", "sa-central-island");
  buildFloatingIsland(b, 31, 18, 18, 14, 12, 17);
  // Hanging amethyst crystal cluster under central island (down to Y=0)
  b.fill(30, 32, 0, 3, 17, 19, "amethyst_block");
  b.put(31, 0, 18, "sea_lantern");
  b.fill(26, 27, 4, 6, 15, 16, "amethyst_block");
  b.fill(35, 36, 5, 7, 21, 22, "amethyst_block");

  // --- STAGE 2: Western Windmill Island & Eastern Ancient Tree Island ---
  b.use("side-islands", "sa-side-islands");
  // Western Island (cx=10, cz=36, topY=15, rx=10, rz=10, depth=12)
  buildFloatingIsland(b, 10, 36, 15, 10, 10, 12);
  b.fill(9, 11, 2, 4, 35, 37, "amethyst_block");

  // Eastern Sky-Garden Island (cx=52, cz=33, topY=17, rx=11, rz=11, depth=13)
  buildFloatingIsland(b, 52, 33, 17, 11, 11, 13);
  b.fill(51, 53, 3, 5, 32, 34, "amethyst_block");
  // Small glowing sky pond on eastern island
  b.fill(46, 50, 17, 17, 36, 40, "prismarine_bricks");
  b.put(48, 17, 38, "sea_lantern");

  // --- STAGE 3: Three Arched Sky Bridges ---
  b.use("sky-bridges", "sa-bridges");

  function buildBridge(x0, y0, z0, x1, y1, z1, archHeight = 3) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.max(1, Math.hypot(dx, dz));
    const px = -dz / len;
    const pz = dx / len;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t;
      const cz = z0 + dz * t;
      const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * archHeight);
      for (let w = -1.5; w <= 1.5; w += 0.75) {
        const bx = Math.round(cx + px * w);
        const bz = Math.round(cz + pz * w);
        b.put(bx, y, bz, Math.abs(w) > 1.0 ? "stone_bricks" : "spruce_planks");
        if (Math.abs(w) > 1.0) {
          b.put(bx, y + 1, bz, s % 4 === 0 ? "lantern" : "dark_oak_planks");
          b.put(bx, y - 1, bz, "deepslate_bricks");
        }
      }
    }
  }

  // Bridge 1: Central (23, 18, 25) -> Western (14, 15, 31)
  buildBridge(23, 18, 25, 14, 15, 31, 3);
  // Bridge 2: Central (39, 18, 24) -> Eastern (46, 17, 28)
  buildBridge(39, 18, 24, 46, 17, 28, 3);
  // Bridge 3: Grand Southern Span Western (18, 15, 38) -> Eastern (43, 17, 37)
  buildBridge(18, 15, 38, 43, 17, 37, 4);

  // --- STAGE 4: Central Observatory Tower with Oxidized Copper Dome ---
  b.use("observatory", "sa-observatory");
  // Octagonal/cylindrical stone observatory base (cx=28, cz=15, Y=19..34)
  b.cylinder(28, 15, 7, 19, 22, "deepslate_bricks", { hollow: true, thickness: 1.6 });
  b.cylinder(28, 15, 6.2, 23, 33, "stone_bricks", { hollow: true, thickness: 1.4 });
  b.cylinder(28, 15, 5.5, 19, 19, "oak_planks", { hollow: false });
  b.cylinder(28, 15, 5.5, 26, 26, "spruce_planks", { hollow: false });
  b.cylinder(28, 15, 5.5, 33, 33, "spruce_planks", { hollow: false });
  // Timber ribs & observatory viewing balcony at Y=33
  b.cylinder(28, 15, 7.2, 33, 34, "dark_oak_planks", { hollow: true, thickness: 1.2 });
  // Oxidized Copper Hemisphere Dome (Y=35..41)
  for (let dy = 0; dy <= 6; dy++) {
    const r = Math.sqrt(Math.max(0, 36 - dy * dy));
    b.cylinder(28, 15, r, 35 + dy, 35 + dy, dy % 3 === 0 ? "copper_block" : "oxidized_copper", {
      hollow: dy < 5,
      thickness: 1.4
    });
  }
  // Amethyst & Gold Beacon Finial reaching Y=45 (total height = 46!)
  b.fill(28, 28, 41, 45, 15, 15, "amethyst_block");
  b.put(28, 42, 15, "gold_block");
  b.put(28, 45, 15, "sea_lantern");
  // Observatory doorway & glowing windows
  b.archOpeningZ(28, 19, 3, 4, 20, 23);
  for (const [wx, wz] of [[28, 21], [28, 9], [22, 15], [34, 15]]) {
    b.fill(wx, wx, 28, 31, wz, wz, "yellow_stained_glass");
  }
  // Interior observatory desk & library
  b.fill(25, 31, 20, 22, 12, 12, "bookshelf");
  b.put(28, 20, 15, "crafting_table");
  b.put(26, 20, 16, "chest");
  b.put(28, 27, 15, "sea_lantern");

  // --- STAGE 5: Giant Ancient Tree, Pavilion & Western Windmill ---
  b.use("ancient-tree", "sa-tree-windmill");
  // Monumental Ancient Sky Tree on Eastern Island (cx=54, cz=31, Y 18..38)
  b.cylinder(54, 31, 2.4, 18, 26, "dark_oak_log", { hollow: false });
  // Spreading roots
  for (const [rx, rz] of [[51, 31], [57, 31], [54, 28], [54, 34]]) {
    b.fill(rx, rx, 18, 20, rz, rz, "dark_oak_log");
  }
  // Layered lush oak canopy (Y 27..38)
  for (let dy = 0; dy <= 10; dy++) {
    const r = dy < 3 ? 6 + dy : Math.max(2, 10 - (dy - 2) * 1.1);
    for (let x = 44; x <= 63; x++) {
      for (let z = 21; z <= 41; z++) {
        const d = Math.hypot(x - 54, z - 31);
        const wave = Math.sin(x * 0.6 + dy) * 0.8 + Math.cos(z * 0.6) * 0.8;
        if (d + wave <= r && (dy === 0 || dy >= 8 || d >= r - 2.2)) {
          b.put(x, 27 + dy, z, (x + yHash(dy, z)) % 4 === 0 ? "spruce_leaves" : "oak_leaves");
        }
      }
    }
  }
  // Hanging tree lanterns
  for (const [lx, lz] of [[49, 28], [59, 34], [52, 37]]) {
    b.put(lx, 26, lz, "lantern");
  }

  // Garden Reading Pavilion on Central Island East terrace (X 36..41, Z 12..18, Y=19..24)
  b.fill(36, 41, 19, 19, 12, 18, "birch_planks");
  for (const px of [36, 41]) {
    for (const pz of [12, 18]) b.fill(px, px, 20, 23, pz, pz, "oak_log");
  }
  b.fill(35, 42, 24, 24, 11, 19, "oxidized_copper");
  b.fill(37, 40, 20, 22, 13, 13, "bookshelf");
  b.put(39, 23, 15, "lantern");

  // Western Island Windmill & Supply Pier (cx=9, cz=34, Y=16..31)
  b.use("windmill-decor", "sa-tree-windmill");
  b.hollowBox(6, 12, 16, 20, 31, 37, "cobblestone");
  b.hollowBox(7, 11, 21, 27, 32, 36, "birch_planks");
  b.fill(7, 11, 16, 16, 32, 36, "oak_planks");
  b.fill(7, 11, 22, 22, 32, 36, "oak_planks");
  b.cone(9, 34, 3.6, 28, 4, "spruce_planks");
  // Windmill rotor & white wool sails on south facade (Z=38)
  b.put(9, 25, 37, "dark_oak_log");
  b.put(9, 25, 38, "dark_oak_log");
  for (let arm = 1; arm <= 5; arm++) {
    b.put(9 + arm, 25, 38, "oak_planks");
    b.put(9 + arm, 26, 38, "white_wool");
    b.put(9 - arm, 25, 38, "oak_planks");
    b.put(9 - arm, 24, 38, "white_wool");
    b.put(9, 25 + arm, 38, "oak_planks");
    b.put(8, 25 + arm, 38, "white_wool");
    b.put(9, 25 - arm, 38, "oak_planks");
    b.put(10, 25 - arm, 38, "white_wool");
  }
  // Windmill interior storage
  b.put(8, 17, 33, "crafting_table");
  b.put(10, 17, 33, "chest");
  b.put(10, 17, 35, "furnace");
  b.archOpeningZ(9, 16, 1, 2, 36, 38);

  // Small dock jetty on Eastern Island south edge (Z 44..49)
  b.fill(50, 54, 17, 17, 43, 49, "spruce_planks");
  b.put(50, 18, 49, "lantern");
  b.put(54, 18, 49, "lantern");
  b.fill(26, 36, 18, 18, 22, 24, "gravel"); // Courtyard path

  return compileBlueprint(SKY_ARCHIPELAGO_SPEC, b.finish());
}

function yHash(a, b) {
  return Math.abs(a * 7 + b * 13);
}
