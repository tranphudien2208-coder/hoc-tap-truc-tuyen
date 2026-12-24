/* ==========================================================================
   PHÒNG LAB TIN HỌC 3D — THẦY ĐIỀN TIN HỌC
   Three.js Procedural Diorama + Walk Mode (WASD / Joystick) + Dynamic Screens
   Bục Trợ lý Thầy Điền + Cửa sang Trò chơi + Tiến độ khám phá (localStorage)
   ========================================================================== */

const KHOA_TIEN_DO_LAB3D = "hocTapLab3dVisitedV1";
const KHOA_CHAT_LUONG_LAB3D = "hocTapLab3dQualityV1";
const KHOA_PHAN_THUONG_LAB3D = "hocTapLab3dRewardsV1";
const KHOA_TIEN_DO_2D = "hocTapAcademy2D";
const LAB_SKIN_KEYS = ["student", "robot", "astronaut", "detective"];
const LAB_TOUR_STOPS = [
  {
    key: "overview",
    title: "🏠 1/5 · Toàn cảnh Phòng Lab 3D",
    desc: "Không gian rộng 28×20 với 3 góc Tiểu học, THCS, THPT cùng 13 công cụ thực hành tương tác.",
    pos: [0, 14.5, 22.5],
    target: [0, 1.4, -0.8]
  },
  {
    key: "primary",
    title: "🟢 2/5 · Góc Tiểu học (5 thiết bị)",
    desc: "Bàn phím 10 ngón, luyện chuột, cây thư mục, sa bàn robot mê cung và trạm phím tắt.",
    pos: [-2.2, 7.6, 8.2],
    target: [-9.2, 1.3, 0.2]
  },
  {
    key: "secondary",
    title: "🔵 3/5 · Góc THCS & Bảng Thông Minh",
    desc: "Bảng trắng thông minh trung tâm, LED nhị phân, cột thuật toán và Laptop Excel.",
    pos: [0.0, 6.2, 2.8],
    target: [0.0, 2.4, -7.8]
  },
  {
    key: "hardware",
    title: "🔧 4/5 · Đảo Phần cứng PC 3D",
    desc: "Thùng máy kính đặt tại đảo tròn trung tâm — tách rời 7 linh kiện và làm quiz nhanh.",
    pos: [-2.4, 3.0, 6.4],
    target: [0, 1.48, 1.8]
  },
  {
    key: "high",
    title: "🟣 5/5 · Góc THPT & Mạng LAN",
    desc: "Bàn 2 màn hình lập trình Python/HTML, Tủ Rack Server SQL, Cổng Logic và Tranh LED Pixel RGB.",
    pos: [2.2, 7.6, 8.0],
    target: [9.8, 1.8, -1.6]
  }
];
const LAB_PORTRAIT_TOOLS = new Set(["typing", "playground", "sql"]);
const LAB_DEVICE_ICONS = {
  typing: "⌨️",
  mouse: "🖱️",
  explorer: "📁",
  maze: "🤖",
  converter: "🔢",
  algo: "📊",
  sheet: "📑",
  playground: "💻",
  sql: "🗄️",
  pixel: "🎨",
  logic: "🔌",
  shortcuts: "⚡",
  mindmap: "🧠"
};

const LAB_DEVICE_SPECS = [
  {
    key: "typing",
    tabKey: "typing",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "⌨️ Bàn phím cơ 3D · Gõ 10 ngón & Telex/VNI",
    shortTitle: "⌨️ Bàn phím cơ 3D (Gõ 10 ngón)",
    camPos: [-6.0, 3.5, -1.4],
    lookAt: [-10.2, 1.0, -4.8],
    interactAt: [-10.2, -4.8],
    lampPos: [0.85, 0.96, -0.45]
  },
  {
    key: "mouse",
    tabKey: "mouse",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "🖱️ Bàn di chuột & Chuột 3D · Luyện chuột",
    shortTitle: "🖱️ Chuột 3D (Luyện chuột)",
    camPos: [-6.0, 3.5, 3.0],
    lookAt: [-10.2, 1.0, -0.4],
    interactAt: [-10.2, -0.4],
    lampPos: [0.78, 0.96, -0.45]
  },
  {
    key: "explorer",
    tabKey: "explorer",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "📁 Máy tính & Tủ hồ sơ 3D · Cây thư mục",
    shortTitle: "📁 PC & Tủ hồ sơ 3D (Cây thư mục)",
    camPos: [-6.2, 3.6, 7.6],
    lookAt: [-10.0, 1.3, 4.0],
    interactAt: [-9.6, 4.0],
    lampPos: [-0.82, 0.96, 0.45]
  },
  {
    key: "maze",
    tabKey: "maze",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "🤖 Bàn Sa bàn Robot 3D · Mê cung khối lệnh",
    shortTitle: "🤖 Sa bàn Mê cung 3D (Khối lệnh)",
    camPos: [-4.2, 3.8, 9.2],
    lookAt: [-7.0, 1.15, 6.0],
    interactAt: [-7.0, 6.0],
    lampPos: [0.76, 0.96, -0.76]
  },
  {
    key: "converter",
    tabKey: "converter",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "🔢 Bảng LED Nhị phân 3D · Hệ đếm & Đơn vị",
    shortTitle: "🔢 Bảng LED Nhị phân 3D (Hệ đếm)",
    camPos: [-5.6, 3.8, -4.8],
    lookAt: [-5.6, 3.35, -9.65],
    interactAt: [-5.6, -8.5],
    lampPos: [1.22, 0.65, 0.14]
  },
  {
    key: "algo",
    tabKey: "algo",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "📊 Màn hình Thuật toán 3D · Tìm kiếm & Sắp xếp",
    shortTitle: "📊 Cột Thuật toán 3D (Lớp 7)",
    camPos: [5.6, 3.8, -4.8],
    lookAt: [5.6, 3.35, -9.65],
    interactAt: [5.6, -8.5],
    lampPos: [1.22, 0.65, 0.14]
  },
  {
    key: "sheet",
    tabKey: "sheet",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "📑 Bàn Laptop Bảng tính · Công thức Excel",
    shortTitle: "📑 Laptop Bảng tính 3D (Lớp 7–9)",
    camPos: [-2.0, 3.4, -0.4],
    lookAt: [-2.0, 1.1, -4.8],
    interactAt: [-2.0, -4.8],
    lampPos: [-0.82, 0.96, 0.45]
  },
  {
    key: "playground",
    tabKey: "playground",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "💻 Bàn 2 màn hình cong 3D · Python & HTML/CSS",
    shortTitle: "💻 Bàn 2 màn hình 3D (Code)",
    camPos: [4.2, 3.7, -0.6],
    lookAt: [7.6, 1.4, -4.6],
    interactAt: [7.6, -4.6],
    lampPos: [-1.05, 0.96, 0.48]
  },
  {
    key: "sql",
    tabKey: "sql",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "🗄️ Tủ Rack Server 3D · SQL trực tuyến",
    shortTitle: "🗄️ Tủ Server 3D (SQLite)",
    camPos: [7.2, 3.6, -0.2],
    lookAt: [11.2, 1.75, -4.8],
    interactAt: [11.2, -4.8],
    lampPos: [0.55, 3.2, 0.48]
  },
  {
    key: "pixel",
    tabKey: "pixel",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "🎨 Tranh LED Pixel Art 3D · Bit & Mã màu RGB",
    shortTitle: "🎨 Tranh LED Pixel 3D (RGB)",
    camPos: [8.4, 3.5, 2.2],
    lookAt: [13.55, 3.2, 1.8],
    interactAt: [12.4, 1.8],
    lampPos: [0.95, 0.95, 0.14]
  },
  {
    key: "logic",
    tabKey: "logic",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "🔌 Bàn Mạch Cổng Logic 3D · Bảng chân trị",
    shortTitle: "🔌 Cổng Logic 3D (Lớp 10)",
    camPos: [4.8, 3.2, 4.2],
    lookAt: [8.2, 1.1, 1.4],
    interactAt: [8.2, 1.4],
    lampPos: [0.72, 0.96, -0.45]
  },
  {
    key: "shortcuts",
    tabKey: "shortcuts",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "⚡ Trạm Phím tắt Thực chiến 3D · Ctrl + Z / C",
    shortTitle: "⚡ Phím tắt Thực chiến 3D",
    camPos: [-4.6, 3.1, 1.4],
    lookAt: [-6.8, 1.15, -2.0],
    interactAt: [-6.8, -2.0],
    lampPos: [0.68, 0.96, -0.42]
  },
  {
    key: "mindmap",
    tabKey: "mindmap",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "🧠 Bảng Sơ đồ Tư duy AI 3D · Prompt → SVG",
    shortTitle: "🧠 Sơ đồ Tư duy AI 3D",
    camPos: [2.6, 3.5, -0.2],
    lookAt: [2.6, 1.55, -4.8],
    interactAt: [2.6, -4.8],
    lampPos: [0.85, 1.05, 0.16]
  }
];

const LAB_EXTRA_PROPS = [
  {
    key: "podium",
    kind: "podium",
    zone: "guide",
    zoneLabel: "👨‍🏫 Trợ lý Thầy Điền",
    title: "👨‍🏫 Bục Trợ lý Thầy Điền",
    shortTitle: "👨‍🏫 Trợ lý (Chọn cấp học)",
    interactAt: [-4.2, 6.8],
    radius: 2.2
  },
  {
    key: "door",
    kind: "door",
    zone: "game",
    zoneLabel: "🎮 Quảng trường Trò chơi",
    title: "🎮 Sang Quảng trường Trò chơi 2D",
    shortTitle: "🎮 Cửa sang Trò chơi",
    interactAt: [12.9, 7.2],
    radius: 2.4
  }
];

const LAB_COLLIDERS = [
  { minX: -11.4, maxX: -9.0, minZ: -5.8, maxZ: -3.8 },   // typing
  { minX: -11.4, maxX: -9.0, minZ: -1.4, maxZ: 0.6 },    // mouse
  { minX: -11.4, maxX: -8.35, minZ: 2.8, maxZ: 4.95 },   // explorer + cabinet
  { minX: -8.1, maxX: -5.9, minZ: 4.9, maxZ: 7.1 },      // maze
  { minX: -7.75, maxX: -5.85, minZ: -2.75, maxZ: -1.25 }, // shortcuts
  { minX: -3.15, maxX: -0.85, minZ: -5.6, maxZ: -3.95 }, // sheet
  { minX: 6.1, maxX: 9.1, minZ: -5.6, maxZ: -3.6 },      // playground
  { minX: 10.2, maxX: 12.2, minZ: -5.7, maxZ: -3.9 },    // sql rack
  { minX: 7.15, maxX: 9.25, minZ: 0.55, maxZ: 2.25 },    // logic
  { minX: -5.0, maxX: -3.4, minZ: 6.25, maxZ: 7.4 },     // podium
  { minX: -13.4, maxX: -12.1, minZ: -9.1, maxZ: -7.9 },  // chậu cây sau-trái
  { minX: -13.4, maxX: -12.1, minZ: 7.6, maxZ: 8.8 },    // chậu cây trước-trái
  { minX: 12.0, maxX: 13.3, minZ: -2.2, maxZ: -1.0 },    // chậu cây phải (gần Pixel)
  { minX: -13.7, maxX: -12.85, minZ: -7.65, maxZ: -5.35 }, // kệ sách Tin học (tường trái)
  { minX: 10.65, maxX: 12.95, minZ: -9.85, maxZ: -9.0 }, // kệ cúp trưng bày (tường sau)
  { minX: 1.55, maxX: 3.65, minZ: -5.45, maxZ: -4.15 }   // Bảng Sơ đồ tư duy AI 3D
];

const LAB_CAMERA_PRESETS = {
  overview: { pos: [0, 14.5, 22.5], mobilePos: [0, 17.5, 26.5], target: [0, 1.4, -0.8] },
  primary: { pos: [-1.8, 7.8, 9.6], mobilePos: [-1.5, 9.2, 12.2], target: [-9.2, 1.3, 0.2] },
  secondary: { pos: [0, 6.8, 5.2], mobilePos: [0, 8.2, 7.4], target: [0, 2.3, -7.2] },
  high: { pos: [1.8, 7.8, 9.6], mobilePos: [1.5, 9.2, 12.2], target: [9.4, 1.8, -1.2] }
};

const lab3dState = {
  mode: "lab3d",
  viewMode: "orbit",
  initialized: false,
  initializing: false,
  webglSupported: true,
  running: false,
  rafId: null,
  activeZone: "overview",
  guidedZone: "none",
  hoveredKey: null,
  nearestWalkTarget: null,
  activeDeviceKey: null,
  flyTimer: null,
  cameraGoal: null,
  pointerDownPos: null,
  THREE: null,
  renderer: null,
  scene: null,
  camera: null,
  controls: null,
  raycaster: null,
  pointerNdc: null,
  devices: [],
  extraProps: [],
  interactables: [],
  visitedSet: new Set(),
  themeElements: null,
  player: {
    x: 0,
    z: 5.8,
    radius: 0.36,
    speed: 4.2,
    walkPhase: 0,
    rotY: Math.PI,
    skin: "student",
    walkTarget: null,
    stuckTimer: 0,
    stepSoundCooldown: 0,
    group: null,
    avatarHolder: null,
    headPivot: null,
    armL: null,
    armR: null,
    legL: null,
    legR: null
  },
  fpsYaw: 0,
  fpsPitch: -0.05,
  fpsDragging: false,
  fpsLastPtr: null,
  floorMesh: null,
  walkMarker: null,
  soundOn: true,
  audioCtx: null,
  rewardsClaimed: new Set(),
  xpToastTimer: null,
  tourActive: false,
  tourIdx: 0,
  tourTimer: 0,
  keys: {},
  joyVec: { x: 0, y: 0 },
  joyPointerId: null,
  lastFrameMs: 0,
  mazeRobot: null,
  algoBars: [],
  algoSwapTimer: 0,
  algoPairIdx: 0,
  binaryScreen: null,
  binaryBulbs: [],
  binaryAnimTick: 0,
  pixelCubes: [],
  serverLeds: [],
  keyboardGlowMats: [],
  assistantRobot: null,
  quality: "high",
  envMap: null,
  sunBeam: null,
  clockObj: null,
  lastClockSec: -1,
  windowObj: null,
  lastWindowTick: 0,
  deskLedMats: [],
  pendantMats: [],
  baseboardMats: [],
  floatingBadges: [],
  toolsHostAnchor: null,
  wallGroups: null
};

/* --- Chất lượng đồ họa (hocTapLab3dQualityV1: "high" | "low") --- */
function docChatLuongLab3D() {
  try {
    const saved = localStorage.getItem(KHOA_CHAT_LUONG_LAB3D);
    if (saved === "low" || saved === "high") lab3dState.quality = saved;
  } catch (_) {}
  capNhatNutChatLuongLab3D();
}

function capNhatNutChatLuongLab3D() {
  const btn = document.getElementById("lab3DQualityBtn");
  if (!btn) return;
  const isHigh = lab3dState.quality !== "low";
  btn.textContent = isHigh ? "⚙️ Đồ họa: Cao" : "⚙️ Đồ họa: Nhẹ";
  btn.setAttribute("aria-pressed", String(isHigh));
  btn.title = isHigh ? "Đang bật đổ bóng & phản xạ (bấm để chuyển Nhẹ)" : "Đang ở chế độ nhẹ cho máy cấu hình yếu (bấm để chuyển Cao)";
}

function apDungChatLuongDoHoaLab3D(quality, skipSave) {
  const q = quality === "low" ? "low" : "high";
  const isHigh = q === "high";
  const isDark = document.body.classList.contains("dark-mode");
  lab3dState.quality = q;
  if (!skipSave) {
    try { localStorage.setItem(KHOA_CHAT_LUONG_LAB3D, q); } catch (_) {}
  }
  capNhatNutChatLuongLab3D();

  if (lab3dState.renderer) {
    lab3dState.renderer.setPixelRatio(isHigh ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    lab3dState.renderer.shadowMap.enabled = isHigh;
    lab3dState.renderer.shadowMap.needsUpdate = true;
  }
  if (lab3dState.scene) {
    lab3dState.scene.environment = isHigh ? lab3dState.envMap : null;
    lab3dState.scene.traverse((obj) => {
      if (!obj.isMesh && !obj.isLight) return;
      if (obj.userData.__origCastShadow === undefined) {
        obj.userData.__origCastShadow = Boolean(obj.castShadow);
        obj.userData.__origReceiveShadow = Boolean(obj.receiveShadow);
      }
      obj.castShadow = isHigh ? obj.userData.__origCastShadow : false;
      obj.receiveShadow = isHigh ? obj.userData.__origReceiveShadow : false;
      if (obj.isMesh && obj.material && !Array.isArray(obj.material) && obj.material.isMeshStandardMaterial) {
        obj.material.envMapIntensity = isHigh ? 0.9 : 0;
        obj.material.needsUpdate = true;
      }
    });
  }
  if (lab3dState.themeElements && lab3dState.themeElements.sun) {
    lab3dState.themeElements.sun.castShadow = isHigh;
  }
  if (lab3dState.sunBeam) {
    lab3dState.sunBeam.visible = isHigh && !isDark;
  }
  capNhatKichThuocLab3D();
}

function chuyenChatLuongDoHoaLab3D() {
  apDungChatLuongDoHoaLab3D(lab3dState.quality === "low" ? "high" : "low", false);
}

function khoaHuongManHinhLab3D(mode) {
  if (typeof screen === "undefined" || !screen.orientation || typeof screen.orientation.lock !== "function") return;
  try {
    const p = screen.orientation.lock(mode);
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (_) {}
}

function taoEnvMapPMREM(renderer) {
  const THREE = lab3dState.THREE;
  if (!THREE || !THREE.PMREMGenerator) return null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xdbeafe);

    const panels = [
      { size: [14, 0.2, 10], pos: [0, 6, 0], color: 0xffffff },
      { size: [0.2, 6, 10], pos: [-7, 2.5, 0], color: 0xbae6fd },
      { size: [0.2, 6, 10], pos: [7, 2.5, 0], color: 0xe9d5ff },
      { size: [14, 6, 0.2], pos: [0, 2.5, -5], color: 0xe0f2fe },
      { size: [14, 0.2, 10], pos: [0, -1, 0], color: 0x94a3b8 }
    ];
    const disposables = [];
    panels.forEach((p) => {
      const geo = new THREE.BoxGeometry(p.size[0], p.size[1], p.size[2]);
      const mat = new THREE.MeshBasicMaterial({ color: p.color });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
      envScene.add(mesh);
      disposables.push(geo, mat);
    });
    const rt = pmrem.fromScene(envScene, 0.045);
    disposables.forEach((d) => d.dispose());
    pmrem.dispose();
    return rt.texture;
  } catch (_) {
    return null;
  }
}

