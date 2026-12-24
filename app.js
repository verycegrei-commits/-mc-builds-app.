import { generateCastleBlueprint } from "./src/blueprints/castle.js";
import { getLayerMaterials } from "./src/blueprint-core.js";
import { CraftixViewer3D } from "./src/viewer-3d.js";
import { BlueprintPlanCanvas } from "./src/blueprint-plans.js";
import { MATERIAL_CATEGORIES, formatStackBreakdown } from "./src/palette.js";

// =========================================================================
// TELEGRAM MINI APP INITIALIZATION
// =========================================================================

const telegram = window.Telegram?.WebApp;

function initTelegramMiniApp() {
  if (!telegram) return;
  try {
    telegram.ready();
    telegram.expand();
    telegram.disableVerticalSwipes?.();
    telegram.setHeaderColor?.("#0c110e");
    telegram.setBackgroundColor?.("#0c110e");

    const syncViewportHeight = () => {
      const h = telegram.viewportStableHeight || telegram.viewportHeight || window.innerHeight;
      if (h > 200) {
        document.documentElement.style.setProperty("--app-vh", `${Math.round(h)}px`);
      }
    };
    syncViewportHeight();
    telegram.onEvent?.("viewportChanged", syncViewportHeight);
  } catch {
    // Graceful fallback when opened outside Telegram WebView
  }
}

function haptic(type = "light") {
  try {
    if (type === "selection") telegram?.HapticFeedback?.selectionChanged?.();
    else telegram?.HapticFeedback?.impactOccurred?.(type);
  } catch {
    // Ignore outside Telegram
  }
}

initTelegramMiniApp();

// =========================================================================
// STATE & LOCAL STORAGE
// =========================================================================

const STORAGE_CHECKLIST = "craftix:checklists";

function loadChecklist() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_CHECKLIST) || "{}");
  } catch {
    return {};
  }
}

function saveChecklist(state) {
  try {
    localStorage.setItem(STORAGE_CHECKLIST, JSON.stringify(state));
  } catch {
    // Ignore storage quota restrictions
  }
}

const byId = (id) => document.getElementById(id);

