import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { createBuildBlocks } from "./models.js";

const byId = (id) => document.getElementById(id);
const telegram = window.Telegram?.WebApp;
const catalogGrid = byId("build-grid");
const catalogCount = byId("build-count");
const searchInput = byId("search-input");
const categoryRow = byId("category-row");
const dialog = byId("build-dialog");
const viewerHost = byId("viewer");
const slider = byId("layer-slider");
const layerValue = byId("layer-value");
const resourceList = byId("resource-list");
const favoriteButton = byId("save-build");
const closeButton = byId("close-dialog");

let builds = [];
let activeCategory = "all";
let activeView = "catalog";
let activeBuild = null;
let scene = null;
let camera = null;
let renderer = null;
let modelMeshes = [];
let resizeObserver = null;
let pointerPositions = new Map();
let yaw = 0.72;
let pitch = 0.48;
let cameraDistance = 18;
let cameraTarget = new THREE.Vector3(0, 2, 0);
let lastPinchDistance = 0;

const MATERIALS = {
  cobblestone: { faces: ["block/cobblestone.png", "block/cobblestone.png", "block/cobblestone.png", "block/cobblestone.png", "block/cobblestone.png", "block/cobblestone.png"], color: 0x777b7a },
  stone_bricks: { faces: ["block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png"], color: 0x858783 },
  stone_brick_stairs: { faces: ["block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png", "block/stone_bricks.png"], color: 0x858783 },
  oak_log: { faces: ["block/oak_log.png", "block/oak_log.png", "block/oak_log_top.png", "block/oak_log_top.png", "block/oak_log.png", "block/oak_log.png"], color: 0x8c5c32 },
  oak_planks: { faces: ["block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png"], color: 0xb07c45 },
  spruce_planks: { faces: ["block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png"], color: 0x715039 },
  spruce_stairs: { faces: ["block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png", "block/spruce_planks.png"], color: 0x715039 },
  glass: { faces: ["block/glass.png", "block/glass.png", "block/glass.png", "block/glass.png", "block/glass.png", "block/glass.png"], color: 0x9bd9e8, transparent: true },
  glass_pane: { faces: ["block/glass.png", "block/glass.png", "block/glass.png", "block/glass.png", "block/glass.png", "block/glass.png"], color: 0x9bd9e8, transparent: true },
  red_wool: { faces: ["block/red_wool.png", "block/red_wool.png", "block/red_wool.png", "block/red_wool.png", "block/red_wool.png", "block/red_wool.png"], color: 0xb83c36 },
  white_concrete: { faces: ["block/white_concrete.png", "block/white_concrete.png", "block/white_concrete.png", "block/white_concrete.png", "block/white_concrete.png", "block/white_concrete.png"], color: 0xd8d8d1 },
  quartz: { faces: ["block/quartz_block_side.png", "block/quartz_block_side.png", "block/quartz_block_top.png", "block/quartz_block_bottom.png", "block/quartz_block_side.png", "block/quartz_block_side.png"], color: 0xe6e1d7 },
  quartz_stairs: { faces: ["block/quartz_block_side.png", "block/quartz_block_side.png", "block/quartz_block_top.png", "block/quartz_block_bottom.png", "block/quartz_block_side.png", "block/quartz_block_side.png"], color: 0xe6e1d7 },
  dark_oak_planks: { faces: ["block/dark_oak_planks.png", "block/dark_oak_planks.png", "block/dark_oak_planks.png", "block/dark_oak_planks.png", "block/dark_oak_planks.png", "block/dark_oak_planks.png"], color: 0x543b2b },
  oak_door_bottom: { faces: ["block/oak_door_bottom.png", "block/oak_door_bottom.png", "block/oak_door_bottom.png", "block/oak_door_bottom.png", "block/oak_door_bottom.png", "block/oak_door_bottom.png"], color: 0x93643d },
  oak_door_top: { faces: ["block/oak_door_top.png", "block/oak_door_top.png", "block/oak_door_top.png", "block/oak_door_top.png", "block/oak_door_top.png", "block/oak_door_top.png"], color: 0x93643d },
  lantern: { faces: ["block/lantern.png", "block/lantern.png", "block/lantern.png", "block/lantern.png", "block/lantern.png", "block/lantern.png"], color: 0xe1a84e, transparent: true, opacity: 0.96 },
  ladder: { faces: ["block/ladder.png", "block/ladder.png", "block/ladder.png", "block/ladder.png", "block/ladder.png", "block/ladder.png"], color: 0x987044, transparent: true },
  crafting_table: { faces: ["block/crafting_table_side.png", "block/crafting_table_side.png", "block/crafting_table_top.png", "block/crafting_table_side.png", "block/crafting_table_side.png", "block/crafting_table_side.png"], color: 0x96643a },
  furnace: { faces: ["block/furnace_side.png", "block/furnace_side.png", "block/furnace_top.png", "block/furnace_top.png", "block/furnace_front.png", "block/furnace_side.png"], color: 0x686b6b },
  chest: { faces: ["block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png", "block/oak_planks.png"], color: 0x9b682f }
};

