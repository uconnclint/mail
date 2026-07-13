let THREE = window.THREE;

const GRID_SIZE = 16;
const MIN_COORD = -8;
const MAX_COORD = 7;
const MAX_HEIGHT = 15;
const STORAGE_KEY = "blockparty_saves";
const EASE_OUT_BACK = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const EASE_IN_BACK = (t) => 2.70158 * t * t * t - 1.70158 * t * t;
const EASE_OUT_CUBIC = (t) => 1 - Math.pow(1 - t, 3);

const BLOCK_PALETTE = [
  { name: "Cherry Red", hex: "#DC2626" },
  { name: "Tangerine", hex: "#EA580C" },
  { name: "Sunshine Yellow", hex: "#EAB308" },
  { name: "Lime Green", hex: "#65A30D" },
  { name: "Emerald", hex: "#059669" },
  { name: "Sky Blue", hex: "#0284C7" },
  { name: "Royal Blue", hex: "#2563EB" },
  { name: "Grape Purple", hex: "#7C3AED" },
  { name: "Hot Pink", hex: "#DB2777" },
  { name: "Cocoa Brown", hex: "#78350F" },
  { name: "Cloud White", hex: "#F1F5F9" },
  { name: "Stone Gray", hex: "#6B7280" },
  { name: "Midnight Black", hex: "#1E293B" },
  { name: "Gold Sparkle", hex: "#F59E0B" }
];

const GRADE_CONFIG = {
  k1: { label: "K-1", title: "Little Builders", colors: 6, swatch: 48, minFont: 20 },
  "23": { label: "2-3", title: "Master Builders", colors: 10, swatch: 42, minFont: 18 },
  "34": { label: "3-4", title: "Architect Academy", colors: 14, swatch: 40, minFont: 16 }
};

const DEFAULT_CHALLENGES = {
  k1: [
    { id: 1, title: "Tall Tower", prompt: "", target: "5", visual: "tower", stat: "height", condition: { type: "minHeight", value: 5 } },
    { id: 2, title: "Color Trio", prompt: "", target: "3", visual: "colors", stat: "colors", condition: { type: "minUniqueColors", value: 3 } },
    { id: 3, title: "Stack Ten", prompt: "", target: "10", visual: "stack", stat: "blocks", condition: { type: "minCount", value: 10 } },
    { id: 4, title: "Same Wide Tall", prompt: "", target: "=", visual: "measure", stat: "height", condition: { type: "widthHeightClose", tolerance: 1 } },
    { id: 5, title: "Floor", prompt: "", target: "3x3", visual: "floor", stat: "base", condition: { type: "has3x3Floor" } },
    { id: 6, title: "Bridge", prompt: "", target: "", visual: "bridge", stat: "blocks", condition: { type: "hasBridge" } },
    { id: 7, title: "Taller", prompt: "", target: "8", visual: "tower", stat: "height", condition: { type: "minHeight", value: 8 } },
    { id: 8, title: "Two Colors", prompt: "", target: "2", visual: "colors", stat: "colors", condition: { type: "compound", all: [{ type: "exactUniqueColors", value: 2 }, { type: "minCount", value: 5 }] } },
    { id: 9, title: "L Shape", prompt: "", target: "L", visual: "lshape", stat: "base", condition: { type: "hasLShape" } },
    { id: 10, title: "Twenty", prompt: "", target: "20", visual: "stack", stat: "blocks", condition: { type: "minCount", value: 20 } }
  ],
  "23": [
    { id: 1, title: "Castle Count", prompt: "Build a castle with exactly 25 blocks.", visual: "castle", stat: "blocks", condition: { type: "exactCount", value: 25 } },
    { id: 2, title: "Mirror Build", prompt: "Create something symmetrical.", visual: "symmetry", stat: "base", condition: { type: "isSymmetrical", exactColor: false } },
    { id: 3, title: "Tall With 15", prompt: "Build the tallest tower using only 15 blocks.", visual: "tower", stat: "height", condition: { type: "compound", all: [{ type: "maxCount", value: 15 }, { type: "minHeight", value: 10 }] } },
    { id: 4, title: "Four By Four", prompt: "Design a structure with a 4 by 4 base.", visual: "floor", stat: "base", condition: { type: "hasSolidBase", width: 4, depth: 4 } },
    { id: 5, title: "Twin Towers", prompt: "Build two separate towers of equal height.", visual: "towers", stat: "height", condition: { type: "equalTowers" } },
    { id: 6, title: "Five Colors", prompt: "Use exactly 5 colors.", visual: "colors", stat: "colors", condition: { type: "exactUniqueColors", value: 5 } },
    { id: 7, title: "No Gap Wall", prompt: "Build a wall with no gaps.", visual: "wall", stat: "base", condition: { type: "solidWall" } },
    { id: 8, title: "Six Step Stairs", prompt: "Make a staircase that goes up 6 levels.", visual: "stairs", stat: "height", condition: { type: "staircase", levels: 6 } },
    { id: 9, title: "Efficient Tower", prompt: "Use fewer than 12 blocks and make it at least 5 tall.", visual: "tower", stat: "height", condition: { type: "compound", all: [{ type: "maxCount", value: 11 }, { type: "minHeight", value: 5 }] } },
    { id: 10, title: "Hollow Box", prompt: "Create a hollow box with empty space inside.", visual: "box", stat: "base", condition: { type: "hollowBox" } }
  ],
  "34": [
    { id: 1, title: "Volume 24", prompt: "Build a rectangular prism with a volume of 24 cubic units.", visual: "volume", stat: "blocks", condition: { type: "rectPrismVolume", value: 24 } },
    { id: 2, title: "Tall Symmetry", prompt: "Create a symmetrical structure at least 8 blocks tall.", visual: "symmetry", stat: "height", condition: { type: "compound", all: [{ type: "isSymmetrical", exactColor: true }, { type: "minHeight", value: 8 }] } },
    { id: 3, title: "Same Volume", prompt: "Build 2 structures with the same volume but different shapes.", visual: "volume", stat: "blocks", condition: { type: "sameVolumeDifferentShapes" } },
    { id: 4, title: "Perimeter 16", prompt: "Make the base perimeter equal exactly 16.", visual: "measure", stat: "base", condition: { type: "basePerimeter", value: 16 } },
    { id: 5, title: "Volume And Colors", prompt: "Build volume greater than 30 using only 3 colors.", visual: "colors", stat: "blocks", condition: { type: "compound", all: [{ type: "minCount", value: 31 }, { type: "exactUniqueColors", value: 3 }] } },
    { id: 6, title: "Repeat Pattern", prompt: "Create a pattern that repeats 3 times.", visual: "pattern", stat: "colors", condition: { type: "repeatingPattern", repeats: 3 } },
    { id: 7, title: "Base 12 Height 6", prompt: "Build a base area of 12 and height at least 6.", visual: "volume", stat: "base", condition: { type: "compound", all: [{ type: "exactBaseArea", value: 12 }, { type: "minHeight", value: 6 }] } },
    { id: 8, title: "Double Height", prompt: "Design two towers where one is exactly double the height.", visual: "towers", stat: "height", condition: { type: "doubleTowerHeight" } },
    { id: 9, title: "Enclosed Room", prompt: "Build the largest enclosed room you can.", visual: "box", stat: "base", condition: { type: "hollowBox" } },
    { id: 10, title: "Sparse Volume", prompt: "Use 20 blocks or fewer with a bounding volume of at least 60.", visual: "measure", stat: "blocks", condition: { type: "compound", all: [{ type: "maxCount", value: 20 }, { type: "minBoundingVolume", value: 60 }] } }
  ]
};

