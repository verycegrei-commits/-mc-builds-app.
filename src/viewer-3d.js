import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { BLOCK_PALETTE, TEXTURE_ROOT } from "./palette.js";

const _dummy = new THREE.Object3D();
const _colorNormal = new THREE.Color(0xffffff);
const _colorCompleted = new THREE.Color(0x9fb0a4);
const _colorDimBelow = new THREE.Color(0x88998e);
const _colorActiveStage = new THREE.Color(0xcfffa8);
const _colorActiveLayer = new THREE.Color(0xb8ff7a);
const _colorSelectedMat = new THREE.Color(0xd9ff9b);
const _focusBox = new THREE.Box3();
const _focusSphere = new THREE.Sphere();
const _vec3 = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

const PLAYER_RADIUS = 0.28;
const PLAYER_HEIGHT = 1.72;
const PLAYER_EYE_HEIGHT = 1.56;
const WALK_SPEED = 7.4;
const FLY_SPEED = 15.0;
const GRAVITY = 22.0;
const JUMP_SPEED = 7.8;

function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createProceduralPixelTexture(hexColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  const base = "#" + hexColor.toString(16).padStart(6, "0");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 16, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const variation = ((x * 7 + y * 11 + (x * y) % 5) % 9) - 4;
      const shade = Math.max(0, Math.min(255, 128 + variation * 5));
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.14)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.strokeRect(0.5, 0.5, 15, 15);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

const sharedMaterials = new Map();
const textureLoader = new THREE.TextureLoader();
textureLoader.setCrossOrigin("anonymous");

export function getSharedBlockMaterial(materialId, onTextureLoaded) {
  if (sharedMaterials.has(materialId)) {
    return sharedMaterials.get(materialId);
  }
  const def = BLOCK_PALETTE[materialId];
  if (!def) throw new Error(`Unknown material: ${materialId}`);

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createProceduralPixelTexture(def.color),
    roughness: def.roughness ?? 0.9,
    metalness: def.metalness ?? 0.04,
    emissive: def.emissive ? new THREE.Color(def.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: def.emissive ? 0.72 : 0,
    transparent: Boolean(def.transparent),
    opacity: def.transparent ? (def.opacity ?? 0.78) : 1,
    depthWrite: !def.transparent
  });
  sharedMaterials.set(materialId, material);

  textureLoader.load(
    TEXTURE_ROOT + def.path,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
      texture.generateMipmaps = false;
      material.map?.dispose();
      material.map = texture;
      material.needsUpdate = true;
      onTextureLoaded?.();
    },
    undefined,
    () => {
      // Procedural pixel fallback remains active when network texture is unavailable.
    }
  );

  return material;
}

function buildSurfaceVisibilityMask(compiled) {
  const { count, xs, ys, zs, materialIdx, paletteIds } = compiled.geometry;
  const { x: sx, y: sy, z: sz } = compiled.dimensions;
  const totalVol = sx * sy * sz;
  const opaqueGrid = new Uint8Array(totalVol);
  const isOpaquePalette = paletteIds.map((id) => !BLOCK_PALETTE[id]?.transparent);

  for (let i = 0; i < count; i++) {
    if (isOpaquePalette[materialIdx[i]]) {
      opaqueGrid[(ys[i] * sz + zs[i]) * sx + xs[i]] = 1;
    }
  }

  const exposed = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    if (!isOpaquePalette[materialIdx[i]]) {
      exposed[i] = 1;
      continue;
    }
    const x = xs[i];
    const y = ys[i];
    const z = zs[i];
    if (
      x === 0 || x === sx - 1 ||
      y === 0 || y === sy - 1 ||
      z === 0 || z === sz - 1
    ) {
      exposed[i] = 1;
      continue;
    }
    const base = (y * sz + z) * sx + x;
    if (
      !opaqueGrid[base - 1] ||
      !opaqueGrid[base + 1] ||
      !opaqueGrid[base - sx] ||
      !opaqueGrid[base + sx] ||
      !opaqueGrid[base - sx * sz] ||
      !opaqueGrid[base + sx * sz]
    ) {
      exposed[i] = 1;
    }
  }
  return exposed;
}

function buildSolidCollisionGrid(compiled) {
  const { count, xs, ys, zs } = compiled.geometry;
  const { x: sx, y: sy, z: sz } = compiled.dimensions;
  const grid = new Uint8Array(sx * sy * sz);
  for (let i = 0; i < count; i++) {
    grid[(ys[i] * sz + zs[i]) * sx + xs[i]] = 1;
  }
  return grid;
}

