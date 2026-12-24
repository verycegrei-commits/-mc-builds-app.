import { createBuildBlocks } from "../../models.js";
import { compileBlueprint } from "../blueprint-core.js";
import { CASTLE_SPEC, generateCastleBlueprint } from "./castle.js";
import { MANOR_SPEC, generateManorBlueprint } from "./manor.js";
import { CLIFF_FORTRESS_SPEC, generateCliffFortressBlueprint } from "./cliff-fortress.js";
import { CATHEDRAL_SPEC, generateCathedralBlueprint } from "./cathedral.js";
import { SKY_ARCHIPELAGO_SPEC, generateSkyArchipelagoBlueprint } from "./sky-archipelago.js";

function wrapClassicBuild(spec, id, stageClassifier, sectionClassifier) {
  const raw = createBuildBlocks(id).map((block) => ({
    x: block.x,
    y: block.y,
    z: block.z,
    material: block.material,
    stage: stageClassifier(block),
    section: sectionClassifier(block)
  }));
  return compileBlueprint(spec, raw);
}

const FOREST_CABIN_SPEC = {
  id: "forest-cabin",
  title: "Лесная хижина",
  subtitle: "Стартовый дом для выживания с интерьером",
  description: "Уютный стартовый дом с булыжниковым фундаментом, дубовым срубом, двускатной еловой крышей, каменным дымоходом и компактным интерьером (кровать, сундук, верстак и печь).",
  category: "small-house",
  categories: ["small-house", "medieval"],
  tag: "НЕБОЛЬШИЕ ДОМА",
  difficulty: "easy",
  colors: ["#496b3e", "#1c3527"],
  frontFacing: "+Z (Юг — входной проём)",
  sections: [
    { id: "base", name: "Фундамент", description: "Булыжниковая площадка 7×7." },
    { id: "walls", name: "Стены и угловые брёвна", description: "Дубовый каркас с окнами." },
    { id: "roof", name: "Двускатная крыша и труба", description: "Еловая кровля со свесами и дымоход." },
    { id: "interior", name: "Интерьер", description: "Кровать, верстак, сундук и печь." }
  ],
  stages: [
    { id: "fc-base", title: "1. Фундамент", description: "Укладка основания 7×7 из булыжника.", camera: { yaw: 0.72, pitch: 0.72, distanceFactor: 1.2 } },
    { id: "fc-walls", title: "2. Каркас, стены и окна", description: "Угловые брёвна, стены из дубовых досок и остекление.", camera: { yaw: 0.45, pitch: 0.48, distanceFactor: 1.2 } },
    { id: "fc-roof", title: "3. Крыша и дымоход", description: "Двускатная еловая кровля со свесами и труба.", camera: { yaw: 0.9, pitch: 0.52, distanceFactor: 1.25 } },
    { id: "fc-interior", title: "4. Интерьер", description: "Расстановка кровати, верстака, печи и сундука.", camera: { yaw: 0.3, pitch: 0.55, distanceFactor: 1.15 } }
  ],
  floors: [
    { id: "fc-fl-0", label: "Фундамент (Y 0)", yFrom: 0, yTo: 0, planY: 0 },
    { id: "fc-fl-1", label: "Жилой этаж (Y 1–3)", yFrom: 1, yTo: 3, planY: 1 },
    { id: "fc-fl-2", label: "Крыша (Y 4–8)", yFrom: 4, yTo: 8, planY: 4 }
  ]
};