const VISUALS = {
  tower: [[0, 0, 0, 0], [0, 1, 0, 1], [0, 2, 0, 2], [0, 3, 0, 3], [0, 4, 0, 4]],
  colors: [[-1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 2], [-0.5, 1, 0, 3], [0.5, 1, 0, 4]],
  stack: [[-1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 2], [-1, 1, 0, 3], [0, 1, 0, 4], [1, 1, 0, 5]],
  measure: [[-1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 2], [-1, 1, 0, 3], [0, 1, 0, 4], [1, 1, 0, 5]],
  floor: [[-1, 0, -1, 0], [0, 0, -1, 1], [1, 0, -1, 2], [-1, 0, 0, 3], [0, 0, 0, 4], [1, 0, 0, 5], [-1, 0, 1, 0], [0, 0, 1, 1], [1, 0, 1, 2]],
  bridge: [[-2, 0, 0, 0], [-1, 1, 0, 1], [0, 1, 0, 2], [1, 1, 0, 3], [2, 0, 0, 4]],
  lshape: [[-1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 2], [-1, 0, 1, 3], [-1, 0, 2, 4]],
  castle: [[-2, 0, 0, 0], [-1, 0, 0, 1], [0, 0, 0, 2], [1, 0, 0, 3], [2, 0, 0, 4], [-2, 1, 0, 5], [2, 1, 0, 6], [-2, 2, 0, 0], [2, 2, 0, 1]],
  symmetry: [[-2, 0, 0, 0], [-1, 0, 0, 1], [1, 0, 0, 1], [2, 0, 0, 0], [-1, 1, 0, 2], [1, 1, 0, 2], [0, 2, 0, 3]],
  towers: [[-2, 0, 0, 0], [-2, 1, 0, 1], [-2, 2, 0, 2], [2, 0, 0, 3], [2, 1, 0, 4], [2, 2, 0, 5]],
  wall: [[-1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 2], [-1, 1, 0, 3], [0, 1, 0, 4], [1, 1, 0, 5]],
  stairs: [[-2, 0, 0, 0], [-1, 0, 0, 1], [-1, 1, 0, 1], [0, 0, 0, 2], [0, 1, 0, 2], [0, 2, 0, 2], [1, 0, 0, 3], [1, 1, 0, 3], [1, 2, 0, 3], [1, 3, 0, 3]],
  box: [[-1, 0, -1, 0], [0, 0, -1, 1], [1, 0, -1, 2], [-1, 0, 0, 3], [1, 0, 0, 4], [-1, 0, 1, 5], [0, 0, 1, 6], [1, 0, 1, 7], [-1, 1, -1, 8], [1, 1, 1, 9]],
  volume: [[-1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 2], [-1, 1, 0, 3], [0, 1, 0, 4], [1, 1, 0, 5], [-1, 0, 1, 6], [0, 0, 1, 7], [1, 0, 1, 8], [-1, 1, 1, 9], [0, 1, 1, 10], [1, 1, 1, 11]],
  pattern: [[-2, 0, 0, 0], [-1, 0, 0, 1], [0, 0, 0, 0], [1, 0, 0, 1], [2, 0, 0, 0]]
};

const state = {
  gradeBand: "k1",
  blocks: new Map(),
  selectedColor: 0,
  activeTool: "build",
  undoStack: [],
  completed: { k1: new Set(), "23": new Set(), "34": new Set() },
  currentChallenge: null,
  challengeMet: false,
  stats: { blockCount: 0, maxHeight: 0, baseArea: 0, volume: 0, uniqueColors: 0, width: 0, depth: 0 },
  mode: "title"
};

let scene;
let camera;
let renderer;
let controls;
let groundPlane;
let blockGeometry;
let edgeGeometry;
let materials = [];
let ghostMesh;
let raycaster;
let pointer;
let challenges = DEFAULT_CHALLENGES;
let ui = {};
let audio;
let animationId;
let isTouchDevice = false;
let pointerDown = null;
let isPointerDragging = false;
let touchDown = null;
let isTouchDragging = false;

document.addEventListener("DOMContentLoaded", init);

async function init() {
  await loadThreeRuntime();
  if (!THREE || !THREE.OrbitControls) {
    showFatal("Three.js did not load. Check the CDN connection and try again.");
    return;
  }

  isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  hydrateProgress();
  await Promise.all([loadFonts(), loadChallenges()]);
  initAudio();
  initWorld();
  renderTitleScreen();
  animate();
}

async function loadThreeRuntime() {
  if (window.THREE?.OrbitControls) {
    THREE = window.THREE;
    return;
  }

  try {
    if (!window.THREE) {
      await loadFirstScript([
        "./js/lib/three-r128.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
      ]);
    }
    if (!window.THREE?.OrbitControls) {
      await loadFirstScript([
        "./js/lib/OrbitControls-r128.js",
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"
      ]);
    }
    THREE = window.THREE;
  } catch (error) {
    THREE = window.THREE;
  }
}

async function loadFirstScript(sources) {
  let lastError;
  for (const src of sources) {
    try {
      await loadScriptWithTimeout(src, 5000);
      return;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

function loadScriptWithTimeout(src, timeoutMs) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      script.remove();
      reject(new Error(`Timed out loading ${src}`));
    }, timeoutMs);
    script.onload = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      reject(new Error(`Failed loading ${src}`));
    };
    script.src = src;
    document.head.appendChild(script);
  });
}

function loadFonts() {
  if (!document.fonts) return Promise.resolve();
  const fontLoad = Promise.all([
    document.fonts.load('1em "Fredoka One"'),
    document.fonts.load('1em "Nunito"')
  ]).catch(() => undefined);
  const timeout = new Promise((resolve) => window.setTimeout(resolve, 1200));
  return Promise.race([fontLoad, timeout]);
}

async function loadChallenges() {
  try {
    const response = await fetch("./data/challenges.json", { cache: "no-store" });
    if (response.ok) {
      challenges = await response.json();
    }
  } catch (error) {
    challenges = DEFAULT_CHALLENGES;
  }
}

function initWorld() {
  const root = document.querySelector("#scene-root");
  scene = new THREE.Scene();
  scene.background = makeSkyTexture();

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(12, 10, 12);

  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  root.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.64);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffffff, 0.62);
  key.position.set(8, 12, 8);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdbeafe, 0.28);
  fill.position.set(-8, 8, -8);
  scene.add(fill);

  createGround();
  createTitleStructure();

  blockGeometry = new THREE.BoxGeometry(0.96, 0.96, 0.96);
  edgeGeometry = new THREE.EdgesGeometry(blockGeometry);
  materials = BLOCK_PALETTE.map((color) => new THREE.MeshLambertMaterial({ color: color.hex }));

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  createGhost();

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;
  controls.minPolarAngle = Math.PI * 0.05;
  controls.maxPolarAngle = Math.PI * 0.44;
  controls.minDistance = 8;
  controls.maxDistance = 30;
  controls.target.set(0, 2, 0);
  configureControls();

  renderer.domElement.addEventListener("contextmenu", (event) => event.preventDefault());
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);
  renderer.domElement.addEventListener("pointercancel", onPointerUp);
  renderer.domElement.addEventListener("touchstart", onTouchStart, { passive: false });
  renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: false });
  renderer.domElement.addEventListener("touchend", onTouchEnd, { passive: false });
  renderer.domElement.addEventListener("touchcancel", onTouchEnd, { passive: false });
  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    toast("WebGL paused. Reload the page to keep building.");
  });

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", onKeyDown);
}

function makeSkyTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "#DBEAFE");
  gradient.addColorStop(0.78, "#F0F4F8");
  gradient.addColorStop(1, "#F8FAFC");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createGround() {
  const groundMaterial = new THREE.MeshLambertMaterial({ color: "#E8DCC8" });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(GRID_SIZE, GRID_SIZE), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  scene.add(ground);

  const grid = new THREE.GridHelper(GRID_SIZE, GRID_SIZE, "#D4C5A9", "#D4C5A9");
  grid.position.y = 0.01;
  scene.add(grid);

  groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(GRID_SIZE, GRID_SIZE),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.name = "ground-raycast";
  scene.add(groundPlane);
}

function createTitleStructure() {
  const group = new THREE.Group();
  group.name = "title-structure";
  const colors = [0, 1, 2, 3, 5, 7];
  const coords = [
    [-3, 0, -1], [-2, 0, -1], [-1, 0, -1], [0, 0, -1], [1, 0, -1], [2, 0, -1],
    [-3, 1, -1], [2, 1, -1], [-2, 1, -1], [1, 1, -1], [-1, 2, -1], [0, 2, -1],
    [-2, 0, 0], [-1, 0, 0], [0, 0, 0], [1, 0, 0], [-1, 1, 0], [0, 1, 0]
  ];
  coords.forEach((coord, index) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.96, 0.96), new THREE.MeshLambertMaterial({ color: BLOCK_PALETTE[colors[index % colors.length]].hex }));
    mesh.position.set(coord[0], coord[1] + 0.5, coord[2]);
    group.add(mesh);
  });
  group.position.set(0, 0, 0);
  scene.add(group);
}

function createGhost() {
  ghostMesh = new THREE.Mesh(
    blockGeometry || new THREE.BoxGeometry(0.96, 0.96, 0.96),
    new THREE.MeshLambertMaterial({ color: BLOCK_PALETTE[state.selectedColor].hex, transparent: true, opacity: 0.4 })
  );
  ghostMesh.visible = false;
  scene.add(ghostMesh);
}

function configureControls() {
  if (!controls) return;
  const useLeftOrbit = state.activeTool === "orbit";
  controls.enablePan = false;
  controls.mouseButtons = {
    LEFT: useLeftOrbit ? THREE.MOUSE.ROTATE : null,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.ROTATE
  };
  controls.touches = {
    ONE: state.activeTool === "orbit" ? THREE.TOUCH.ROTATE : null,
    TWO: THREE.TOUCH.DOLLY_ROTATE
  };
}

function renderTitleScreen() {
  state.mode = "title";
  ui.overlay = document.querySelector("#ui-overlay");
  ui.overlay.innerHTML = `
    <section class="screen">
      <div class="title-stack">
        <h1 class="logo-word" aria-label="Block Party">${logoLetters()}</h1>
        <p class="tagline">Your blocks. Your world. Build anything.</p>
        <button class="primary-button" id="start-button">Build!</button>
        <div class="toy-preview" aria-hidden="true">
          ${["#DC2626", "#EA580C", "#EAB308", "#65A30D", "#0284C7"].map((color, index) => `<span class="mini-block" style="--block-color:${color};--tilt:${index % 2 ? "2deg" : "-2deg"}"></span>`).join("")}
        </div>
      </div>
    </section>
  `;
  document.querySelector("#start-button").addEventListener("click", () => {
    audio.unlock();
    audio.play("button");
    renderGradePicker();
  });
}

function logoLetters() {
  const colors = ["#DC2626", "#EA580C", "#EAB308", "#65A30D", "#0284C7", "#7C3AED"];
  return "BLOCK PARTY".split("").map((letter, index) => {
    const label = letter === " " ? "&nbsp;" : letter;
    return `<span style="--letter-color:${colors[index % colors.length]}">${label}</span>`;
  }).join("");
}

function renderGradePicker() {
  state.mode = "picker";
  ui.overlay.innerHTML = `
    <section class="screen">
      <div class="picker-stack">
        <h1 class="logo-word" aria-label="Choose your builder level">${logoLetters()}</h1>
        <div class="grade-grid" role="list">
          ${gradeButton("k1", "K-1", "Little Builders", "Big colors, easy counting", "#DC2626", "#0284C7")}
          ${gradeButton("23", "2-3", "Master Builders", "Symmetry, area, and planning", "#3B82F6", "#65A30D")}
          ${gradeButton("34", "3-4", "Architect Academy", "Volume, perimeter, and patterns", "#1D4ED8", "#F59E0B")}
        </div>
      </div>
    </section>
  `;
  document.querySelectorAll("[data-grade]").forEach((button) => {
    button.addEventListener("click", () => {
      setGradeBand(button.dataset.grade);
      audio.play("button");
      renderBuildScreen();
    });
  });
}

function gradeButton(grade, icon, title, caption, colorA, colorB) {
  return `
    <button class="grade-button" data-grade="${grade}" style="--icon-a:${colorA};--icon-b:${colorB}">
      <span class="grade-icon" aria-hidden="true">${icon}</span>
      <span>
        <span class="grade-title">${title}</span>
        <span class="grade-caption">${caption}</span>
      </span>
    </button>
  `;
}

function renderBuildScreen() {
  state.mode = "build";
  scene.getObjectByName("title-structure").visible = false;
  ui.overlay.innerHTML = `
    <div class="hud">
      <div class="palette" id="palette" aria-label="Block colors"></div>
      <div class="stats-panel" id="stats-panel" aria-label="Build statistics"></div>
      <div class="toolbar" id="toolbar" aria-label="Tools">
        ${toolButton("build", "B", "Build")}
        ${toolButton("erase", "H", "Erase")}
        ${toolButton("orbit", "O", "Orbit")}
        <button class="tool-button" id="undo-button" aria-label="Undo"><span class="tool-glyph">U</span><span>Undo</span></button>
        <button class="tool-button" id="save-button" aria-label="Save and load"><span class="tool-glyph">S</span><span>Save</span></button>
        <button class="tool-button" id="shot-button" aria-label="Screenshot"><span class="tool-glyph">Cam</span><span>Shot</span></button>
        <button class="tool-button" id="clear-button" aria-label="Clear all"><span class="tool-glyph">X</span><span>Clear</span></button>
      </div>
      <button class="icon-button challenge-launch" id="challenge-button" aria-label="Challenge card"><span class="tool-glyph">*</span><span>Card</span></button>
      <div id="challenge-host"></div>
    </div>
  `;
  renderPalette();
  renderStats(true);
  bindTools();
  updateToolButtons();
  updateUndoButton();
  configureControls();
  refreshGhostMaterial();
}

function toolButton(tool, glyph, label) {
  return `<button class="tool-button" data-tool="${tool}" aria-label="${label}"><span class="tool-glyph">${glyph}</span><span>${label}</span></button>`;
}