const materialInstances = new Map();
const textureCache = new Map();
const textureFailures = new Set();
const textureLoader = new THREE.TextureLoader();
textureLoader.setCrossOrigin("anonymous");

let vanillaTextureIndex = null;
const vanillaTextureIndexPromise = fetch("./vanilla-textures.json", { cache: "force-cache" })
  .then((response) => {
    if (!response.ok) throw new Error("Vanilla texture index HTTP " + response.status);
    return response.json();
  })
  .then((index) => {
    if (index.version !== "26.4.1" || !index.textures) throw new Error("Unexpected vanilla texture index");
    vanillaTextureIndex = index;
    return index;
  })
  .catch((error) => {
    console.error("Could not load official vanilla texture index:", error);
    textureFailures.add("vanilla-textures.json");
    updateTextureStatus();
    throw error;
  });

function safeStorageGet(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the current session usable when storage is disabled.
  }
}

let favorites = new Set(safeStorageGet("craftix:favorites", []));
let checklistState = safeStorageGet("craftix:checklists", {});

function createFallbackTexture(color) {
  // Flat neutral placeholder only; never synthesize fake pixel-art textures.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 16;
  const context = canvas.getContext("2d");
  context.fillStyle = "#" + color.toString(16).padStart(6, "0");
  context.fillRect(0, 0, 16, 16);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

function renderScene() {
  if (renderer && scene && camera) renderer.render(scene, camera);
}

function textureFor(path, color) {
  if (textureCache.has(path)) return textureCache.get(path);
  const texture = createFallbackTexture(color);
  textureCache.set(path, texture);

  vanillaTextureIndexPromise.then((index) => {
    const url = index.textures[path];
    if (!url) throw new Error("Texture is absent from official vanilla index: " + path);
    textureLoader.load(
      url,
      (loaded) => {
        texture.image = loaded.image;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        texture.generateMipmaps = false;
        texture.needsUpdate = true;
        loaded.dispose();
        renderScene();
      },
      undefined,
      () => {
        textureFailures.add(path);
        console.error("Official Minecraft texture failed to load:", path, url);
        updateTextureStatus();
      }
    );
  }).catch((error) => {
    textureFailures.add(path);
    console.error(error);
    updateTextureStatus();
  });
  return texture;
}

function updateTextureStatus() {
  let status = viewerHost.querySelector(".viewer-texture-status");
  if (!status) {
    status = document.createElement("p");
    status.className = "viewer-texture-status";
    viewerHost.appendChild(status);
  }
  status.hidden = textureFailures.size === 0;
  if (!status.hidden) {
    const names = Array.from(textureFailures).slice(0, 3).map((path) => path.split("/").pop());
    status.textContent = "Не загрузились оригинальные текстуры Minecraft: " + names.join(", ");
  }
}

function getMaterial(name) {
  if (materialInstances.has(name)) return materialInstances.get(name);
  const definition = MATERIALS[name];
  if (!definition) throw new Error("Unknown material: " + name);
  const materials = definition.faces.map((path) => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textureFor(path, definition.color),
    roughness: definition.transparent ? 0.32 : 0.88,
    metalness: 0,
    transparent: Boolean(definition.transparent),
    opacity: definition.opacity ?? (definition.transparent ? 0.68 : 1),
    depthWrite: !definition.transparent,
    side: definition.transparent ? THREE.DoubleSide : THREE.FrontSide
  }));
  materialInstances.set(name, materials);
  return materials;
}