function veIconNoi3DCanvas(ctx, w, h, emoji, zoneColorHex, isVisited) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2 + 4;
  const r = 42;

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = isVisited ? "#f0fdf4" : "rgba(255, 255, 255, 0.96)";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = isVisited ? "#22c55e" : zoneColorHex;
  ctx.lineWidth = isVisited ? 7 : 5.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = "44px 'Segoe UI Emoji', 'Apple Color Emoji', 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0f172a";
  ctx.fillText(emoji, cx, cy + 2);

  if (isVisited) {
    const bx = cx + 29;
    const by = cy - 29;
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(bx, by, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + 1);
    ctx.lineTo(bx - 1.5, by + 6);
    ctx.lineTo(bx + 8, by - 6);
    ctx.stroke();
  }
}

function capNhatIconNoiThietBi(dev) {
  if (!dev || !dev.badgeCanvas || !dev.badgeTex) return;
  const ctx = dev.badgeCanvas.getContext("2d");
  if (!ctx) return;
  const spec = dev.spec;
  const zoneHex = spec.zone === "primary" ? "#22c55e" : (spec.zone === "secondary" ? "#3b82f6" : "#a855f7");
  const isVisited = lab3dState.visitedSet.has(spec.key);
  veIconNoi3DCanvas(ctx, dev.badgeCanvas.width, dev.badgeCanvas.height, LAB_DEVICE_ICONS[spec.key] || "✨", zoneHex, isVisited);
  dev.badgeTex.needsUpdate = true;
}

/* --- Đồng bộ XP, Sao & Skin với Quảng trường 2D (localStorage["hocTapAcademy2D"]) --- */
function docDuLieuAcademy2DAnToan() {
  try {
    const raw = localStorage.getItem(KHOA_TIEN_DO_2D);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (_) {}
  return { xp: 0, bestXp: 0, stars: 0, skin: "student", dailyDate: "", questsDone: { arena: false, binary: false, meteor: false, cyber: false }, badgeUnlocked: false };
}

function docPhanThuongVaSkinLab3D() {
  try {
    const raw = localStorage.getItem(KHOA_PHAN_THUONG_LAB3D);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) lab3dState.rewardsClaimed = new Set(arr);
    }
  } catch (_) {}
  const data2d = docDuLieuAcademy2DAnToan();
  if (LAB_SKIN_KEYS.includes(data2d.skin)) {
    lab3dState.player.skin = data2d.skin;
  }
  const skinSel = document.getElementById("lab3DSkinSelect");
  if (skinSel) skinSel.value = lab3dState.player.skin;
}

function luuPhanThuongLab3D() {
  try {
    localStorage.setItem(KHOA_PHAN_THUONG_LAB3D, JSON.stringify(Array.from(lab3dState.rewardsClaimed)));
  } catch (_) {}
}

function hienToastXpLab3D(text) {
  const el = document.getElementById("lab3DXpToast");
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  if (lab3dState.xpToastTimer) clearTimeout(lab3dState.xpToastTimer);
  lab3dState.xpToastTimer = setTimeout(() => {
    el.hidden = true;
    lab3dState.xpToastTimer = null;
  }, 2800);
}

function congDiemDongBoLab3D(rewardKey, xpDelta, reasonLabel, extraStars) {
  if (!rewardKey || lab3dState.rewardsClaimed.has(rewardKey)) return false;
  lab3dState.rewardsClaimed.add(rewardKey);
  luuPhanThuongLab3D();

  const data = docDuLieuAcademy2DAnToan();
  const addXp = Math.max(0, Number(xpDelta || 0));
  const addStars = Math.max(0, Number(extraStars || 0));
  const nextXp = Number(data.xp || 0) + addXp;
  data.xp = nextXp;
  data.bestXp = Math.max(Number(data.bestXp || 0), nextXp);
  data.stars = Number(data.stars || 0) + addStars;
  try {
    localStorage.setItem(KHOA_TIEN_DO_2D, JSON.stringify(data));
  } catch (_) {}

  const parts = [];
  if (addXp > 0) parts.push(`+${addXp} XP`);
  if (addStars > 0) parts.push(`+${addStars} ⭐`);
  hienToastXpLab3D(`${parts.join(" ")} · ${reasonLabel ? `${reasonLabel} · ` : ""}Đồng bộ Quảng trường 2D!`);
  phatAmThanhLab3D("chime");
  return true;
}

function doiSkinNhanVatLab3D(skinKey) {
  const validSkin = LAB_SKIN_KEYS.includes(skinKey) ? skinKey : "student";
  lab3dState.player.skin = validSkin;
  const sel = document.getElementById("lab3DSkinSelect");
  if (sel && sel.value !== validSkin) sel.value = validSkin;

  const data = docDuLieuAcademy2DAnToan();
  data.skin = validSkin;
  try {
    localStorage.setItem(KHOA_TIEN_DO_2D, JSON.stringify(data));
  } catch (_) {}

  if (lab3dState.initialized && lab3dState.player.group) {
    dungMoHinhSkinNhanVat3D(validSkin);
  }
  phatAmThanhLab3D("beep");
}

/* --- Web Audio API tổng hợp âm thanh nhẹ (0 file MP3) --- */
function layAudioCtxLab3D() {
  if (!lab3dState.soundOn) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!lab3dState.audioCtx) {
    try { lab3dState.audioCtx = new AC(); } catch (_) { return null; }
  }
  if (lab3dState.audioCtx && lab3dState.audioCtx.state === "suspended") {
    try { lab3dState.audioCtx.resume(); } catch (_) {}
  }
  return lab3dState.audioCtx;
}

function phatAmThanhLab3D(kind) {
  const ctx = layAudioCtxLab3D();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    if (kind === "step") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(118 + Math.random() * 20, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.045);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (kind === "beep") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.065);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    } else if (kind === "chime") {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        gain.gain.setValueAtTime(0.001, now + i * 0.065);
        gain.gain.linearRampToValueAtTime(0.075, now + i * 0.065 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.25);
      });
    }
  } catch (_) {}
}

function batTatAmThanhLab3D() {
  lab3dState.soundOn = !lab3dState.soundOn;
  const btn = document.getElementById("lab3DSoundBtn");
  if (btn) {
    btn.textContent = lab3dState.soundOn ? "🔊" : "🔇";
    btn.setAttribute("aria-pressed", String(lab3dState.soundOn));
    btn.title = lab3dState.soundOn ? "Tắt âm thanh 3D" : "Bật âm thanh 3D";
  }
  if (lab3dState.soundOn) phatAmThanhLab3D("beep");
}

/* --- Tiến độ khám phá localStorage (hocTapLab3dVisitedV1) --- */
function docTienDoLab3D() {
  try {
    const raw = localStorage.getItem(KHOA_TIEN_DO_LAB3D);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        const valid = new Set(LAB_DEVICE_SPECS.map((d) => d.key));
        lab3dState.visitedSet = new Set(arr.filter((k) => valid.has(k)));
      }
    }
  } catch (_) {}
  capNhatBadgeTienDoLab3D();
}

function luuVaDanhDauDaKhamPha(deviceKey) {
  if (!deviceKey) return;
  const isNew = !lab3dState.visitedSet.has(deviceKey);
  lab3dState.visitedSet.add(deviceKey);
  try {
    localStorage.setItem(KHOA_TIEN_DO_LAB3D, JSON.stringify(Array.from(lab3dState.visitedSet)));
  } catch (_) {}
  capNhatBadgeTienDoLab3D();

  const dev = lab3dState.devices.find((d) => d.spec.key === deviceKey);
  if (dev && dev.statusLampMat) {
    dev.statusLampMat.color.setHex(0x22c55e);
    dev.statusLampMat.emissive.setHex(0x22c55e);
    dev.statusLampMat.emissiveIntensity = 1.05;
  }
  if (dev) capNhatIconNoiThietBi(dev);

  if (isNew) {
    const count = lab3dState.visitedSet.size;
    let bonusStars = 0;
    if (count === 5 && !lab3dState.rewardsClaimed.has("milestone_5")) {
      lab3dState.rewardsClaimed.add("milestone_5");
      bonusStars = 1;
    } else if (count === LAB_DEVICE_SPECS.length && !lab3dState.rewardsClaimed.has("milestone_all")) {
      lab3dState.rewardsClaimed.add("milestone_all");
      bonusStars = 1;
    }
    congDiemDongBoLab3D(`dev_${deviceKey}`, 25, bonusStars ? `Đạt mốc ${count}/${LAB_DEVICE_SPECS.length} thiết bị` : "Khám phá thiết bị mới", bonusStars);
  }
}

function capNhatBadgeTienDoLab3D() {
  const badge = document.getElementById("lab3DProgressBadge");
  if (!badge) return;
  const count = lab3dState.visitedSet.size;
  const total = LAB_DEVICE_SPECS.length;
  badge.textContent = window.innerWidth <= 480
    ? `🧭 ${count}/${total} thiết bị`
    : `🧭 Đã khám phá ${count}/${total} thiết bị`;
}