function pluralizeRu(count, one, few, many) {
  const n = Math.abs(count);
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count.toLocaleString("ru-RU")} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count.toLocaleString("ru-RU")} ${few}`;
  return `${count.toLocaleString("ru-RU")} ${many}`;
}

// Single exclusive blueprint: Black Cliff Citadel
const castle = generateCastleBlueprint();
const checklistState = loadChecklist();

// Additional aerial viewpoints for Flight mode alongside interior rooms
const FLIGHT_VANTAGES = [
  {
    id: "aerial-overview",
    name: "Общий облёт цитадели",
    shortName: "Общий вид",
    description: "Панорамная точка над главными воротами с обзором башен, двора и донжона.",
    x: 66,
    y: 26,
    z: 108,
    yaw: 0,
    pitch: -0.22
  },
  ...castle.interiorLocations,
  {
    id: "spire-roof",
    name: "Крыша донжона и шпиль",
    shortName: "Шпиль",
    description: "Верхний облёт над крутой кровлей и золотым шпилем на высоте Y=55.",
    x: 66,
    y: 48,
    z: 54,
    yaw: 0,
    pitch: -0.26
  }
];

let activeTab = "castle"; // "castle" | "plans" | "stages" | "materials"
let navMode = "orbit"; // "orbit" | "fly" | "walk"
let activeRoomId = castle.interiorLocations[0]?.id || "gatehouse";
let worldOffset = { x: 0, y: 64, z: 0 };

// Builder Layers state (works across Outside, Fly & Inside!)
let layersOpen = false;
let currentLayer = castle.levels; // 1..56 (corresponds to Y = currentLayer - 1)
let layerMode = "up-to-highlight"; // "up-to-highlight" | "only-layer" | "up-to"
let layerAutoPlaying = false;
let layerAutoTimer = 0;
let layerAutoSpeed = 1;
const layerMatCache = new Map();

let viewer3D = null;
let mainPlanCanvas = null;
let planView = "top";
let planY = castle.floors[0]?.planY ?? 2;

let activeStageIndex = 0;
let stageVisibilityMode = "up-to";
let walkthroughTimer = 0;
let walkthroughSpeed = 1;
let walkthroughPlaying = false;

let materialsScope = "all";
let materialsCatFilter = "all";

// DOM references
const viewerShell = byId("viewer-shell");
const viewerFrame = byId("viewer-frame");
const viewerHost = byId("viewer");
const viewerProgress = byId("viewer-progress");
const viewerStats = byId("viewer-stats");
const viewerHint = byId("viewer-hint");
const hudReadout = byId("hud-readout");

const blockInspectToast = byId("block-inspect-toast");
const blockInspectText = byId("block-inspect-text");
const blockInspectClose = byId("block-inspect-close");

const toggleLayersBtn = byId("toggle-layers-btn");
const layersDrawer = byId("layers-drawer");
const layerSlider = byId("layer-slider");
const layerValue = byId("layer-value");
const layerWorldMeta = byId("layer-world-meta");
const layerPrevBtn = byId("layer-prev-btn");
const layerNextBtn = byId("layer-next-btn");
const layerAutoplayBtn = byId("layer-autoplay-btn");
const layerOpen2DBtn = byId("layer-open-2d-btn");
const layerResetBtn = byId("layer-reset-btn");
const layerMaterialsSummary = byId("layer-materials-summary");

const modeOutsideBtn = byId("mode-outside-btn");
const modeFlyBtn = byId("mode-fly-btn");
const modeInsideBtn = byId("mode-inside-btn");
const insidePanel = byId("inside-panel");
const outsidePanel = byId("outside-panel");
const fpControls = byId("fp-controls");
const fpPanelTitle = byId("fp-panel-title");
const fpHelpText = byId("fp-help-text");
const roomsStrip = byId("rooms-strip");
const roomDesc = byId("room-desc");
const insideCoordsLabel = byId("inside-coords-label");

const orbitAutoBtn = byId("orbit-auto-btn");
const viewerSectionSelect = byId("viewer-section-select");
const viewerQualitySelect = byId("viewer-quality-select");

const joystickZone = byId("joystick-zone");
const joystickKnob = byId("joystick-knob");
const fpAutoOrbitBtn = byId("fp-auto-orbit-btn");
const fpJumpBtn = byId("fp-jump-btn");
const fpVertGroup = byId("fp-vert-group");
const fpUpBtn = byId("fp-up-btn");
const fpDownBtn = byId("fp-down-btn");

// =========================================================================
// 3D VIEWER LIFECYCLE & NAVIGATION MODES
// =========================================================================

function findNearestRoomName(x, y, z) {
  let best = castle.interiorLocations[0];
  let bestDist = Infinity;
  for (const loc of castle.interiorLocations) {
    const dy = (loc.y - y) * 2.4;
    const d = Math.hypot(loc.x - x, dy, loc.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = loc;
    }
  }
  return best?.shortName || "Замок";
}

function updateTelegramBackButton() {
  if (!telegram?.BackButton) return;
  try {
    if (activeTab !== "castle" || navMode !== "orbit" || layersOpen) {
      telegram.BackButton.show();
    } else {
      telegram.BackButton.hide();
    }
  } catch {
    // Ignore outside Telegram
  }
}

telegram?.BackButton?.onClick?.(() => {
  if (layersOpen) {
    setLayersDrawerOpen(false);
  } else if (activeTab !== "castle") {
    setActiveTab("castle");
  } else if (navMode !== "orbit") {
    setCastleNavMode("orbit");
  }
});

function syncAutoOrbitButtons(active) {
  orbitAutoBtn.classList.toggle("active", active);
  orbitAutoBtn.setAttribute("aria-pressed", active ? "true" : "false");
  orbitAutoBtn.textContent = active ? "❚❚ Стоп облёт" : "↻ Автооблёт";

  fpAutoOrbitBtn.setAttribute("aria-pressed", active ? "true" : "false");
  fpAutoOrbitBtn.textContent = active ? "Стоп облёт" : "Автооблёт";
}

function init3DViewer() {
  viewer3D = new CraftixViewer3D(viewerHost, {
    onProgress: (loaded, total) => {
      if (loaded < total) {
        viewerProgress.classList.remove("hidden");
        viewerProgress.textContent = `Чанки: ${loaded}/${total}`;
      } else {
        viewerProgress.classList.add("hidden");
      }
    },
    onStats: (stats) => {
      viewerStats.textContent = `${stats.visibleInstances.toLocaleString("ru-RU")} / ${stats.totalBlocks.toLocaleString("ru-RU")} бл.`;
    },
    onAutoOrbitChange: (active) => {
      syncAutoOrbitButtons(active);
    },
    onPlayerMove: (pos) => {
      if (pos.mode === "orbit") return;
      const prefix = pos.mode === "fly" ? "Полёт" : findNearestRoomName(pos.x, pos.y, pos.z);
      const wx = pos.x + worldOffset.x;
      const wy = pos.y + worldOffset.y;
      const wz = pos.z + worldOffset.z;
      const layerTag = currentLayer < castle.levels ? ` · Слой ${currentLayer}` : "";
      hudReadout.textContent = `${prefix} · X:${pos.x} Y:${pos.y} Z:${pos.z}${layerTag}`;
      insideCoordsLabel.textContent = `Лок: ${pos.x}, ${pos.y}, ${pos.z} · Мир: ${wx}, ${wy}, ${wz}`;
    },
    onBlockInspect: (hit) => {
      const wx = hit.x + worldOffset.x;
      const wy = hit.y + worldOffset.y;
      const wz = hit.z + worldOffset.z;
      blockInspectText.textContent = `${hit.materialName} · Лок: X=${hit.x} Y=${hit.y} Z=${hit.z} · Мир: X=${wx} Y=${wy} Z=${wz}`;
      blockInspectToast.classList.remove("hidden");
      haptic("selection");
    }
  });

  viewer3D.loadBlueprint(castle);
}

function getLocationsForMode() {
  return navMode === "fly" ? FLIGHT_VANTAGES : castle.interiorLocations;
}

function renderRoomsStrip() {
  const list = getLocationsForMode();
  roomsStrip.replaceChildren();
  for (const loc of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-btn" + (loc.id === activeRoomId ? " active" : "");
    btn.dataset.roomId = loc.id;
    btn.textContent = loc.shortName;
    btn.addEventListener("click", () => {
      activeRoomId = loc.id;
      highlightActiveRoomButton();
      viewer3D.teleportToInterior(loc, true);
      haptic("selection");
    });
    roomsStrip.appendChild(btn);
  }
  highlightActiveRoomButton();
}

function highlightActiveRoomButton() {
  const list = getLocationsForMode();
  roomsStrip.querySelectorAll(".room-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.roomId === activeRoomId);
  });
  const loc = list.find((r) => r.id === activeRoomId) || list[0];
  if (loc) {
    roomDesc.textContent = `${loc.name} — ${loc.description}`;
  }
}

function setCastleNavMode(mode, teleportRoomId = null) {
  const next = mode === "walk" ? "walk" : mode === "fly" ? "fly" : "orbit";
  navMode = next;
  if (activeTab !== "castle") {
    setActiveTab("castle");
  }

  const isOrbit = next === "orbit";
  const isFly = next === "fly";
  const isWalk = next === "walk";

  modeOutsideBtn.classList.toggle("active", isOrbit);
  modeFlyBtn.classList.toggle("active", isFly);
  modeInsideBtn.classList.toggle("active", isWalk);

  outsidePanel.classList.toggle("hidden", !isOrbit);
  insidePanel.classList.toggle("hidden", isOrbit);
  fpControls.classList.toggle("hidden", isOrbit);
  viewerFrame.classList.toggle("inside-active", !isOrbit);

  fpAutoOrbitBtn.classList.toggle("hidden", !isFly);
  fpVertGroup.classList.toggle("hidden", !isFly);
  fpJumpBtn.classList.toggle("hidden", !isWalk);

  if (isFly) {
    fpPanelTitle.textContent = "Точки облёта и залы";
    fpHelpText.textContent = "Джойстик слева — полёт · Экран — поворот · ▲/▼ — высота · Нажми на любой блок для его координат.";
    viewerHint.textContent = "Полёт: джойстик + ▲/▼ · Нажми на блок — координаты";
    activeRoomId = teleportRoomId || "aerial-overview";
    viewer3D.setNavigationMode("fly");
    renderRoomsStrip();
  } else if (isWalk) {
    fpPanelTitle.textContent = "Залы внутри замка";
    fpHelpText.textContent = "Джойстик слева — ходьба по лестницам и залам · Экран — осмотреться · Нажми на блок для координат.";
    viewerHint.textContent = "Внутри: джойстик — идти · Экран — осмотреться";
    const loc =
      castle.interiorLocations.find((r) => r.id === (teleportRoomId || activeRoomId)) ||
      castle.interiorLocations[0];
    activeRoomId = loc.id;
    viewer3D.teleportToInterior(loc, false);
    renderRoomsStrip();
  } else {
    viewerHint.textContent = "Вращай пальцем · Нажми на блок — координаты";
    viewer3D.setNavigationMode("orbit");
    updateHudForOrbit();
  }

  applyCastleFilters();
  updateTelegramBackButton();
  haptic("light");
}

function updateHudForOrbit() {
  if (currentLayer < castle.levels) {
    const y = currentLayer - 1;
    hudReadout.textContent = `Слой ${currentLayer}/${castle.levels} (Y=${y}, мир ${y + worldOffset.y})`;
  } else {
    hudReadout.textContent = `${castle.dimensionsLabel} · ${castle.totalBlocks.toLocaleString("ru-RU")} бл.`;
  }
}

// =========================================================================
// BUILDER LAYERS SYSTEM (MANUAL + AUTO-LAYERS + PER-LAYER MATERIALS)
// =========================================================================

function getCachedLayerMaterials(y) {
  if (!layerMatCache.has(y)) {
    layerMatCache.set(y, getLayerMaterials(castle, y));
  }
  return layerMatCache.get(y);
}

function setLayersDrawerOpen(open) {
  layersOpen = Boolean(open);
  if (layersOpen && activeTab !== "castle") {
    setActiveTab("castle");
  }
  layersDrawer.classList.toggle("hidden", !layersOpen);
  toggleLayersBtn.setAttribute("aria-expanded", layersOpen ? "true" : "false");
  toggleLayersBtn.textContent = layersOpen ? "Скрыть слои" : "Слои";
  if (layersOpen) {
    // If opening layers while viewing whole castle, default cleanly so user sees the current layer summary
    updateLayerUI();
  } else {
    stopLayerAutoplay();
  }
  updateTelegramBackButton();
  haptic("selection");
}

function stopLayerAutoplay() {
  layerAutoPlaying = false;
  if (layerAutoTimer) {
    clearTimeout(layerAutoTimer);
    layerAutoTimer = 0;
  }
  layerAutoplayBtn.textContent = "▶ Автослои";
}

function scheduleNextAutoLayer() {
  if (!layerAutoPlaying) return;
  const intervalMs = Math.max(260, Math.round(1150 / layerAutoSpeed));
  layerAutoTimer = window.setTimeout(() => {
    if (!layerAutoPlaying) return;
    if (currentLayer < castle.levels) {
      setInspectLayer(currentLayer + 1, false);
      scheduleNextAutoLayer();
    } else {
      stopLayerAutoplay();
    }
  }, intervalMs);
}

function setInspectLayer(nextLayer, manual = true) {
  if (manual && layerAutoPlaying) stopLayerAutoplay();
  currentLayer = Math.max(1, Math.min(castle.levels, Math.round(nextLayer)));
  layerSlider.value = String(currentLayer);
  planY = currentLayer - 1;
  updateLayerUI();
  applyCastleFilters();
  if (navMode === "orbit") updateHudForOrbit();
}

function updateLayerUI() {
  const y = currentLayer - 1;
  const worldY = y + worldOffset.y;
  layerSlider.value = String(currentLayer);
  layerPrevBtn.disabled = currentLayer <= 1;
  layerNextBtn.disabled = currentLayer >= castle.levels;

  const modeLabel =
    layerMode === "only-layer"
      ? "только этот слой"
      : currentLayer >= castle.levels
        ? "весь замок"
        : "до этого слоя";

  layerValue.textContent = `Слой ${currentLayer} / ${castle.levels} (Y = ${y})`;
  layerWorldMeta.textContent = `Мир Y = ${worldY} · ${modeLabel}`;

  // Show exact materials needed to build THIS single layer Y in Minecraft
  const info = getCachedLayerMaterials(y);
  layerMaterialsSummary.replaceChildren();

  const totalChip = document.createElement("span");
  totalChip.className = "layer-mat-item";
  totalChip.textContent = `На слое Y=${y}: ${pluralizeRu(info.totalBlocks, "блок", "блока", "блоков")}`;
  layerMaterialsSummary.appendChild(totalChip);

  for (const m of info.materials.slice(0, 6)) {
    const item = document.createElement("span");
    item.className = "layer-mat-item";
    const sw = document.createElement("span");
    sw.className = "mat-swatch";
    sw.style.background = "#" + m.color.toString(16).padStart(6, "0");
    const txt = document.createElement("span");
    txt.textContent = `${m.name}: ${m.count.toLocaleString("ru-RU")}`;
    item.append(sw, txt);
    layerMaterialsSummary.appendChild(item);
  }
}

function applyCastleFilters() {
  if (!viewer3D || activeTab !== "castle") return;
  const effectiveLayerMode =
    currentLayer >= castle.levels && layerMode === "up-to-highlight" ? "up-to" : layerMode;

  viewer3D.setFilter({
    maxLayer: currentLayer,
    layerMode: effectiveLayerMode,
    stageMode: "all",
    highlightActiveStage: false,
    materialFilter: "all",
    sectionFilter: navMode === "orbit" ? viewerSectionSelect.value : "all"
  });
}

// =========================================================================
// VIRTUAL THUMB JOYSTICK & FLY/WALK BUTTONS
// =========================================================================

function initVirtualJoystick() {
  let activePointerId = null;
  let originX = 0;
  let originY = 0;
  const maxRadius = 34;

  const resetStick = () => {
    activePointerId = null;
    joystickKnob.style.transform = "translate3d(0px, 0px, 0px)";
    viewer3D?.setMoveInput(0, 0);
  };

  const updateStick = (cx, cy) => {
    const dx = cx - originX;
    const dy = cy - originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    joystickKnob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0px)`;
    viewer3D?.setMoveInput(kx / maxRadius, -ky / maxRadius);
  };

  joystickZone.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
    activePointerId = event.pointerId;
    const rect = joystickZone.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
    try {
      joystickZone.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer capture error
    }
    updateStick(event.clientX, event.clientY);
  });

  joystickZone.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointerId) return;
    event.stopPropagation();
    updateStick(event.clientX, event.clientY);
  });

  joystickZone.addEventListener("pointerup", (event) => {
    if (event.pointerId !== activePointerId) return;
    resetStick();
  });
  joystickZone.addEventListener("pointercancel", resetStick);

  fpAutoOrbitBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    viewer3D?.setAutoOrbit(!viewer3D.autoOrbit);
    haptic("light");
  });

  fpJumpBtn.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    viewer3D?.jump();
    haptic("light");
  });

  const bindVertHold = (btn, dir) => {
    btn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer capture error
      }
      viewer3D?.nudgeAltitude(dir);
      viewer3D?.setMoveInput(viewer3D.moveInput.x, viewer3D.moveInput.z, dir);
      haptic("selection");
    });
    const stop = () => viewer3D?.setMoveInput(viewer3D.moveInput.x, viewer3D.moveInput.z, 0);
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointercancel", stop);
  };
  bindVertHold(fpUpBtn, 1);
  bindVertHold(fpDownBtn, -1);
}