export class CraftixViewer3D {
  constructor(hostElement, { onProgress, onStats, onPlayerMove, onBlockInspect, onAutoOrbitChange } = {}) {
    this.host = hostElement;
    this.onProgress = onProgress || null;
    this.onStats = onStats || null;
    this.onPlayerMove = onPlayerMove || null;
    this.onBlockInspect = onBlockInspect || null;
    this.onAutoOrbitChange = onAutoOrbitChange || null;

    this.isSoftwareGl = detectSoftwareWebGL();
    this.qualityMode = "auto";
    this.blueprint = null;
    this.exposedMask = null;
    this.solidGrid = null;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.hemiLight = null;
    this.playerLight = null;
    this.modelGroup = null;
    this.sharedGeometry = null;
    this.chunkMeshes = [];
    this.resizeObserver = null;

    this.pointerPositions = new Map();
    this.lastPinchDistance = 0;
    this._tapStart = null;

    // Navigation mode: "orbit" (outside) | "fly" (free-flight around & inside) | "walk" (grounded inside)
    this.navMode = "orbit";
    this.flyMode = false;
    this.autoOrbit = false;
    this.flyOrbitAngle = 0.65;
    this.flyOrbitAltitude = 30;

    // Orbit camera state
    this.yaw = 0.68;
    this.pitch = 0.44;
    this.distance = 24;
    this.target = new THREE.Vector3(0, 4, 0);
    this.goalYaw = this.yaw;
    this.goalPitch = this.pitch;
    this.goalDistance = this.distance;
    this.goalTarget = this.target.clone();
    this.cameraTransitionActive = false;

    // First-person / Free-flight position (blueprint voxel coordinates: 0..sx, 0..sy, 0..sz)
    this.playerPos = new THREE.Vector3(64, 26, 108);
    this.playerVelY = 0;
    this.playerGrounded = true;
    this.walkYaw = 0;
    this.walkPitch = -0.18;
    this.moveInput = { x: 0, z: 0, vertical: 0 };
    this.keysPressed = new Set();
    this._lastEmitPlayerTs = 0;

    // Filter state
    this.filterState = {
      maxLayer: Infinity,
      layerMode: "up-to", // "up-to" | "up-to-highlight" | "only-layer"
      stageMode: "all",
      activeStageIndex: 0,
      highlightActiveStage: false,
      materialFilter: "all",
      sectionFilter: "all"
    };

    // Progressive upload & render scheduling
    this.loadToken = 0;
    this.frameId = 0;
    this.timeoutId = 0;
    this.renderBusy = false;
    this.renderDirty = false;
    this.lastFrameTime = 0;
    this.disposed = false;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);