function renderPalette() {
  const palette = document.querySelector("#palette");
  const grade = GRADE_CONFIG[state.gradeBand];
  palette.style.setProperty("--swatch-size", `${grade.swatch}px`);
  palette.innerHTML = visibleColors().map((color, index) => {
    const pattern = index % 3 === 0
      ? "linear-gradient(45deg, #fff 0 16%, transparent 16% 100%)"
      : index % 3 === 1
        ? "radial-gradient(circle, #fff 0 18%, transparent 19% 100%)"
        : "linear-gradient(90deg, #fff 0 10%, transparent 10% 100%)";
    return `<button class="swatch ${index === state.selectedColor ? "is-selected" : ""}" style="--swatch:${color.hex};--pattern:${pattern}" data-color="${index}" aria-label="${color.name}"></button>`;
  }).join("");
  palette.querySelectorAll("[data-color]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedColor = Number(button.dataset.color);
      audio.play("select");
      renderPalette();
      refreshGhostMaterial();
    });
  });
}

function visibleColors() {
  return BLOCK_PALETTE.slice(0, GRADE_CONFIG[state.gradeBand].colors);
}

function bindTools() {
  document.querySelectorAll("[data-tool]").forEach((button) => {
    button.addEventListener("click", () => {
      setTool(button.dataset.tool);
      audio.play("button");
    });
  });

  document.querySelector("#undo-button").addEventListener("click", undo);
  document.querySelector("#clear-button").addEventListener("click", clearAllWithConfirm);
  document.querySelector("#save-button").addEventListener("click", openSaveModal);
  document.querySelector("#shot-button").addEventListener("click", takeScreenshot);
  document.querySelector("#challenge-button").addEventListener("click", openChallengeCard);
}

function setTool(tool) {
  state.activeTool = tool;
  updateToolButtons();
  configureControls();
  ghostMesh.visible = false;
}

function updateToolButtons() {
  document.querySelectorAll("[data-tool]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tool === state.activeTool);
  });
}

function setGradeBand(grade) {
  state.gradeBand = grade;
  state.selectedColor = 0;
  document.documentElement.style.setProperty("--minimum-game-font", `${GRADE_CONFIG[grade].minFont}px`);
}

function onPointerDown(event) {
  if (event.pointerType === "touch" && "TouchEvent" in window) return;
  if (state.mode !== "build" || isUiEvent(event)) return;
  pointerDown = { x: event.clientX, y: event.clientY, time: performance.now(), button: event.button, pointerType: event.pointerType };
  isPointerDragging = false;

  if (event.button !== 0 || state.activeTool === "orbit") return;

  if (!isTouchDevice) {
    handleSceneTap(event);
  }
}

function onPointerMove(event) {
  if (event.pointerType === "touch" && "TouchEvent" in window) return;
  if (pointerDown) {
    const dx = Math.abs(event.clientX - pointerDown.x);
    const dy = Math.abs(event.clientY - pointerDown.y);
    if (dx > 10 || dy > 10) isPointerDragging = true;
  }

  if (state.mode !== "build" || isTouchDevice || state.activeTool !== "build" || isUiEvent(event)) {
    if (ghostMesh) ghostMesh.visible = false;
    return;
  }
  updateGhost(event);
}

function onPointerUp(event) {
  if (event.pointerType === "touch" && "TouchEvent" in window) return;
  if (state.mode !== "build" || !pointerDown || isUiEvent(event)) {
    pointerDown = null;
    return;
  }

  const elapsed = performance.now() - pointerDown.time;
  const isTap = !isPointerDragging && elapsed < 330;
  if (isTouchDevice && isTap && state.activeTool !== "orbit") {
    handleSceneTap(event);
  }
  pointerDown = null;
}

function onTouchStart(event) {
  if (state.mode !== "build" || isUiEvent(event) || state.activeTool === "orbit" || event.touches.length !== 1) {
    touchDown = null;
    return;
  }
  const touch = event.touches[0];
  touchDown = { x: touch.clientX, y: touch.clientY, time: performance.now() };
  isTouchDragging = false;
  event.preventDefault();
}

function onTouchMove(event) {
  if (!touchDown) return;
  const touch = event.touches[0];
  if (touch) {
    const dx = Math.abs(touch.clientX - touchDown.x);
    const dy = Math.abs(touch.clientY - touchDown.y);
    if (dx > 10 || dy > 10) isTouchDragging = true;
  }
  event.preventDefault();
}

function onTouchEnd(event) {
  if (!touchDown) return;
  const elapsed = performance.now() - touchDown.time;
  const touch = event.changedTouches[0];
  if (!isTouchDragging && elapsed < 330 && touch) {
    handleSceneTap({ clientX: touch.clientX, clientY: touch.clientY });
  }
  touchDown = null;
  event.preventDefault();
}

function isUiEvent(event) {
  return Boolean(event.target.closest && event.target.closest("#ui-overlay > *"));
}

function handleSceneTap(event) {
  const placement = getTargetCell(event);
  if (!placement) return;

  if (state.activeTool === "erase") {
    if (placement.hitBlock) {
      removeBlock(placement.hitBlock.userData.x, placement.hitBlock.userData.y, placement.hitBlock.userData.z, { pushUndo: true, animate: true });
    }
    return;
  }

  if (state.activeTool === "build") {
    const { x, y, z } = placement.cell;
    placeBlock(x, y, z, state.selectedColor, { pushUndo: true, animate: true });
  }
}

function updateGhost(event) {
  const target = getTargetCell(event);
  if (!target || !target.cell || hasBlock(target.cell.x, target.cell.y, target.cell.z) || !inBounds(target.cell.x, target.cell.y, target.cell.z)) {
    ghostMesh.visible = false;
    return;
  }
  ghostMesh.visible = true;
  ghostMesh.position.set(target.cell.x, target.cell.y + 0.5, target.cell.z);
}

function getTargetCell(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const blockMeshes = Array.from(state.blocks.values()).map((block) => block.mesh);
  const intersects = raycaster.intersectObjects([...blockMeshes, groundPlane], false);
  if (!intersects.length) return null;

  const hit = intersects[0];
  if (hit.object === groundPlane) {
    const x = Math.floor(hit.point.x + GRID_SIZE / 2);
    const z = Math.floor(hit.point.z + GRID_SIZE / 2);
    return { cell: { x: x + MIN_COORD, y: 0, z: z + MIN_COORD }, hitBlock: null };
  }

  const block = hit.object;
  if (state.activeTool === "erase") {
    return { cell: null, hitBlock: block };
  }

  const normal = hit.face.normal.clone();
  normal.transformDirection(block.matrixWorld);
  const base = block.userData;
  const cell = {
    x: base.x + Math.round(normal.x),
    y: base.y + Math.round(normal.y),
    z: base.z + Math.round(normal.z)
  };
  return { cell, hitBlock: block };
}

function keyFor(x, y, z) {
  return `${x},${y},${z}`;
}

function hasBlock(x, y, z) {
  return state.blocks.has(keyFor(x, y, z));
}

function inBounds(x, y, z) {
  return x >= MIN_COORD && x <= MAX_COORD && z >= MIN_COORD && z <= MAX_COORD && y >= 0 && y <= MAX_HEIGHT;
}