// =========================================================================
// OUTSIDE CONTROLS & KPIs
// =========================================================================

function populateOutsideControls() {
  layerSlider.min = "1";
  layerSlider.max = String(castle.levels);
  layerSlider.value = String(currentLayer);
  updateHudForOrbit();

  viewerSectionSelect.replaceChildren();
  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "Весь замок (8 секций)";
  viewerSectionSelect.appendChild(allOpt);
  for (const sec of castle.sections) {
    const opt = document.createElement("option");
    opt.value = sec.id;
    opt.textContent = sec.name;
    viewerSectionSelect.appendChild(opt);
  }

  const kpis = byId("castle-kpis");
  kpis.replaceChildren();
  const items = [
    { label: "Габариты", val: castle.dimensionsLabel },
    { label: "Блоков", val: castle.totalBlocks.toLocaleString("ru-RU") },
    { label: "Слоёв (Y)", val: String(castle.levels) },
    { label: "Залов", val: String(castle.interiorLocations.length) }
  ];
  for (const item of items) {
    const el = document.createElement("div");
    el.className = "kpi-item";
    const l = document.createElement("span");
    l.className = "kpi-label";
    l.textContent = item.label;
    const v = document.createElement("span");
    v.className = "kpi-val";
    v.textContent = item.val;
    el.append(l, v);
    kpis.appendChild(el);
  }
}