/* --- Helpers vẽ CanvasTexture sắc nét --- */
function taoCanvasTexture(width, height, drawFn) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (ctx) drawFn(ctx, width, height);
  const THREE = lab3dState.THREE;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function veBienKhuVucTexture(bgGradA, bgGradB, iconText, labelText) {
  return taoCanvasTexture(512, 144, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, bgGradA);
    g.addColorStop(1, bgGradB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 40px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${iconText} ${labelText}`, w / 2, h / 2 + 2);
  });
}

function veSanGoTexture(isDark) {
  return taoCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = isDark ? "#0f172a" : "#e7cba9";
    ctx.fillRect(0, 0, w, h);
    if (isDark) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
    } else {
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = (y / 64) % 2 === 0 ? "rgba(180, 130, 80, 0.14)" : "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(0, y, w, 62);
        ctx.strokeStyle = "rgba(146, 98, 52, 0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }
  });
}

function veManHinhFolderTexture() {
  return taoCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 20px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("📁 File Explorer — HocTap", 18, 27);
    const colors = ["#fbbf24", "#34d399", "#60a5fa", "#a78bfa", "#fb7185", "#38bdf8"];
    for (let i = 0; i < 6; i += 1) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 44 + col * 150;
      const y = 76 + row * 110;
      ctx.fillStyle = colors[i];
      ctx.fillRect(x, y, 86, 56);
      ctx.fillRect(x, y - 12, 38, 14);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 16px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(`ThuMuc_${i + 1}`, x, y + 78);
    }
  });
}

function veManHinhBangTinhTexture() {
  return taoCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 19px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("📑 =AVERAGE(C2:E2) · Bảng tính", 16, 26);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const x = 18 + c * 74;
        const y = 60 + r * 44;
        ctx.fillStyle = r === 0 ? "#dbeafe" : "#ffffff";
        ctx.fillRect(x, y, 72, 42);
        ctx.strokeRect(x, y, 72, 42);
      }
    }
    const barCols = ["#3b82f6", "#22c55e", "#f59e0b", "#a855f7"];
    const barVals = [88, 124, 96, 150];
    barVals.forEach((bv, idx) => {
      ctx.fillStyle = barCols[idx];
      ctx.fillRect(338 + idx * 38, 275 - bv, 26, bv);
    });
  });
}

function veManHinhCodeTexture(kind) {
  return taoCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, w, h);
    if (kind === "python") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, w, 38);
      ctx.fillStyle = "#fde047";
      ctx.font = "700 18px 'JetBrains Mono', monospace";
      ctx.fillText("🐍 main.py — Python 3", 16, 25);
      const lines = [
        { t: "for i in range(1, 6):", c: "#c084fc" },
        { t: "    tong += i * 2", c: "#38bdf8" },
        { t: "print('Kết quả:', tong)", c: "#4ade80" },
        { t: "# Output: 30", c: "#94a3b8" }
      ];
      lines.forEach((ln, i) => {
        ctx.fillStyle = ln.c;
        ctx.font = "600 21px 'JetBrains Mono', monospace";
        ctx.fillText(ln.t, 22, 88 + i * 48);
      });
    } else {
      ctx.fillStyle = "#312e81";
      ctx.fillRect(0, 0, w, 38);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 18px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("🌐 HTML / CSS Live Preview", 16, 25);
      ctx.fillStyle = "#1e1b4b";
      ctx.fillRect(28, 62, w - 56, 220);
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 62, w - 56, 220);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "800 30px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Xin chào Tin học!", 54, 130);
      ctx.fillStyle = "#7c3aed";
      ctx.fillRect(54, 172, 180, 52);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 20px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Chạy Code →", 82, 204);
    }
  });
}

/* --- Cập nhật Dynamic Texture cho Bảng LED Nhị phân 3D --- */
function capNhatBangLedNhiPhanDong(blinkPhase) {
  const bs = lab3dState.binaryScreen;
  if (!bs) return;
  const ctx = bs.ctx;
  const w = bs.canvas.width;
  const h = bs.canvas.height;

  const decEl = document.getElementById("base10Input");
  const binEl = document.getElementById("base2Input");
  const octEl = document.getElementById("base8Input");
  const hexEl = document.getElementById("base16Input");

  const decStr = (decEl && decEl.value.trim()) ? decEl.value.trim().slice(0, 10) : "42";
  const binRaw = (binEl && binEl.value.trim()) ? binEl.value.trim().replace(/\s+/g, "") : "101010";
  const binShown = binRaw.length > 14 ? `${binRaw.slice(0, 14)}…` : binRaw;
  const octStr = (octEl && octEl.value.trim()) ? octEl.value.trim().slice(0, 8) : "52";
  const hexStr = (hexEl && hexEl.value.trim()) ? hexEl.value.trim().toUpperCase().slice(0, 8) : "2A";

  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 21px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("BẢNG LED HỆ ĐẾM 2 ↔ 10 ↔ 16", w / 2, 38);

  // Hàng dãy bit 0/1 nhấp nháy trực quan
  const bitsTail = binRaw.padStart(8, "0").slice(-8);
  for (let i = 0; i < 8; i += 1) {
    const bitVal = bitsTail[i] === "1";
    const activeGlow = bitVal && ((blinkPhase + i) % 3 !== 0 || blinkPhase % 2 === 0);
    const bx = 46 + i * 54;
    ctx.fillStyle = bitVal ? (activeGlow ? "#2563eb" : "#1d4ed8") : "#0f172a";
    ctx.strokeStyle = bitVal ? "#fde047" : "#334155";
    ctx.lineWidth = 2.5;
    ctx.fillRect(bx, 58, 44, 46);
    ctx.strokeRect(bx, 58, 44, 46);
    ctx.fillStyle = bitVal ? "#fde047" : "#64748b";
    ctx.font = "800 26px 'JetBrains Mono', monospace";
    ctx.fillText(bitsTail[i], bx + 22, 88);
  }

  ctx.fillStyle = "#fde047";
  ctx.font = "800 36px 'JetBrains Mono', monospace";
  ctx.fillText(`${binShown}₂ = ${decStr}₁₀`, w / 2, 160);

  ctx.fillStyle = "#4ade80";
  ctx.font = "700 24px 'JetBrains Mono', monospace";
  ctx.fillText(`HEX: 0x${hexStr}  |  OCT: ${octStr}₈`, w / 2, 214);

  bs.tex.needsUpdate = true;

  // Đồng bộ 6 đèn LED vật lý dưới chân bảng
  const tail6 = binRaw.padStart(6, "0").slice(-6);
  lab3dState.binaryBulbs.forEach((mat, i) => {
    const on = tail6[i] === "1";
    mat.emissiveIntensity = on ? (blinkPhase % 2 === 0 ? 1.2 : 0.85) : 0.08;
    mat.color.setHex(on ? 0x38bdf8 : 0x1e293b);
  });
}

/* --- Đồng bộ màu Pixel Art 3D từ #panelPixel hoặc hiệu ứng RGB --- */
function dongBoPixelArt3D(tSec) {
  if (!lab3dState.pixelCubes.length) return;
  const THREE = lab3dState.THREE;

  const rgbSec = document.getElementById("pixelRgbSection");
  const bwSec = document.getElementById("pixelBwSection");
  const rgbCells = document.querySelectorAll("#pixelRgbGrid .pixel-cell");
  const bwCells = document.querySelectorAll("#pixelBwGrid .pixel-cell");

  let usedCustom = false;
  if (rgbSec && !rgbSec.hidden && rgbCells.length === 64) {
    let hasPainted = false;
    rgbCells.forEach((cell) => {
      const bg = cell.style.backgroundColor;
      if (bg && bg !== "rgb(255, 255, 255)" && bg !== "#ffffff" && bg !== "#FFFFFF") hasPainted = true;
    });
    if (hasPainted) {
      usedCustom = true;
      lab3dState.pixelCubes.forEach((cellObj, idx) => {
        const bg = rgbCells[idx].style.backgroundColor || "#ffffff";
        const col = new THREE.Color(bg);
        cellObj.mat.color.copy(col);
        cellObj.mat.emissive.copy(col);
        cellObj.mat.emissiveIntensity = (col.r + col.g + col.b) > 2.8 ? 0.12 : 0.58;
      });
    }
  } else if (bwSec && !bwSec.hidden && bwCells.length === 64) {
    let hasOn = false;
    bwCells.forEach((cell) => {
      if (cell.classList.contains("is-on")) hasOn = true;
    });
    if (hasOn) {
      usedCustom = true;
      lab3dState.pixelCubes.forEach((cellObj, idx) => {
        const on = bwCells[idx].classList.contains("is-on");
        cellObj.mat.color.setHex(on ? 0x38bdf8 : 0x0f172a);
        cellObj.mat.emissive.setHex(on ? 0x38bdf8 : 0x000000);
        cellObj.mat.emissiveIntensity = on ? 0.78 : 0;
      });
    }
  }

  if (!usedCustom) {
    const hueShift = (tSec * 0.14) % 1;
    lab3dState.pixelCubes.forEach((cellObj) => {
      if (cellObj.code === "0") {
        cellObj.mat.color.setHex(0x0f172a);
        cellObj.mat.emissive.setHex(0x000000);
        cellObj.mat.emissiveIntensity = 0;
      } else {
        const baseColor = new THREE.Color(cellObj.baseHex);
        baseColor.offsetHSL((hueShift + (cellObj.r + cellObj.c) * 0.025) % 1, 0, 0);
        cellObj.mat.color.copy(baseColor);
        cellObj.mat.emissive.copy(baseColor);
        cellObj.mat.emissiveIntensity = 0.68;
      }
    });
  }
}

/* --- Xây dựng bàn ghế, thiết bị 3D & nhân vật đi dạo --- */
function taoBanHoc3D(w, d, h, topColor, legColor, ledColor) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.42 });
  const legMat = new THREE.MeshStandardMaterial({ color: legColor, roughness: 0.42, metalness: 0.32 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), topMat);
  top.position.y = h;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const offsets = [
    [-w / 2 + 0.14, h / 2, -d / 2 + 0.14],
    [w / 2 - 0.14, h / 2, -d / 2 + 0.14],
    [-w / 2 + 0.14, h / 2, d / 2 - 0.14],
    [w / 2 - 0.14, h / 2, d / 2 - 0.14]
  ];
  offsets.forEach(([ox, oy, oz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.1), legMat);
    leg.position.set(ox, oy, oz);
    leg.castShadow = true;
    g.add(leg);
  });

  if (ledColor !== undefined) {
    const isDark = document.body.classList.contains("dark-mode");
    const stripMat = new THREE.MeshStandardMaterial({
      color: ledColor,
      emissive: ledColor,
      emissiveIntensity: isDark ? 1.15 : 0.14
    });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.035, 0.045), stripMat);
    strip.position.set(0, h - 0.065, d / 2 - 0.05);
    g.add(strip);
    lab3dState.deskLedMats.push(stripMat);
  }
  return g;
}

function taoGheXoayCongThaiHoc3D(accentColor, posX, posZ) {
  const THREE = lab3dState.THREE;
  const pivot = new THREE.Group();
  pivot.position.set(posX, 0, posZ);

  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.72 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });

  // Chân sao 5 cánh & bánh xe
  for (let i = 0; i < 5; i += 1) {
    const ang = (i * Math.PI * 2) / 5;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.34), chromeMat);
    arm.position.set(Math.sin(ang) * 0.15, 0.07, Math.cos(ang) * 0.15);
    arm.rotation.y = ang;
    arm.castShadow = true;
    pivot.add(arm);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.035, 8), darkMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(ang) * 0.28, 0.038, Math.cos(ang) * 0.28);
    pivot.add(wheel);
  }

  // Trục piston nâng hạ
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.38, 10), chromeMat);
  stem.position.y = 0.26;
  pivot.add(stem);

  // Đệm ngồi
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.46), fabricMat);
  seat.position.y = 0.47;
  seat.castShadow = true;
  pivot.add(seat);

  // Khung lưng & tựa đầu công thái học (xoay mặt về bàn -Z)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.06), darkMat);
  spine.position.set(0, 0.72, 0.22);
  pivot.add(spine);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.07), fabricMat);
  back.position.set(0, 0.82, 0.19);
  back.rotation.x = 0.08;
  back.castShadow = true;
  pivot.add(back);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.065), darkMat);
  head.position.set(0, 1.13, 0.2);
  pivot.add(head);

  // Tay vịn 2 bên
  [-0.27, 0.27].forEach((ax) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.04), darkMat);
    post.position.set(ax, 0.56, 0.02);
    pivot.add(post);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.035, 0.28), darkMat);
    pad.position.set(ax, 0.66, 0.02);
    pivot.add(pad);
  });

  return pivot;
}

function taoCayXanhLowPoly3D(x, z, scale) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const s = scale || 1;

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * s, 0.24 * s, 0.46 * s, 8),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })
  );
  pot.position.y = 0.23 * s;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * s, 0.28 * s, 0.06 * s, 8),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 })
  );
  soil.position.y = 0.45 * s;
  g.add(soil);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * s, 0.08 * s, 0.72 * s, 7),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  trunk.position.y = 0.78 * s;
  trunk.castShadow = true;
  g.add(trunk);

  const leafColors = [0x15803d, 0x16a34a, 0x22c55e];
  const tiers = [
    { y: 1.15 * s, r: 0.48 * s, h: 0.65 * s },
    { y: 1.56 * s, r: 0.36 * s, h: 0.56 * s },
    { y: 1.9 * s, r: 0.24 * s, h: 0.44 * s }
  ];
  tiers.forEach((tr, idx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(tr.r, tr.h, 7),
      new THREE.MeshStandardMaterial({ color: leafColors[idx], roughness: 0.8, flatShading: true })
    );
    cone.position.y = tr.y;
    cone.rotation.y = idx * 0.6;
    cone.castShadow = true;
    g.add(cone);
  });
  return g;
}

function taoKeSachTinHoc3D(x, z) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.5, 0.08), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.75 }));
  frameBack.position.set(0, 1.25, -0.22);
  g.add(frameBack);

  [-0.98, 0.98].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 0.52), woodMat);
    side.position.set(sx, 1.25, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    g.add(side);
  });

  [0.12, 0.85, 1.58, 2.38].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.09, 0.54), woodMat);
    shelf.position.set(0, sy, 0);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    g.add(shelf);
  });

  const bookColors = [0x2563eb, 0x16a34a, 0x7c3aed, 0xf59e0b, 0xec4899, 0x0ea5e9, 0xdc2626];
  [0.18, 0.91, 1.64].forEach((rowY, rIdx) => {
    for (let i = 0; i < 6; i += 1) {
      const bw = 0.14 + (i % 2) * 0.05;
      const bh = 0.42 + ((i + rIdx) % 3) * 0.07;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 0.32),
        new THREE.MeshStandardMaterial({ color: bookColors[(i + rIdx * 2) % bookColors.length], roughness: 0.5 })
      );
      book.position.set(-0.68 + i * 0.25, rowY + bh / 2, 0.04);
      if (i === 5 && rIdx === 1) book.rotation.z = -0.22;
      book.castShadow = true;
      g.add(book);
    }
  });
  return g;
}

function taoTuCupTrungBay3D(x, z) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const cabMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.28 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.25, 0.52), cabMat);
  base.position.set(0, 0.625, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const shelfTop = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.56), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.35 }));
  shelfTop.position.set(0, 1.29, 0);
  g.add(shelfTop);

  // Kính trưng bày phía trên
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.22
  });
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.05, 0.46), glassMat);
  glassBox.position.set(0, 1.86, 0);
  g.add(glassBox);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88, emissive: 0xca8a04, emissiveIntensity: 0.12 });
  // 2 cúp vàng & 1 kỷ niệm chương pha lê
  [-0.52, 0.52].forEach((tx, idx) => {
    const s = idx === 0 ? 1.0 : 0.82;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.12 * s, 0.24 * s), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 }));
    foot.position.set(tx, 1.39 + (0.06 * s - 0.06), 0);
    g.add(foot);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 0.22 * s, 10), goldMat);
    stem.position.set(tx, 1.56, 0);
    g.add(stem);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.09 * s, 0.28 * s, 12), goldMat);
    cup.position.set(tx, 1.78, 0);
    cup.castShadow = true;
    g.add(cup);
  });

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.45 })
  );
  crystal.position.set(0, 1.76, 0);
  g.add(crystal);

  return g;
}

function taoDenThaTranLed3D(x, z, accentColor) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(x, 6.35, z);

  const wireMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.35 });
  [-1.05, 1.05].forEach((wx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), wireMat);
    rod.position.set(wx, 0.48, 0);
    g.add(rod);
  });

  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.09, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 })
  );
  g.add(housing);

  const isDark = document.body.classList.contains("dark-mode");
  const diffMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: isDark ? accentColor : 0xfffbeb,
    emissiveIntensity: isDark ? 1.25 : 0.85
  });
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.04, 0.14), diffMat);
  diffuser.position.y = -0.055;
  g.add(diffuser);
  lab3dState.pendantMats.push({ mat: diffMat, accentColor });

  return g;
}

function capNhatDongHoTreotuong3D(isDark, force) {
  const co = lab3dState.clockObj;
  if (!co) return;
  const now = new Date();
  const sec = now.getSeconds();
  if (!force && sec === lab3dState.lastClockSec) return;
  lab3dState.lastClockSec = sec;

  const ctx = co.canvas.getContext("2d");
  if (!ctx) return;
  const w = co.canvas.width;
  const h = co.canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = w * 0.44;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isDark ? "#38bdf8" : "#334155";
  ctx.lineWidth = 10;
  ctx.stroke();

  // Vạch giờ
  for (let i = 0; i < 12; i += 1) {
    const ang = (i * Math.PI) / 6 - Math.PI / 2;
    const inner = i % 3 === 0 ? r - 24 : r - 16;
    ctx.strokeStyle = isDark ? (i % 3 === 0 ? "#fde047" : "#94a3b8") : "#1e293b";
    ctx.lineWidth = i % 3 === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
    ctx.lineTo(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8));
    ctx.stroke();
  }

  const hr = now.getHours() % 12;
  const min = now.getMinutes();

  // Kim giờ
  const hrAng = ((hr + min / 60) * Math.PI) / 6 - Math.PI / 2;
  ctx.strokeStyle = isDark ? "#f8fafc" : "#0f172a";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hrAng) * (r * 0.5), cy + Math.sin(hrAng) * (r * 0.5));
  ctx.stroke();

  // Kim phút
  const minAng = ((min + sec / 60) * Math.PI) / 30 - Math.PI / 2;
  ctx.strokeStyle = isDark ? "#cbd5e1" : "#334155";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minAng) * (r * 0.72), cy + Math.sin(minAng) * (r * 0.72));
  ctx.stroke();

  // Kim giây
  const secAng = (sec * Math.PI) / 30 - Math.PI / 2;
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(secAng) * 14, cy - Math.sin(secAng) * 14);
  ctx.lineTo(cx + Math.cos(secAng) * (r * 0.8), cy + Math.sin(secAng) * (r * 0.8));
  ctx.stroke();

  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();

  co.tex.needsUpdate = true;
}

function capNhatCuaSoSongDong3D(tSec, isDark, force) {
  const wo = lab3dState.windowObj;
  if (!wo) return;
  if (!force && tSec - lab3dState.lastWindowTick < 0.09) return;
  lab3dState.lastWindowTick = tSec;

  const ctx = wo.canvas.getContext("2d");
  if (!ctx) return;
  const w = wo.canvas.width;
  const h = wo.canvas.height;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (isDark) {
    grad.addColorStop(0, "#020617");
    grad.addColorStop(0.65, "#0f172a");
    grad.addColorStop(1, "#1e3a8a");
  } else {
    grad.addColorStop(0, "#38bdf8");
    grad.addColorStop(0.7, "#bae6fd");
    grad.addColorStop(1, "#e0f2fe");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (isDark) {
    // Sao lấp lánh
    wo.stars.forEach((st) => {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(tSec * st.spd + st.phase));
      ctx.fillStyle = `rgba(248, 250, 252, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    });
    // Trăng lưỡi liềm
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.28, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#08122b";
    ctx.beginPath();
    ctx.arc(w * 0.76, h * 0.24, 21, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mặt trời ấm áp
    ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
    ctx.beginPath();
    ctx.arc(w * 0.25, h * 0.26, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(w * 0.25, h * 0.26, 22, 0, Math.PI * 2);
    ctx.fill();

    // Mây trôi nhẹ
    wo.clouds.forEach((cl) => {
      const cx = ((cl.x + tSec * cl.spd) % (w + 110)) - 55;
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(cx, cl.y, cl.r, 0, Math.PI * 2);
      ctx.arc(cx + cl.r * 0.9, cl.y - 6, cl.r * 0.85, 0, Math.PI * 2);
      ctx.arc(cx + cl.r * 1.7, cl.y + 2, cl.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Khung nan cửa kính chữ thập
  ctx.strokeStyle = isDark ? "#334155" : "#64748b";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  wo.tex.needsUpdate = true;
}

function ganHitBoxVaMetadata(group, spec, boxSize, boxOffsetY, anchorY) {
  const THREE = lab3dState.THREE;
  const hitGeo = new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2]);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const hitBox = new THREE.Mesh(hitGeo, hitMat);
  hitBox.position.y = boxOffsetY;
  group.add(hitBox);

  group.traverse((obj) => {
    if (obj.isMesh) obj.userData.deviceKey = spec.key;
  });

  const ringRadius = Math.max(boxSize[0], boxSize[2]) * 0.46;
  const ringColor = spec.zone === "primary" ? 0x22c55e : (spec.zone === "secondary" ? 0x3b82f6 : 0xa855f7);
  const ringMat = new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(ringRadius, ringRadius + 0.18, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  // Đèn báo trạng thái đã trải nghiệm (vàng -> xanh lá khi đã mở)
  let statusLampMat = null;
  if (spec.lampPos) {
    const isVisited = lab3dState.visitedSet.has(spec.key);
    const lampColor = isVisited ? 0x22c55e : 0xf59e0b;
    statusLampMat = new THREE.MeshStandardMaterial({
      color: lampColor,
      emissive: lampColor,
      emissiveIntensity: isVisited ? 1.05 : 0.7
    });
    const lampStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.075, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    lampStand.position.set(spec.lampPos[0], spec.lampPos[1] - 0.03, spec.lampPos[2]);
    group.add(lampStand);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), statusLampMat);
    lamp.position.set(spec.lampPos[0], spec.lampPos[1] + 0.04, spec.lampPos[2]);
    lamp.userData.deviceKey = spec.key;
    group.add(lamp);
  }

  // Icon nổi cố định (Floating 3D Sprite/Badge) phía trên 10 thiết bị
  let badgeSprite = null;
  let badgeCanvas = null;
  let badgeTex = null;
  let badgeBaseY = anchorY + 0.28;
  if (LAB_DEVICE_ICONS[spec.key]) {
    badgeCanvas = document.createElement("canvas");
    badgeCanvas.width = 128;
    badgeCanvas.height = 128;
    badgeTex = new THREE.CanvasTexture(badgeCanvas);
    badgeTex.colorSpace = THREE.SRGBColorSpace;
    const spriteMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
    badgeSprite = new THREE.Sprite(spriteMat);
    const isWall = spec.key === "converter" || spec.key === "algo" || spec.key === "pixel";
    badgeSprite.position.set(0, isWall ? anchorY + 0.05 : anchorY + 0.34, isWall ? 0.34 : 0);
    badgeBaseY = badgeSprite.position.y;
    badgeSprite.scale.set(0.78, 0.78, 1);
    badgeSprite.renderOrder = 6;
    badgeSprite.userData.deviceKey = spec.key;
    group.add(badgeSprite);
    const zoneHex = spec.zone === "primary" ? "#22c55e" : (spec.zone === "secondary" ? "#3b82f6" : "#a855f7");
    veIconNoi3DCanvas(badgeCanvas.getContext("2d"), 128, 128, LAB_DEVICE_ICONS[spec.key], zoneHex, lab3dState.visitedSet.has(spec.key));
    badgeTex.needsUpdate = true;
  }

  return {
    spec,
    group,
    ringMat,
    statusLampMat,
    anchorY,
    hoverFactor: 0,
    chairPivot: null,
    badgeSprite,
    badgeCanvas,
    badgeTex,
    badgeBaseY
  };
}

function taoThietBiBanPhim(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-10.2, 0, -4.8);
  g.rotation.y = 0.55;

  g.add(taoBanHoc3D(2.1, 1.3, 0.85, 0xf1f5f9, 0x475569, 0x22c55e));
  const chairTyping = taoGheXoayCongThaiHoc3D(0x16a34a, 0, 1.02);
  g.add(chairTyping);

  const kbBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.1, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
  );
  kbBase.position.set(0, 0.96, 0.05);
  kbBase.rotation.x = 0.12;
  kbBase.castShadow = true;
  g.add(kbBase);

  const glowBarMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.85 });
  lab3dState.keyboardGlowMats.push(glowBarMat);
  const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 0.64), glowBarMat);
  glowStrip.position.set(0, 0.91, 0.05);
  glowStrip.rotation.x = 0.12;
  g.add(glowStrip);

  const keyColors = [0x38bdf8, 0x22c55e, 0xf59e0b, 0xa855f7];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      if (row === 3 && col >= 3 && col <= 6) continue;
      const keyMat = new THREE.MeshStandardMaterial({
        color: keyColors[Math.floor(col / 3) % keyColors.length],
        emissive: keyColors[Math.floor(col / 3) % keyColors.length],
        emissiveIntensity: 0.28,
        roughness: 0.3
      });
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.1), keyMat);
      key.position.set(-0.58 + col * 0.128, 1.03 - row * 0.014, -0.14 + row * 0.125);
      key.rotation.x = 0.12;
      g.add(key);
    }
  }
  const spaceKey = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.055, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.3 })
  );
  spaceKey.position.set(0, 0.99, 0.23);
  spaceKey.rotation.x = 0.12;
  g.add(spaceKey);

  const item = ganHitBoxVaMetadata(g, spec, [2.2, 1.4, 1.5], 0.7, 1.75);
  item.chairPivot = chairTyping;
  return item;
}

function taoThietBiChuot(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-10.2, 0, -0.4);
  g.rotation.y = 0.55;

  g.add(taoBanHoc3D(1.9, 1.25, 0.85, 0xf1f5f9, 0x475569, 0x10b981));
  const chairMouse = taoGheXoayCongThaiHoc3D(0x059669, 0, 0.98);
  g.add(chairMouse);

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.03, 0.88),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 })
  );
  pad.position.set(0, 0.915, 0);
  g.add(pad);

  const mouseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.16, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
  );
  mouseBody.position.set(0.18, 1.0, 0.08);
  mouseBody.castShadow = true;
  g.add(mouseBody);

  const leftBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.04, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35 })
  );
  leftBtn.position.set(0.09, 1.08, -0.06);
  g.add(leftBtn);

  const rightBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.04, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7c3aed, emissiveIntensity: 0.35 })
  );
  rightBtn.position.set(0.27, 1.08, -0.06);
  g.add(rightBtn);

  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfde047, emissiveIntensity: 0.7 })
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0.18, 1.1, -0.08);
  g.add(wheel);

  const targetDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.025, 24),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.25 })
  );
  targetDisc.position.set(-0.34, 0.94, -0.14);
  g.add(targetDisc);

  const item = ganHitBoxVaMetadata(g, spec, [2.0, 1.4, 1.4], 0.7, 1.75);
  item.chairPivot = chairMouse;
  return item;
}