function placeBlock(x, y, z, colorIndex = state.selectedColor, options = {}) {
  if (!inBounds(x, y, z) || hasBlock(x, y, z)) {
    audio.play("error");
    return false;
  }

  const material = materials[colorIndex] || materials[0];
  const mesh = new THREE.Mesh(blockGeometry, material);
  mesh.position.set(x, y + 0.5, z);
  mesh.userData = { x, y, z, colorIndex };
  mesh.scale.setScalar(options.animate ? 0.001 : 1);

  const edges = new THREE.LineSegments(edgeGeometry, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }));
  edges.userData.isEdge = true;
  mesh.add(edges);

  scene.add(mesh);
  state.blocks.set(keyFor(x, y, z), { x, y, z, colorIndex, mesh });

  if (options.animate) tweenScale(mesh, 0.001, 1, 120, EASE_OUT_BACK);
  if (options.pushUndo) pushUndo({ type: "place", x, y, z, colorIndex });
  audio.play(options.silent ? null : "place");
  updateAfterWorldChange();
  return true;
}

function removeBlock(x, y, z, options = {}) {
  const key = keyFor(x, y, z);
  const block = state.blocks.get(key);
  if (!block) return false;

  state.blocks.delete(key);
  if (options.pushUndo) pushUndo({ type: "remove", x, y, z, colorIndex: block.colorIndex });

  const dispose = () => {
    scene.remove(block.mesh);
    block.mesh.children.forEach((child) => {
      if (child.material) child.material.dispose();
    });
  };

  if (options.animate) {
    tweenScale(block.mesh, 1, 0.001, 100, EASE_IN_BACK, dispose);
  } else {
    dispose();
  }
  audio.play(options.silent ? null : "remove");
  updateAfterWorldChange();
  return true;
}

function pushUndo(action) {
  state.undoStack.push(action);
  if (state.undoStack.length > 50) state.undoStack.shift();
  updateUndoButton();
}

function undo() {
  const action = state.undoStack.pop();
  if (!action) {
    audio.play("error");
    updateUndoButton();
    return;
  }
  if (action.type === "place") {
    removeBlock(action.x, action.y, action.z, { animate: true, silent: true });
  } else {
    placeBlock(action.x, action.y, action.z, action.colorIndex, { animate: true, silent: true });
  }
  audio.play("undo");
  updateUndoButton();
}

function updateUndoButton() {
  const button = document.querySelector("#undo-button");
  if (button) button.disabled = state.undoStack.length === 0;
}

function clearAllWithConfirm() {
  if (!state.blocks.size) return;
  if (!window.confirm("Erase everything?")) return;
  clearBlocks();
  state.undoStack = [];
  updateAfterWorldChange();
  updateUndoButton();
  audio.play("remove");
}

function clearBlocks() {
  Array.from(state.blocks.values()).forEach((block) => {
    scene.remove(block.mesh);
    block.mesh.children.forEach((child) => {
      if (child.material) child.material.dispose();
    });
  });
  state.blocks.clear();
}

function updateAfterWorldChange() {
  calculateStats();
  renderStats();
  checkCurrentChallenge();
}

function calculateStats() {
  const blocks = Array.from(state.blocks.values());
  const colors = new Set();
  const base = new Set();
  let maxY = -1;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  blocks.forEach((block) => {
    colors.add(block.colorIndex);
    if (block.y === 0) base.add(`${block.x},${block.z}`);
    maxY = Math.max(maxY, block.y);
    minX = Math.min(minX, block.x);
    maxX = Math.max(maxX, block.x);
    minZ = Math.min(minZ, block.z);
    maxZ = Math.max(maxZ, block.z);
  });

  state.stats = {
    blockCount: blocks.length,
    maxHeight: maxY + 1,
    baseArea: base.size,
    volume: blocks.length,
    uniqueColors: colors.size,
    width: blocks.length ? maxX - minX + 1 : 0,
    depth: blocks.length ? maxZ - minZ + 1 : 0,
    boundingVolume: blocks.length ? (maxX - minX + 1) * (maxY + 1) * (maxZ - minZ + 1) : 0
  };
}

function renderStats(initial = false) {
  const panel = document.querySelector("#stats-panel");
  if (!panel) return;
  const stats = [
    ["blocks", "Blocks", state.stats.blockCount],
    ["height", "Height", state.stats.maxHeight],
    ["base", "Base", state.stats.baseArea],
    ["colors", "Colors", state.stats.uniqueColors]
  ];

  if (initial || !panel.children.length) {
    panel.innerHTML = stats.map(([key, label, value]) => `
      <div class="stat" data-stat="${key}">
        <span class="stat-value">${value}</span>
        <span class="stat-label">${label}</span>
      </div>
    `).join("");
    highlightChallengeStat();
    return;
  }

  stats.forEach(([key, label, value]) => {
    const stat = panel.querySelector(`[data-stat="${key}"]`);
    const valueNode = stat.querySelector(".stat-value");
    if (valueNode.textContent !== String(value)) {
      valueNode.textContent = value;
      valueNode.classList.add("is-pulsing");
      window.setTimeout(() => valueNode.classList.remove("is-pulsing"), 150);
    }
    stat.querySelector(".stat-label").textContent = label;
  });
  highlightChallengeStat();
}

function highlightChallengeStat() {
  document.querySelectorAll(".stat").forEach((node) => {
    node.classList.toggle("is-highlighted", state.currentChallenge && node.dataset.stat === state.currentChallenge.stat && !state.challengeMet);
  });
}

function openChallengeCard() {
  audio.play("card");
  if (!state.currentChallenge || state.challengeMet) drawNextChallenge();
  renderChallengeCard();
}

function drawNextChallenge() {
  const deck = challenges[state.gradeBand] || DEFAULT_CHALLENGES[state.gradeBand];
  const completed = state.completed[state.gradeBand] || new Set();
  const candidates = deck.filter((card) => !completed.has(card.id));
  const source = candidates.length ? candidates : deck;
  state.currentChallenge = source[Math.floor(Math.random() * source.length)];
  state.challengeMet = false;
}

function renderChallengeCard() {
  const host = document.querySelector("#challenge-host");
  if (!host || !state.currentChallenge) return;
  const card = state.currentChallenge;
  const isK1 = state.gradeBand === "k1";
  host.innerHTML = `
    <article class="challenge-card" id="challenge-card" aria-label="Challenge card">
      <span class="challenge-corner" aria-hidden="true"></span>
      <button class="card-close" id="card-close" aria-label="Close challenge">x</button>
      <h2 class="card-title">${isK1 ? card.title : card.title}</h2>
      <div class="card-visual">${visualMarkup(card.visual, card.target)}</div>
      ${isK1 ? `<div class="card-target">${card.target || "Go"}</div>` : `<p class="card-text">${card.prompt}</p>`}
      <div class="card-actions">
        <button class="pill-button ${state.challengeMet ? "" : "hidden"}" id="next-card">Next Challenge</button>
        <button class="pill-button" id="free-build">Free Build</button>
      </div>
      <div class="gold-star" aria-label="Completed">Star</div>
    </article>
  `;
  window.requestAnimationFrame(() => {
    const node = document.querySelector("#challenge-card");
    node.classList.add("is-open");
    node.classList.toggle("is-complete", state.challengeMet);
  });
  document.querySelector("#card-close").addEventListener("click", closeChallengeCard);
  document.querySelector("#free-build").addEventListener("click", () => {
    state.currentChallenge = null;
    state.challengeMet = false;
    closeChallengeCard();
    renderStats();
  });
  const next = document.querySelector("#next-card");
  if (next) {
    next.addEventListener("click", () => {
      drawNextChallenge();
      renderChallengeCard();
      renderStats();
    });
  }
  renderStats();
  checkCurrentChallenge();
}