// =========================================================================
// TAB 2: 2D PLANS & COORDINATES
// =========================================================================

function formatBounds(bounds, offset) {
  return `X:${bounds.minX + offset.x}..${bounds.maxX + offset.x} Y:${bounds.minY + offset.y}..${bounds.maxY + offset.y} Z:${bounds.minZ + offset.z}..${bounds.maxZ + offset.z}`;
}

function renderSectionsTable() {
  const tbody = byId("overview-sections-body");
  tbody.replaceChildren();
  for (const sec of castle.sections) {
    const tr = document.createElement("tr");
    const tdName = document.createElement("td");
    tdName.textContent = sec.name;
    const tdCoords = document.createElement("td");
    tdCoords.textContent = formatBounds(sec.bounds, worldOffset);
    const tdSize = document.createElement("td");
    tdSize.textContent = `${sec.bounds.width}×${sec.bounds.height}×${sec.bounds.depth}`;
    const tdBlocks = document.createElement("td");
    tdBlocks.textContent = sec.blockCount.toLocaleString("ru-RU");
    tr.append(tdName, tdCoords, tdSize, tdBlocks);
    tbody.appendChild(tr);
  }
}

function renderPlansTab() {
  byId("origin-facing-label").textContent = castle.origin.frontFacing;
  const planCanvasEl = byId("plan-canvas");
  if (!mainPlanCanvas) {
    mainPlanCanvas = new BlueprintPlanCanvas(planCanvasEl, {
      onInspectCell: (cell) => {
        const inspector = byId("plan-inspector");
        if (!cell) return;
        inspector.textContent = `${cell.materialName} · Лок: X=${cell.x}, Y=${cell.y}, Z=${cell.z} · Мир: X=${cell.worldX}, Y=${cell.worldY}, Z=${cell.worldZ} · ${cell.sectionName}`;
      }
    });
  }

  const floorBtns = byId("plan-floor-buttons");
  if (floorBtns.childElementCount === 0) {
    for (const fl of castle.floors) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seg-btn";
      btn.dataset.planY = String(fl.planY);
      btn.textContent = fl.label;
      btn.addEventListener("click", () => {
        planY = fl.planY;
        byId("plan-y-slider").value = String(planY);
        redrawPlan();
        haptic("selection");
      });
      floorBtns.appendChild(btn);
    }
  }

  const ySlider = byId("plan-y-slider");
  ySlider.min = "0";
  ySlider.max = String(castle.dimensions.y - 1);
  ySlider.value = String(planY);
  renderSectionsTable();
  redrawPlan();
}