function renderCatalog() {
  const query = searchInput.value.trim().toLocaleLowerCase("ru");
  const visible = builds.filter((build) => {
    const categoryMatches = activeCategory === "all" || build.category === activeCategory;
    const favoriteMatches = activeView !== "favorites" || favorites.has(build.id);
    const queryMatches = (build.title + " " + build.description + " " + build.tag)
      .toLocaleLowerCase("ru").includes(query);
    return categoryMatches && favoriteMatches && queryMatches;
  });

  catalogCount.textContent = visible.length + (visible.length === 1 ? " постройка" : " построек");
  catalogGrid.replaceChildren();

  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "catalog-empty";
    empty.textContent = activeView === "favorites"
      ? "Пока нет избранных построек. Нажми на звёздочку в карточке."
      : "Ничего не найдено. Измени запрос или категорию.";
    catalogGrid.appendChild(empty);
    return;
  }

  for (const build of visible) {
    const card = document.createElement("article");
    card.className = "build-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Открыть " + build.title);

    const art = document.createElement("div");
    art.className = "build-art";
    art.style.setProperty("--art1", build.colors[0]);
    art.style.setProperty("--art2", build.colors[1]);

    const tag = document.createElement("span");
    tag.className = "build-tag";
    tag.textContent = build.tag;
    const emoji = document.createElement("span");
    emoji.className = "build-emoji";
    emoji.textContent = build.emoji;
    art.append(tag, emoji);

    const info = document.createElement("div");
    info.className = "card-info";
    const title = document.createElement("h3");
    title.textContent = build.title;
    const meta = document.createElement("div");
    meta.className = "card-meta";
    const dimensions = document.createElement("span");
    dimensions.textContent = build.dimensions;
    const levels = document.createElement("span");
    levels.textContent = "▦ " + build.levels + " сл.";
    meta.append(dimensions, levels);
    info.append(title, meta);

    const favorite = document.createElement("button");
    favorite.className = "card-favorite";
    favorite.type = "button";
    favorite.textContent = favorites.has(build.id) ? "★" : "☆";
    favorite.setAttribute("aria-label", favorites.has(build.id) ? "Убрать из избранного" : "В избранное");
    favorite.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleFavorite(build.id);
      renderCatalog();
    });
    favorite.addEventListener("keydown", (event) => event.stopPropagation());

    card.append(art, info, favorite);
    card.addEventListener("click", () => openBuild(build));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openBuild(build);
      }
    });
    catalogGrid.appendChild(card);
  }
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  safeStorageSet("craftix:favorites", Array.from(favorites));
  telegram?.HapticFeedback?.impactOccurred("light");
}

function updateNavigation() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    const selected = button.dataset.view === activeView;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
}

function updateLayerVisibility() {
  const selectedLayer = Number(slider.value);
  for (const mesh of modelMeshes) mesh.visible = mesh.userData.layer <= selectedLayer;
  layerValue.textContent = selectedLayer >= Number(slider.max)
    ? "Все слои"
    : "До слоя " + selectedLayer;
  renderScene();
}

function renderResourceList(build) {
  resourceList.replaceChildren();
  const state = checklistState[build.id] || {};

  for (const resource of build.resources) {
    const label = document.createElement("label");
    label.className = "resource-item";
    const left = document.createElement("span");
    left.className = "resource-left";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(state[resource.name]);
    const name = document.createElement("span");
    name.textContent = resource.name;
    name.className = checkbox.checked ? "resource-done" : "";
    const count = document.createElement("strong");
    count.textContent = resource.count;
    checkbox.addEventListener("change", () => {
      const next = checklistState[build.id] || {};
      next[resource.name] = checkbox.checked;
      checklistState[build.id] = next;
      safeStorageSet("craftix:checklists", checklistState);
      name.classList.toggle("resource-done", checkbox.checked);
      updateResourceProgress(build);
    });
    left.append(checkbox, name);
    label.append(left, count);
    resourceList.appendChild(label);
  }
  updateResourceProgress(build);
}