function closeChallengeCard() {
  const host = document.querySelector("#challenge-host");
  const node = document.querySelector("#challenge-card");
  if (!node) return;
  node.classList.remove("is-open");
  window.setTimeout(() => {
    if (host) host.innerHTML = "";
  }, 260);
}

function visualMarkup(kind, target) {
  const blocks = VISUALS[kind] || VISUALS.stack;
  const cubes = blocks.map(([x, y, z, colorIndex]) => {
    const left = 50 + x * 18 + z * 12;
    const top = 82 - y * 21 - z * 7;
    const color = BLOCK_PALETTE[colorIndex % BLOCK_PALETTE.length].hex;
    return `<rect x="${left}" y="${top}" width="26" height="26" rx="5" fill="${color}" stroke="#ffffff" stroke-width="2"></rect>`;
  }).join("");
  const label = target ? `<text x="176" y="42" text-anchor="middle" fill="#1E293B" font-family="Fredoka One, Nunito" font-size="30">${target}</text>` : "";
  return `
    <svg viewBox="0 0 220 130" width="220" height="130" role="img" aria-label="Challenge picture">
      <rect x="0" y="0" width="220" height="130" rx="8" fill="#F8FBFF"></rect>
      ${kind === "symmetry" ? `<line x1="110" y1="18" x2="110" y2="114" stroke="#64748B" stroke-dasharray="5 5" stroke-width="3"></line>` : ""}
      ${cubes}
      ${label}
    </svg>
  `;
}

function checkCurrentChallenge() {
  if (!state.currentChallenge || state.challengeMet) return;
  const met = checkCondition(state.currentChallenge.condition);
  if (!met) return;
  state.challengeMet = true;
  state.completed[state.gradeBand].add(state.currentChallenge.id);
  persistProgress();
  audio.play("complete");
  burstConfetti();
  toast("Challenge complete!");
  const node = document.querySelector("#challenge-card");
  if (node) {
    node.classList.add("is-complete");
    const next = document.querySelector("#next-card");
    if (next) next.classList.remove("hidden");
  }
  renderStats();
}

function checkCondition(condition) {
  const stats = state.stats;
  switch (condition.type) {
    case "compound":
      return condition.all.every((part) => checkCondition(part));
    case "minHeight":
      return stats.maxHeight >= condition.value;
    case "exactCount":
      return stats.blockCount === condition.value;
    case "minCount":
      return stats.blockCount >= condition.value;
    case "maxCount":
      return stats.blockCount <= condition.value && stats.blockCount > 0;
    case "minUniqueColors":
      return stats.uniqueColors >= condition.value;
    case "exactUniqueColors":
      return stats.uniqueColors === condition.value && stats.blockCount > 0;
    case "minBaseArea":
      return stats.baseArea >= condition.value;
    case "exactBaseArea":
      return stats.baseArea === condition.value;
    case "widthHeightClose":
      return stats.blockCount > 0 && Math.abs(stats.width - stats.maxHeight) <= (condition.tolerance || 0);
    case "has3x3Floor":
      return hasSolidBase(3, 3);
    case "hasSolidBase":
      return hasSolidBase(condition.width, condition.depth);
    case "hasBridge":
      return hasBridge();
    case "hasLShape":
      return hasLShape();
    case "isSymmetrical":
      return isSymmetrical(condition.exactColor);
    case "solidWall":
      return hasSolidWall();
    case "staircase":
      return hasStaircase(condition.levels);
    case "equalTowers":
      return equalTowers();
    case "doubleTowerHeight":
      return doubleTowerHeight();
    case "hollowBox":
      return hasHollowBox();
    case "rectPrismVolume":
      return isRectPrismVolume(condition.value);
    case "basePerimeter":
      return basePerimeter() === condition.value;
    case "sameVolumeDifferentShapes":
      return sameVolumeDifferentShapes();
    case "repeatingPattern":
      return repeatingPattern(condition.repeats);
    case "minBoundingVolume":
      return stats.boundingVolume >= condition.value;
    default:
      return false;
  }
}

function hasSolidBase(width, depth) {
  const base = baseCells();
  for (let x = MIN_COORD; x <= MAX_COORD - width + 1; x++) {
    for (let z = MIN_COORD; z <= MAX_COORD - depth + 1; z++) {
      let filled = true;
      for (let dx = 0; dx < width; dx++) {
        for (let dz = 0; dz < depth; dz++) {
          if (!base.has(`${x + dx},${z + dz}`)) filled = false;
        }
      }
      if (filled) return true;
    }
  }
  return false;
}

function hasBridge() {
  for (const block of state.blocks.values()) {
    if (block.y < 1) continue;
    if (hasBlock(block.x, block.y - 1, block.z)) continue;
    const xSides = hasBlock(block.x - 1, block.y, block.z) && hasBlock(block.x + 1, block.y, block.z);
    const zSides = hasBlock(block.x, block.y, block.z - 1) && hasBlock(block.x, block.y, block.z + 1);
    if (xSides || zSides) return true;
  }
  return false;
}

function hasLShape() {
  const base = baseCells();
  const patterns = [
    [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]],
    [[0, 0], [-1, 0], [-2, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0], [0, -1], [0, -2]],
    [[0, 0], [-1, 0], [-2, 0], [0, -1], [0, -2]]
  ];
  for (const cell of base) {
    const [x, z] = cell.split(",").map(Number);
    if (patterns.some((pattern) => pattern.every(([dx, dz]) => base.has(`${x + dx},${z + dz}`)))) return true;
  }
  return false;
}

function isSymmetrical(exactColor) {
  if (!state.blocks.size) return false;
  const blocks = Array.from(state.blocks.values());
  const axes = ["x", "z"];
  return axes.some((axis) => {
    let min = Infinity;
    let max = -Infinity;
    blocks.forEach((block) => {
      min = Math.min(min, block[axis]);
      max = Math.max(max, block[axis]);
    });
    return blocks.every((block) => {
      const mirrorCoord = min + max - block[axis];
      const x = axis === "x" ? mirrorCoord : block.x;
      const z = axis === "z" ? mirrorCoord : block.z;
      const mirror = state.blocks.get(keyFor(x, block.y, z));
      return mirror && (!exactColor || mirror.colorIndex === block.colorIndex);
    });
  });
}

function hasSolidWall() {
  const byZ = groupBy(Array.from(state.blocks.values()), (b) => b.z);
  for (const wallBlocks of byZ.values()) {
    if (solidRectangle(wallBlocks, "x", "y")) return true;
  }
  const byX = groupBy(Array.from(state.blocks.values()), (b) => b.x);
  for (const wallBlocks of byX.values()) {
    if (solidRectangle(wallBlocks, "z", "y")) return true;
  }
  return false;
}