function redrawPlan() {
  byId("plan-top-controls").classList.toggle("hidden", planView !== "top");
  byId("plan-y-label").textContent = `Y = ${planY} (мир: ${planY + worldOffset.y})`;

  const b = castle.layerBounds[planY];
  const count = castle.layerCounts[planY] || 0;
  byId("plan-contour-summary").textContent = count > 0
    ? `Контур: X ${b.minX}..${b.maxX} (${b.width} бл.) × Z ${b.minZ}..${b.maxZ} (${b.depth} бл.) · ${pluralizeRu(count, "блок", "блока", "блоков")}`
    : "На этом уровне блоков нет.";

  byId("plan-floor-buttons").querySelectorAll("button").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.planY) === planY);
  });

  mainPlanCanvas?.setState({
    blueprint: castle,
    view: planView,
    targetY: planY,
    worldOffset: { ...worldOffset }
  });
}

// =========================================================================
// TAB 3: CONSTRUCTION STAGES & AUTO-PLAY
// =========================================================================

function stopWalkthrough() {
  walkthroughPlaying = false;
  if (walkthroughTimer) {
    clearTimeout(walkthroughTimer);
    walkthroughTimer = 0;
  }
  const btn = byId("wt-play-btn");
  if (btn) btn.textContent = "▶ Автопросмотр этапов";
}

function scheduleWalkthroughNext() {
  if (!walkthroughPlaying) return;
  const delay = Math.max(650, Math.round(2800 / walkthroughSpeed));
  walkthroughTimer = window.setTimeout(() => {
    if (!walkthroughPlaying) return;
    if (activeStageIndex + 1 < castle.stages.length) {
      activeStageIndex++;
      renderStageDetails();
      syncStage3D(true);
      scheduleWalkthroughNext();
    } else {
      stopWalkthrough();
    }
  }, delay);
}