function taoThietBiCayThuMuc(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-10.2, 0, 4.0);
  g.rotation.y = 0.4;

  g.add(taoBanHoc3D(2.0, 1.25, 0.85, 0xe2e8f0, 0x334155, 0x22c55e));
  const chairExplorer = taoGheXoayCongThaiHoc3D(0x10b981, -0.22, 1.0);
  g.add(chairExplorer);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.35, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  stand.position.set(-0.2, 1.08, -0.18);
  g.add(stand);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.78, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
  );
  frame.position.set(-0.2, 1.56, -0.16);
  frame.castShadow = true;
  g.add(frame);

  const folderTex = veManHinhFolderTexture();
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.68),
    new THREE.MeshStandardMaterial({ map: folderTex, emissive: 0xffffff, emissiveMap: folderTex, emissiveIntensity: 0.5 })
  );
  screen.position.set(-0.2, 1.56, -0.115);
  g.add(screen);

  const pcTower = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.68, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  pcTower.position.set(0.66, 1.24, -0.05);
  pcTower.castShadow = true;
  g.add(pcTower);

  const pcLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 })
  );
  pcLed.position.set(0.66, 1.46, 0.24);
  g.add(pcLed);

  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.45, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.3 })
  );
  cabinet.position.set(1.42, 0.725, -0.1);
  cabinet.castShadow = true;
  g.add(cabinet);

  [0x38bdf8, 0xfbbf24, 0x34d399].forEach((col, i) => {
    const drawer = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.34, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35 })
    );
    drawer.position.set(1.42, 1.15 - i * 0.4, 0.27);
    g.add(drawer);

    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.12),
      new THREE.MeshStandardMaterial({ color: col })
    );
    tab.position.set(1.32 + (i % 2) * 0.16, 1.28 - i * 0.4, 0.24);
    g.add(tab);
  });

  const item = ganHitBoxVaMetadata(g, spec, [2.7, 2.0, 1.4], 1.0, 2.25);
  item.chairPivot = chairExplorer;
  return item;
}

function taoThietBiMeCung(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-7.0, 0, 6.0);
  g.rotation.y = 0.25;

  g.add(taoBanHoc3D(1.85, 1.85, 0.86, 0xdcfce7, 0x15803d));

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.08, 1.56),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  board.position.y = 0.94;
  board.castShadow = true;
  g.add(board);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.25 });
  const walls = [
    [-0.3, 1.05, -0.3, 0.65, 0.16, 0.1],
    [0.32, 1.05, 0.05, 0.1, 0.16, 0.72],
    [-0.18, 1.05, 0.36, 0.7, 0.16, 0.1]
  ];
  walls.forEach(([wx, wy, wz, ww, wh, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), wallMat);
    wall.position.set(wx, wy, wz);
    wall.castShadow = true;
    g.add(wall);
  });

  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
  );
  flagPole.position.set(0.55, 1.18, -0.55);
  g.add(flagPole);

  const flagStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
  );
  flagStar.position.set(0.55, 1.42, -0.55);
  g.add(flagStar);

  const robot = new THREE.Group();
  robot.position.set(-0.48, 1.06, 0.48);
  const rBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.22, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
  );
  rBody.castShadow = true;
  robot.add(rBody);

  const rVisor = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.07, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfde047, emissiveIntensity: 0.85 })
  );
  rVisor.position.set(0, 0.03, 0.12);
  robot.add(rVisor);

  const rAnt = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 0.9 })
  );
  rAnt.position.set(0, 0.18, 0);
  robot.add(rAnt);

  g.add(robot);
  lab3dState.mazeRobot = robot;

  return ganHitBoxVaMetadata(g, spec, [1.95, 1.6, 1.95], 0.85, 1.9);
}

function taoThietBiHeDem(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-5.6, 3.35, -9.65);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 1.55, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
  );
  frame.castShadow = true;
  g.add(frame);

  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  lab3dState.binaryScreen = { canvas: c, ctx, tex };

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.25),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.65 })
  );
  face.position.z = 0.095;
  g.add(face);

  for (let i = 0; i < 6; i += 1) {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: i % 2 === 0 ? 1.0 : 0.12
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), bulbMat);
    bulb.position.set(-0.9 + i * 0.36, -0.68, 0.12);
    g.add(bulb);
    lab3dState.binaryBulbs.push(bulbMat);
  }
  capNhatBangLedNhiPhanDong(0);

  return ganHitBoxVaMetadata(g, spec, [2.85, 1.75, 0.55], 0, 1.15);
}

function taoThietBiThuatToan(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(5.6, 3.35, -9.65);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 1.55, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
  );
  frame.castShadow = true;
  g.add(frame);

  const backing = new THREE.Mesh(
    new THREE.PlaneGeometry(2.52, 1.32),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x1d4ed8, emissiveIntensity: 0.25 })
  );
  backing.position.z = 0.095;
  g.add(backing);

  const barColors = [0x38bdf8, 0x60a5fa, 0x818cf8, 0xa855f7, 0xf59e0b, 0x22c55e, 0xec4899];
  const baseHeights = [0.38, 0.85, 0.52, 1.08, 0.64, 0.94, 0.44];
  for (let i = 0; i < 7; i += 1) {
    const h = baseHeights[i];
    const barMat = new THREE.MeshStandardMaterial({
      color: barColors[i],
      emissive: barColors[i],
      emissiveIntensity: 0.48
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, 0.12), barMat);
    bar.scale.y = h;
    bar.position.set(-0.96 + i * 0.32, -0.56 + h / 2, 0.15);
    g.add(bar);
    lab3dState.algoBars.push({ mesh: bar, mat: barMat, height: h, slot: i });
  }

  return ganHitBoxVaMetadata(g, spec, [2.85, 1.75, 0.55], 0, 1.15);
}

function taoThietBiBangTinh(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-2.0, 0, -4.8);
  g.rotation.y = 0.1;

  g.add(taoBanHoc3D(2.05, 1.28, 0.86, 0xeff6ff, 0x1d4ed8, 0x3b82f6));
  const chairSheet = taoGheXoayCongThaiHoc3D(0x2563eb, 0, 1.02);
  g.add(chairSheet);

  const lapBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.05, 0.66),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.4 })
  );
  lapBase.position.set(0, 0.935, 0.08);
  lapBase.castShadow = true;
  g.add(lapBase);

  const lapPivot = new THREE.Group();
  lapPivot.position.set(0, 0.95, -0.24);
  lapPivot.rotation.x = -0.32;

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.66, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.4 })
  );
  lid.position.y = 0.33;
  lid.castShadow = true;
  lapPivot.add(lid);

  const sheetTex = veManHinhBangTinhTexture();
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.58),
    new THREE.MeshStandardMaterial({ map: sheetTex, emissive: 0xffffff, emissiveMap: sheetTex, emissiveIntensity: 0.45 })
  );
  screen.position.set(0, 0.33, 0.025);
  lapPivot.add(screen);
  g.add(lapPivot);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.085, 0.2, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  );
  mug.position.set(0.72, 1.0, 0.14);
  mug.castShadow = true;
  g.add(mug);

  const item = ganHitBoxVaMetadata(g, spec, [2.1, 1.7, 1.4], 0.85, 1.95);
  item.chairPivot = chairSheet;
  return item;
}

function taoThietBiCongLogic3D(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(8.2, 0, 1.4);
  g.rotation.y = -0.5;

  g.add(taoBanHoc3D(1.7, 1.15, 0.86, 0x1e293b, 0x7c3aed, 0x22c55e));

  // Bo mạch PCB xanh lá
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.04, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45, metalness: 0.2 })
  );
  pcb.position.set(0, 0.92, 0.02);
  pcb.castShadow = true;
  g.add(pcb);

  // Chip IC cổng logic
  const ic = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.09, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 })
  );
  ic.position.set(0, 0.985, 0.02);
  g.add(ic);

  // Đường mạch sáng
  const traceMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.7 });
  lab3dState.keyboardGlowMats.push(traceMat);
  const trace = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.015, 0.05), traceMat);
  trace.position.set(0, 0.945, 0.02);
  g.add(trace);

  // 2 bóng đèn LED đầu ra (xanh / đỏ nhấp nháy)
  if (!Array.isArray(lab3dState.logicLedMats)) lab3dState.logicLedMats = [];
  [{ x: -0.38, col: 0x22c55e }, { x: 0.38, col: 0xef4444 }].forEach((ld) => {
    const mat = new THREE.MeshStandardMaterial({ color: ld.col, emissive: ld.col, emissiveIntensity: 1.0 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), mat);
    bulb.position.set(ld.x, 1.04, -0.14);
    g.add(bulb);
    lab3dState.logicLedMats.push({ mat });
  });

  // Bảng nhãn nhỏ nghiêng phía sau bàn
  const boardTex = taoCanvasTexture(256, 110, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#a855f7";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AND · OR · XOR", w / 2, 48);
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 22px monospace";
    ctx.fillText("A=1, B=1 → 1", w / 2, 84);
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.41),
    new THREE.MeshStandardMaterial({ map: boardTex, emissive: 0xffffff, emissiveMap: boardTex, emissiveIntensity: 0.42 })
  );
  sign.position.set(0, 1.24, -0.38);
  sign.rotation.x = -0.18;
  g.add(sign);

  return ganHitBoxVaMetadata(g, spec, [1.75, 1.65, 1.25], 0.8, 1.9);
}

function taoThietBiPhimTat3D(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-6.8, 0, -2.0);
  g.rotation.y = 0.4;

  g.add(taoBanHoc3D(1.55, 1.05, 0.86, 0xeff6ff, 0x0284c7, 0x38bdf8));

  const keys = [
    { txt: "Ctrl", x: -0.36, w: 0.5, col: "#2563eb" },
    { txt: "Z", x: 0.14, w: 0.34, col: "#7c3aed" },
    { txt: "C", x: 0.52, w: 0.34, col: "#0ea5e9" }
  ];
  keys.forEach((k) => {
    const tex = taoCanvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = k.col;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = "#ffffff";
      ctx.font = k.txt.length > 1 ? "bold 40px sans-serif" : "bold 62px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(k.txt, w / 2, h / 2);
    });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.4 });
    const topMat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 });
    lab3dState.keyboardGlowMats.push(capMat);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(k.w, 0.18, 0.38),
      [capMat, capMat, topMat, capMat, capMat, capMat]
    );
    cap.position.set(k.x, 1.04, 0);
    cap.castShadow = true;
    g.add(cap);
  });

  // Dấu "+" phát sáng nhỏ trên không
  const badgeTex = taoCanvasTexture(220, 72, (ctx, w, h) => {
    ctx.fillStyle = "rgba(15,23,42,0.9)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Ctrl + Z / C", w / 2, h / 2);
  });
  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.31),
    new THREE.MeshStandardMaterial({ map: badgeTex, emissive: 0xffffff, emissiveMap: badgeTex, emissiveIntensity: 0.5 })
  );
  badge.position.set(0, 1.38, -0.25);
  g.add(badge);

  return ganHitBoxVaMetadata(g, spec, [1.6, 1.65, 1.15], 0.8, 1.9);
}

function taoThietBiSoDoTuDuy3D(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(2.6, 0, -4.8);
  g.rotation.y = -0.15;

  // Bệ đứng kim loại hiện đại
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.12, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.45 })
  );
  base.position.y = 0.06;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.55 });
  [-0.56, 0.56].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 0.09), standMat);
    leg.position.set(sx, 0.72, -0.05);
    leg.castShadow = true;
    g.add(leg);
  });

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.96, 1.24, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.55 })
  );
  frame.position.set(0, 1.68, 0);
  frame.castShadow = true;
  g.add(frame);

  const screenTex = taoCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    // Đường cong nhánh sơ đồ tư duy 2 bên
    const cx = w / 2, cy = h / 2 + 12;
    const branches = [
      { tx: 96, ty: 88, col: "#2563eb", lbl: "Khái niệm" },
      { tx: 96, ty: 172, col: "#16a34a", lbl: "Cấu tạo" },
      { tx: 96, ty: 256, col: "#9333ea", lbl: "Ví dụ" },
      { tx: 416, ty: 88, col: "#ea580c", lbl: "Lợi ích" },
      { tx: 416, ty: 172, col: "#0891b2", lbl: "Ứng dụng" },
      { tx: 416, ty: 256, col: "#db2777", lbl: "Lưu ý" }
    ];
    branches.forEach((b) => {
      ctx.strokeStyle = b.col;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo((cx + b.tx) / 2, cy, (cx + b.tx) / 2, b.ty, b.tx, b.ty);
      ctx.stroke();
      ctx.fillStyle = b.col;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(b.tx - 58, b.ty - 22, 116, 44, 14) : ctx.rect(b.tx - 58, b.ty - 22, 116, 44); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 18px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.lbl, b.tx, b.ty);
    });
    const grad = ctx.createLinearGradient(cx - 72, cy - 30, cx + 72, cy + 30);
    grad.addColorStop(0, "#2563eb");
    grad.addColorStop(1, "#a855f7");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - 72, cy - 32, 144, 64, 18) : ctx.rect(cx - 72, cy - 32, 144, 64); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 22px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🧠 AI MAP", cx, cy);
  });
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(1.82, 1.1),
    new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.6 })
  );
  scr.position.set(0, 1.68, 0.056);
  g.add(scr);

  const ledStripMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 });
  lab3dState.deskLedMats.push(ledStripMat);
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.74), ledStripMat);
  ledStrip.position.y = 0.13;
  g.add(ledStrip);

  return ganHitBoxVaMetadata(g, spec, [2.05, 2.35, 0.85], 1.35, 2.65);
}

function taoThietBiLapTrinh(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(7.6, 0, -4.6);
  g.rotation.y = -0.45;

  g.add(taoBanHoc3D(2.5, 1.32, 0.86, 0x1e293b, 0x7c3aed, 0xa855f7));
  const chairCode = taoGheXoayCongThaiHoc3D(0x7c3aed, 0, 1.06);
  g.add(chairCode);

  const deskLedMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 0.9 });
  const deskLed = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.03, 1.34), deskLedMat);
  deskLed.position.y = 0.84;
  g.add(deskLed);

  [-0.58, 0.58].forEach((mx, idx) => {
    const monGroup = new THREE.Group();
    monGroup.position.set(mx, 1.48, -0.22);
    monGroup.rotation.y = idx === 0 ? 0.24 : -0.24;

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.35, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    stand.position.y = -0.44;
    monGroup.add(stand);

    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.72, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
    );
    bezel.castShadow = true;
    monGroup.add(bezel);

    const tex = veManHinhCodeTexture(idx === 0 ? "python" : "html");
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 0.64),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.62 })
    );
    scr.position.z = 0.034;
    monGroup.add(scr);
    g.add(monGroup);
  });

  const miniKb = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.04, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x312e81, emissive: 0x6366f1, emissiveIntensity: 0.35 })
  );
  miniKb.position.set(0, 0.93, 0.28);
  g.add(miniKb);

  const item = ganHitBoxVaMetadata(g, spec, [2.6, 2.0, 1.5], 1.0, 2.15);
  item.chairPivot = chairCode;
  return item;
}

function taoThietBiServerSql(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(11.2, 0, -4.8);
  g.rotation.y = -0.4;

  const rack = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 3.15, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 })
  );
  rack.position.y = 1.58;
  rack.castShadow = true;
  rack.receiveShadow = true;
  g.add(rack);

  const glassDoor = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 2.85),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, roughness: 0.1 })
  );
  glassDoor.position.set(0, 1.58, 0.585);
  g.add(glassDoor);

  for (let i = 0; i < 6; i += 1) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.34, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    blade.position.set(0, 2.68 - i * 0.44, 0.55);
    g.add(blade);

    [0x22c55e, 0x38bdf8, 0xa855f7].forEach((c, lIdx) => {
      const ledMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), ledMat);
      led.position.set(-0.38 + lIdx * 0.16, 2.68 - i * 0.44, 0.575);
      g.add(led);
      lab3dState.serverLeds.push({ mat: ledMat, phase: i * 1.1 + lIdx * 1.7 });
    });
  }

  return ganHitBoxVaMetadata(g, spec, [1.55, 3.25, 1.35], 1.62, 3.45);
}

function taoThietBiPixelArt(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(13.62, 3.2, 1.8);
  g.rotation.y = -Math.PI / 2;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.2, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35 })
  );
  frame.castShadow = true;
  g.add(frame);

  const sprite = [
    "00111100",
    "01111110",
    "11211211",
    "11111111",
    "11311311",
    "11133111",
    "01111110",
    "00100100"
  ];
  const palette = {
    "0": 0x0f172a,
    "1": 0xa855f7,
    "2": 0x38bdf8,
    "3": 0xfde047
  };
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const code = sprite[r][c];
      const baseHex = palette[code] || 0x0f172a;
      const mat = new THREE.MeshStandardMaterial({
        color: baseHex,
        emissive: code === "0" ? 0x000000 : baseHex,
        emissiveIntensity: code === "0" ? 0 : 0.65
      });
      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(0.21, 0.21, code === "0" ? 0.04 : 0.1),
        mat
      );
      cell.position.set(-0.82 + c * 0.235, 0.82 - r * 0.235, 0.1);
      g.add(cell);
      lab3dState.pixelCubes.push({ mat, code, baseHex, r, c });
    }
  }

  return ganHitBoxVaMetadata(g, spec, [2.3, 2.3, 0.55], 0, 1.45);
}