const WATCHTOWER_SPEC = {
  id: "watchtower",
  title: "Сторожевая башня",
  subtitle: "Каменная оборонительная башня со смотровой площадкой",
  description: "Высокая каменная башня с дубовыми угловыми опорами, верхней камерой, смотровой площадкой и зубчатым парапетом.",
  category: "tower",
  categories: ["tower", "medieval"],
  tag: "БАШНИ И ОБОРОНА",
  difficulty: "easy",
  colors: ["#59635c", "#252d2a"],
  frontFacing: "+Z (Юг)",
  sections: [
    { id: "plinth", name: "Основание", description: "Каменная площадка 7×7." },
    { id: "shaft", name: "Ствол башни", description: "Каменная кладка с угловыми опорами из дуба." },
    { id: "crown", name: "Верхний ярус и зубцы", description: "Смотровая площадка, парапет и крыша." }
  ],
  stages: [
    { id: "wt-base", title: "1. Фундамент башни", description: "Каменное основание 7×7.", camera: { yaw: 0.72, pitch: 0.72, distanceFactor: 1.25 } },
    { id: "wt-shaft", title: "2. Ствол башни и опоры", description: "Возведение стен и угловых брёвен до уровня 6.", camera: { yaw: 0.5, pitch: 0.45, distanceFactor: 1.25 } },
    { id: "wt-crown", title: "3. Смотровая площадка и зубцы", description: "Перекрытие, верхняя камера, зубцы и шатёр.", camera: { yaw: 0.85, pitch: 0.5, distanceFactor: 1.25 } }
  ],
  floors: [
    { id: "wt-fl-0", label: "Основание (Y 0)", yFrom: 0, yTo: 0, planY: 0 },
    { id: "wt-fl-1", label: "Нижний ярус (Y 1–5)", yFrom: 1, yTo: 5, planY: 2 },
    { id: "wt-fl-2", label: "Верхняя камера (Y 6–8)", yFrom: 6, yTo: 8, planY: 7 },
    { id: "wt-fl-3", label: "Зубцы и кровля (Y 9–10)", yFrom: 9, yTo: 10, planY: 9 }
  ]
};

const MODERN_VILLA_SPEC = {
  id: "modern-villa",
  title: "Современная вилла",
  subtitle: "Двухуровневая вилла с панорамным остеклением",
  description: "Светлая вилла из белого бетона и кварца с панорамным фасадом, смещённым вторым этажом, балконом и плоской консольной крышей.",
  category: "modern",
  categories: ["modern", "mansion"],
  tag: "СОВРЕМЕННАЯ АРХИТЕКТУРА",
  difficulty: "medium",
  colors: ["#526c70", "#23383a"],
  frontFacing: "+Z (Юг — панорамный фасад)",
  sections: [
    { id: "ground-floor", name: "1-й этаж и терраса", description: "Кварцевый фундамент, бетонный каркас и панорамный фасад." },
    { id: "upper-wing", name: "2-й смещённый этаж и балкон", description: "Верхнее жилое крыло со стеклянным ограждением балкона." },
    { id: "flat-roof", name: "Консольная плоская крыша", description: "Выступающая кварцевая плита кровли." }
  ],
  stages: [
    { id: "mv-base", title: "1. Кварцевый фундамент и пол", description: "Основание 11×9 из кварца и тёмного дерева.", camera: { yaw: 0.7, pitch: 0.72, distanceFactor: 1.2 } },
    { id: "mv-first", title: "2. Стены и остекление 1-го этажа", description: "Бетонный каркас и панорамный стеклянный фасад.", camera: { yaw: 0.35, pitch: 0.45, distanceFactor: 1.2 } },
    { id: "mv-second", title: "3. Смещённый 2-й этаж и балкон", description: "Перекрытие, верхнее крыло и стеклянные перила балкона.", camera: { yaw: 0.85, pitch: 0.48, distanceFactor: 1.2 } },
    { id: "mv-roof", title: "4. Плоская консольная крыша", description: "Кварцевая плита перекрытия крыши.", camera: { yaw: 0.6, pitch: 0.55, distanceFactor: 1.2 } }
  ],
  floors: [
    { id: "mv-fl-0", label: "Фундамент (Y 0)", yFrom: 0, yTo: 0, planY: 0 },
    { id: "mv-fl-1", label: "1-й этаж (Y 1–3)", yFrom: 1, yTo: 3, planY: 2 },
    { id: "mv-fl-2", label: "2-й этаж и балкон (Y 4–6)", yFrom: 4, yTo: 6, planY: 5 },
    { id: "mv-fl-3", label: "Крыша (Y 7)", yFrom: 7, yTo: 7, planY: 7 }
  ]
};