function renderStagesButtons() {
  const list = byId("stage-list-buttons");
  list.replaceChildren();
  castle.stages.forEach((st, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seg-btn" + (idx === activeStageIndex ? " active" : "");
    btn.textContent = `${st.number}. ${st.title.replace(/^\d+\.\s*/, "")}`;
    btn.addEventListener("click", () => {
      stopWalkthrough();
      activeStageIndex = idx;
      renderStageDetails();
      syncStage3D(true);
      haptic("selection");
    });
    list.appendChild(btn);
  });
}

function renderStageDetails() {
  const stage = castle.stages[activeStageIndex];
  if (!stage) return;
  byId("stage-counter").textContent = `Этап ${stage.number} / ${castle.stages.length}`;
  byId("stage-prev-btn").disabled = activeStageIndex === 0;
  byId("stage-next-btn").disabled = activeStageIndex >= castle.stages.length - 1;
  byId("stage-title").textContent = stage.title;
  byId("stage-description").textContent = stage.description;

  const metrics = byId("stage-metrics");
  metrics.replaceChildren();
  const m1 = document.createElement("span");
  m1.textContent = `Блоков: ${stage.blockCount.toLocaleString("ru-RU")}`;
  const m2 = document.createElement("span");
  m2.textContent = `Y: ${stage.bounds.minY}..${stage.bounds.maxY}`;
  const m3 = document.createElement("span");
  m3.textContent = `Материалов: ${stage.materials.length}`;
  metrics.append(m1, m2, m3);

  const matList = byId("stage-materials-list");
  matList.replaceChildren();
  for (const m of stage.materials.slice(0, 12)) {
    const row = document.createElement("div");
    row.className = "stage-mat-row";
    const name = document.createElement("span");
    name.textContent = m.name;
    const qty = document.createElement("strong");
    qty.textContent = `${m.count.toLocaleString("ru-RU")} (${formatStackBreakdown(m.count, m.stackSize)})`;
    row.append(name, qty);
    matList.appendChild(row);
  }

  byId("stage-list-buttons").querySelectorAll("button").forEach((btn, idx) => {
    btn.classList.toggle("active", idx === activeStageIndex);
  });
}

function syncStage3D(moveCamera = false) {
  if (!viewer3D) return;
  if (navMode !== "orbit") {
    navMode = "orbit";
    viewer3D.setNavigationMode("orbit");
    fpControls.classList.add("hidden");
    viewerFrame.classList.remove("inside-active");
  }
  const stage = castle.stages[activeStageIndex];
  viewer3D.setFilter({
    maxLayer: castle.levels,
    layerMode: "up-to",
    stageMode: stageVisibilityMode,
    activeStageIndex,
    highlightActiveStage: stageVisibilityMode === "up-to",
    materialFilter: "all",
    sectionFilter: "all"
  });
  hudReadout.textContent = `Этап ${stage.number}/${castle.stages.length} · ${stage.blockCount.toLocaleString("ru-RU")} бл.`;
  if (moveCamera && stage?.camera) {
    viewer3D.fitToBounds(
      stage.bounds,
      stage.camera.yaw,
      stage.camera.pitch,
      stage.camera.distanceFactor || 1.2,
      true
    );
  }
}

// =========================================================================
// TAB 4: MATERIALS MANIFEST
// =========================================================================

function populateMaterialsFilters() {
  const scopeSelect = byId("materials-scope-select");
  scopeSelect.replaceChildren();
  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = `Весь замок (${castle.totalBlocks.toLocaleString("ru-RU")} бл.)`;
  scopeSelect.appendChild(allOpt);
  for (const st of castle.stages) {
    const opt = document.createElement("option");
    opt.value = st.id;
    opt.textContent = `${st.title} (${st.blockCount.toLocaleString("ru-RU")})`;
    scopeSelect.appendChild(opt);
  }

  const catSelect = byId("materials-category-select");
  catSelect.replaceChildren();
  const allCat = document.createElement("option");
  allCat.value = "all";
  allCat.textContent = "Все категории";
  catSelect.appendChild(allCat);
  for (const cat of castle.categorySummary) {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = `${MATERIAL_CATEGORIES[cat.id] || cat.label} (${cat.count.toLocaleString("ru-RU")})`;
    catSelect.appendChild(opt);
  }
}