/* --- Bục giảng Trợ lý Thầy Điền & Cửa kính sang Trò chơi --- */
function taoBucTroLy3D(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-4.2, 0, 6.8);

  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 1.05, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.4 })
  );
  podium.position.y = 0.525;
  podium.castShadow = true;
  podium.receiveShadow = true;
  g.add(podium);

  const signTex = veBienKhuVucTexture("#6366f1", "#a855f7", "👨‍🏫", "TRỢ LÝ THẦY ĐIỀN");
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.34),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.35 })
  );
  sign.position.set(0, 0.72, -0.398);
  sign.rotation.y = Math.PI;
  g.add(sign);

  const signFront = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.34),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.35 })
  );
  signFront.position.set(0, 0.72, 0.398);
  g.add(signFront);

  // Robot Trợ lý đứng cạnh / sau bục
  const bot = new THREE.Group();
  bot.position.set(0, 1.25, 0);
  const botBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.48, 16),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3 })
  );
  botBody.castShadow = true;
  bot.add(botBody);

  const botHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.35 })
  );
  botHead.position.y = 0.42;
  botHead.castShadow = true;
  bot.add(botHead);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.1, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
  );
  visor.position.set(0, 0.43, -0.2);
  bot.add(visor);

  const visorFront = visor.clone();
  visorFront.position.z = 0.2;
  bot.add(visorFront);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.05, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  cap.position.y = 0.65;
  bot.add(cap);

  g.add(bot);
  lab3dState.assistantRobot = bot;

  return ganHitBoxVaMetadata(g, spec, [1.55, 2.25, 1.15], 1.1, 2.25);
}

function taoCuaKinhTroChoi3D(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(13.76, 0, 7.2);
  g.rotation.y = -Math.PI / 2;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.5 });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.22), frameMat);
  topBar.position.y = 3.05;
  g.add(topBar);

  [-0.86, 0.86].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.22), frameMat);
    post.position.set(px, 1.55, 0);
    post.castShadow = true;
    g.add(post);
  });

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 2.9),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.36,
      roughness: 0.1
    })
  );
  glass.position.set(0, 1.5, 0.02);
  g.add(glass);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.48, 10),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
  );
  handle.position.set(-0.62, 1.35, 0.08);
  g.add(handle);

  const doorSignTex = veBienKhuVucTexture("#7c3aed", "#ec4899", "🎮", "TRÒ CHƠI 2D");
  const doorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.56),
    new THREE.MeshStandardMaterial({ map: doorSignTex, emissive: 0xffffff, emissiveMap: doorSignTex, emissiveIntensity: 0.5 })
  );
  doorSign.position.set(0, 3.45, 0.06);
  g.add(doorSign);

  return ganHitBoxVaMetadata(g, spec, [2.1, 3.7, 0.7], 1.8, 3.8);
}

/* --- Nhân vật học sinh 3D cho Walk Mode --- */
function dungMoHinhSkinNhanVat3D(skinKey) {
  const THREE = lab3dState.THREE;
  const holder = lab3dState.player.avatarHolder;
  if (!THREE || !holder) return;

  while (holder.children.length > 0) {
    holder.remove(holder.children[0]);
  }

  const palette = {
    student: { leg: 0x1e293b, torso: 0x2563eb, arm: 0x3b82f6, pack: 0xf59e0b, head: 0xfde68a, hat: 0x7c3aed },
    robot: { leg: 0x475569, torso: 0x0ea5e9, arm: 0x38bdf8, pack: 0x1e293b, head: 0xcbd5e1, hat: 0x0284c7 },
    astronaut: { leg: 0xe2e8f0, torso: 0xf8fafc, arm: 0xf1f5f9, pack: 0x94a3b8, head: 0xf59e0b, hat: 0xe0f2fe },
    detective: { leg: 0x451a03, torso: 0x78350f, arm: 0x92400e, pack: 0xd97706, head: 0xfde68a, hat: 0x451a03 }
  }[skinKey] || { leg: 0x1e293b, torso: 0x2563eb, arm: 0x3b82f6, pack: 0xf59e0b, head: 0xfde68a, hat: 0x7c3aed };

  const legMat = new THREE.MeshStandardMaterial({ color: palette.leg, roughness: 0.5 });
  const armMat = new THREE.MeshStandardMaterial({ color: palette.arm, roughness: 0.45 });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.16), legMat);
  legL.position.set(-0.11, 0.21, 0);
  legL.castShadow = true;
  holder.add(legL);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.16), legMat);
  legR.position.set(0.11, 0.21, 0);
  legR.castShadow = true;
  holder.add(legR);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.5, 0.26),
    new THREE.MeshStandardMaterial({ color: palette.torso, roughness: 0.42 })
  );
  torso.position.y = 0.68;
  torso.castShadow = true;
  holder.add(torso);

  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.16),
    new THREE.MeshStandardMaterial({ color: palette.pack, roughness: 0.45 })
  );
  backpack.position.set(0, 0.68, -0.18);
  backpack.castShadow = true;
  holder.add(backpack);

  if (skinKey === "detective") {
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.28, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
    );
    tie.position.set(0, 0.72, 0.14);
    holder.add(tie);
  }

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), armMat);
  armL.position.set(-0.29, 0.68, 0);
  armL.castShadow = true;
  holder.add(armL);

  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), armMat);
  armR.position.set(0.29, 0.68, 0);
  armR.castShadow = true;
  holder.add(armR);

  const headPivot = new THREE.Group();
  headPivot.position.y = 1.15;
  holder.add(headPivot);

  if (skinKey === "robot") {
    const rHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.34, 0.34),
      new THREE.MeshStandardMaterial({ color: palette.head, roughness: 0.28, metalness: 0.55 })
    );
    rHead.castShadow = true;
    headPivot.add(rHead);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.95 })
    );
    visor.position.set(0, 0.02, 0.17);
    headPivot.add(visor);
    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 })
    );
    ant.position.y = 0.26;
    headPivot.add(ant);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 1.0 })
    );
    bulb.position.y = 0.37;
    headPivot.add(bulb);
  } else if (skinKey === "astronaut") {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.15 })
    );
    helmet.castShadow = true;
    headPivot.add(helmet);
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.28, roughness: 0.12, metalness: 0.65 })
    );
    glass.position.set(0, 0.01, 0.11);
    headPivot.add(glass);
  } else if (skinKey === "detective") {
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({ color: palette.head, roughness: 0.45 })
    );
    head.castShadow = true;
    headPivot.add(head);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: palette.hat, roughness: 0.55 })
    );
    brim.position.y = 0.15;
    headPivot.add(brim);
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: palette.hat, roughness: 0.55 })
    );
    crown.position.y = 0.25;
    headPivot.add(crown);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.218, 0.225, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
    );
    band.position.y = 0.185;
    headPivot.add(band);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.08, 0.08].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
      eye.position.set(ex, 0.0, 0.2);
      headPivot.add(eye);
    });
  } else {
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({ color: palette.head, roughness: 0.45 })
    );
    head.castShadow = true;
    headPivot.add(head);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: palette.hat, roughness: 0.4 })
    );
    cap.position.y = 0.15;
    headPivot.add(cap);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.08, 0.08].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
      eye.position.set(ex, 0.0, 0.2);
      headPivot.add(eye);
    });
  }

  lab3dState.player.headPivot = headPivot;
  lab3dState.player.armL = armL;
  lab3dState.player.armR = armR;
  lab3dState.player.legL = legL;
  lab3dState.player.legR = legR;
}

function taoNhanVatHocSinh3D() {
  const THREE = lab3dState.THREE;
  const root = new THREE.Group();
  root.position.set(lab3dState.player.x, 0, lab3dState.player.z);
  root.rotation.y = lab3dState.player.rotY;
  root.visible = false;

  const holder = new THREE.Group();
  root.add(holder);

  lab3dState.player.group = root;
  lab3dState.player.avatarHolder = holder;
  lab3dState.scene.add(root);
  dungMoHinhSkinNhanVat3D(lab3dState.player.skin || "student");

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.26, 0.42, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.05;
  marker.visible = false;
  lab3dState.scene.add(marker);
  lab3dState.walkMarker = marker;
}

/* --- Dựng toàn bộ căn phòng Diorama 3D --- */
function xayDungCanhPhongLab3D() {
  const THREE = lab3dState.THREE;
  const scene = lab3dState.scene;
  const isDark = document.body.classList.contains("dark-mode");

  const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, isDark ? 0.48 : 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(isDark ? 0x93c5fd : 0xfff7ed, isDark ? 0.78 : 1.35);
  sun.position.set(-8, 17, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 48;
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const ptLeft = new THREE.PointLight(0x22c55e, isDark ? 2.6 : 0.35, 18);
  ptLeft.position.set(-9.5, 5.2, -0.5);
  scene.add(ptLeft);

  const ptMid = new THREE.PointLight(0x38bdf8, isDark ? 2.6 : 0.35, 18);
  ptMid.position.set(0, 5.4, -3.5);
  scene.add(ptMid);

  const ptRight = new THREE.PointLight(0xa855f7, isDark ? 2.9 : 0.35, 18);
  ptRight.position.set(9.5, 5.2, -0.5);
  scene.add(ptRight);

  const floorTexLight = veSanGoTexture(false);
  const floorTexDark = veSanGoTexture(true);
  [floorTexLight, floorTexDark].forEach((tx) => {
    tx.wrapS = THREE.RepeatWrapping;
    tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(3, 2);
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: isDark ? floorTexDark : floorTexLight,
    roughness: isDark ? 0.45 : 0.75
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 20), floorMat);
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);
  lab3dState.floorMesh = floor;

  // 3 nhóm tường thông minh tự ẩn (Auto-Cutaway Walls) khi xoay camera ra sau tường
  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  scene.add(backWallGroup);
  scene.add(leftWallGroup);
  scene.add(rightWallGroup);
  lab3dState.wallGroups = { backWallGroup, leftWallGroup, rightWallGroup };

  const wallMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x1e293b : 0xf8fafc,
    roughness: 0.85
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(28.4, 7.2, 0.35), wallMat);
  backWall.position.set(0, 3.4, -10.0);
  backWall.receiveShadow = true;
  backWallGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.2, 20.2), wallMat);
  leftWall.position.set(-14.0, 3.4, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.2, 20.2), wallMat);
  rightWall.position.set(14.0, 3.4, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  const winFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.6, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.3 })
  );
  winFrame.position.set(-13.82, 4.0, 4.2);
  leftWallGroup.add(winFrame);

  const winCanvas = document.createElement("canvas");
  winCanvas.width = 256;
  winCanvas.height = 256;
  const winTex = new THREE.CanvasTexture(winCanvas);
  winTex.colorSpace = THREE.SRGBColorSpace;
  const winGlassMat = new THREE.MeshStandardMaterial({
    map: winTex,
    emissive: 0xffffff,
    emissiveMap: winTex,
    emissiveIntensity: isDark ? 0.85 : 0.9,
    roughness: 0.08,
    metalness: 0.15
  });
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 2.9), winGlassMat);
  winGlass.position.set(-13.82, 4.0, 4.2);
  leftWallGroup.add(winGlass);

  lab3dState.windowObj = {
    canvas: winCanvas,
    tex: winTex,
    clouds: [
      { x: 20, y: 68, r: 22, spd: 12 },
      { x: 145, y: 128, r: 18, spd: 9 },
      { x: 230, y: 82, r: 15, spd: 14 }
    ],
    stars: Array.from({ length: 24 }, (_, idx) => ({
      x: 18 + ((idx * 53) % 220),
      y: 16 + ((idx * 37) % 190),
      r: idx % 4 === 0 ? 2.4 : 1.5,
      spd: 1.8 + (idx % 5) * 0.5,
      phase: idx * 0.7
    }))
  };
  capNhatCuaSoSongDong3D(0, isDark, true);

  // Vệt nắng nghiêng dịu chiếu xuống sàn (chỉ hiện Ban ngày + Đồ họa Cao)
  const sunBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 3.8),
    new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  sunBeam.rotation.x = -Math.PI / 2;
  sunBeam.rotation.z = -0.18;
  sunBeam.position.set(-11.0, 0.04, 4.3);
  sunBeam.visible = !isDark && lab3dState.quality === "high";
  leftWallGroup.add(sunBeam);
  lab3dState.sunBeam = sunBeam;

  // Dải LED neon chân tường (sau, trái, phải) gắn vào từng nhóm tường
  const baseBackMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x6366f1,
    emissiveIntensity: isDark ? 1.05 : 0.12
  });
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(27.7, 0.08, 0.08), baseBackMat);
  baseBack.position.set(0, 0.04, -9.8);
  backWallGroup.add(baseBack);

  const baseLeftMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: isDark ? 0.95 : 0.1
  });
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 19.6), baseLeftMat);
  baseLeft.position.set(-13.8, 0.04, 0);
  leftWallGroup.add(baseLeft);

  const baseRightMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0xa855f7,
    emissiveIntensity: isDark ? 0.95 : 0.1
  });
  const baseRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 19.6), baseRightMat);
  baseRight.position.set(13.8, 0.04, 0);
  rightWallGroup.add(baseRight);
  lab3dState.baseboardMats = [baseBackMat, baseLeftMat, baseRightMat];
  const baseboardMat = baseBackMat;

  // Đồng hồ treo tường 3D thời gian thực (tường hậu góc phải)
  const clockCanvas = document.createElement("canvas");
  clockCanvas.width = 256;
  clockCanvas.height = 256;
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.64, 0.09, 28),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.25 })
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(9.2, 5.2, -9.78);
  clockRim.castShadow = true;
  backWallGroup.add(clockRim);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 28),
    new THREE.MeshStandardMaterial({ map: clockTex, emissive: 0xffffff, emissiveMap: clockTex, emissiveIntensity: 0.22 })
  );
  clockFace.position.set(9.2, 5.2, -9.725);
  backWallGroup.add(clockFace);
  lab3dState.clockObj = { canvas: clockCanvas, tex: clockTex };
  capNhatDongHoTreotuong3D(isDark, true);

  // Nội thất phòng học Low-Poly: 3 chậu cây xanh, kệ sách Tin học, tủ cúp trưng bày, 3 đèn thả trần LED
  scene.add(taoCayXanhLowPoly3D(-12.75, -8.5, 1.15));
  scene.add(taoCayXanhLowPoly3D(-12.75, 8.2, 1.05));
  scene.add(taoCayXanhLowPoly3D(12.65, -1.6, 1.08));

  const bookshelf = taoKeSachTinHoc3D(-13.35, -6.5);
  bookshelf.rotation.y = Math.PI / 2;
  leftWallGroup.add(bookshelf);

  backWallGroup.add(taoTuCupTrungBay3D(11.8, -9.45));

  scene.add(taoDenThaTranLed3D(-9.5, -1.0, 0x22c55e));
  scene.add(taoDenThaTranLed3D(0, -4.5, 0x38bdf8));
  scene.add(taoDenThaTranLed3D(9.5, -1.0, 0xa855f7));

  const centerCorniceMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x38bdf8 : 0xdbeafe,
    emissive: isDark ? 0x38bdf8 : 0x60a5fa,
    emissiveIntensity: isDark ? 0.9 : 0.08
  });
  [-2.65, 2.65].forEach((cx) => {
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.1), centerCorniceMat);
    sconce.position.set(cx, 6.22, -9.78);
    backWallGroup.add(sconce);
  });
  lab3dState.pendantMats.push({ mat: centerCorniceMat, accentColor: 0x38bdf8 });

  // 3 thảm khu vực thoáng rộng + lối đi chữ thập ~4,5m
  const rugs = [
    { x: -9.8, z: 0.0, w: 6.8, d: 17.2, color: 0x22c55e },
    { x: 0.0, z: -4.8, w: 9.2, d: 8.2, color: 0x3b82f6 },
    { x: 9.8, z: 0.0, w: 6.8, d: 17.2, color: 0xa855f7 }
  ];
  rugs.forEach((rg) => {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(rg.w, 0.025, rg.d),
      new THREE.MeshStandardMaterial({
        color: rg.color,
        transparent: true,
        opacity: isDark ? 0.2 : 0.14,
        roughness: 0.9
      })
    );
    rug.position.set(rg.x, 0.015, rg.z);
    rug.receiveShadow = true;
    scene.add(rug);
  });

  // Đảo tròn trung tâm cho Thùng máy PC kính 3D
  const pcIslandRug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.65, 0.04, 40),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: isDark ? 0.22 : 0.16,
      roughness: 0.85
    })
  );
  pcIslandRug.position.set(0, 0.02, 1.8);
  pcIslandRug.receiveShadow = true;
  scene.add(pcIslandRug);

  const signSpecs = [
    { grp: leftWallGroup, pos: [-13.76, 5.8, -0.5], rotY: Math.PI / 2, tex: veBienKhuVucTexture("#16a34a", "#059669", "🟢", "GÓC TIỂU HỌC") },
    { grp: backWallGroup, pos: [0, 6.22, -9.76], rotY: 0, tex: veBienKhuVucTexture("#2563eb", "#0284c7", "🔵", "GÓC THCS") },
    { grp: rightWallGroup, pos: [13.76, 5.8, -0.5], rotY: -Math.PI / 2, tex: veBienKhuVucTexture("#7c3aed", "#a855f7", "🟣", "GÓC THPT") }
  ];
  signSpecs.forEach((sg) => {
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 1.02),
      new THREE.MeshStandardMaterial({ map: sg.tex, emissive: 0xffffff, emissiveMap: sg.tex, emissiveIntensity: 0.25 })
    );
    board.position.set(sg.pos[0], sg.pos[1], sg.pos[2]);
    board.rotation.y = sg.rotY;
    sg.grp.add(board);
  });

  lab3dState.themeElements = {
    hemi, sun, ptLeft, ptMid, ptRight,
    floorMat, floorTexLight, floorTexDark,
    wallMat, winGlassMat, baseboardMat
  };

  const builders = {
    typing: taoThietBiBanPhim,
    mouse: taoThietBiChuot,
    explorer: taoThietBiCayThuMuc,
    maze: taoThietBiMeCung,
    converter: taoThietBiHeDem,
    algo: taoThietBiThuatToan,
    sheet: taoThietBiBangTinh,
    playground: taoThietBiLapTrinh,
    sql: taoThietBiServerSql,
    pixel: taoThietBiPixelArt,
    logic: taoThietBiCongLogic3D,
    shortcuts: taoThietBiPhimTat3D,
    mindmap: taoThietBiSoDoTuDuy3D
  };

  const wallDeviceMap = {
    converter: backWallGroup,
    algo: backWallGroup,
    pixel: rightWallGroup
  };

  lab3dState.devices = [];
  lab3dState.extraProps = [];
  lab3dState.interactables = [];
  LAB_DEVICE_SPECS.forEach((spec) => {
    const buildFn = builders[spec.key];
    if (!buildFn) return;
    const item = buildFn(spec);
    (wallDeviceMap[spec.key] || scene).add(item.group);
    lab3dState.devices.push(item);
    lab3dState.interactables.push(item.group);
  });

  const podiumItem = taoBucTroLy3D(LAB_EXTRA_PROPS[0]);
  scene.add(podiumItem.group);
  lab3dState.extraProps.push(podiumItem);
  lab3dState.interactables.push(podiumItem.group);

  const doorItem = taoCuaKinhTroChoi3D(LAB_EXTRA_PROPS[1]);
  rightWallGroup.add(doorItem.group);
  lab3dState.extraProps.push(doorItem);
  lab3dState.interactables.push(doorItem.group);

  // Nạp 3 mô hình chuyên sâu từ tools-lab3d-addons.js (PC kính, Router LAN, Bảng thông minh)
  if (window.Lab3DAddons && typeof window.Lab3DAddons.build === "function") {
    const addonSpecs = typeof window.Lab3DAddons.getExtraProps === "function" ? window.Lab3DAddons.getExtraProps() : [];
    addonSpecs.forEach((sp) => {
      if (!LAB_EXTRA_PROPS.some((p) => p.key === sp.key)) LAB_EXTRA_PROPS.push(sp);
    });
    const addonCols = typeof window.Lab3DAddons.getColliders === "function" ? window.Lab3DAddons.getColliders() : [];
    addonCols.forEach((c) => LAB_COLLIDERS.push(c));
    const addonItems = window.Lab3DAddons.build(lab3dState) || [];
    addonItems.forEach((item) => {
      lab3dState.extraProps.push(item);
      lab3dState.interactables.push(item.group);
    });
  }

  taoNhanVatHocSinh3D();
}