function solidRectangle(blocks, a, b) {
  if (blocks.length < 6) return false;
  const minA = Math.min(...blocks.map((block) => block[a]));
  const maxA = Math.max(...blocks.map((block) => block[a]));
  const minB = Math.min(...blocks.map((block) => block[b]));
  const maxB = Math.max(...blocks.map((block) => block[b]));
  const width = maxA - minA + 1;
  const height = maxB - minB + 1;
  if (width < 3 || height < 2 || blocks.length < width * height) return false;
  const set = new Set(blocks.map((block) => `${block[a]},${block[b]}`));
  for (let x = minA; x <= maxA; x++) {
    for (let y = minB; y <= maxB; y++) {
      if (!set.has(`${x},${y}`)) return false;
    }
  }
  return true;
}

function hasStaircase(levels) {
  const blocks = Array.from(state.blocks.values());
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const start of blocks) {
    for (const [dx, dz] of dirs) {
      let ok = true;
      for (let level = 0; level < levels; level++) {
        if (!hasBlock(start.x + dx * level, level, start.z + dz * level)) ok = false;
      }
      if (ok) return true;
    }
  }
  return false;
}

function equalTowers() {
  const towers = towerHeights();
  const heights = towers.filter((height) => height > 1);
  return heights.some((height, index) => heights.indexOf(height) !== index);
}

function doubleTowerHeight() {
  const heights = towerHeights().filter((height) => height > 0);
  return heights.some((height) => heights.includes(height * 2));
}

function towerHeights() {
  const heights = new Map();
  state.blocks.forEach((block) => {
    const key = `${block.x},${block.z}`;
    heights.set(key, Math.max(heights.get(key) || 0, block.y + 1));
  });
  return Array.from(heights.values());
}

function hasHollowBox() {
  const blocks = Array.from(state.blocks.values());
  if (blocks.length < 10) return false;
  const minX = Math.min(...blocks.map((b) => b.x));
  const maxX = Math.max(...blocks.map((b) => b.x));
  const minZ = Math.min(...blocks.map((b) => b.z));
  const maxZ = Math.max(...blocks.map((b) => b.z));
  const maxY = Math.max(...blocks.map((b) => b.y));
  if (maxX - minX < 2 || maxZ - minZ < 2 || maxY < 1) return false;

  for (let x = minX; x <= maxX; x++) {
    for (let z = minZ; z <= maxZ; z++) {
      const edge = x === minX || x === maxX || z === minZ || z === maxZ;
      if (edge && !hasBlock(x, 0, z)) return false;
      if (!edge && hasBlock(x, 0, z)) return false;
    }
  }
  return true;
}

function isRectPrismVolume(value) {
  if (state.blocks.size !== value) return false;
  const blocks = Array.from(state.blocks.values());
  const minX = Math.min(...blocks.map((b) => b.x));
  const maxX = Math.max(...blocks.map((b) => b.x));
  const minY = Math.min(...blocks.map((b) => b.y));
  const maxY = Math.max(...blocks.map((b) => b.y));
  const minZ = Math.min(...blocks.map((b) => b.z));
  const maxZ = Math.max(...blocks.map((b) => b.z));
  const volume = (maxX - minX + 1) * (maxY - minY + 1) * (maxZ - minZ + 1);
  if (volume !== value) return false;
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        if (!hasBlock(x, y, z)) return false;
      }
    }
  }
  return true;
}

function basePerimeter() {
  const base = baseCells();
  let perimeter = 0;
  base.forEach((cell) => {
    const [x, z] = cell.split(",").map(Number);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => {
      if (!base.has(`${x + dx},${z + dz}`)) perimeter += 1;
    });
  });
  return perimeter;
}

function sameVolumeDifferentShapes() {
  const components = connectedComponents();
  if (components.length < 2) return false;
  for (let i = 0; i < components.length; i++) {
    for (let j = i + 1; j < components.length; j++) {
      if (components[i].length === components[j].length && boundingSignature(components[i]) !== boundingSignature(components[j])) return true;
    }
  }
  return false;
}

function repeatingPattern(repeats) {
  for (let z = MIN_COORD; z <= MAX_COORD; z++) {
    const row = [];
    for (let x = MIN_COORD; x <= MAX_COORD; x++) {
      const block = state.blocks.get(keyFor(x, 0, z));
      if (block) row.push(block.colorIndex);
    }
    if (hasRepeatedSequence(row, repeats)) return true;
  }
  for (let x = MIN_COORD; x <= MAX_COORD; x++) {
    const col = [];
    for (let z = MIN_COORD; z <= MAX_COORD; z++) {
      const block = state.blocks.get(keyFor(x, 0, z));
      if (block) col.push(block.colorIndex);
    }
    if (hasRepeatedSequence(col, repeats)) return true;
  }
  return false;
}

function hasRepeatedSequence(items, repeats) {
  for (let size = 1; size <= Math.floor(items.length / repeats); size++) {
    for (let start = 0; start <= items.length - size * repeats; start++) {
      const seq = items.slice(start, start + size).join(",");
      let ok = true;
      for (let rep = 1; rep < repeats; rep++) {
        if (items.slice(start + rep * size, start + (rep + 1) * size).join(",") !== seq) ok = false;
      }
      if (ok) return true;
    }
  }
  return false;
}

function baseCells() {
  return new Set(Array.from(state.blocks.values()).filter((block) => block.y === 0).map((block) => `${block.x},${block.z}`));
}

function connectedComponents() {
  const unseen = new Set(state.blocks.keys());
  const groups = [];
  while (unseen.size) {
    const first = unseen.values().next().value;
    const stack = [first];
    const group = [];
    unseen.delete(first);
    while (stack.length) {
      const key = stack.pop();
      const block = state.blocks.get(key);
      group.push(block);
      [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([dx, dy, dz]) => {
        const next = keyFor(block.x + dx, block.y + dy, block.z + dz);
        if (unseen.has(next)) {
          unseen.delete(next);
          stack.push(next);
        }
      });
    }
    groups.push(group);
  }
  return groups;
}

function boundingSignature(blocks) {
  const xs = blocks.map((b) => b.x);
  const ys = blocks.map((b) => b.y);
  const zs = blocks.map((b) => b.z);
  return [Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1, Math.max(...zs) - Math.min(...zs) + 1].sort().join("x");
}

function groupBy(items, getter) {
  const map = new Map();
  items.forEach((item) => {
    const key = getter(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  });
  return map;
}

function openSaveModal() {
  audio.play("button");
  const modal = document.createElement("div");
  modal.className = "save-modal";
  modal.innerHTML = `
    <section class="save-dialog" aria-label="Save and load builds">
      <div class="dialog-title-row">
        <h2>Builds</h2>
        <button class="card-close" id="close-save" aria-label="Close">x</button>
      </div>
      <div class="save-actions">
        <button class="save-button" id="new-save">New Save</button>
        <button class="save-button" id="screenshot-save">Screenshot</button>
      </div>
      <div class="save-grid" id="save-grid"></div>
    </section>
  `;
  ui.overlay.appendChild(modal);
  modal.querySelector("#close-save").addEventListener("click", () => modal.remove());
  modal.querySelector("#new-save").addEventListener("click", () => {
    saveCurrentBuild();
    renderSaveGrid(modal);
  });
  modal.querySelector("#screenshot-save").addEventListener("click", takeScreenshot);
  renderSaveGrid(modal);
}

function renderSaveGrid(modal) {
  const grid = modal.querySelector("#save-grid");
  const data = readStorage();
  if (!data.saves.length) {
    grid.innerHTML = `<p class="empty-saves">No saved builds yet.</p>`;
    return;
  }
  grid.innerHTML = data.saves.map((save) => `
    <article class="save-card">
      <button class="save-card-button" data-load="${save.id}" aria-label="Load ${save.name}">
        <img src="${save.thumbnail}" alt="">
        <span class="save-card-body">
          <span class="save-card-title">${escapeHtml(save.name)}</span>
          <span class="save-card-meta">${GRADE_CONFIG[save.gradeBand]?.label || save.gradeBand} - ${new Date(save.timestamp).toLocaleDateString()}</span>
        </span>
      </button>
      <div class="save-actions">
        <button class="save-button" data-delete="${save.id}">Delete</button>
      </div>
    </article>
  `).join("");
  grid.querySelectorAll("[data-load]").forEach((button) => {
    button.addEventListener("click", () => loadBuild(button.dataset.load, modal));
  });
  grid.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteSave(button.dataset.delete, modal));
  });
}