function renderMaterialsList() {
  const listEl = byId("resource-list");
  listEl.replaceChildren();

  const source =
    materialsScope === "all"
      ? castle.materials
      : castle.stages.find((s) => s.id === materialsScope)?.materials || castle.materials;

  const filtered =
    materialsCatFilter === "all"
      ? source
      : source.filter((m) => m.category === materialsCatFilter);

  const saved = checklistState[castle.id] || {};
  let checkedCount = 0;

  for (const m of filtered) {
    const isChecked = Boolean(saved[m.id]);
    if (isChecked) checkedCount++;

    const row = document.createElement("div");
    row.className = "resource-item" + (isChecked ? " checked" : "");

    const label = document.createElement("label");
    label.className = "resource-main";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isChecked;
    checkbox.addEventListener("change", () => {
      if (!checklistState[castle.id]) checklistState[castle.id] = {};
      checklistState[castle.id][m.id] = checkbox.checked;
      saveChecklist(checklistState);
      renderMaterialsList();
      haptic("selection");
    });

    const swatch = document.createElement("span");
    swatch.className = "mat-swatch";
    swatch.style.background = "#" + m.color.toString(16).padStart(6, "0");

    const text = document.createElement("div");
    text.className = "resource-text";
    const name = document.createElement("span");
    name.className = "resource-name";
    name.textContent = m.name;
    const stack = document.createElement("span");
    stack.className = "resource-stack";
    stack.textContent = formatStackBreakdown(m.count, m.stackSize);
    text.append(name, stack);

    label.append(checkbox, swatch, text);

    const right = document.createElement("div");
    right.className = "resource-right";
    const qty = document.createElement("span");
    qty.className = "resource-qty";
    qty.textContent = m.count.toLocaleString("ru-RU");
    right.appendChild(qty);

    row.append(label, right);
    listEl.appendChild(row);
  }

  byId("resource-progress").textContent = `${checkedCount} / ${filtered.length}`;
}

// =========================================================================
// TAB SWITCHING
// =========================================================================

function setActiveTab(tabId) {
  activeTab = tabId;
  if (tabId !== "stages") stopWalkthrough();
  if (tabId !== "castle") {
    stopLayerAutoplay();
    layersDrawer.classList.add("hidden");
    layersOpen = false;
    toggleLayersBtn.textContent = "Слои";
    toggleLayersBtn.setAttribute("aria-expanded", "false");
  }

  byId("tg-bottom-nav").querySelectorAll("[data-tab]").forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.dataset.panel !== tabId);
  });

  const show3D = tabId === "castle" || tabId === "stages";
  viewerShell.classList.toggle("hidden", !show3D);

  if (tabId === "castle") {
    const isOrbit = navMode === "orbit";
    fpControls.classList.toggle("hidden", isOrbit);
    viewerFrame.classList.toggle("inside-active", !isOrbit);
    viewer3D?.setNavigationMode(navMode);
    applyCastleFilters();
    if (isOrbit) updateHudForOrbit();
  } else if (tabId === "stages") {
    renderStageDetails();
    syncStage3D(false);
  } else if (tabId === "plans") {
    renderPlansTab();
  } else if (tabId === "materials") {
    renderMaterialsList();
  }

  updateTelegramBackButton();
}

// =========================================================================
// EVENT BINDINGS & BOOT
// =========================================================================

toggleLayersBtn.addEventListener("click", () => {
  setLayersDrawerOpen(!layersOpen);
});

layerSlider.addEventListener("input", (e) => {
  setInspectLayer(Number(e.target.value), true);
});
layerPrevBtn.addEventListener("click", () => {
  setInspectLayer(currentLayer - 1, true);
  haptic("selection");
});
layerNextBtn.addEventListener("click", () => {
  setInspectLayer(currentLayer + 1, true);
  haptic("selection");
});
layerResetBtn.addEventListener("click", () => {
  stopLayerAutoplay();
  layerMode = "up-to-highlight";
  document.querySelectorAll("[data-layer-mode]").forEach((b) =>
    b.classList.toggle("active", b.dataset.layerMode === layerMode)
  );
  setInspectLayer(castle.levels, true);
  haptic("light");
});
layerOpen2DBtn.addEventListener("click", () => {
  planView = "top";
  planY = currentLayer - 1;
  document.querySelectorAll("[data-plan-view]").forEach((b) =>
    b.classList.toggle("active", b.dataset.planView === "top")
  );
  setActiveTab("plans");
  haptic("light");
});

layerAutoplayBtn.addEventListener("click", () => {
  if (layerAutoPlaying) {
    stopLayerAutoplay();
    return;
  }
  layerAutoPlaying = true;
  layerAutoplayBtn.textContent = "❚❚ Пауза";
  if (currentLayer >= castle.levels) {
    setInspectLayer(1, false);
  } else {
    updateLayerUI();
    applyCastleFilters();
  }
  scheduleNextAutoLayer();
  haptic("light");
});

document.querySelectorAll("[data-layer-speed]").forEach((btn) => {
  btn.addEventListener("click", () => {
    layerAutoSpeed = Number(btn.dataset.layerSpeed) || 1;
    document.querySelectorAll("[data-layer-speed]").forEach((b) => b.classList.toggle("active", b === btn));
  });
});

document.querySelectorAll("[data-layer-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    layerMode = btn.dataset.layerMode;
    document.querySelectorAll("[data-layer-mode]").forEach((b) => b.classList.toggle("active", b === btn));
    if (layerMode === "only-layer" && currentLayer >= castle.levels) {
      setInspectLayer(3, false);
    } else {
      updateLayerUI();
      applyCastleFilters();
    }
    haptic("selection");
  });
});

blockInspectClose.addEventListener("click", () => {
  blockInspectToast.classList.add("hidden");
});

modeOutsideBtn.addEventListener("click", () => setCastleNavMode("orbit"));
modeFlyBtn.addEventListener("click", () => setCastleNavMode("fly"));
modeInsideBtn.addEventListener("click", () => setCastleNavMode("walk"));