function apDungGiaoDienLab3D() {
  const te = lab3dState.themeElements;
  if (!te) return;
  const isDark = document.body.classList.contains("dark-mode");

  te.hemi.intensity = isDark ? 0.48 : 0.95;
  te.sun.color.setHex(isDark ? 0x93c5fd : 0xfff7ed);
  te.sun.intensity = isDark ? 0.78 : 1.35;

  te.ptLeft.intensity = isDark ? 2.4 : 0.35;
  te.ptMid.intensity = isDark ? 2.4 : 0.35;
  te.ptRight.intensity = isDark ? 2.8 : 0.35;

  te.floorMat.map = isDark ? te.floorTexDark : te.floorTexLight;
  te.floorMat.roughness = isDark ? 0.45 : 0.75;
  te.floorMat.needsUpdate = true;

  te.wallMat.color.setHex(isDark ? 0x1e293b : 0xf8fafc);
  te.winGlassMat.emissiveIntensity = isDark ? 0.85 : 0.9;
  te.baseboardMat.emissiveIntensity = isDark ? 1.05 : 0.12;
  lab3dState.baseboardMats.forEach((m, idx) => {
    m.emissiveIntensity = isDark ? (idx === 0 ? 1.05 : 0.95) : 0.1;
  });
  lab3dState.deskLedMats.forEach((m) => {
    m.emissiveIntensity = isDark ? 1.15 : 0.14;
  });
  lab3dState.pendantMats.forEach((p) => {
    p.mat.color.setHex(isDark ? p.accentColor : 0xdbeafe);
    p.mat.emissive.setHex(isDark ? p.accentColor : 0xfffbeb);
    p.mat.emissiveIntensity = isDark ? 1.05 : 0.45;
  });
  if (lab3dState.sunBeam) {
    lab3dState.sunBeam.visible = !isDark && lab3dState.quality === "high";
  }
  capNhatDongHoTreotuong3D(isDark, true);
  capNhatCuaSoSongDong3D(performance.now() * 0.001, isDark, true);
  if (window.Lab3DAddons && typeof window.Lab3DAddons.applyTheme === "function") {
    window.Lab3DAddons.applyTheme(isDark);
  }
}

/* --- Va chạm AABB & Điều khiển Walk Mode --- */
function viTriHopLeLab3D(px, pz) {
  const r = lab3dState.player.radius;
  if (px < -13.3 + r || px > 13.3 - r || pz < -9.2 + r || pz > 9.2 - r) return false;
  for (let i = 0; i < LAB_COLLIDERS.length; i += 1) {
    const b = LAB_COLLIDERS[i];
    const cx = Math.max(b.minX, Math.min(px, b.maxX));
    const cz = Math.max(b.minZ, Math.min(pz, b.maxZ));
    const dx = px - cx;
    const dz = pz - cz;
    if (dx * dx + dz * dz < r * r) return false;
  }
  return true;
}

function diChuyenNhanVatLab3D(dx, dz) {
  const p = lab3dState.player;
  if (dx !== 0 && viTriHopLeLab3D(p.x + dx, p.z)) p.x += dx;
  if (dz !== 0 && viTriHopLeLab3D(p.x, p.z + dz)) p.z += dz;
}

function capNhatDoiTuongGanNhatWalkMode() {
  if (lab3dState.viewMode !== "walk" && lab3dState.viewMode !== "fps") {
    lab3dState.nearestWalkTarget = null;
    return;
  }
  const p = lab3dState.player;
  let best = null;
  let bestDist = 2.55;

  lab3dState.devices.forEach((dev) => {
    const at = dev.spec.interactAt;
    const d = Math.hypot(p.x - at[0], p.z - at[1]);
    if (d < bestDist) {
      bestDist = d;
      best = dev.spec;
    }
  });

  LAB_EXTRA_PROPS.forEach((ep) => {
    const d = Math.hypot(p.x - ep.interactAt[0], p.z - ep.interactAt[1]);
    if (d < ep.radius && d < bestDist) {
      bestDist = d;
      best = ep;
    }
  });

  lab3dState.nearestWalkTarget = best;

  const actionBtn = document.getElementById("lab3DActionBtn");
  if (actionBtn) {
    if (best) {
      const actionNames = {
        typing: "⚡ Mở Bàn phím",
        mouse: "⚡ Mở Chuột 3D",
        explorer: "⚡ Mở Cây thư mục",
        maze: "⚡ Mở Mê cung",
        converter: "⚡ Mở Hệ đếm",
        algo: "⚡ Mở Thuật toán",
        sheet: "⚡ Mở Bảng tính",
        playground: "⚡ Mở Lập trình",
        sql: "⚡ Mở SQL Server",
        pixel: "⚡ Mở Pixel Art"
      };
      actionBtn.disabled = false;
      actionBtn.textContent = best.kind === "podium"
        ? "👨‍🏫 Hỏi Trợ lý"
        : (best.kind === "door" ? "🎮 Sang Trò chơi" : (actionNames[best.key] || "⚡ Mở thiết bị"));
    } else {
      actionBtn.disabled = true;
      actionBtn.textContent = "⚡ Mở thiết bị";
    }
  }
}

function tuongTacVoiDoiTuong(spec) {
  if (!spec) return;
  if (spec.kind === "podium") {
    const card = document.getElementById("lab3DPodiumCard");
    if (card) card.hidden = false;
    return;
  }
  if (spec.kind === "door") {
    window.location.href = "tro-choi.html";
    return;
  }
  if (window.Lab3DAddons && typeof window.Lab3DAddons.handleInteract === "function" && window.Lab3DAddons.handleInteract(spec)) {
    return;
  }
  moThietBiLab3D(spec.key, lab3dState.viewMode === "walk");
}

let labFsCtrl = null;

function laCamUngLab3D() {
  if (typeof window.laThietBiCamUngChuan === "function") return window.laThietBiCamUngChuan();
  const coarse = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const touchCapable = ("ontouchstart" in window) && navigator.maxTouchPoints > 0;
  return coarse || touchCapable;
}

function capNhatGoiYLab3D() {
  const hint = document.getElementById("lab3DHintBadge");
  if (!hint) return;
  const isTouch = laCamUngLab3D();
  if (lab3dState.viewMode === "fps") {
    hint.textContent = isTouch ? "Vuốt xoay · Chạm sàn đi" : "Kéo xoay nhìn · WASD / Chạm sàn";
  } else if (lab3dState.viewMode === "walk") {
    hint.textContent = isTouch ? "Joystick / Chạm sàn đi" : "WASD / Click sàn · E mở";
  } else {
    hint.textContent = isTouch ? "Kéo xoay · Chạm thiết bị" : "Kéo xoay · Bấm thiết bị";
  }
}

function datCheDoGocNhinLab3D(mode) {
  const nextMode = mode === "walk" || mode === "fps" ? mode : "orbit";
  if (lab3dState.tourActive) dungThamQuanLab3D();
  lab3dState.viewMode = nextMode;
  lab3dState.keys = {};
  lab3dState.joyVec = { x: 0, y: 0 };
  lab3dState.player.walkTarget = null;
  lab3dState.fpsDragging = false;
  if (lab3dState.walkMarker) lab3dState.walkMarker.visible = false;

  const isNav = nextMode === "walk" || nextMode === "fps";
  const btnMap = {
    orbit: document.getElementById("btnViewOrbit"),
    walk: document.getElementById("btnViewWalk"),
    fps: document.getElementById("btnViewFps")
  };
  Object.keys(btnMap).forEach((k) => {
    const b = btnMap[k];
    if (!b) return;
    b.className = k === nextMode ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
    b.setAttribute("aria-pressed", String(k === nextMode));
  });

  const fsWalkBtn = document.getElementById("lab3DFsWalkBtn");
  if (fsWalkBtn) {
    fsWalkBtn.textContent = nextMode === "fps" ? "👁️ FPS" : (nextMode === "walk" ? "🚶 Thứ 3" : "🎥 Orbit");
    fsWalkBtn.setAttribute("aria-pressed", String(isNav));
    fsWalkBtn.classList.toggle("is-active", isNav);
  }

  const skinBar = document.getElementById("lab3DWalkSkinBar");
  if (skinBar) skinBar.hidden = !isNav;

  const joyZone = document.getElementById("lab3DJoystickZone");
  const actionBtn = document.getElementById("lab3DActionBtn");
  if (joyZone) joyZone.hidden = !isNav;
  if (actionBtn) actionBtn.hidden = !isNav;

  if (lab3dState.player.group) {
    lab3dState.player.group.visible = nextMode === "walk";
  }
  if (lab3dState.controls) {
    lab3dState.controls.enabled = nextMode === "orbit";
  }

  capNhatGoiYLab3D();
  if (nextMode === "fps") {
    lab3dState.cameraGoal = null;
    lab3dState.fpsYaw = Math.PI - lab3dState.player.rotY;
    lab3dState.fpsPitch = -0.05;
    capNhatDoiTuongGanNhatWalkMode();
  } else if (nextMode === "walk") {
    lab3dState.cameraGoal = null;
    capNhatDoiTuongGanNhatWalkMode();
  } else {
    lab3dState.nearestWalkTarget = null;
    datGocNhinLab3D(lab3dState.activeZone || "overview");
  }
  phatAmThanhLab3D("beep");
}

function xoayVongGocNhinLab3D() {
  const order = ["orbit", "walk", "fps"];
  const idx = order.indexOf(lab3dState.viewMode);
  datCheDoGocNhinLab3D(order[(idx + 1) % order.length]);
}

function batTatCheDoDiDaoLab3D(forceState) {
  if (typeof forceState === "boolean") {
    datCheDoGocNhinLab3D(forceState ? "walk" : "orbit");
  } else {
    datCheDoGocNhinLab3D(lab3dState.viewMode === "orbit" ? "walk" : "orbit");
  }
}

/* --- Chế độ Tham quan Tự động (🎬 Tham quan Lab — 5 điểm nhấn) --- */
function apDungDiemThamQuanLab3D(idx) {
  const stop = LAB_TOUR_STOPS[idx];
  const THREE = lab3dState.THREE;
  if (!stop || !THREE) return;
  lab3dState.tourIdx = idx;
  lab3dState.tourTimer = 0;
  lab3dState.cameraGoal = {
    pos: new THREE.Vector3(stop.pos[0], stop.pos[1], stop.pos[2]),
    target: new THREE.Vector3(stop.target[0], stop.target[1], stop.target[2])
  };
  const titleEl = document.getElementById("lab3DTourTitle");
  const descEl = document.getElementById("lab3DTourDesc");
  const card = document.getElementById("lab3DTourCard");
  if (titleEl) titleEl.textContent = stop.title;
  if (descEl) descEl.textContent = stop.desc;
  if (card) card.hidden = false;
}

function batDauThamQuanLab3D() {
  if (lab3dState.tourActive) {
    dungThamQuanLab3D();
    return;
  }
  if (lab3dState.viewMode !== "orbit") datCheDoGocNhinLab3D("orbit");
  if (window.Lab3DAddons && typeof window.Lab3DAddons.handleEscape === "function") {
    window.Lab3DAddons.handleEscape();
  }
  lab3dState.tourActive = true;
  const btn = document.getElementById("lab3DTourBtn");
  if (btn) btn.classList.add("is-active");
  apDungDiemThamQuanLab3D(0);
  phatAmThanhLab3D("beep");
}

function dungThamQuanLab3D() {
  if (!lab3dState.tourActive) return;
  lab3dState.tourActive = false;
  lab3dState.tourTimer = 0;
  const card = document.getElementById("lab3DTourCard");
  if (card) card.hidden = true;
  const btn = document.getElementById("lab3DTourBtn");
  if (btn) btn.classList.remove("is-active");
}

function chonCapHocDanHuongLab3D(zoneKey) {
  lab3dState.guidedZone = zoneKey || "none";
  document.querySelectorAll("#lab3DPodiumCard [data-guide-zone]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-guide-zone") === lab3dState.guidedZone);
  });

  if (lab3dState.guidedZone !== "none" && lab3dState.viewMode !== "walk") {
    datGocNhinLab3D(lab3dState.guidedZone);
  }
}

/* --- Camera Fly-To & Workstation Overlay --- */
function capNhatKichThuocLab3D() {
  const canvas = document.getElementById("lab3DCanvas");
  const wrap = document.getElementById("lab3DStageWrap");
  if (!canvas || !wrap || !lab3dState.renderer || !lab3dState.camera) return;

  const isFs = Boolean((labFsCtrl && labFsCtrl.isActive()) || wrap.classList.contains("is-immersive-fullscreen"));
  const w = Math.max(260, Math.round(isFs ? (wrap.clientWidth || window.innerWidth) : (wrap.clientWidth || canvas.clientWidth || 800)));
  const h = Math.max(220, Math.round(isFs ? (wrap.clientHeight || window.innerHeight) : (canvas.clientHeight || wrap.clientHeight || 380)));

  lab3dState.renderer.setSize(w, h, false);
  lab3dState.camera.aspect = w / h;
  lab3dState.camera.fov = window.innerWidth <= 640 ? 48 : 44;
  lab3dState.camera.updateProjectionMatrix();
  capNhatBadgeTienDoLab3D();
  capNhatGoiYLab3D();
}

function datGocNhinLab3D(zoneKey) {
  if (lab3dState.viewMode === "walk") {
    batTatCheDoDiDaoLab3D(false);
  }

  const THREE = lab3dState.THREE;
  const preset = LAB_CAMERA_PRESETS[zoneKey] || LAB_CAMERA_PRESETS.overview;
  lab3dState.activeZone = zoneKey;

  document.querySelectorAll("#lab3DQuickDock [data-cam-zone]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-cam-zone") === zoneKey);
  });

  if (!THREE || !lab3dState.camera || !lab3dState.controls) return;
  const isCompact = window.innerWidth <= 640;
  const posArr = isCompact && preset.mobilePos ? preset.mobilePos : preset.pos;
  lab3dState.cameraGoal = {
    pos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
    target: new THREE.Vector3(preset.target[0], preset.target[1], preset.target[2])
  };
}

function moWorkstationLab3D(deviceSpec) {
  if (!deviceSpec) return;
  lab3dState.activeDeviceKey = deviceSpec.key;
  luuVaDanhDauDaKhamPha(deviceSpec.key);
  // Tạm dừng vòng lặp WebGL khi đang mở công cụ để tránh nóng máy/hao pin
  dungVongLapLab3D();

  const stageWrap = document.getElementById("lab3DStageWrap");
  const host = document.getElementById("toolsPanelsHost");
  const frame = host ? host.querySelector(".workstation-modal-frame") : null;
  const bar = document.getElementById("lab3DWorkstationBar");
  const classicTabBar = document.getElementById("classicToolsTabBar");
  const zoneBadge = document.getElementById("lab3DWorkstationZone");
  const titleEl = document.getElementById("lab3DWorkstationTitle");
  const hoverEl = document.getElementById("lab3DHoverLabel");
  const podiumCard = document.getElementById("lab3DPodiumCard");

  if (hoverEl) hoverEl.hidden = true;
  if (podiumCard) podiumCard.hidden = true;
  if (zoneBadge) zoneBadge.textContent = deviceSpec.zoneLabel;
  if (titleEl) titleEl.textContent = deviceSpec.title;
  if (bar) bar.hidden = false;
  if (classicTabBar) classicTabBar.hidden = true;

  const isFs = Boolean(labFsCtrl && labFsCtrl.isActive());

  if (host) {
    if (host.parentNode && !lab3dState.toolsHostAnchor) {
      lab3dState.toolsHostAnchor = document.createComment("tools-panels-host-anchor");
      host.parentNode.insertBefore(lab3dState.toolsHostAnchor, host);
    }
    // Chỉ di chuyển #toolsPanelsHost vào trong #lab3DStageWrap khi đang Toàn màn hình
    if (isFs && stageWrap && host.parentElement !== stageWrap) {
      stageWrap.appendChild(host);
    } else if (!isFs) {
      khoiPhucViTriToolsHost();
    }
    host.classList.remove("is-lab-hidden");
    host.classList.add("is-workstation-overlay");
  }
  if (frame) {
    frame.setAttribute("role", "dialog");
    frame.setAttribute("aria-modal", "true");
  }

  // Công cụ gõ phím nhiều trên thiết bị cảm ứng -> tự xoay dọc khi đang Fullscreen
  const isTouch = laCamUngLab3D();
  const wantPortrait = isTouch && isFs && LAB_PORTRAIT_TOOLS.has(deviceSpec.key);
  if (stageWrap) stageWrap.classList.toggle("is-tool-portrait-mode", wantPortrait);
  if (wantPortrait) khoaHuongManHinhLab3D("portrait");

  if (typeof window.chuyenTabCongCu === "function") {
    window.chuyenTabCongCu(deviceSpec.tabKey);
  }
  if (deviceSpec.key === "playground" || deviceSpec.tabKey === "playground") {
    setTimeout(() => {
      if (typeof window.chayCodeHtml === "function") window.chayCodeHtml();
    }, 40);
  }

  const scroller = host ? host.querySelector(".workstation-inner-scroll") : null;
  if (scroller) scroller.scrollTop = 0;
  window.dispatchEvent(new Event("resize"));
}