function updateResourceProgress(build) {
  const state = checklistState[build.id] || {};
  const completed = build.resources.filter((resource) => state[resource.name]).length;
  byId("resource-progress").textContent = completed + " / " + build.resources.length;
}

function openBuild(build) {
  activeBuild = build;
  byId("detail-title").textContent = build.title;
  byId("detail-description").textContent = build.description;
  byId("detail-tag").textContent = build.tag;
  favoriteButton.textContent = favorites.has(build.id) ? "★ В избранном" : "☆ В избранное";
  renderResourceList(build);

  slider.max = String(build.levels);
  slider.value = String(build.levels);
  layerValue.textContent = "Все слои";

  dialog.showModal();
  createViewer(build);
  telegram?.HapticFeedback?.impactOccurred("soft");
}

function disposeViewer() {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  pointerPositions.clear();
  modelMeshes = [];
  if (scene) {
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
    });
    scene = null;
  }
  renderer?.dispose();
  renderer = null;
  camera = null;
  viewerHost.replaceChildren();
}

function fitCamera() {
  if (!scene || !camera || !renderer) return;
  const model = scene.getObjectByName("build-model");
  if (!model) return;
  const bounds = new THREE.Box3().setFromObject(model);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  cameraTarget.copy(sphere.center);
  const vertical = THREE.MathUtils.degToRad(camera.fov);
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * camera.aspect);
  const limiting = Math.max(Math.min(vertical, horizontal), 0.1);
  cameraDistance = Math.max((sphere.radius / Math.sin(limiting)) * 1.28, 8);
  updateCamera();
}

function updateCamera() {
  if (!camera || !renderer) return;
  const horizontal = Math.cos(pitch) * cameraDistance;
  camera.position.set(
    cameraTarget.x + Math.sin(yaw) * horizontal,
    cameraTarget.y + Math.sin(pitch) * cameraDistance,
    cameraTarget.z + Math.cos(yaw) * horizontal
  );
  camera.lookAt(cameraTarget);
  renderScene();
}

function createViewer(build) {
  disposeViewer();
  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111912);
    scene.add(new THREE.HemisphereLight(0xe9f2df, 0x344031, 0.82));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.18);
    keyLight.position.set(8, 14, 10);
    scene.add(keyLight);

    const width = Math.max(viewerHost.clientWidth, 1);
    const height = Math.max(viewerHost.clientHeight, 1);
    camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 300);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.setAttribute("aria-label", "Интерактивная 3D-модель " + build.title);
    viewerHost.appendChild(renderer.domElement);

    const blocks = createBuildBlocks(build.id);
    const model = new THREE.Group();
    model.name = "build-model";

    const minX = Math.min(...blocks.map((block) => block.x + block.offset[0] - block.size[0] / 2));
    const maxX = Math.max(...blocks.map((block) => block.x + block.offset[0] + block.size[0] / 2));
    const minZ = Math.min(...blocks.map((block) => block.z + block.offset[2] - block.size[2] / 2));
    const maxZ = Math.max(...blocks.map((block) => block.z + block.offset[2] + block.size[2] / 2));
    model.position.set(-(minX + maxX) / 2, 0, -(minZ + maxZ) / 2);

    // Instances are grouped by layer, material and exact shape. This keeps
    // mobile rendering efficient while allowing thin panes, doors and slabs.
    const grouped = new Map();
    for (const block of blocks) {
      const key = block.layer + "|" + block.material + "|" + block.size.join(",");
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(block);
    }

    const dummy = new THREE.Object3D();
    for (const [key, items] of grouped) {
      const parts = key.split("|");
      const layer = Number(parts[0]);
      const materialName = parts[1];
      const size = parts[2].split(",").map(Number);
      const geometry = new THREE.BoxGeometry(size[0], size[1], size[2]);
      const instanced = new THREE.InstancedMesh(geometry, getMaterial(materialName), items.length);
      instanced.userData.layer = layer;
      items.forEach((block, index) => {
        dummy.position.set(
          block.x + block.offset[0],
          block.y + 0.5 + block.offset[1],
          block.z + block.offset[2]
        );
        dummy.updateMatrix();
        instanced.setMatrixAt(index, dummy.matrix);
      });
      instanced.instanceMatrix.needsUpdate = true;
      model.add(instanced);
      modelMeshes.push(instanced);
    }
    scene.add(model);
    updateTextureStatus();

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0x26372a, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.56;
    scene.add(ground);

    yaw = 0.72;
    pitch = 0.48;
    fitCamera();

    const canvas = renderer.domElement;
    canvas.style.touchAction = "none";
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("pointerdown", (event) => {
      canvas.setPointerCapture(event.pointerId);
      pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointerPositions.size === 2) {
        const points = Array.from(pointerPositions.values());
        lastPinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      }
    });
    canvas.addEventListener("pointermove", (event) => {
      const previous = pointerPositions.get(event.pointerId);
      if (!previous) return;
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointerPositions.size >= 2) {
        const points = Array.from(pointerPositions.values());
        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        if (lastPinchDistance > 0 && distance > 0) {
          cameraDistance *= lastPinchDistance / distance;
          cameraDistance = THREE.MathUtils.clamp(cameraDistance, 5, 80);
        }
        lastPinchDistance = distance;
      } else {
        yaw -= dx * 0.008;
        pitch = THREE.MathUtils.clamp(pitch + dy * 0.006, 0.12, 1.22);
      }
      updateCamera();
    });
    const releasePointer = (event) => {
      pointerPositions.delete(event.pointerId);
      lastPinchDistance = 0;
    };
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      cameraDistance = THREE.MathUtils.clamp(cameraDistance * (event.deltaY > 0 ? 1.08 : 0.92), 5, 80);
      updateCamera();
    }, { passive: false });

    resizeObserver = new ResizeObserver(() => {
      if (!renderer || !camera) return;
      const nextWidth = Math.max(viewerHost.clientWidth, 1);
      const nextHeight = Math.max(viewerHost.clientHeight, 1);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
      fitCamera();
    });
    resizeObserver.observe(viewerHost);
    updateLayerVisibility();
  } catch (error) {
    console.error("Could not create the 3D viewer:", error);
    viewerHost.innerHTML = '<p class="viewer-error">Не удалось открыть 3D-модель. Попробуй закрыть и открыть постройку ещё раз.</p>';
  }
}