function saveCurrentBuild() {
  const data = readStorage();
  if (data.saves.length >= 10) {
    data.saves.sort((a, b) => b.timestamp - a.timestamp);
    data.saves.pop();
  }
  const save = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: `Build #${data.saves.length + 1}`,
    gradeBand: state.gradeBand,
    timestamp: Date.now(),
    blocks: Array.from(state.blocks.values()).map((block) => ({ x: block.x, y: block.y, z: block.z, c: block.colorIndex })),
    thumbnail: renderer.domElement.toDataURL("image/png")
  };
  data.saves.unshift(save);
  writeStorage(data);
  audio.play("screenshot");
  toast("Build saved.");
}

function loadBuild(id, modal) {
  const data = readStorage();
  const save = data.saves.find((item) => item.id === id);
  if (!save) return;
  if (state.blocks.size && !window.confirm("Load this build? Current work will be lost.")) return;
  clearBlocks();
  setGradeBand(save.gradeBand);
  save.blocks.forEach((block) => placeBlock(block.x, block.y, block.z, block.c, { silent: true }));
  state.undoStack = [];
  updateAfterWorldChange();
  updateUndoButton();
  renderPalette();
  modal.remove();
  toast("Build loaded.");
}

function deleteSave(id, modal) {
  if (!window.confirm("Delete this save?")) return;
  const data = readStorage();
  data.saves = data.saves.filter((save) => save.id !== id);
  writeStorage(data);
  renderSaveGrid(modal);
}

function takeScreenshot() {
  const link = document.createElement("a");
  link.href = renderer.domElement.toDataURL("image/png");
  link.download = "block-party-build.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
  audio.play("screenshot");
  toast("Screenshot ready.");
}

function readStorage() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      saves: Array.isArray(parsed?.saves) ? parsed.saves : [],
      challengeProgress: parsed?.challengeProgress || { k1: [], "23": [], "34": [] }
    };
  } catch (error) {
    return { saves: [], challengeProgress: { k1: [], "23": [], "34": [] } };
  }
}

function writeStorage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function hydrateProgress() {
  const data = readStorage();
  ["k1", "23", "34"].forEach((grade) => {
    state.completed[grade] = new Set(data.challengeProgress?.[grade] || []);
  });
}

function persistProgress() {
  const data = readStorage();
  data.challengeProgress = {
    k1: Array.from(state.completed.k1),
    "23": Array.from(state.completed["23"]),
    "34": Array.from(state.completed["34"])
  };
  writeStorage(data);
}

function initAudio() {
  audio = {
    ctx: null,
    unlocked: false,
    unlock() {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.unlocked = true;
    },
    play(name) {
      if (!name) return;
      if (!this.unlocked) return;
      if (!this.ctx) this.unlock();
      const now = this.ctx.currentTime;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(name === "complete" ? 0.2 : 0.12, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      gain.connect(this.ctx.destination);

      const notes = soundNotes(name);
      notes.forEach(([freq, offset, duration]) => {
        const osc = this.ctx.createOscillator();
        osc.type = name === "error" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + offset);
        osc.connect(gain);
        osc.start(now + offset);
        osc.stop(now + offset + duration);
      });
    }
  };
  document.addEventListener("touchstart", () => audio.unlock(), { once: true, passive: true });
}

function soundNotes(name) {
  const map = {
    place: [[520, 0, 0.08], [780, 0.035, 0.08]],
    remove: [[260, 0, 0.09]],
    select: [[700, 0, 0.05]],
    undo: [[480, 0, 0.07], [340, 0.04, 0.08]],
    card: [[440, 0, 0.05], [560, 0.05, 0.07]],
    complete: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.16]],
    error: [[150, 0, 0.12]],
    screenshot: [[720, 0, 0.06], [360, 0.06, 0.04]],
    button: [[520, 0, 0.05]]
  };
  return map[name] || map.button;
}

function tweenScale(mesh, from, to, duration, easing, done) {
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const value = from + (to - from) * easing(t);
    mesh.scale.setScalar(Math.max(0.001, value));
    if (t < 1) {
      requestAnimationFrame(tick);
    } else if (done) {
      done();
    }
  }
  requestAnimationFrame(tick);
}

function burstConfetti() {
  const colors = visibleColors();
  for (let i = 0; i < 50; i++) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.05, 0.12),
      new THREE.MeshBasicMaterial({ color: colors[i % colors.length].hex, transparent: true, opacity: 1 })
    );
    mesh.position.set((Math.random() - 0.5) * 4, 6 + Math.random() * 2, (Math.random() - 0.5) * 4);
    mesh.userData.velocity = new THREE.Vector3((Math.random() - 0.5) * 0.08, 0.08 + Math.random() * 0.08, (Math.random() - 0.5) * 0.08);
    mesh.userData.life = 120;
    mesh.userData.confetti = true;
    scene.add(mesh);
  }
}

function updateConfetti() {
  const confetti = scene.children.filter((child) => child.userData?.confetti);
  confetti.forEach((piece) => {
    piece.userData.velocity.y -= 0.003;
    piece.position.add(piece.userData.velocity);
    piece.rotation.x += 0.12;
    piece.rotation.z += 0.08;
    piece.userData.life -= 1;
    piece.material.opacity = Math.max(0, piece.userData.life / 120);
    if (piece.userData.life <= 0) {
      scene.remove(piece);
      piece.geometry.dispose();
      piece.material.dispose();
    }
  });
}

function refreshGhostMaterial() {
  if (!ghostMesh) return;
  ghostMesh.material.color.set(BLOCK_PALETTE[state.selectedColor].hex);
}

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  animationId = requestAnimationFrame(animate);
  controls?.update();
  const title = scene?.getObjectByName("title-structure");
  if (title && title.visible) title.rotation.y += 0.006;
  updateConfetti();
  renderer?.render(scene, camera);
}

function onKeyDown(event) {
  if (event.ctrlKey && event.key.toLowerCase() === "z") {
    event.preventDefault();
    undo();
    return;
  }
  const number = Number(event.key);
  if (number >= 1 && number <= visibleColors().length) {
    state.selectedColor = number - 1;
    renderPalette();
    refreshGhostMaterial();
  }
}

function toast(message) {
  const node = document.querySelector("#toast");
  node.textContent = message;
  node.classList.add("is-visible");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove("is-visible"), 1900);
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function showFatal(message) {
  document.querySelector("#ui-overlay").innerHTML = `<section class="screen"><div class="title-stack"><h1>Block Party</h1><p>${message}</p></div></section>`;
}