function khoiPhucViTriToolsHost() {
  const host = document.getElementById("toolsPanelsHost");
  if (host && lab3dState.toolsHostAnchor && lab3dState.toolsHostAnchor.parentNode && host.parentNode !== lab3dState.toolsHostAnchor.parentNode) {
    lab3dState.toolsHostAnchor.parentNode.insertBefore(host, lab3dState.toolsHostAnchor.nextSibling);
  }
}

function dongWorkstationLab3D() {
  if (lab3dState.flyTimer) {
    clearTimeout(lab3dState.flyTimer);
    lab3dState.flyTimer = null;
  }
  const closedKey = lab3dState.activeDeviceKey;
  lab3dState.activeDeviceKey = null;

  const stageWrap = document.getElementById("lab3DStageWrap");
  const host = document.getElementById("toolsPanelsHost");
  const frame = host ? host.querySelector(".workstation-modal-frame") : null;
  const bar = document.getElementById("lab3DWorkstationBar");

  if (stageWrap) stageWrap.classList.remove("is-tool-portrait-mode");
  if (bar) bar.hidden = true;
  if (frame) {
    frame.removeAttribute("role");
    frame.removeAttribute("aria-modal");
  }
  if (host) {
    host.classList.remove("is-workstation-overlay");
    khoiPhucViTriToolsHost();
    if (lab3dState.mode === "lab3d") host.classList.add("is-lab-hidden");
  }

  if (laCamUngLab3D() && labFsCtrl && labFsCtrl.isActive()) {
    khoaHuongManHinhLab3D("landscape");
  }

  if (closedKey === "converter") capNhatBangLedNhiPhanDong(lab3dState.binaryAnimTick);
  if (closedKey === "pixel") dongBoPixelArt3D(performance.now() * 0.001);

  if (lab3dState.mode === "lab3d") {
    capNhatKichThuocLab3D();
    batDauVongLapLab3D();
    if (lab3dState.viewMode !== "walk") {
      datGocNhinLab3D(lab3dState.activeZone || "overview");
    }
    setTimeout(capNhatKichThuocLab3D, 180);
  }
}

function moThietBiLab3D(deviceKey, skipFlyDelay) {
  const spec = LAB_DEVICE_SPECS.find((d) => d.key === deviceKey);
  if (!spec) return;
  if (lab3dState.flyTimer) clearTimeout(lab3dState.flyTimer);

  const THREE = lab3dState.THREE;
  if (THREE && lab3dState.camera && !skipFlyDelay && lab3dState.viewMode !== "walk") {
    lab3dState.cameraGoal = {
      pos: new THREE.Vector3(spec.camPos[0], spec.camPos[1], spec.camPos[2]),
      target: new THREE.Vector3(spec.lookAt[0], spec.lookAt[1], spec.lookAt[2])
    };
    lab3dState.flyTimer = setTimeout(() => {
      lab3dState.flyTimer = null;
      moWorkstationLab3D(spec);
    }, 340);
  } else {
    moWorkstationLab3D(spec);
  }
}

function chuyenCheDoCongCu(mode) {
  const isLab = mode === "lab3d" && lab3dState.webglSupported;
  lab3dState.mode = isLab ? "lab3d" : "classic";

  const labSec = document.getElementById("lab3DSection");
  const host = document.getElementById("toolsPanelsHost");
  const frame = host ? host.querySelector(".workstation-modal-frame") : null;
  const classicTabBar = document.getElementById("classicToolsTabBar");
  const bar = document.getElementById("lab3DWorkstationBar");
  const btnLab = document.getElementById("btnModeLab3D");
  const btnClassic = document.getElementById("btnModeClassicTools");

  if (btnLab) btnLab.className = isLab ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (btnClassic) btnClassic.className = !isLab ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";

  if (isLab) {
    if (labSec) labSec.hidden = false;
    if (bar) bar.hidden = true;
    if (classicTabBar) classicTabBar.hidden = true;
    if (frame) {
      frame.removeAttribute("role");
      frame.removeAttribute("aria-modal");
    }
    if (host) host.classList.remove("is-workstation-overlay");
    if (host && !lab3dState.activeDeviceKey) host.classList.add("is-lab-hidden");

    if (!lab3dState.initialized && !lab3dState.initializing) {
      khoiTaoPhongLab3D();
    } else {
      capNhatKichThuocLab3D();
      batDauVongLapLab3D();
    }
  } else {
    if (labFsCtrl && labFsCtrl.isActive()) labFsCtrl.exit();
    dungVongLapLab3D();
    khoiPhucViTriToolsHost();
    if (lab3dState.flyTimer) {
      clearTimeout(lab3dState.flyTimer);
      lab3dState.flyTimer = null;
    }
    lab3dState.activeDeviceKey = null;
    if (labSec) labSec.hidden = true;
    if (bar) bar.hidden = true;
    if (classicTabBar) classicTabBar.hidden = false;
    if (frame) {
      frame.removeAttribute("role");
      frame.removeAttribute("aria-modal");
    }
    if (host) host.classList.remove("is-lab-hidden", "is-workstation-overlay");
  }
}

/* --- Vòng lặp hoạt ảnh 60 FPS --- */
function vongLapLab3D(nowMs) {
  if (!lab3dState.running || lab3dState.mode !== "lab3d") return;
  if (!lab3dState.lastFrameMs) lab3dState.lastFrameMs = nowMs;
  const dt = Math.min(0.05, Math.max(0.001, (nowMs - lab3dState.lastFrameMs) / 1000));
  lab3dState.lastFrameMs = nowMs;
  const t = nowMs * 0.001;
  const THREE = lab3dState.THREE;

  // Tham quan tự động 5 điểm nhấn (~3s mỗi điểm)
  if (lab3dState.tourActive && !lab3dState.activeDeviceKey) {
    lab3dState.tourTimer += dt;
    if (lab3dState.tourTimer >= 3.3) {
      if (lab3dState.tourIdx + 1 < LAB_TOUR_STOPS.length) {
        apDungDiemThamQuanLab3D(lab3dState.tourIdx + 1);
      } else {
        dungThamQuanLab3D();
      }
    }
  }

  // Walk (Thứ 3) & FPS (Thứ nhất) + Click-to-Walk + Head tracking + Footstep audio
  const isNavMode = lab3dState.viewMode === "walk" || lab3dState.viewMode === "fps";
  if (isNavMode && !lab3dState.activeDeviceKey && lab3dState.player.group) {
    let inputX = 0;
    let inputZ = 0;
    const k = lab3dState.keys;
    if (k.KeyW || k.ArrowUp) inputZ -= 1;
    if (k.KeyS || k.ArrowDown) inputZ += 1;
    if (k.KeyA || k.ArrowLeft) inputX -= 1;
    if (k.KeyD || k.ArrowRight) inputX += 1;

    if (Math.hypot(lab3dState.joyVec.x, lab3dState.joyVec.y) > 0.1) {
      inputX = lab3dState.joyVec.x;
      inputZ = lab3dState.joyVec.y;
    }

    const p = lab3dState.player;
    let vx = 0;
    let vz = 0;
    const hasManual = Math.hypot(inputX, inputZ) > 0.08;
    if (hasManual) {
      p.walkTarget = null;
      p.stuckTimer = 0;
      if (lab3dState.walkMarker) lab3dState.walkMarker.visible = false;

      if (lab3dState.viewMode === "fps") {
        const fwdX = -Math.sin(lab3dState.fpsYaw);
        const fwdZ = -Math.cos(lab3dState.fpsYaw);
        const rightX = Math.cos(lab3dState.fpsYaw);
        const rightZ = -Math.sin(lab3dState.fpsYaw);
        vx = rightX * inputX + fwdX * (-inputZ);
        vz = rightZ * inputX + fwdZ * (-inputZ);
      } else {
        vx = inputX;
        vz = inputZ;
      }
    } else if (p.walkTarget) {
      const dx = p.walkTarget.x - p.x;
      const dz = p.walkTarget.z - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.16) {
        p.walkTarget = null;
        p.stuckTimer = 0;
        if (lab3dState.walkMarker) lab3dState.walkMarker.visible = false;
      } else {
        vx = dx / dist;
        vz = dz / dist;
      }
    }

    if (lab3dState.walkMarker && lab3dState.walkMarker.visible) {
      const pulse = 1 + Math.sin(t * 7) * 0.12;
      lab3dState.walkMarker.scale.set(pulse, pulse, 1);
    }

    const len = Math.hypot(vx, vz);
    p.stepSoundCooldown = Math.max(0, (p.stepSoundCooldown || 0) - dt);
    if (len > 0.05) {
      if (len > 1) { vx /= len; vz /= len; }
      const oldX = p.x;
      const oldZ = p.z;
      diChuyenNhanVatLab3D(vx * p.speed * dt, vz * p.speed * dt);
      const moved = Math.hypot(p.x - oldX, p.z - oldZ);
      if (p.walkTarget && moved < 0.002) {
        p.stuckTimer = (p.stuckTimer || 0) + dt;
        if (p.stuckTimer > 0.35) {
          p.walkTarget = null;
          p.stuckTimer = 0;
          if (lab3dState.walkMarker) lab3dState.walkMarker.visible = false;
        }
      } else {
        p.stuckTimer = 0;
      }
      if (lab3dState.viewMode === "walk") {
        p.rotY = Math.atan2(vx, vz);
      }
      p.walkPhase += dt * 11;
      const swing = Math.sin(p.walkPhase) * 0.55;
      p.armL.rotation.x = swing;
      p.armR.rotation.x = -swing;
      p.legL.rotation.x = -swing;
      p.legR.rotation.x = swing;
      if (moved > 0.01 && p.stepSoundCooldown <= 0) {
        p.stepSoundCooldown = 0.36;
        phatAmThanhLab3D("step");
      }
    } else {
      p.armL.rotation.x *= 0.8;
      p.armR.rotation.x *= 0.8;
      p.legL.rotation.x *= 0.8;
      p.legR.rotation.x *= 0.8;
    }

    p.group.position.set(p.x, 0, p.z);
    p.group.rotation.y = p.rotY;
    capNhatDoiTuongGanNhatWalkMode();

    if (p.headPivot && lab3dState.viewMode === "walk") {
      let goalHeadYaw = 0;
      const near = lab3dState.nearestWalkTarget;
      if (near && Array.isArray(near.interactAt)) {
        const angWorld = Math.atan2(near.interactAt[0] - p.x, near.interactAt[1] - p.z);
        let diff = angWorld - p.rotY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        goalHeadYaw = Math.max(-0.75, Math.min(0.75, diff));
      }
      p.headPivot.rotation.y += (goalHeadYaw - p.headPivot.rotation.y) * Math.min(1, dt * 6);
    }

    if (lab3dState.camera && lab3dState.controls && THREE) {
      if (lab3dState.viewMode === "fps") {
        const eyeY = 1.54 + (len > 0.05 ? Math.sin(p.walkPhase * 2) * 0.035 : 0);
        lab3dState.camera.position.set(p.x, eyeY, p.z);
        const lookDist = 4.0;
        const tx = p.x - Math.sin(lab3dState.fpsYaw) * Math.cos(lab3dState.fpsPitch) * lookDist;
        const ty = eyeY + Math.sin(lab3dState.fpsPitch) * lookDist;
        const tz = p.z - Math.cos(lab3dState.fpsYaw) * Math.cos(lab3dState.fpsPitch) * lookDist;
        lab3dState.controls.target.set(tx, ty, tz);
        lab3dState.camera.lookAt(tx, ty, tz);
      } else {
        const isCompact = window.innerWidth <= 640;
        const isShort = window.innerHeight <= 480;
        const camY = isCompact ? 5.6 : (isShort ? 4.8 : 4.6);
        const camZOff = isCompact ? 7.2 : (isShort ? 6.4 : 6.0);
        const camGoalPos = new THREE.Vector3(p.x * 0.85, camY, Math.min(16.5, p.z + camZOff));
        const camGoalTarget = new THREE.Vector3(p.x, 1.15, p.z - 0.7);
        lab3dState.camera.position.lerp(camGoalPos, Math.min(1, dt * 6));
        lab3dState.controls.target.lerp(camGoalTarget, Math.min(1, dt * 7));
      }
    }
  }

  // Hoạt ảnh Robot mê cung, Thuật toán đổi cột, Bảng Binary, Server & Pixel Art
  if (lab3dState.mazeRobot) {
    const step = (t * 0.7) % 4;
    let rx = -0.48;
    let rz = 0.48;
    if (step < 1) { rx = -0.48 + step * 0.96; rz = 0.48; }
    else if (step < 2) { rx = 0.48; rz = 0.48 - (step - 1) * 0.96; }
    else if (step < 3) { rx = 0.48 - (step - 2) * 0.96; rz = -0.48; }
    else { rx = -0.48; rz = -0.48 + (step - 3) * 0.96; }
    lab3dState.mazeRobot.position.set(rx, 1.06 + Math.abs(Math.sin(t * 5)) * 0.025, rz);
    lab3dState.mazeRobot.rotation.y = Math.sin(t * 2) * 0.4;
  }

  if (lab3dState.assistantRobot) {
    lab3dState.assistantRobot.position.y = 1.25 + Math.sin(t * 2.4) * 0.05;
    lab3dState.assistantRobot.rotation.y = Math.sin(t * 1.1) * 0.28;
  }

  // Cột thuật toán đổi chỗ sắp xếp chu kỳ
  if (lab3dState.algoBars.length) {
    lab3dState.algoSwapTimer += dt;
    if (lab3dState.algoSwapTimer >= 1.1) {
      lab3dState.algoSwapTimer = 0;
      const iA = lab3dState.algoPairIdx % (lab3dState.algoBars.length - 1);
      const barA = lab3dState.algoBars.find((b) => b.slot === iA);
      const barB = lab3dState.algoBars.find((b) => b.slot === iA + 1);
      if (barA && barB) {
        const tmp = barA.slot;
        barA.slot = barB.slot;
        barB.slot = tmp;
      }
      lab3dState.algoPairIdx += 1;
    }
    lab3dState.algoBars.forEach((b) => {
      const targetX = -0.96 + b.slot * 0.32;
      b.mesh.position.x += (targetX - b.mesh.position.x) * Math.min(1, dt * 8);
    });
  }

  const nextBinTick = Math.floor(t * 2);
  if (nextBinTick !== lab3dState.binaryAnimTick) {
    lab3dState.binaryAnimTick = nextBinTick;
    capNhatBangLedNhiPhanDong(nextBinTick);
  }

  dongBoPixelArt3D(t);

  lab3dState.serverLeds.forEach((ld) => {
    ld.mat.emissiveIntensity = Math.sin(t * 5.2 + ld.phase) > 0 ? 1.1 : 0.15;
  });

  lab3dState.keyboardGlowMats.forEach((mat) => {
    mat.emissiveIntensity = 0.65 + 0.3 * Math.sin(t * 2.4);
  });
  if (Array.isArray(lab3dState.logicLedMats)) {
    lab3dState.logicLedMats.forEach((item, idx) => {
      const on = Math.sin(t * 3.0 + idx * Math.PI) > 0;
      item.mat.emissiveIntensity = on ? 1.25 : 0.2;
    });
  }

  const isDarkNow = document.body.classList.contains("dark-mode");
  capNhatDongHoTreotuong3D(isDarkNow, false);
  capNhatCuaSoSongDong3D(t, isDarkNow, false);
  if (window.Lab3DAddons && typeof window.Lab3DAddons.update === "function") {
    window.Lab3DAddons.update(t, dt, isDarkNow);
  }

  if (lab3dState.viewMode === "orbit" && lab3dState.cameraGoal && lab3dState.camera && lab3dState.controls) {
    lab3dState.camera.position.lerp(lab3dState.cameraGoal.pos, 0.085);
    lab3dState.controls.target.lerp(lab3dState.cameraGoal.target, 0.085);
    if (
      lab3dState.camera.position.distanceTo(lab3dState.cameraGoal.pos) < 0.04
      && lab3dState.controls.target.distanceTo(lab3dState.cameraGoal.target) < 0.04
    ) {
      lab3dState.cameraGoal = null;
    }
  }

  // Highlight thiết bị khi Hover / Walk gần / Dẫn hướng cấp học + nhãn nổi
  const hoverLabel = document.getElementById("lab3DHoverLabel");
  const wrap = document.getElementById("lab3DStageWrap");
  const focusKey = lab3dState.viewMode !== "orbit"
    ? (lab3dState.nearestWalkTarget ? lab3dState.nearestWalkTarget.key : null)
    : lab3dState.hoveredKey;
  let focusedItem = null;

  const allItems = lab3dState.devices.concat(lab3dState.extraProps);
  allItems.forEach((item, idx) => {
    const isFocus = item.spec.key === focusKey;
    const isGuided = lab3dState.guidedZone !== "none" && item.spec.zone === lab3dState.guidedZone;
    item.hoverFactor += ((isFocus ? 1 : 0) - item.hoverFactor) * 0.18;
    const sc = 1 + item.hoverFactor * 0.045;
    item.group.scale.set(sc, sc, sc);
    if (item.chairPivot) {
      item.chairPivot.rotation.y = item.hoverFactor > 0.01 ? Math.sin(t * 3.0) * 0.38 * item.hoverFactor : item.chairPivot.rotation.y * 0.85;
    }
    if (item.badgeSprite) {
      item.badgeSprite.position.y = item.badgeBaseY + Math.sin(t * 2.2 + idx * 0.65) * 0.08;
    }
    const guideAlpha = isGuided ? 0.45 + 0.25 * Math.sin(t * 4) : 0;
    item.ringMat.opacity = Math.max(item.hoverFactor * 0.78, guideAlpha);
    if (isFocus) focusedItem = item;
  });

  const isTouchScreen = laCamUngLab3D();
  const isPcInspect = Boolean(window.Lab3DAddons && typeof window.Lab3DAddons.isPcInspecting === "function" && window.Lab3DAddons.isPcInspecting());
  if (hoverLabel && wrap && focusedItem && !lab3dState.activeDeviceKey && !isPcInspect && !lab3dState.tourActive && THREE && !(lab3dState.viewMode !== "orbit" && isTouchScreen)) {
    const worldPos = new THREE.Vector3(0, focusedItem.anchorY, 0);
    focusedItem.group.localToWorld(worldPos);
    worldPos.project(lab3dState.camera);
    const sx = (worldPos.x * 0.5 + 0.5) * wrap.clientWidth;
    const sy = (-worldPos.y * 0.5 + 0.5) * wrap.clientHeight;
    if (worldPos.z < 1) {
      const zEl = document.getElementById("lab3DHoverZone");
      const tEl = document.getElementById("lab3DHoverTitle");
      const sEl = hoverLabel.querySelector("small");
      if (zEl) zEl.textContent = focusedItem.spec.zoneLabel;
      if (tEl) tEl.textContent = focusedItem.spec.shortTitle;
      if (sEl) sEl.textContent = lab3dState.viewMode === "walk" ? "Bấm E / Space để tương tác" : "Bấm để mở công cụ →";

      hoverLabel.style.left = `${Math.max(92, Math.min(wrap.clientWidth - 92, sx))}px`;
      hoverLabel.style.top = `${Math.max(66, Math.min(wrap.clientHeight - 28, sy))}px`;
      hoverLabel.hidden = false;
    } else {
      hoverLabel.hidden = true;
    }
  } else if (hoverLabel) {
    hoverLabel.hidden = true;
  }

  // Tự ẩn tường thông minh (Auto-Cutaway Walls) khi xoay camera ra sau tường
  if (lab3dState.wallGroups && lab3dState.camera) {
    const wg = lab3dState.wallGroups;
    if (lab3dState.viewMode === "fps") {
      wg.leftWallGroup.visible = true;
      wg.rightWallGroup.visible = true;
      wg.backWallGroup.visible = true;
    } else {
      wg.leftWallGroup.visible = lab3dState.camera.position.x >= -11.5;
      wg.rightWallGroup.visible = lab3dState.camera.position.x <= 11.5;
      wg.backWallGroup.visible = lab3dState.camera.position.z >= -7.5;
    }
  }

  if (lab3dState.controls) lab3dState.controls.update();
  if (lab3dState.renderer && lab3dState.scene && lab3dState.camera) {
    lab3dState.renderer.render(lab3dState.scene, lab3dState.camera);
  }

  lab3dState.rafId = requestAnimationFrame(vongLapLab3D);
}