const GENERATORS = new Map([
  ["asymmetric-castle", generateCastleBlueprint],
  ["asymmetric-manor", generateManorBlueprint],
  ["cliff-fortress", generateCliffFortressBlueprint],
  ["gothic-cathedral", generateCathedralBlueprint],
  ["sky-archipelago", generateSkyArchipelagoBlueprint],
  [
    "forest-cabin",
    () =>
      wrapClassicBuild(
        FOREST_CABIN_SPEC,
        "forest-cabin",
        (b) => {
          if (b.y === 0) return "fc-base";
          if (["red_wool", "chest", "crafting_table", "furnace"].includes(b.material)) return "fc-interior";
          if (b.y >= 4 && (b.material === "spruce_planks" || b.material === "stone_bricks")) return "fc-roof";
          return "fc-walls";
        },
        (b) => {
          if (b.y === 0) return "base";
          if (["red_wool", "chest", "crafting_table", "furnace"].includes(b.material)) return "interior";
          if (b.y >= 4 && (b.material === "spruce_planks" || b.material === "stone_bricks")) return "roof";
          return "walls";
        }
      )
  ],
  [
    "watchtower",
    () =>
      wrapClassicBuild(
        WATCHTOWER_SPEC,
        "watchtower",
        (b) => {
          if (b.y === 0) return "wt-base";
          if (b.y <= 5) return "wt-shaft";
          return "wt-crown";
        },
        (b) => {
          if (b.y === 0) return "plinth";
          if (b.y <= 5) return "shaft";
          return "crown";
        }
      )
  ],
  [
    "modern-villa",
    () =>
      wrapClassicBuild(
        MODERN_VILLA_SPEC,
        "modern-villa",
        (b) => {
          if (b.y === 0 || (b.y === 1 && b.material === "dark_oak_planks")) return "mv-base";
          if (b.y <= 3) return "mv-first";
          if (b.y <= 6) return "mv-second";
          return "mv-roof";
        },
        (b) => {
          if (b.y <= 3) return "ground-floor";
          if (b.y <= 6) return "upper-wing";
          return "flat-roof";
        }
      )
  ]
]);

const BLUEPRINT_SPECS = [
  CASTLE_SPEC,
  MANOR_SPEC,
  CLIFF_FORTRESS_SPEC,
  CATHEDRAL_SPEC,
  SKY_ARCHIPELAGO_SPEC,
  FOREST_CABIN_SPEC,
  WATCHTOWER_SPEC,
  MODERN_VILLA_SPEC
];

const blueprintCache = new Map();

export const BLUEPRINT_IDS = Object.freeze(BLUEPRINT_SPECS.map((s) => s.id));

export function getCompiledBlueprint(id) {
  if (blueprintCache.has(id)) return blueprintCache.get(id);
  const generator = GENERATORS.get(id);
  if (!generator) throw new Error(`Unknown blueprint id: ${id}`);
  const compiled = generator();
  blueprintCache.set(id, compiled);
  return compiled;
}

export function getCatalogSummaries() {
  return BLUEPRINT_IDS.map((id) => {
    const bp = getCompiledBlueprint(id);
    return {
      id: bp.id,
      title: bp.title,
      subtitle: bp.subtitle,
      description: bp.description,
      category: bp.category,
      categories: bp.categories,
      tag: bp.tag,
      difficulty: bp.difficulty,
      sizeClass: bp.sizeClass,
      previewImage: bp.previewImage,
      colors: bp.colors,
      dimensions: bp.dimensions,
      dimensionsLabel: bp.dimensionsLabel,
      totalBlocks: bp.totalBlocks,
      levels: bp.levels,
      stageCount: bp.stages.length,
      sectionCount: bp.sections.length,
      timeEstimate: bp.timeEstimate,
      materialFamilies: bp.materialFamilies,
      topMaterials: bp.materials.slice(0, 4).map((m) => m.name)
    };
  });
}