orbitAutoBtn.addEventListener("click", () => {
  viewer3D?.setAutoOrbit(!viewer3D.autoOrbit);
  haptic("light");
});

viewerSectionSelect.addEventListener("change", () => {
  applyCastleFilters();
  const secId = viewerSectionSelect.value;
  if (secId === "all") {
    viewer3D?.setCameraPreset("iso");
  } else {
    const sec = castle.sections.find((s) => s.id === secId);
    if (sec) viewer3D?.fitToBounds(sec.bounds, 0.72, 0.45, 1.35, true);
  }
});
viewerQualitySelect.addEventListener("change", () => {
  viewer3D?.setQualityMode(viewerQualitySelect.value);
});

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    viewer3D?.setCameraPreset(btn.dataset.cam);
    haptic("selection");
  });
});

// Plans tab events
document.querySelectorAll("[data-plan-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    planView = btn.dataset.planView;
    document.querySelectorAll("[data-plan-view]").forEach((b) => b.classList.toggle("active", b === btn));
    redrawPlan();
    haptic("selection");
  });
});

byId("plan-y-slider").addEventListener("input", (e) => {
  planY = Number(e.target.value);
  currentLayer = planY + 1;
  redrawPlan();
});
byId("plan-zoom-in").addEventListener("click", () => {
  if (!mainPlanCanvas) return;
  const nextZoom = Math.min(4, mainPlanCanvas.zoom * 1.25);
  mainPlanCanvas.setState({ zoom: nextZoom });
  byId("plan-zoom-reset").textContent = `${Math.round(nextZoom * 100)}%`;
});
byId("plan-zoom-out").addEventListener("click", () => {
  if (!mainPlanCanvas) return;
  const nextZoom = Math.max(0.5, mainPlanCanvas.zoom / 1.25);
  mainPlanCanvas.setState({ zoom: nextZoom });
  byId("plan-zoom-reset").textContent = `${Math.round(nextZoom * 100)}%`;
});
byId("plan-zoom-reset").addEventListener("click", () => {
  if (!mainPlanCanvas) return;
  mainPlanCanvas.setState({ zoom: 1 });
  byId("plan-zoom-reset").textContent = "100%";
});

for (const [id, axis] of [["world-offset-x", "x"], ["world-offset-y", "y"], ["world-offset-z", "z"]]) {
  byId(id).addEventListener("input", (e) => {
    const v = Number(e.target.value);
    worldOffset[axis] = Number.isFinite(v) ? Math.round(v) : 0;
    renderSectionsTable();
    redrawPlan();
    if (layersOpen) updateLayerUI();
  });
}

// Stages tab events
byId("stage-prev-btn").addEventListener("click", () => {
  stopWalkthrough();
  if (activeStageIndex > 0) {
    activeStageIndex--;
    renderStageDetails();
    syncStage3D(true);
    haptic("selection");
  }
});
byId("stage-next-btn").addEventListener("click", () => {
  stopWalkthrough();
  if (activeStageIndex < castle.stages.length - 1) {
    activeStageIndex++;
    renderStageDetails();
    syncStage3D(true);
    haptic("selection");
  }
});

document.querySelectorAll("[data-stage-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    stageVisibilityMode = btn.dataset.stageMode;
    document.querySelectorAll("[data-stage-mode]").forEach((b) => b.classList.toggle("active", b === btn));
    syncStage3D(false);
    haptic("selection");
  });
});

byId("wt-play-btn").addEventListener("click", () => {
  if (walkthroughPlaying) {
    stopWalkthrough();
    return;
  }
  walkthroughPlaying = true;
  if (activeStageIndex >= castle.stages.length - 1) activeStageIndex = 0;
  stageVisibilityMode = "up-to";
  document.querySelectorAll("[data-stage-mode]").forEach((b) => b.classList.toggle("active", b.dataset.stageMode === "up-to"));
  byId("wt-play-btn").textContent = "❚❚ Пауза";
  renderStageDetails();
  syncStage3D(true);
  scheduleWalkthroughNext();
  haptic("light");
});

document.querySelectorAll("[data-wt-speed]").forEach((btn) => {
  btn.addEventListener("click", () => {
    walkthroughSpeed = Number(btn.dataset.wtSpeed) || 1;
    document.querySelectorAll("[data-wt-speed]").forEach((b) => b.classList.toggle("active", b === btn));
  });
});

// Materials tab events
byId("materials-scope-select").addEventListener("change", (e) => {
  materialsScope = e.target.value;
  renderMaterialsList();
});
byId("materials-category-select").addEventListener("change", (e) => {
  materialsCatFilter = e.target.value;
  renderMaterialsList();
});

// Bottom Navigation
byId("tg-bottom-nav").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-tab]");
  if (!btn) return;
  setActiveTab(btn.dataset.tab);
  haptic("selection");
});

// Boot Black Cliff Citadel immediately
populateOutsideControls();
renderRoomsStrip();
renderStagesButtons();
populateMaterialsFilters();
initVirtualJoystick();
init3DViewer();
setActiveTab("castle");
