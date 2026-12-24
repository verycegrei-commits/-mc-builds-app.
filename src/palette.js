export const TEXTURE_ROOT = "https://verycegrei-commits.github.io/-mc-builds-app./resource-pack/assets/minecraft/textures/";

export const MATERIAL_CATEGORIES = Object.freeze({
  stone: "Камень и кладка",
  deepslate: "Глубинный сланец",
  wood: "Дерево",
  glass: "Стекло и витражи",
  concrete: "Бетон и кварц",
  metal: "Металл и медь",
  decor: "Декор и освещение",
  functional: "Функциональные",
  terrain: "Ландшафт и зелень"
});

// Every texture path below is verified HTTP 200 in the live VanillaHD Mosaic resource pack.
export const BLOCK_PALETTE = Object.freeze({
  cobblestone: {
    id: "cobblestone",
    name: "Булыжник",
    category: "stone",
    path: "block/cobblestone.png",
    color: 0x777b7a,
    stackSize: 64,
    roughness: 0.94
  },
  stone_bricks: {
    id: "stone_bricks",
    name: "Каменные кирпичи",
    category: "stone",
    path: "block/stone_bricks.png",
    color: 0x858783,
    stackSize: 64,
    roughness: 0.9
  },
  mossy_stone_bricks: {
    id: "mossy_stone_bricks",
    name: "Замшелые каменные кирпичи",
    category: "stone",
    path: "block/mossy_stone_bricks.png",
    color: 0x6f7c67,
    stackSize: 64,
    roughness: 0.92
  },
  cracked_stone_bricks: {
    id: "cracked_stone_bricks",
    name: "Потрескавшиеся каменные кирпичи",
    category: "stone",
    path: "block/cracked_stone_bricks.png",
    color: 0x787a76,
    stackSize: 64,
    roughness: 0.93
  },
  chiseled_stone_bricks: {
    id: "chiseled_stone_bricks",
    name: "Резные каменные кирпичи",
    category: "stone",
    path: "block/chiseled_stone_bricks.png",
    color: 0x8c8f8a,
    stackSize: 64,
    roughness: 0.88
  },
  stone: {
    id: "stone",
    name: "Камень",
    category: "stone",
    path: "block/stone.png",
    color: 0x7d7d7d,
    stackSize: 64,
    roughness: 0.94
  },
  andesite: {
    id: "andesite",
    name: "Андезит",
    category: "stone",
    path: "block/andesite.png",
    color: 0x88898a,
    stackSize: 64,
    roughness: 0.92
  },
  polished_andesite: {
    id: "polished_andesite",
    name: "Полированный андезит",
    category: "stone",
    path: "block/polished_andesite.png",
    color: 0x909293,
    stackSize: 64,
    roughness: 0.82
  },
  smooth_stone: {
    id: "smooth_stone",
    name: "Гладкий камень",
    category: "stone",
    path: "block/smooth_stone.png",
    color: 0xa0a0a0,
    stackSize: 64,
    roughness: 0.84
  },
  bricks: {
    id: "bricks",
    name: "Кирпичный блок",
    category: "stone",
    path: "block/bricks.png",
    color: 0x9c5a4a,
    stackSize: 64,
    roughness: 0.9
  },
  deepslate_bricks: {
    id: "deepslate_bricks",
    name: "Кирпичи из глубинного сланца",
    category: "deepslate",
    path: "block/deepslate_bricks.png",
    color: 0x4b4c51,
    stackSize: 64,
    roughness: 0.88
  },
  deepslate_tiles: {
    id: "deepslate_tiles",
    name: "Плитняк глубинного сланца (кровля)",
    category: "deepslate",
    path: "block/deepslate_tiles.png",
    color: 0x3b3c41,
    stackSize: 64,
    roughness: 0.85
  },
  polished_deepslate: {
    id: "polished_deepslate",
    name: "Полированный глубинный сланец",
    category: "deepslate",
    path: "block/polished_deepslate.png",
    color: 0x525359,
    stackSize: 64,
    roughness: 0.8
  },
  cobbled_deepslate: {
    id: "cobbled_deepslate",
    name: "Колотый глубинный сланец",
    category: "deepslate",
    path: "block/cobbled_deepslate.png",
    color: 0x45464b,
    stackSize: 64,
    roughness: 0.95
  },
  oak_log: {
    id: "oak_log",
    name: "Дубовые брёвна",
    category: "wood",
    path: "block/oak_log.png",
    color: 0x8c5c32,
    stackSize: 64,
    roughness: 0.92
  },
  spruce_log: {
    id: "spruce_log",
    name: "Еловые брёвна",
    category: "wood",
    path: "block/spruce_log.png",
    color: 0x4c3521,
    stackSize: 64,
    roughness: 0.92
  },
  dark_oak_log: {
    id: "dark_oak_log",
    name: "Брёвна тёмного дуба",
    category: "wood",
    path: "block/dark_oak_log.png",
    color: 0x3e2c1c,
    stackSize: 64,
    roughness: 0.93
  },
  oak_planks: {
    id: "oak_planks",
    name: "Дубовые доски",
    category: "wood",
    path: "block/oak_planks.png",
    color: 0xb07c45,
    stackSize: 64,
    roughness: 0.88
  },
  spruce_planks: {
    id: "spruce_planks",
    name: "Еловые доски",
    category: "wood",
    path: "block/spruce_planks.png",
    color: 0x715039,
    stackSize: 64,
    roughness: 0.88
  },
  dark_oak_planks: {
    id: "dark_oak_planks",
    name: "Доски из тёмного дуба",
    category: "wood",
    path: "block/dark_oak_planks.png",
    color: 0x543b2b,
    stackSize: 64,
    roughness: 0.88
  },
  birch_planks: {
    id: "birch_planks",
    name: "Берёзовые доски",
    category: "wood",
    path: "block/birch_planks.png",
    color: 0xc9bc8a,
    stackSize: 64,
    roughness: 0.86
  },
  glass: {
    id: "glass",
    name: "Стекло",
    category: "glass",
    path: "block/glass.png",
    color: 0x9bd9e8,
    stackSize: 64,
    transparent: true,
    opacity: 0.72,
    roughness: 0.2
  },
  blue_stained_glass: {
    id: "blue_stained_glass",
    name: "Синий витраж",
    category: "glass",
    path: "block/blue_stained_glass.png",
    color: 0x3f68c9,
    stackSize: 64,
    transparent: true,
    opacity: 0.8,
    roughness: 0.2
  },
  yellow_stained_glass: {
    id: "yellow_stained_glass",
    name: "Золотой витраж",
    category: "glass",
    path: "block/yellow_stained_glass.png",
    color: 0xe3c246,
    stackSize: 64,
    transparent: true,
    opacity: 0.8,
    roughness: 0.2
  },
  red_stained_glass: {
    id: "red_stained_glass",
    name: "Алый витраж",
    category: "glass",
    path: "block/red_stained_glass.png",
    color: 0xc2403c,
    stackSize: 64,
    transparent: true,
    opacity: 0.8,
    roughness: 0.2
  },
  purple_stained_glass: {
    id: "purple_stained_glass",
    name: "Пурпурный витраж",
    category: "glass",
    path: "block/purple_stained_glass.png",
    color: 0x8f4ac2,
    stackSize: 64,
    transparent: true,
    opacity: 0.8,
    roughness: 0.2
  },
  white_concrete: {
    id: "white_concrete",
    name: "Белый бетон",
    category: "concrete",
    path: "block/white_concrete.png",
    color: 0xd8d8d1,
    stackSize: 64,
    roughness: 0.82
  },
  gray_concrete: {
    id: "gray_concrete",
    name: "Серый бетон",
    category: "concrete",
    path: "block/gray_concrete.png",
    color: 0x45494e,
    stackSize: 64,
    roughness: 0.84
  },
  light_gray_concrete: {
    id: "light_gray_concrete",
    name: "Светло-серый бетон",
    category: "concrete",
    path: "block/light_gray_concrete.png",
    color: 0x8b8e8d,
    stackSize: 64,
    roughness: 0.83
  },
  quartz: {
    id: "quartz",
    name: "Кварцевые блоки",
    category: "concrete",
    path: "block/quartz_block_side.png",
    color: 0xe6e1d7,
    stackSize: 64,
    roughness: 0.72
  },
  copper_block: {
    id: "copper_block",
    name: "Медные блоки",
    category: "metal",
    path: "block/copper_block.png",
    color: 0xc57554,
    stackSize: 64,
    roughness: 0.45,
    metalness: 0.35
  },
  oxidized_copper: {
    id: "oxidized_copper",
    name: "Окисленная медь (купола)",
    category: "metal",
    path: "block/oxidized_copper.png",
    color: 0x569c84,
    stackSize: 64,
    roughness: 0.58,
    metalness: 0.22
  },
  gold_block: {
    id: "gold_block",
    name: "Золотые блоки (акценты)",
    category: "metal",
    path: "block/gold_block.png",
    color: 0xf1c742,
    stackSize: 64,
    roughness: 0.32,
    metalness: 0.45
  },
  amethyst_block: {
    id: "amethyst_block",
    name: "Аметистовые блоки",
    category: "decor",
    path: "block/amethyst_block.png",
    color: 0x9a6ad6,
    stackSize: 64,
    roughness: 0.36
  },
  prismarine_bricks: {
    id: "prismarine_bricks",
    name: "Призмариновые кирпичи",
    category: "decor",
    path: "block/prismarine_bricks.png",
    color: 0x5ea596,
    stackSize: 64,
    roughness: 0.72
  },
  red_wool: {
    id: "red_wool",
    name: "Красная шерсть (ковры/ткань)",
    category: "decor",
    path: "block/red_wool.png",
    color: 0xb83c36,
    stackSize: 64,
    roughness: 0.96
  },
  white_wool: {
    id: "white_wool",
    name: "Белая шерсть",
    category: "decor",
    path: "block/white_wool.png",
    color: 0xdfe2e4,
    stackSize: 64,
    roughness: 0.96
  },
  blue_wool: {
    id: "blue_wool",
    name: "Синяя шерсть (знамёна/декор)",
    category: "decor",
    path: "block/blue_wool.png",
    color: 0x38509a,
    stackSize: 16,
    roughness: 0.96
  },
  bookshelf: {
    id: "bookshelf",
    name: "Книжные полки",
    category: "decor",
    path: "block/bookshelf.png",
    color: 0x8f6b47,
    stackSize: 64,
    roughness: 0.88
  },
  glowstone: {
    id: "glowstone",
    name: "Светокамень",
    category: "decor",
    path: "block/glowstone.png",
    color: 0xf4cf76,
    stackSize: 64,
    roughness: 0.45,
    emissive: 0x5c4212
  },
  sea_lantern: {
    id: "sea_lantern",
    name: "Морские фонари",
    category: "decor",
    path: "block/sea_lantern.png",
    color: 0xb4e3db,
    stackSize: 64,
    roughness: 0.35,
    emissive: 0x2a5651
  },
  lantern: {
    id: "lantern",
    name: "Фонари",
    category: "decor",
    path: "block/lantern.png",
    color: 0xf0b548,
    stackSize: 64,
    roughness: 0.5,
    emissive: 0x613e08
  },
  iron_bars: {
    id: "iron_bars",
    name: "Железные решётки",
    category: "decor",
    path: "block/iron_bars.png",
    color: 0x7e8286,
    stackSize: 64,
    transparent: true,
    opacity: 0.85,
    roughness: 0.55,
    metalness: 0.35
  },
  oak_door: {
    id: "oak_door",
    name: "Дубовые двери",
    category: "functional",
    path: "block/oak_door_top.png",
    color: 0x9e6f3b,
    stackSize: 64,
    roughness: 0.86
  },
  oak_bed: {
    id: "oak_bed",
    name: "Кровати",
    category: "functional",
    path: "block/red_wool.png",
    color: 0xc23e38,
    stackSize: 1,
    roughness: 0.94
  },
  crafting_table: {
    id: "crafting_table",
    name: "Верстаки",
    category: "functional",
    path: "block/crafting_table_side.png",
    color: 0x96643a,
    stackSize: 64,
    roughness: 0.88
  },
  furnace: {
    id: "furnace",
    name: "Печи",
    category: "functional",
    path: "block/furnace_front.png",
    color: 0x686b6b,
    stackSize: 64,
    roughness: 0.9
  },
  chest: {
    id: "chest",
    name: "Сундуки",
    category: "functional",
    path: "block/oak_planks.png",
    color: 0x9b682f,
    stackSize: 64,
    roughness: 0.85
  },
  grass_block: {
    id: "grass_block",
    name: "Дёрн (газон)",
    category: "terrain",
    path: "block/grass_block_top.png",
    color: 0x5c8f43,
    stackSize: 64,
    roughness: 0.96
  },
  dirt: {
    id: "dirt",
    name: "Земля",
    category: "terrain",
    path: "block/dirt.png",
    color: 0x7c583c,
    stackSize: 64,
    roughness: 0.98
  },
  gravel: {
    id: "gravel",
    name: "Гравий (дорожки)",
    category: "terrain",
    path: "block/gravel.png",
    color: 0x878380,
    stackSize: 64,
    roughness: 0.97
  },
  sand: {
    id: "sand",
    name: "Песок",
    category: "terrain",
    path: "block/sand.png",
    color: 0xd6ca98,
    stackSize: 64,
    roughness: 0.96
  },
  oak_leaves: {
    id: "oak_leaves",
    name: "Дубовая листва",
    category: "terrain",
    path: "block/oak_leaves.png",
    color: 0x457530,
    stackSize: 64,
    roughness: 0.95
  },
  spruce_leaves: {
    id: "spruce_leaves",
    name: "Хвойная листва",
    category: "terrain",
    path: "block/spruce_leaves.png",
    color: 0x355c39,
    stackSize: 64,
    roughness: 0.95
  }
});

export const PALETTE_IDS = Object.freeze(Object.keys(BLOCK_PALETTE));

export function getBlockDefinition(id) {
  const def = BLOCK_PALETTE[id];
  if (!def) throw new Error(`Unknown block material in palette: ${id}`);
  return def;
}

export function formatStackBreakdown(count, stackSize = 64) {
  if (stackSize <= 1) {
    return `${count.toLocaleString("ru-RU")} шт. (не стакается, 1/слот)`;
  }
  const stacks = Math.floor(count / stackSize);
  const remainder = count % stackSize;
  if (stacks === 0) return `${remainder} шт. (макс. ${stackSize})`;
  if (remainder === 0) return `${stacks.toLocaleString("ru-RU")} ст. × ${stackSize}`;
  return `${stacks.toLocaleString("ru-RU")} ст. × ${stackSize} + ${remainder} шт.`;
}