function closeBuild() {
  dialog.close();
  disposeViewer();
  activeBuild = null;
}

categoryRow.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  categoryRow.querySelectorAll("[data-category]").forEach((chip) => {
    chip.classList.toggle("active", chip === button);
    chip.setAttribute("aria-pressed", chip === button ? "true" : "false");
  });
  renderCatalog();
});

searchInput.addEventListener("input", renderCatalog);
slider.addEventListener("input", updateLayerVisibility);
closeButton.addEventListener("click", closeBuild);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeBuild();
});
favoriteButton.addEventListener("click", () => {
  if (!activeBuild) return;
  toggleFavorite(activeBuild.id);
  favoriteButton.textContent = favorites.has(activeBuild.id) ? "★ В избранном" : "☆ В избранное";
  renderCatalog();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    activeView = button.dataset.view;
    updateNavigation();
    renderCatalog();
    document.querySelector(".catalog-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

async function loadCatalog() {
  try {
    const response = await fetch("./data/builds.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Catalog request failed: " + response.status);
    const catalog = await response.json();
    if (!Array.isArray(catalog) || catalog.length === 0) throw new Error("Catalog is empty");
    for (const build of catalog) {
      if (!build.id || !build.title || !Array.isArray(build.resources)) {
        throw new Error("Invalid build catalog entry");
      }
      createBuildBlocks(build.id);
    }
    builds = catalog;
    updateNavigation();
    renderCatalog();
  } catch (error) {
    console.error("Could not load Craftix catalog:", error);
    catalogGrid.innerHTML = '<p class="catalog-empty">Не удалось загрузить каталог. Обнови приложение и попробуй снова.</p>';
    catalogCount.textContent = "Ошибка загрузки";
  }
}

if (telegram) {
  telegram.ready();
  telegram.expand();
  if (telegram.themeParams?.bg_color) {
    document.documentElement.style.setProperty("--bg", telegram.themeParams.bg_color);
  }
}

// Catalog and vanilla texture index are served by the current deployment; original PNGs stay on the versioned asset archive.
loadCatalog();