function batDauVongLapLab3D() {
  if (lab3dState.running || !lab3dState.initialized) return;
  lab3dState.running = true;
  lab3dState.lastFrameMs = 0;
  lab3dState.rafId = requestAnimationFrame(vongLapLab3D);
}

function dungVongLapLab3D() {
  lab3dState.running = false;
  if (lab3dState.rafId) {
    cancelAnimationFrame(lab3dState.rafId);
    lab3dState.rafId = null;
  }
}

/* --- Sự kiện chuột, cảm ứng, bàn phím, Joystick & Đồng bộ công cụ --- */
function doiTuongDangHien3D(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

function timThietBiTaiToaDo(clientX, clientY) {
  const canvas = document.getElementById("lab3DCanvas");
  if (!canvas || !lab3dState.raycaster || !lab3dState.camera) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  lab3dState.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  lab3dState.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  lab3dState.raycaster.setFromCamera(lab3dState.pointerNdc, lab3dState.camera);
  const hits = lab3dState.raycaster.intersectObjects(lab3dState.interactables, true);
  for (let i = 0; i < hits.length; i += 1) {
    if (!doiTuongDangHien3D(hits[i].object)) continue;
    const key = hits[i].object && hits[i].object.userData ? hits[i].object.userData.deviceKey : null;
    if (key) {
      return LAB_DEVICE_SPECS.find((d) => d.key === key)
        || LAB_EXTRA_PROPS.find((d) => d.key === key)
        || null;
    }
  }
  return null;
}

function ganSuKienLab3D() {
  const canvas = document.getElementById("lab3DCanvas");
  const fsBtn = document.getElementById("lab3DFullscreenBtn");
  const wrap = document.getElementById("lab3DStageWrap");
  const host = document.getElementById("toolsPanelsHost");
  const joyZone = document.getElementById("lab3DJoystickZone");
  const joyKnob = document.getElementById("lab3DJoystickKnob");
  const actionBtn = document.getElementById("lab3DActionBtn");
  const podiumClose = document.getElementById("lab3DPodiumCloseBtn");

  if (canvas) {
    canvas.addEventListener("pointermove", (e) => {
      if (lab3dState.viewMode === "fps" && lab3dState.fpsDragging && lab3dState.fpsLastPtr && !lab3dState.activeDeviceKey) {
        const dx = e.clientX - lab3dState.fpsLastPtr.x;
        const dy = e.clientY - lab3dState.fpsLastPtr.y;
        lab3dState.fpsLastPtr = { x: e.clientX, y: e.clientY };
        lab3dState.fpsYaw -= dx * 0.0055;
        lab3dState.fpsPitch = Math.max(-0.55, Math.min(0.45, lab3dState.fpsPitch - dy * 0.0045));
        return;
      }
      if (e.pointerType === "touch" || lab3dState.activeDeviceKey || lab3dState.viewMode !== "orbit") return;
      if (window.Lab3DAddons && typeof window.Lab3DAddons.onHover === "function" && window.Lab3DAddons.onHover(e.clientX, e.clientY)) {
        lab3dState.hoveredKey = null;
        return;
      }
      const hit = timThietBiTaiToaDo(e.clientX, e.clientY);
      lab3dState.hoveredKey = hit ? hit.key : null;
      canvas.style.cursor = hit ? "pointer" : "grab";
    });

    canvas.addEventListener("pointerleave", () => {
      lab3dState.hoveredKey = null;
      lab3dState.fpsDragging = false;
      lab3dState.fpsLastPtr = null;
      canvas.style.cursor = "grab";
    });

    canvas.addEventListener("pointerdown", (e) => {
      lab3dState.pointerDownPos = { x: e.clientX, y: e.clientY };
      if (lab3dState.viewMode === "fps" && !lab3dState.activeDeviceKey) {
        lab3dState.fpsDragging = true;
        lab3dState.fpsLastPtr = { x: e.clientX, y: e.clientY };
      }
    });

    canvas.addEventListener("pointerup", (e) => {
      lab3dState.fpsDragging = false;
      lab3dState.fpsLastPtr = null;
      if (!lab3dState.pointerDownPos) return;
      const dist = Math.hypot(e.clientX - lab3dState.pointerDownPos.x, e.clientY - lab3dState.pointerDownPos.y);
      lab3dState.pointerDownPos = null;
      if (dist > 8) return;
      if (lab3dState.tourActive) dungThamQuanLab3D();
      if (window.Lab3DAddons && typeof window.Lab3DAddons.onPointerTap === "function" && window.Lab3DAddons.onPointerTap(e.clientX, e.clientY)) {
        return;
      }
      const hit = timThietBiTaiToaDo(e.clientX, e.clientY);
      if (hit) {
        phatAmThanhLab3D("beep");
        tuongTacVoiDoiTuong(hit);
        return;
      }
      if ((lab3dState.viewMode === "walk" || lab3dState.viewMode === "fps") && lab3dState.floorMesh && lab3dState.raycaster && lab3dState.camera) {
        const rect = canvas.getBoundingClientRect();
        lab3dState.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        lab3dState.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        lab3dState.raycaster.setFromCamera(lab3dState.pointerNdc, lab3dState.camera);
        const hits = lab3dState.raycaster.intersectObject(lab3dState.floorMesh, false);
        if (hits.length > 0) {
          const pt = hits[0].point;
          const tx = Math.max(-13.0, Math.min(13.0, pt.x));
          const tz = Math.max(-9.0, Math.min(9.0, pt.z));
          lab3dState.player.walkTarget = { x: tx, z: tz };
          lab3dState.player.stuckTimer = 0;
          if (lab3dState.walkMarker) {
            lab3dState.walkMarker.position.set(tx, 0.05, tz);
            lab3dState.walkMarker.visible = true;
          }
          phatAmThanhLab3D("beep");
        }
      }
    });
  }

  if (joyZone && joyKnob) {
    const updateJoy = (clientX, clientY) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = 28;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      lab3dState.joyVec = { x: dx / maxR, y: dy / maxR };
    };
    const resetJoy = () => {
      lab3dState.joyPointerId = null;
      joyKnob.style.transform = "translate(0px, 0px)";
      lab3dState.joyVec = { x: 0, y: 0 };
    };
    joyZone.addEventListener("pointerdown", (e) => {
      e.preventDefault(); e.stopPropagation();
      lab3dState.joyPointerId = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointermove", (e) => {
      if (lab3dState.joyPointerId === e.pointerId) updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointerup", resetJoy);
    joyZone.addEventListener("pointercancel", resetJoy);
  }

  document.getElementById("lab3DSkinSelect")?.addEventListener("change", (e) => {
    doiSkinNhanVatLab3D(e.target.value);
  });

  if (actionBtn) {
    actionBtn.addEventListener("click", () => {
      if (lab3dState.nearestWalkTarget) {
        tuongTacVoiDoiTuong(lab3dState.nearestWalkTarget);
      }
    });
  }

  if (podiumClose) {
    podiumClose.addEventListener("click", () => {
      const card = document.getElementById("lab3DPodiumCard");
      if (card) card.hidden = true;
    });
  }

  if (fsBtn && wrap) {
    const fsTopBar = document.getElementById("lab3DFsTopBar") || wrap;
    const capNhatNhanFs = (entering) => {
      const label = fsBtn.querySelector(".lab3d-btn-label");
      if (label) label.textContent = entering ? " Thoát toàn màn" : " Toàn màn hình";
      fsBtn.setAttribute("aria-pressed", String(entering));
    };
    if (typeof window.taoBoDieuKhienFullscreen === "function") {
      labFsCtrl = window.taoBoDieuKhienFullscreen({
        stageEl: wrap,
        exitSlotEl: fsTopBar,
        exitLabel: "✕ Thoát",
        canExitOnEsc: () => {
          const pCard = document.getElementById("lab3DPodiumCard");
          const pcOpen = Boolean(window.Lab3DAddons && typeof window.Lab3DAddons.isPcInspecting === "function" && window.Lab3DAddons.isPcInspecting());
          return !lab3dState.activeDeviceKey && !pcOpen && !(pCard && !pCard.hidden);
        },
        onChange: (entering) => {
          capNhatNhanFs(entering);
          capNhatKichThuocLab3D();
        }
      });
      fsBtn.addEventListener("click", () => {
        labFsCtrl.toggle();
      });
    } else {
      fsBtn.addEventListener("click", () => {
        const entering = !wrap.classList.contains("is-immersive-fullscreen");
        wrap.classList.toggle("is-immersive-fullscreen", entering);
        capNhatNhanFs(entering);
        setTimeout(capNhatKichThuocLab3D, 60);
      });
    }
  }

  if (host) {
    host.addEventListener("click", (e) => {
      if (host.classList.contains("is-workstation-overlay") && e.target === host) {
        dongWorkstationLab3D();
      }
    });
  }

  // Đồng bộ dữ liệu từ Hệ đếm & Pixel Art lên màn hình 3D ngay khi học sinh nhập/vẽ
  ["base10Input", "base2Input", "base8Input", "base16Input"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      capNhatBangLedNhiPhanDong(lab3dState.binaryAnimTick);
    });
  });

  document.getElementById("panelPixel")?.addEventListener("pointerup", () => {
    setTimeout(() => dongBoPixelArt3D(performance.now() * 0.001), 30);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lab3dState.activeDeviceKey) {
        dongWorkstationLab3D();
        return;
      }
      if (window.Lab3DAddons && typeof window.Lab3DAddons.handleEscape === "function" && window.Lab3DAddons.handleEscape()) {
        return;
      }
      if (lab3dState.tourActive) {
        dungThamQuanLab3D();
        return;
      }
      const pCard = document.getElementById("lab3DPodiumCard");
      if (pCard && !pCard.hidden) pCard.hidden = true;
    }

    if (lab3dState.mode !== "lab3d" || (lab3dState.viewMode !== "walk" && lab3dState.viewMode !== "fps") || lab3dState.activeDeviceKey) return;
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
      lab3dState.keys[e.code] = true;
    } else if (e.code === "KeyE" || e.code === "Space") {
      if (lab3dState.nearestWalkTarget) {
        e.preventDefault();
        tuongTacVoiDoiTuong(lab3dState.nearestWalkTarget);
      }
    }
  });

  window.addEventListener("keyup", (e) => { delete lab3dState.keys[e.code]; });
  window.addEventListener("blur", () => { lab3dState.keys = {}; });
  window.addEventListener("resize", capNhatKichThuocLab3D);

  const observer = new MutationObserver(() => {
    apDungGiaoDienLab3D();
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

/* --- Khởi tạo Three.js + OrbitControls an toàn với Fallback --- */
async function khoiTaoPhongLab3D() {
  if (lab3dState.initialized || lab3dState.initializing) return;
  lab3dState.initializing = true;

  const canvas = document.getElementById("lab3DCanvas");
  const loadingBadge = document.getElementById("lab3DLoadingBadge");

  try {
    const probeCanvas = document.createElement("canvas");
    const gl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl") || probeCanvas.getContext("experimental-webgl");
    if (!canvas || !gl) {
      throw new Error("WebGL unavailable");
    }

    const [THREE, orbitMod] = await Promise.all([
      import("three"),
      import("three/addons/controls/OrbitControls.js")
    ]);
    const OrbitControls = orbitMod.OrbitControls;
    lab3dState.THREE = THREE;

    docTienDoLab3D();
    docChatLuongLab3D();
    docPhanThuongVaSkinLab3D();

    const hostEl = document.getElementById("toolsPanelsHost");
    if (hostEl && hostEl.parentNode && !lab3dState.toolsHostAnchor) {
      lab3dState.toolsHostAnchor = document.createComment("tools-panels-host-anchor");
      hostEl.parentNode.insertBefore(lab3dState.toolsHostAnchor, hostEl);
    }

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(lab3dState.quality === "low" ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = lab3dState.quality !== "low";
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    lab3dState.envMap = taoEnvMapPMREM(renderer);
    scene.environment = lab3dState.quality === "high" ? lab3dState.envMap : null;
    const camera = new THREE.PerspectiveCamera(window.innerWidth <= 640 ? 48 : 44, 16 / 9, 0.1, 120);
    const initPreset = window.innerWidth <= 640 ? LAB_CAMERA_PRESETS.overview.mobilePos : LAB_CAMERA_PRESETS.overview.pos;
    camera.position.set(initPreset[0], initPreset[1], initPreset[2]);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 5.0;
    controls.maxDistance = 36;
    controls.minAzimuthAngle = -Math.PI * 0.48;
    controls.maxAzimuthAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.target.set(0, 1.4, -0.8);
    controls.addEventListener("start", () => {
      lab3dState.cameraGoal = null;
      if (lab3dState.tourActive) dungThamQuanLab3D();
    });

    lab3dState.renderer = renderer;
    lab3dState.scene = scene;
    lab3dState.camera = camera;
    lab3dState.controls = controls;
    lab3dState.raycaster = new THREE.Raycaster();
    lab3dState.pointerNdc = new THREE.Vector2();

    xayDungCanhPhongLab3D();
    apDungChatLuongDoHoaLab3D(lab3dState.quality, true);
    ganSuKienLab3D();
    capNhatKichThuocLab3D();

    lab3dState.initialized = true;
    lab3dState.initializing = false;
    if (loadingBadge) loadingBadge.hidden = true;

    batDauVongLapLab3D();

    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get("tab");
    const zoneParam = urlParams.get("zone");
    const validZones = ["primary", "secondary", "high"];
    if (tabParam) {
      const matched = LAB_DEVICE_SPECS.find((d) => d.tabKey === tabParam);
      if (matched) moThietBiLab3D(matched.key, true);
    } else if (zoneParam && validZones.includes(zoneParam)) {
      chonCapHocDanHuongLab3D(zoneParam);
    } else {
      const savedGrade = typeof window.docKhoiLopHocSinh === "function" ? window.docKhoiLopHocSinh() : "";
      const savedZone = typeof window.layCapHocTuLop === "function" ? window.layCapHocTuLop(savedGrade) : "";
      if (savedZone && validZones.includes(savedZone)) {
        chonCapHocDanHuongLab3D(savedZone);
      }
    }
  } catch (err) {
    lab3dState.webglSupported = false;
    lab3dState.initializing = false;
    if (loadingBadge) loadingBadge.hidden = true;
    chuyenCheDoCongCu("classic");
  }
}

window.chuyenCheDoCongCu = chuyenCheDoCongCu;
window.datGocNhinLab3D = datGocNhinLab3D;
window.dongWorkstationLab3D = dongWorkstationLab3D;
window.moThietBiLab3D = moThietBiLab3D;
window.batTatCheDoDiDaoLab3D = batTatCheDoDiDaoLab3D;
window.datCheDoGocNhinLab3D = datCheDoGocNhinLab3D;
window.xoayVongGocNhinLab3D = xoayVongGocNhinLab3D;
window.batDauThamQuanLab3D = batDauThamQuanLab3D;
window.dungThamQuanLab3D = dungThamQuanLab3D;
window.batTatAmThanhLab3D = batTatAmThanhLab3D;
window.doiSkinNhanVatLab3D = doiSkinNhanVatLab3D;
window.lab3DAwardReward = congDiemDongBoLab3D;
window.lab3DPlaySound = phatAmThanhLab3D;
window.chonCapHocDanHuongLab3D = chonCapHocDanHuongLab3D;
window.chuyenChatLuongDoHoaLab3D = chuyenChatLuongDoHoaLab3D;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    const modeParam = new URLSearchParams(window.location.search).get("mode");
    if (modeParam === "classic") chuyenCheDoCongCu("classic");
    else chuyenCheDoCongCu("lab3d");
  });
} else {
  const modeParam = new URLSearchParams(window.location.search).get("mode");
  if (modeParam === "classic") chuyenCheDoCongCu("classic");
  else chuyenCheDoCongCu("lab3d");
}
