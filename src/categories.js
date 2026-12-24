export const CATALOG_CATEGORIES = Object.freeze([
  { id: "all", label: "Все проекты", shortLabel: "Все" },
  { id: "small-house", label: "Небольшие дома", shortLabel: "Небольшие дома" },
  { id: "mansion", label: "Большие дома и особняки", shortLabel: "Дома и особняки" },
  { id: "medieval", label: "Средневековые постройки", shortLabel: "Средневековье" },
  { id: "castle", label: "Замки и крепости", shortLabel: "Замки и крепости" },
  { id: "palace", label: "Дворцы", shortLabel: "Дворцы" },
  { id: "tower", label: "Башни и оборона", shortLabel: "Башни и оборона" },
  { id: "gothic", label: "Готическая архитектура", shortLabel: "Готика" },
  { id: "religious", label: "Религиозные сооружения", shortLabel: "Соборы и храмы" },
  { id: "modern", label: "Современная архитектура", shortLabel: "Современные" },
  { id: "fantasy", label: "Фантастические постройки", shortLabel: "Фэнтези" },
  { id: "unusual", label: "Необычные идеи", shortLabel: "Необычные" },
  { id: "complex", label: "Большие комплексы", shortLabel: "Комплексы" },
  { id: "historical", label: "Исторические реконструкции", shortLabel: "Исторические" },
  { id: "city", label: "Города и территории", shortLabel: "Города" }
]);

export const DIFFICULTY_LEVELS = Object.freeze({
  easy: { id: "easy", label: "Лёгкая", order: 1 },
  medium: { id: "medium", label: "Средняя", order: 2 },
  hard: { id: "hard", label: "Сложная", order: 3 },
  expert: { id: "expert", label: "Эксперт", order: 4 }
});

export const SIZE_CLASSES = Object.freeze([
  { id: "all", label: "Любой размер" },
  { id: "compact", label: "Компактные (< 1 000 бл.)" },
  { id: "medium", label: "Средние (1 000 – 5 000 бл.)" },
  { id: "large", label: "Крупные (5 000 – 25 000 бл.)" },
  { id: "mega", label: "Мегапроекты (25 000+ бл.)" }
]);

export function classifyBuildSize(totalBlocks) {
  if (totalBlocks < 1000) return "compact";
  if (totalBlocks < 5000) return "medium";
  if (totalBlocks < 25000) return "large";
  return "mega";
}

export function getCategoryLabel(id) {
  return CATALOG_CATEGORIES.find((cat) => cat.id === id)?.label || id;
}

export function estimateBuildTime(totalBlocks, difficulty) {
  // Transparent heuristic: average survival/creative manual placement speed
  // (~25–45 blocks/min depending on complexity and scaffolding).
  const rateByDifficulty = { easy: 42, medium: 34, hard: 28, expert: 22 };
  const blocksPerMin = rateByDifficulty[difficulty] || 30;
  const totalMinutes = Math.max(10, Math.round(totalBlocks / blocksPerMin));
  if (totalMinutes < 60) {
    return {
      label: `~${totalMinutes} мин`,
      basis: `Оценка: ~${blocksPerMin} бл./мин в ручном строительстве`
    };
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const label = mins >= 15 ? `~${hours} ч ${mins} мин` : `~${hours} ч`;
  return {
    label,
    basis: `Оценка: ~${blocksPerMin} бл./мин (${totalBlocks.toLocaleString("ru-RU")} блоков)`
  };
}
