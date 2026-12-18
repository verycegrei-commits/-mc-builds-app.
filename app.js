import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const $ = (id) => document.getElementById(id);
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  $("connection-status").textContent = "TELEGRAM APP";
  document.documentElement.style.setProperty("--bg", tg.themeParams?.bg_color || "#0d120e");
}

let builds = [];
let activeCategory = "all";
let activeBuild = null;
let scene, camera, renderer, modelGroup, animationId;
const saved = new Set();

const grid = $("build-grid");
const dialog = $("build-dialog");

async function loadCatalog() {
  try {
    const response = await fetch("./data/builds.json");
    if (!response.ok) throw new Error("Catalog request failed");
    builds = await response.json();
    renderCatalog();
  } catch (error) {
    grid.innerHTML = '<p class="muted">Не удалось загрузить каталог. Проверьте builds.json.</p>';
    console.error(error);
  }
}

function renderCatalog() {
  const query = $("search-input").value.trim().toLowerCase();
  const filtered = builds.filter((b) => {
    const categoryMatch = activeCategory === "all" || b.category === activeCategory;
    const queryMatch = (b.title + " " + b.description).toLowerCase().includes(query);
    return categoryMatch && queryMatch;
  });
  $("build-count").textContent = filtered.length + " построек";
  grid.innerHTML = filtered.length ? filtered.map((b) => `
    <article class="build-card" data-id="${b.id}" tabindex="0" role="button" aria-label="Открыть ${escapeHtml(b.title)}">
      <div class="build-art" style="--art1:${b.colors[0]};--art2:${b.colors[1]}">
        <span class="build-tag">${escapeHtml(b.tag)}</span><span class="build-emoji">${b.emoji}</span>
      </div>
      <div class="card-info"><h3>${escapeHtml(b.title)}</h3><div class="card-meta"><span>${b.dimensions}</span><span>▦ ${b.levels} сл.</span></div></div>
    </article>`).join("") : '<p class="muted">Ничего не найдено. Попробуй другой запрос.</p>';
  grid.querySelectorAll(".build-card").forEach((card) => {
    const open = () => openBuild(card.dataset.id);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") open(); });
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

$("category-row").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  $("category-row").querySelectorAll(".chip").forEach((chip) => chip.classList.toggle("active", chip === button));
  renderCatalog();
});
$("search-input").addEventListener("input", renderCatalog);
$("close-dialog").addEventListener("click", closeBuild);
dialog.addEventListener("click", (event) => { if (event.target === dialog) closeBuild(); });
$("layer-slider").addEventListener("input", (event) => {
  const layer = Number(event.target.value);
  $("layer-value").textContent = layer >= Number(event.target.max) ? "Все слои" : "До слоя " + layer;
  if (modelGroup) modelGroup.children.forEach((mesh) => { mesh.visible = mesh.userData.layer <= layer; });
});
$("save-build").addEventListener("click", () => {
  if (!activeBuild) return;
  if (saved.has(activeBuild.id)) saved.delete(activeBuild.id); else saved.add(activeBuild.id);
  $("save-build").textContent = saved.has(activeBuild.id) ? "♥" : "♡";
  tg?.HapticFeedback?.impactOccurred("light");
});

function openBuild(id) {
  activeBuild = builds.find((b) => b.id === id);
  if (!activeBuild) return;
  $("detail-title").textContent = activeBuild.title;
  $("detail-description").textContent = activeBuild.description;
  $("layer-slider").max = activeBuild.levels;
  $("layer-slider").value = activeBuild.levels;
  $("layer-value").textContent = "Все слои";
  $("save-build").textContent = saved.has(id) ? "♥" : "♡";
  $("resource-list").innerHTML = activeBuild.resources.map((r) => `<div class="resource-item"><span>${escapeHtml(r.name)}</span><strong>${r.count}</strong></div>`).join("");
  dialog.showModal();
  requestAnimationFrame(() => createViewer(activeBuild));
  tg?.HapticFeedback?.impactOccurred("soft");
}

function closeBuild() {
  dialog.close();
  if (animationId) cancelAnimationFrame(animationId);
  if (renderer) { renderer.dispose(); renderer.domElement.remove(); renderer = null; }
  scene = camera = modelGroup = null;
}

function createViewer(build) {
  const host = $("viewer");
  if (renderer) { renderer.dispose(); renderer.domElement.remove(); }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, host.clientWidth / host.clientHeight, 0.1, 100);
  camera.position.set(9, 8, 11);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xe7ffdc, 0x263626, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(7, 12, 8);
  scene.add(sun);
  modelGroup = new THREE.Group();
  scene.add(modelGroup);
  addDemoStructure(build);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20,20), new THREE.MeshStandardMaterial({color:0x26352a,roughness:1}));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.55; scene.add(ground);
  let dragging = false, lastX = 0, lastY = 0;
  renderer.domElement.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener("pointerup", () => dragging = false);
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    modelGroup.rotation.y += (e.clientX-lastX)*0.009;
    modelGroup.rotation.x = Math.max(-0.5,Math.min(0.5,modelGroup.rotation.x+(e.clientY-lastY)*0.005));
    lastX=e.clientX; lastY=e.clientY;
  });
  const resize = () => {
    if (!renderer || !host.clientWidth) return;
    camera.aspect = host.clientWidth / host.clientHeight; camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight);
  };
  const observer = new ResizeObserver(resize); observer.observe(host);
  const render = () => { if (!renderer) { observer.disconnect(); return; } animationId=requestAnimationFrame(render); modelGroup.rotation.y += 0.0018; renderer.render(scene,camera); };
  render();
}

function addDemoStructure(build) {
  const cube = new THREE.BoxGeometry(1,1,1);
  const mats = {
    wood:new THREE.MeshStandardMaterial({color:0x8b5a35}),
    stone:new THREE.MeshStandardMaterial({color:0x777d78}),
    roof:new THREE.MeshStandardMaterial({color:0x694b38}),
    glass:new THREE.MeshStandardMaterial({color:0x8ccbd0,transparent:true,opacity:.65}),
    leaf:new THREE.MeshStandardMaterial({color:0x416d38})
  };
  const add = (x,y,z,mat,layer) => { const m=new THREE.Mesh(cube,mats[mat]||mats.wood); m.position.set(x,y,z); m.userData.layer=layer; modelGroup.add(m); };
  const size = build.shape === "tower" ? 3 : 4;
  for(let x=-size;x<=size;x++) for(let z=-size;z<=size;z++) add(x,0,z,"stone",1);
  for(let y=1;y<=3;y++) {
    for(let x=-size;x<=size;x++) { add(x,y,-size,"wood",y+1); add(x,y,size,"wood",y+1); }
    for(let z=-size+1;z<size;z++) { add(-size,y,z,"wood",y+1); add(size,y,z,"wood",y+1); }
  }
  for(let x=-size+1;x<size;x++) for(let z=-size+1;z<size;z++) add(x,4,z,"roof",5);
  if(build.shape==="tower") for(let y=5;y<8;y++) for(let x=-1;x<=1;x++) for(let z=-1;z<=1;z++) if(Math.abs(x)===1||Math.abs(z)===1) add(x,y,z,"stone",Math.min(y,5));
  modelGroup.position.y=-0.2;
}

loadCatalog();