    this._initScene();
  }

  _isFirstPersonMode() {
    return this.navMode === "walk" || this.navMode === "fly";
  }

  _isMobileOptimizationActive() {
    if (this.qualityMode === "mobile") return true;
    if (this.qualityMode === "high") return false;
    const narrow = window.innerWidth < 768;
    const huge = (this.blueprint?.totalBlocks || 0) > 12000;
    return this.isSoftwareGl || (narrow && huge);
  }

  _initScene() {
    this.host.replaceChildren();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1611);
    this.scene.fog = new THREE.FogExp2(0x0f1611, 0.0022);

    this.hemiLight = new THREE.HemisphereLight(0xf1f8ea, 0x323f35, 1.48);
    this.scene.add(this.hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4dd, 1.9);
    keyLight.position.set(48, 82, 58);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ec5e6, 0.68);
    rimLight.position.set(-52, 36, -48);
    this.scene.add(rimLight);

    // Warm torchlight carried by the explorer inside rooms & flight
    this.playerLight = new THREE.PointLight(0xffdba6, 0, 28, 1.3);
    this.scene.add(this.playerLight);

    const width = Math.max(this.host.clientWidth, 1);
    const height = Math.max(this.host.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.12, 750);
    this.camera.rotation.order = "YXZ";

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: false,
      powerPreference: "high-performance"
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);

    const canvas = this.renderer.domElement;
    canvas.style.touchAction = "none";
    canvas.setAttribute("aria-label", "Интерактивная 3D-модель замка Цитадель Чёрного Утёса");
    this.host.appendChild(canvas);

    this._bindInteractions(canvas);
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);

    this.resizeObserver = new ResizeObserver(() => {
      if (!this.renderer || !this.camera || this.disposed) return;
      const w = Math.max(this.host.clientWidth, 1);
      const h = Math.max(this.host.clientHeight, 1);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.requestRender();
    });
    this.resizeObserver.observe(this.host);
  }

  _handleKeyDown(event) {
    if (!this._isFirstPersonMode() || this.disposed) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "ShiftLeft", "ShiftRight", "KeyQ", "KeyE"].includes(event.code)) {
      if (this.autoOrbit) this.setAutoOrbit(false);
      if (event.code === "Space" && !this.flyMode) {
        this.jump();
      }
      this.keysPressed.add(event.code);
      if (!this.renderBusy) this.lastFrameTime = performance.now() - 16;
      this.requestRender();
    }
  }

  _handleKeyUp(event) {
    this.keysPressed.delete(event.code);
  }

  _inspectBlockAtPointer(clientX, clientY) {
    if (!this.onBlockInspect || !this.blueprint || !this.renderer || !this.camera) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const visibleMeshes = this.chunkMeshes.filter((m) => m.visible && m.count > 0);
    const hits = _raycaster.intersectObjects(visibleMeshes, false);
    if (!hits.length) return;

    const hit = hits[0];
    const renderedIndices = hit.object.userData?.renderedIndices;
    if (!renderedIndices || hit.instanceId === undefined) return;
    const bi = renderedIndices[hit.instanceId];
    if (bi === undefined) return;

    const { xs, ys, zs, materialIdx, sectionIdx, stageIdx, paletteIds } = this.blueprint.geometry;
    const matId = paletteIds[materialIdx[bi]];
    const def = BLOCK_PALETTE[matId];
    const section = this.blueprint.sections[sectionIdx[bi]];
    const stage = this.blueprint.stages[stageIdx[bi]];
    this.onBlockInspect({
      x: xs[bi],
      y: ys[bi],
      z: zs[bi],
      materialId: matId,
      materialName: def?.name || matId,
      sectionName: section?.name || "—",
      stageTitle: stage?.title || "—"
    });
  }

  _bindInteractions(canvas) {
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.cancelScheduled();
    });

    canvas.addEventListener("pointerdown", (event) => {
      this.cameraTransitionActive = false;
      if (this.autoOrbit) this.setAutoOrbit(false);
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointers.
      }
      this.pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.pointerPositions.size === 1) {
        this._tapStart = { x: event.clientX, y: event.clientY, time: performance.now(), moved: false };
      } else {
        this._tapStart = null;
      }
      if (this.pointerPositions.size === 2) {
        const pts = Array.from(this.pointerPositions.values());
        this.lastPinchDistance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    canvas.addEventListener("pointermove", (event) => {
      const prev = this.pointerPositions.get(event.pointerId);
      if (!prev) return;
      const dx = event.clientX - prev.x;
      const dy = event.clientY - prev.y;
      this.pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (this._tapStart && Math.hypot(event.clientX - this._tapStart.x, event.clientY - this._tapStart.y) > 8) {
        this._tapStart.moved = true;
      }

      if (this._isFirstPersonMode()) {
        this.walkYaw -= dx * 0.0062;
        this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - dy * 0.0052, -1.36, 1.36);
        this.requestRender();
        return;
      }

      if (this.pointerPositions.size >= 2) {
        const pts = Array.from(this.pointerPositions.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDistance > 0 && dist > 0) {
          const minD = this._minDistance();
          const maxD = this._maxDistance();
          this.distance = THREE.MathUtils.clamp(this.distance * (this.lastPinchDistance / dist), minD, maxD);
          this.goalDistance = this.distance;
        }
        this.lastPinchDistance = dist;
      } else {
        this.yaw -= dx * 0.0075;
        this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.006, 0.08, 1.38);
        this.goalYaw = this.yaw;
        this.goalPitch = this.pitch;
      }
      this.requestRender();
    });

    const release = (event) => {
      if (
        event.type === "pointerup" &&
        this._tapStart &&
        !this._tapStart.moved &&
        performance.now() - this._tapStart.time < 340
      ) {
        this._inspectBlockAtPointer(event.clientX, event.clientY);
      }
      this._tapStart = null;
      this.pointerPositions.delete(event.pointerId);
      this.lastPinchDistance = 0;
    };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    canvas.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        if (this.autoOrbit) this.setAutoOrbit(false);
        if (this._isFirstPersonMode()) {
          const step = event.deltaY > 0 ? -1.8 : 1.8;
          this._movePlayerHorizontal(-Math.sin(this.walkYaw) * step, -Math.cos(this.walkYaw) * step);
          this._emitPlayerState(true);
          this.requestRender();
          return;
        }
        this.cameraTransitionActive = false;
        const factor = event.deltaY > 0 ? 1.09 : 0.91;
        this.distance = THREE.MathUtils.clamp(this.distance * factor, this._minDistance(), this._maxDistance());
        this.goalDistance = this.distance;
        this.requestRender();
      },
      { passive: false }
    );
  }

  _minDistance() {
    return 6;
  }

  _maxDistance() {
    const dim = this.blueprint?.dimensions;
    const maxSpan = dim ? Math.max(dim.x, dim.y, dim.z) : 20;
    return Math.max(95, maxSpan * 2.8);
  }

  _clearModel() {
    this.loadToken++;
    if (this.modelGroup) {
      this.scene.remove(this.modelGroup);
      this.modelGroup.traverse((obj) => {
        if (obj.geometry && obj.geometry !== this.sharedGeometry) {
          obj.geometry.dispose();
        }
        if (obj.userData?.ownMaterial && obj.material) {
          obj.material.dispose();
        }
      });
      this.modelGroup = null;
    }
    this.chunkMeshes = [];
    this.sharedGeometry?.dispose();
    this.sharedGeometry = null;
    this.exposedMask = null;
    this.solidGrid = null;
  }

  loadBlueprint(compiledBlueprint) {
    this._clearModel();
    this.blueprint = compiledBlueprint;
    this.filterState = {
      maxLayer: compiledBlueprint.levels,
      layerMode: "up-to",
      stageMode: "all",
      activeStageIndex: 0,
      highlightActiveStage: false,
      materialFilter: "all",
      sectionFilter: "all"
    };

    const token = ++this.loadToken;
    const { x: sx, y: sy, z: sz } = compiledBlueprint.dimensions;
    const maxSpan = Math.max(sx, sy, sz);

    this.scene.fog.density = maxSpan > 60 ? 0.0014 : 0.0028;

    this.modelGroup = new THREE.Group();
    this.modelGroup.name = "build-model";
    this.modelGroup.position.set(-sx / 2, 0, -sz / 2);

    const padSize = Math.max(24, Math.ceil(Math.max(sx, sz) * 1.35));
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x18231b, roughness: 1 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(padSize, padSize), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(sx / 2, -0.04, sz / 2);
    ground.userData.ownMaterial = true;
    this.modelGroup.add(ground);

    const gridDiv = Math.min(64, Math.max(8, Math.round(padSize / (maxSpan > 60 ? 4 : 1))));
    const grid = new THREE.GridHelper(padSize, gridDiv, 0x3a563e, 0x223225);
    grid.position.set(sx / 2, -0.02, sz / 2);
    grid.userData.ownMaterial = true;
    this.modelGroup.add(grid);

    // Origin (0,0,0) marker + front (+Z) bar
    const originMarkerMat = new THREE.MeshBasicMaterial({ color: 0x8bd45b });
    const originMarker = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), originMarkerMat);
    originMarker.position.set(0.5, 0.11, 0.5);
    originMarker.userData.ownMaterial = true;
    this.modelGroup.add(originMarker);

    const frontBarMat = new THREE.MeshBasicMaterial({ color: 0x8bd45b });
    const frontBar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(2, sx * 0.22), 0.12, 0.4), frontBarMat);
    frontBar.position.set(sx / 2, 0.06, sz + 1.2);
    frontBar.userData.ownMaterial = true;
    this.modelGroup.add(frontBar);

    this.scene.add(this.modelGroup);
    this.sharedGeometry = new THREE.BoxGeometry(0.992, 0.992, 0.992);

    this.exposedMask = compiledBlueprint.totalBlocks > 6000
      ? buildSurfaceVisibilityMask(compiledBlueprint)
      : null;
    this.solidGrid = buildSolidCollisionGrid(compiledBlueprint);

    const firstLoc = compiledBlueprint.interiorLocations?.[0];
    if (firstLoc) {
      this.playerPos.set(firstLoc.x, firstLoc.y, firstLoc.z);
      this.walkYaw = firstLoc.yaw ?? 0;
      this.walkPitch = firstLoc.pitch ?? 0.03;
    }

    this.fitToBounds({ minX: 0, maxX: sx - 1, minY: 0, maxY: sy - 1, minZ: 0, maxZ: sz - 1 }, 0.68, 0.44, 1.18, false);

    const chunks = compiledBlueprint.geometry.chunks;
    const totalChunks = chunks.length;
    const chunksPerFrame = totalChunks > 20 ? 4 : totalChunks;
    let cursor = 0;

    const uploadBatch = () => {
      if (this.disposed || token !== this.loadToken) return;
      const end = Math.min(totalChunks, cursor + chunksPerFrame);
      for (let c = cursor; c < end; c++) {
        this._buildChunkMeshes(chunks[c]);
      }
      cursor = end;
      this.onProgress?.(cursor, totalChunks);
      this._applyFiltersToChunkRange(0, this.chunkMeshes.length);
      this.requestRender();

      if (cursor < totalChunks) {
        requestAnimationFrame(uploadBatch);
      } else {
        this._emitStats();
      }
    };

    uploadBatch();
  }

  _buildChunkMeshes(chunk) {
    const { xs, ys, zs, materialIdx, paletteIds } = this.blueprint.geometry;
    const byMat = new Map();
    const indices = chunk.indices;

    for (let k = 0; k < indices.length; k++) {
      const bi = indices[k];
      const mIdx = materialIdx[bi];
      let arr = byMat.get(mIdx);
      if (!arr) {
        arr = [];
        byMat.set(mIdx, arr);
      }
      arr.push(bi);
    }

    for (const [mIdx, blockIndices] of byMat) {
      const matId = paletteIds[mIdx];
      const material = getSharedBlockMaterial(matId, () => this.requestRender());
      const instanced = new THREE.InstancedMesh(this.sharedGeometry, material, blockIndices.length);
      instanced.frustumCulled = true;
      instanced.userData = {
        materialId: matId,
        blockIndices: Uint32Array.from(blockIndices),
        renderedIndices: new Uint32Array(blockIndices.length),
        chunkCx: chunk.cx,
        chunkCz: chunk.cz
      };

      for (let i = 0; i < blockIndices.length; i++) {
        const bi = blockIndices[i];
        _dummy.position.set(xs[bi] + 0.5, ys[bi] + 0.5, zs[bi] + 0.5);
        _dummy.updateMatrix();
        instanced.setMatrixAt(i, _dummy.matrix);
        instanced.setColorAt(i, _colorNormal);
        instanced.userData.renderedIndices[i] = bi;
      }
      instanced.instanceMatrix.needsUpdate = true;
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
      instanced.computeBoundingSphere();
      this.modelGroup.add(instanced);
      this.chunkMeshes.push(instanced);
    }
  }

  // =========================================================================
  // NAVIGATION MODES: "orbit" | "fly" | "walk" + AUTO-ORBIT FLY-AROUND
  // =========================================================================

  setNavigationMode(mode) {
    const nextMode = mode === "walk" ? "walk" : mode === "fly" ? "fly" : "orbit";
    const prevMode = this.navMode;
    this.navMode = nextMode;
    this.flyMode = nextMode === "fly";
    this.cameraTransitionActive = false;
    this.moveInput = { x: 0, z: 0, vertical: 0 };
    this.keysPressed.clear();
    this.playerVelY = 0;

    if (nextMode !== "fly" && nextMode !== "orbit" && this.autoOrbit) {
      this.setAutoOrbit(false);
    }

    // When entering Free-Flight from Orbit, place camera at an elevated scenic overlook of the castle
    if (nextMode === "fly" && prevMode === "orbit" && this.blueprint) {
      const { x: sx, y: sy, z: sz } = this.blueprint.dimensions;
      this.playerPos.set(sx * 0.52, Math.round(sy * 0.45), sz + 14);
      this.walkYaw = 0;
      this.walkPitch = -0.22;
    }

    if (this.camera) {
      this.camera.fov = this._isFirstPersonMode() ? 66 : 42;
      this.camera.updateProjectionMatrix();
    }
    if (this.scene?.fog) {
      this.scene.fog.density = nextMode === "walk" ? 0.0038 : nextMode === "fly" ? 0.0018 : 0.0014;
    }
    if (this.playerLight) {
      this.playerLight.intensity = nextMode === "walk" ? 1.85 : nextMode === "fly" ? 1.25 : 0;
    }
    if (this.hemiLight) {
      this.hemiLight.intensity = this._isFirstPersonMode() ? 1.75 : 1.48;
    }

    this._emitPlayerState(true);
    this.requestRender();
  }

  setAutoOrbit(enabled) {
    const next = Boolean(enabled);
    if (this.autoOrbit === next) return;
    this.autoOrbit = next;
    if (next && this.blueprint) {
      if (this.navMode === "orbit") {
        this.flyOrbitAngle = this.yaw;
      } else {
        const cx = this.blueprint.dimensions.x / 2;
        const cz = this.blueprint.dimensions.z / 2;
        this.flyOrbitAngle = Math.atan2(this.playerPos.x - cx, this.playerPos.z - cz);
      }
      this.flyOrbitAltitude = Math.max(18, Math.min(this.blueprint.dimensions.y + 8, this.playerPos.y || 28));
      if (!this.renderBusy) this.lastFrameTime = performance.now() - 16;
      this.requestRender();
    }
    this.onAutoOrbitChange?.(this.autoOrbit);
  }

  setFlyMode(enabled) {
    this.setNavigationMode(enabled ? "fly" : "walk");
  }

  teleportToInterior(loc, keepMode = false) {
    if (!loc) return;
    if (this.autoOrbit) this.setAutoOrbit(false);
    this.playerPos.set(loc.x, loc.y, loc.z);
    this.walkYaw = loc.yaw ?? 0;
    this.walkPitch = loc.pitch ?? 0.02;
    this.playerVelY = 0;
    this.playerGrounded = true;
    if (!keepMode && this.navMode !== "walk") {
      this.setNavigationMode("walk");
    } else if (!this._isFirstPersonMode()) {
      this.setNavigationMode("fly");
    } else {
      this._emitPlayerState(true);
      this.requestRender();
    }
  }

  setMoveInput(x, z, vertical = this.moveInput.vertical) {
    if (this.autoOrbit && (Math.abs(x) > 0.05 || Math.abs(z) > 0.05 || Math.abs(vertical) > 0.05)) {
      this.setAutoOrbit(false);
    }
    const wasMoving = this._hasActiveWalkMotion();
    this.moveInput.x = THREE.MathUtils.clamp(x, -1, 1);
    this.moveInput.z = THREE.MathUtils.clamp(z, -1, 1);
    this.moveInput.vertical = THREE.MathUtils.clamp(vertical, -1, 1);
    if (this._hasActiveWalkMotion()) {
      if (!wasMoving && !this.renderBusy) {
        this.lastFrameTime = performance.now() - 16;
      }
      this.requestRender();
    }
  }

  nudgeAltitude(delta) {
    if (!this.flyMode || !this.blueprint) return;
    if (this.autoOrbit) this.setAutoOrbit(false);
    const maxY = this.blueprint.dimensions.y + 32;
    this.playerPos.y = THREE.MathUtils.clamp(this.playerPos.y + delta, 0.5, maxY);
    this._emitPlayerState(true);
    this.requestRender();
  }

  jump() {
    if (this.navMode !== "walk") return;
    if (this.playerGrounded) {
      this.playerVelY = JUMP_SPEED;
      this.playerGrounded = false;
      if (!this.renderBusy) this.lastFrameTime = performance.now() - 16;
      this.requestRender();
    }
  }

  _isSolidAt(ix, iy, iz) {
    if (!this.blueprint || !this.solidGrid) return false;
    const { x: sx, y: sy, z: sz } = this.blueprint.dimensions;
    if (iy < 0) return true;
    if (ix < 0 || ix >= sx || iy >= sy || iz < 0 || iz >= sz) return false;
    return this.solidGrid[(iy * sz + iz) * sx + ix] === 1;
  }

  _collidesAt(px, py, pz) {
    const minX = Math.floor(px - PLAYER_RADIUS);
    const maxX = Math.floor(px + PLAYER_RADIUS);
    const minY = Math.floor(py + 0.001);
    const maxY = Math.floor(py + PLAYER_HEIGHT);
    const minZ = Math.floor(pz - PLAYER_RADIUS);
    const maxZ = Math.floor(pz + PLAYER_RADIUS);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        for (let z = minZ; z <= maxZ; z++) {
          if (this._isSolidAt(x, y, z)) return true;
        }
      }
    }
    return false;
  }

  _movePlayerHorizontal(dx, dz) {
    if (!this.blueprint) return;
    const { x: sx, z: sz } = this.blueprint.dimensions;
    const margin = this.flyMode ? 48 : 6;
    const minBoundX = -margin;
    const maxBoundX = sx + margin;
    const minBoundZ = -margin;
    const maxBoundZ = sz + margin;

    if (this.flyMode) {
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + dx, minBoundX, maxBoundX);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z + dz, minBoundZ, maxBoundZ);
      return;
    }

    const nextX = THREE.MathUtils.clamp(this.playerPos.x + dx, minBoundX, maxBoundX);
    if (!this._collidesAt(nextX, this.playerPos.y, this.playerPos.z)) {
      this.playerPos.x = nextX;
    } else {
      const stepY = Math.floor(this.playerPos.y) + 1.02;
      if (stepY - this.playerPos.y <= 1.15 && !this._collidesAt(nextX, stepY, this.playerPos.z)) {
        this.playerPos.x = nextX;
        this.playerPos.y = stepY;
        this.playerVelY = 0;
        this.playerGrounded = true;
      }
    }

    const nextZ = THREE.MathUtils.clamp(this.playerPos.z + dz, minBoundZ, maxBoundZ);
    if (!this._collidesAt(this.playerPos.x, this.playerPos.y, nextZ)) {
      this.playerPos.z = nextZ;
    } else {
      const stepY = Math.floor(this.playerPos.y) + 1.02;
      if (stepY - this.playerPos.y <= 1.15 && !this._collidesAt(this.playerPos.x, stepY, nextZ)) {
        this.playerPos.z = nextZ;
        this.playerPos.y = stepY;
        this.playerVelY = 0;
        this.playerGrounded = true;
      }
    }
  }

  _hasActiveWalkMotion() {
    if (this.autoOrbit) return true;
    if (!this._isFirstPersonMode()) return false;
    if (Math.abs(this.moveInput.x) > 0.01 || Math.abs(this.moveInput.z) > 0.01 || Math.abs(this.moveInput.vertical) > 0.01) {
      return true;
    }
    if (this.keysPressed.size > 0) return true;
    if (!this.flyMode && (!this.playerGrounded || Math.abs(this.playerVelY) > 0.01)) return true;
    return false;
  }

  _stepFirstPerson(dt) {
    if (!this.blueprint) return;

    // Hands-free cinematic circular flight around the entire castle in Fly mode
    if (this.autoOrbit && this.navMode === "fly") {
      const { x: sx, y: sy, z: sz } = this.blueprint.dimensions;
      this.flyOrbitAngle += dt * 0.28;
      const radiusX = sx * 0.62;
      const radiusZ = sz * 0.68;
      const cx = sx / 2;
      const cz = sz / 2;
      this.playerPos.x = cx + Math.sin(this.flyOrbitAngle) * radiusX;
      this.playerPos.z = cz + Math.cos(this.flyOrbitAngle) * radiusZ;
      this.playerPos.y = Math.max(12, Math.min(sy + 10, this.flyOrbitAltitude + Math.sin(this.flyOrbitAngle * 1.5) * 6));
      // Face castle center smoothly
      const dx = cx - this.playerPos.x;
      const dz = cz - this.playerPos.z;
      const dy = Math.min(this.filterState.maxLayer, sy) * 0.35 - (this.playerPos.y + PLAYER_EYE_HEIGHT);
      this.walkYaw = Math.atan2(-dx, -dz);
      this.walkPitch = THREE.MathUtils.clamp(Math.atan2(dy, Math.hypot(dx, dz)), -1.1, 0.6);
      this._emitPlayerState(false);
      return;
    }

    let inRight = this.moveInput.x;
    let inForward = this.moveInput.z;
    let inVert = this.moveInput.vertical;

    if (this.keysPressed.has("KeyW") || this.keysPressed.has("ArrowUp")) inForward += 1;
    if (this.keysPressed.has("KeyS") || this.keysPressed.has("ArrowDown")) inForward -= 1;
    if (this.keysPressed.has("KeyD") || this.keysPressed.has("ArrowRight")) inRight += 1;
    if (this.keysPressed.has("KeyA") || this.keysPressed.has("ArrowLeft")) inRight -= 1;
    if (this.flyMode) {
      if (this.keysPressed.has("Space") || this.keysPressed.has("KeyE")) inVert += 1;
      if (this.keysPressed.has("ShiftLeft") || this.keysPressed.has("ShiftRight") || this.keysPressed.has("KeyQ")) inVert -= 1;
    }

    const mag = Math.hypot(inRight, inForward);
    if (mag > 1) {
      inRight /= mag;
      inForward /= mag;
    }

    const speed = this.flyMode ? FLY_SPEED : WALK_SPEED;
    if (Math.abs(inRight) > 0.01 || Math.abs(inForward) > 0.01) {
      const fwdX = -Math.sin(this.walkYaw);
      const fwdZ = -Math.cos(this.walkYaw);
      const rightX = Math.cos(this.walkYaw);
      const rightZ = -Math.sin(this.walkYaw);
      const dx = (fwdX * inForward + rightX * inRight) * speed * dt;
      const dz = (fwdZ * inForward + rightZ * inRight) * speed * dt;
      this._movePlayerHorizontal(dx, dz);
    }

    const maxY = this.blueprint.dimensions.y + 32;
    if (this.flyMode) {
      if (Math.abs(inVert) > 0.01) {
        this.playerPos.y = THREE.MathUtils.clamp(this.playerPos.y + inVert * FLY_SPEED * dt, 0.5, maxY);
      }
      this.playerGrounded = false;
    } else {
      this.playerVelY -= GRAVITY * dt;
      const nextY = this.playerPos.y + this.playerVelY * dt;
      if (this.playerVelY <= 0) {
        if (this._collidesAt(this.playerPos.x, nextY, this.playerPos.z)) {
          this.playerPos.y = Math.max(0, Math.floor(nextY) + 1);
          if (this._collidesAt(this.playerPos.x, this.playerPos.y, this.playerPos.z)) {
            this.playerPos.y = Math.ceil(this.playerPos.y);
          }
          this.playerVelY = 0;
          this.playerGrounded = true;
        } else {
          this.playerPos.y = Math.max(0, nextY);
          this.playerGrounded = this.playerPos.y <= 0.001;
          if (this.playerGrounded) this.playerVelY = 0;
        }
      } else {
        if (this._collidesAt(this.playerPos.x, nextY, this.playerPos.z)) {
          this.playerVelY = 0;
        } else {
          this.playerPos.y = Math.min(maxY, nextY);
        }
      }
    }

    this._emitPlayerState(false);
  }

  _emitPlayerState(force) {
    if (!this.onPlayerMove) return;
    const now = performance.now();
    if (!force && now - this._lastEmitPlayerTs < 120) return;
    this._lastEmitPlayerTs = now;
    this.onPlayerMove({
      mode: this.navMode,
      flyMode: this.flyMode,
      autoOrbit: this.autoOrbit,
      x: Math.floor(this.playerPos.x),
      y: Math.floor(this.playerPos.y + 0.01),
      z: Math.floor(this.playerPos.z),
      yaw: this.walkYaw
    });
  }

  // =========================================================================
  // FILTERS, LAYER MODES, QUALITY & CAMERA PRESETS
  // =========================================================================

  setFilter(partialFilter) {
    Object.assign(this.filterState, partialFilter);
    if (!this.blueprint) return;
    this._applyFiltersToChunkRange(0, this.chunkMeshes.length);
    this._emitStats();
    this.requestRender();
  }

  setQualityMode(mode) {
    this.qualityMode = mode;
    if (this.renderer) {
      const dpr = mode === "mobile" || this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(dpr);
    }
    if (this.blueprint) {
      this._applyFiltersToChunkRange(0, this.chunkMeshes.length);
      this._emitStats();
      this.requestRender();
    }
  }

  _applyFiltersToChunkRange(startIdx, endIdx) {
    if (!this.blueprint) return;
    const { xs, ys, zs, stageIdx, sectionIdx } = this.blueprint.geometry;
    const {
      maxLayer,
      layerMode,
      stageMode,
      activeStageIndex,
      highlightActiveStage,
      materialFilter,
      sectionFilter
    } = this.filterState;

    const sectionIndexFilter =
      sectionFilter === "all"
        ? -1
        : this.blueprint.sections.findIndex((s) => s.id === sectionFilter);

    const isUnsliced =
      maxLayer >= this.blueprint.levels &&
      layerMode !== "only-layer" &&
      stageMode === "all" &&
      materialFilter === "all" &&
      sectionIndexFilter === -1;
    const useSurfaceOpt = Boolean(this.exposedMask && isUnsliced);

    const activeTargetY = maxLayer - 1;

    for (let m = startIdx; m < endIdx; m++) {
      const mesh = this.chunkMeshes[m];
      const matId = mesh.userData.materialId;

      if (materialFilter !== "all" && matId !== materialFilter) {
        mesh.count = 0;
        mesh.visible = false;
        continue;
      }

      const indices = mesh.userData.blockIndices;
      const rendered = mesh.userData.renderedIndices;
      let writeIdx = 0;

      for (let i = 0; i < indices.length; i++) {
        const bi = indices[i];
        if (useSurfaceOpt && !this.exposedMask[bi]) continue;

        const by = ys[bi];
        if (layerMode === "only-layer") {
          if (by !== activeTargetY) continue;
        } else if (by + 1 > maxLayer) {
          continue;
        }

        const st = stageIdx[bi];
        if (stageMode === "up-to" && st > activeStageIndex) continue;
        if (stageMode === "only-active" && st !== activeStageIndex) continue;
        if (sectionIndexFilter !== -1 && sectionIdx[bi] !== sectionIndexFilter) continue;

        _dummy.position.set(xs[bi] + 0.5, by + 0.5, zs[bi] + 0.5);
        _dummy.updateMatrix();
        mesh.setMatrixAt(writeIdx, _dummy.matrix);
        rendered[writeIdx] = bi;

        if (materialFilter !== "all") {
          mesh.setColorAt(writeIdx, _colorSelectedMat);
        } else if (layerMode === "up-to-highlight" && maxLayer < this.blueprint.levels) {
          mesh.setColorAt(writeIdx, by === activeTargetY ? _colorActiveLayer : _colorDimBelow);
        } else if (layerMode === "only-layer") {
          mesh.setColorAt(writeIdx, _colorNormal);
        } else if (highlightActiveStage && stageMode === "up-to") {
          mesh.setColorAt(writeIdx, st === activeStageIndex ? _colorActiveStage : _colorCompleted);
        } else if (stageMode === "only-active") {
          mesh.setColorAt(writeIdx, _colorActiveStage);
        } else {
          mesh.setColorAt(writeIdx, _colorNormal);
        }
        writeIdx++;
      }

      mesh.count = writeIdx;
      mesh.visible = writeIdx > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  _emitStats() {
    if (!this.onStats || !this.blueprint) return;
    let visibleInstances = 0;
    let activeDrawCalls = 0;
    for (const mesh of this.chunkMeshes) {
      if (mesh.visible && mesh.count > 0) {
        visibleInstances += mesh.count;
        activeDrawCalls++;
      }
    }
    this.onStats({
      totalBlocks: this.blueprint.totalBlocks,
      visibleInstances,
      drawCalls: activeDrawCalls,
      chunks: this.blueprint.geometry.chunks.length,
      mobileOptimized: this._isMobileOptimizationActive()
    });
  }

  fitToBounds(bounds, yaw = 0.68, pitch = 0.44, distanceFactor = 1.2, smooth = true) {
    if (!this.blueprint || !this.camera) return;
    const { x: sx, z: sz } = this.blueprint.dimensions;
    _focusBox.min.set(bounds.minX - sx / 2, bounds.minY, bounds.minZ - sz / 2);
    _focusBox.max.set(bounds.maxX + 1 - sx / 2, bounds.maxY + 1, bounds.maxZ + 1 - sz / 2);
    _focusBox.getBoundingSphere(_focusSphere);

    const vFov = THREE.MathUtils.degToRad(42);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.4, this.camera.aspect));
    const limiting = Math.max(Math.min(vFov, hFov), 0.25);
    const dist = THREE.MathUtils.clamp(
      (_focusSphere.radius / Math.sin(limiting / 2)) * 0.65 * distanceFactor,
      this._minDistance(),
      this._maxDistance()
    );

    this.goalYaw = yaw;
    this.goalPitch = THREE.MathUtils.clamp(pitch, 0.1, 1.38);
    this.goalDistance = dist;
    this.goalTarget.copy(_focusSphere.center);

    if (!smooth || this.isSoftwareGl) {
      this.yaw = this.goalYaw;
      this.pitch = this.goalPitch;
      this.distance = this.goalDistance;
      this.target.copy(this.goalTarget);
      this.cameraTransitionActive = false;
    } else {
      this.cameraTransitionActive = true;
      this.lastFrameTime = performance.now();
    }
    this.requestRender();
  }

  setCameraPreset(preset) {
    if (!this.blueprint) return;
    if (this.autoOrbit) this.setAutoOrbit(false);
    if (this._isFirstPersonMode()) this.setNavigationMode("orbit");
    const { x: sx, y: sy, z: sz } = this.blueprint.dimensions;
    const full = { minX: 0, maxX: sx - 1, minY: 0, maxY: sy - 1, minZ: 0, maxZ: sz - 1 };
    if (preset === "front") this.fitToBounds(full, 0, 0.22, 1.15, true);
    else if (preset === "side") this.fitToBounds(full, Math.PI / 2, 0.26, 1.15, true);
    else if (preset === "top") this.fitToBounds(full, 0, 1.36, 1.12, true);
    else this.fitToBounds(full, 0.68, 0.44, 1.18, true);
  }

  _updateCameraTransform(dt) {
    if (this._isFirstPersonMode() && this.blueprint) {
      this._stepFirstPerson(dt);
      const { x: sx, z: sz } = this.blueprint.dimensions;
      const wx = this.playerPos.x - sx / 2;
      const wy = this.playerPos.y + PLAYER_EYE_HEIGHT;
      const wz = this.playerPos.z - sz / 2;
      this.camera.position.set(wx, wy, wz);
      this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, "YXZ");
      if (this.playerLight) {
        this.playerLight.position.set(wx, wy + 0.2, wz);
      }
      return;
    }

    if (this.autoOrbit && this.navMode === "orbit") {
      this.yaw += dt * 0.32;
      this.goalYaw = this.yaw;
    }

    if (this.cameraTransitionActive) {
      const lambda = 7.5;
      this.yaw = THREE.MathUtils.damp(this.yaw, this.goalYaw, lambda, dt);
      this.pitch = THREE.MathUtils.damp(this.pitch, this.goalPitch, lambda, dt);
      this.distance = THREE.MathUtils.damp(this.distance, this.goalDistance, lambda, dt);
      this.target.x = THREE.MathUtils.damp(this.target.x, this.goalTarget.x, lambda, dt);
      this.target.y = THREE.MathUtils.damp(this.target.y, this.goalTarget.y, lambda, dt);
      this.target.z = THREE.MathUtils.damp(this.target.z, this.goalTarget.z, lambda, dt);

      const settled =
        Math.abs(this.yaw - this.goalYaw) < 0.004 &&
        Math.abs(this.pitch - this.goalPitch) < 0.004 &&
        Math.abs(this.distance - this.goalDistance) < 0.05 &&
        this.target.distanceTo(this.goalTarget) < 0.05;
      if (settled) {
        this.cameraTransitionActive = false;
      }
    }

    const horiz = Math.cos(this.pitch) * this.distance;
    _vec3.set(
      this.target.x + Math.sin(this.yaw) * horiz,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * horiz
    );
    this.camera.position.copy(_vec3);
    this.camera.lookAt(this.target);
  }

  _afterSoftwareDraw(done) {
    this.timeoutId = window.setTimeout(done, 140);
  }

  requestRender() {
    if (this.disposed || !this.renderer || !this.scene || !this.camera) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame((now) => {
      if (this.disposed) return;
      this.renderDirty = false;
      const maxDt = this.isSoftwareGl ? 0.25 : 0.1;
      const dt = Math.min(maxDt, Math.max(0.016, (now - (this.lastFrameTime || now - 16)) / 1000));
      this.lastFrameTime = now;

      this._updateCameraTransform(dt);
      this.renderer.render(this.scene, this.camera);

      const finish = () => {
        this.renderBusy = false;
        if (this.cameraTransitionActive || this._hasActiveWalkMotion() || this.renderDirty) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) this._afterSoftwareDraw(finish);
      else finish();
    });
  }

  cancelScheduled() {
    if (this.frameId) cancelAnimationFrame(this.frameId);
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.frameId = 0;
    this.timeoutId = 0;
    this.renderBusy = false;
  }

  dispose() {
    this.disposed = true;
    this.cancelScheduled();
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this._clearModel();
    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.host.replaceChildren();
  }
}
