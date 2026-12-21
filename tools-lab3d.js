/* ==========================================================================
   PHÒNG LAB TIN HỌC 3D — THẦY ĐIỀN TIN HỌC
   Three.js Procedural Diorama + Walk Mode (WASD / Joystick) + Dynamic Screens
   Bục Trợ lý Thầy Điền + Cửa sang Trò chơi + Tiến độ khám phá (localStorage)
   ========================================================================== */

const KHOA_TIEN_DO_LAB3D = "hocTapLab3dVisitedV1";

const LAB_DEVICE_SPECS = [
  {
    key: "typing",
    tabKey: "typing",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "⌨️ Bàn phím cơ 3D · Gõ 10 ngón & Telex/VNI",
    shortTitle: "⌨️ Bàn phím cơ 3D (Gõ 10 ngón)",
    camPos: [-3.4, 3.3, 0.2],
    lookAt: [-6.5, 1.0, -2.5],
    interactAt: [-6.5, -2.5],
    lampPos: [0.85, 0.96, -0.45]
  },
  {
    key: "mouse",
    tabKey: "mouse",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "🖱️ Bàn di chuột & Chuột 3D · Luyện chuột",
    shortTitle: "🖱️ Chuột 3D (Luyện chuột)",
    camPos: [-3.4, 3.3, 4.1],
    lookAt: [-6.5, 1.0, 1.4],
    interactAt: [-6.5, 1.4],
    lampPos: [0.78, 0.96, -0.45]
  },
  {
    key: "explorer",
    tabKey: "explorer",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "📁 Máy tính & Tủ hồ sơ 3D · Cây thư mục",
    shortTitle: "📁 PC & Tủ hồ sơ 3D (Cây thư mục)",
    camPos: [-1.5, 3.4, -0.3],
    lookAt: [-4.0, 1.3, -3.5],
    interactAt: [-3.6, -3.5],
    lampPos: [-0.82, 0.96, 0.45]
  },
  {
    key: "maze",
    tabKey: "maze",
    zone: "primary",
    zoneLabel: "🟢 Góc Tiểu học",
    title: "🤖 Bàn Sa bàn Robot 3D · Mê cung khối lệnh",
    shortTitle: "🤖 Sa bàn Mê cung 3D (Khối lệnh)",
    camPos: [-1.5, 3.6, 5.2],
    lookAt: [-4.0, 1.15, 2.3],
    interactAt: [-4.0, 2.3],
    lampPos: [0.76, 0.96, -0.76]
  },
  {
    key: "converter",
    tabKey: "converter",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "🔢 Bảng LED Nhị phân 3D · Hệ đếm & Đơn vị",
    shortTitle: "🔢 Bảng LED Nhị phân 3D (Hệ đếm)",
    camPos: [-1.6, 3.3, -1.6],
    lookAt: [-1.6, 3.05, -5.65],
    interactAt: [-1.6, -4.9],
    lampPos: [1.22, 0.65, 0.14]
  },
  {
    key: "algo",
    tabKey: "algo",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "📊 Màn hình Thuật toán 3D · Tìm kiếm & Sắp xếp",
    shortTitle: "📊 Cột Thuật toán 3D (Lớp 7)",
    camPos: [1.6, 3.3, -1.6],
    lookAt: [1.6, 3.05, -5.65],
    interactAt: [1.6, -4.9],
    lampPos: [1.22, 0.65, 0.14]
  },
  {
    key: "sheet",
    tabKey: "sheet",
    zone: "secondary",
    zoneLabel: "🔵 Góc THCS",
    title: "📑 Bàn Laptop Bảng tính · Công thức Excel",
    shortTitle: "📑 Laptop Bảng tính 3D (Lớp 7–9)",
    camPos: [0.0, 3.2, 2.3],
    lookAt: [0.0, 1.1, -1.6],
    interactAt: [0.0, -1.6],
    lampPos: [-0.82, 0.96, 0.45]
  },
  {
    key: "playground",
    tabKey: "playground",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "💻 Bàn 2 màn hình cong 3D · Python & HTML/CSS",
    shortTitle: "💻 Bàn 2 màn hình 3D (Code)",
    camPos: [1.2, 3.5, 0.8],
    lookAt: [4.1, 1.4, -2.6],
    interactAt: [4.1, -2.6],
    lampPos: [-1.05, 0.96, 0.48]
  },
  {
    key: "sql",
    tabKey: "sql",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "🗄️ Tủ Rack Server 3D · SQL trực tuyến",
    shortTitle: "🗄️ Tủ Server 3D (SQLite)",
    camPos: [3.4, 3.4, 0.6],
    lookAt: [7.2, 1.75, -3.1],
    interactAt: [7.2, -3.1],
    lampPos: [0.55, 3.2, 0.48]
  },
  {
    key: "pixel",
    tabKey: "pixel",
    zone: "high",
    zoneLabel: "🟣 Góc THPT",
    title: "🎨 Tranh LED Pixel Art 3D · Bit & Mã màu RGB",
    shortTitle: "🎨 Tranh LED Pixel 3D (RGB)",
    camPos: [4.4, 3.3, 2.1],
    lookAt: [8.55, 2.95, 1.8],
    interactAt: [7.8, 1.8],
    lampPos: [0.95, 0.95, 0.14]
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
    interactAt: [0, 4.35],
    radius: 2.05
  },
  {
    key: "door",
    kind: "door",
    zone: "game",
    zoneLabel: "🎮 Quảng trường Trò chơi",
    title: "🎮 Sang Quảng trường Trò chơi 2D",
    shortTitle: "🎮 Cửa sang Trò chơi",
    interactAt: [8.25, 4.25],
    radius: 2.25
  }
];

const LAB_COLLIDERS = [
  { minX: -7.7, maxX: -5.3, minZ: -3.35, maxZ: -1.65 }, // typing
  { minX: -7.6, maxX: -5.4, minZ: 0.65, maxZ: 2.15 },   // mouse
  { minX: -5.1, maxX: -2.15, minZ: -4.25, maxZ: -2.75 }, // explorer + cabinet
  { minX: -5.05, maxX: -2.95, minZ: 1.25, maxZ: 3.35 }, // maze
  { minX: -1.15, maxX: 1.15, minZ: -2.35, maxZ: -0.85 }, // sheet
  { minX: 2.75, maxX: 5.45, minZ: -3.45, maxZ: -1.75 }, // playground
  { minX: 6.4, maxX: 8.0, minZ: -3.85, maxZ: -2.35 },   // sql rack
  { minX: -0.78, maxX: 0.78, minZ: 3.82, maxZ: 4.92 }   // podium
];

const LAB_CAMERA_PRESETS = {
  overview: { pos: [0, 9.6, 14.4], mobilePos: [0, 11.4, 17.8], target: [0, 1.4, -0.5] },
  primary: { pos: [-1.4, 6.2, 7.6], mobilePos: [-1.2, 7.2, 9.4], target: [-5.5, 1.3, -0.4] },
  secondary: { pos: [0, 5.2, 6.4], mobilePos: [0, 6.0, 8.2], target: [0, 2.1, -3.4] },
  high: { pos: [1.4, 6.2, 7.6], mobilePos: [1.2, 7.2, 9.4], target: [5.5, 1.6, -0.6] }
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
    z: 2.2,
    radius: 0.36,
    speed: 4.2,
    walkPhase: 0,
    rotY: Math.PI,
    group: null,
    armL: null,
    armR: null,
    legL: null,
    legR: null
  },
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
  assistantRobot: null
};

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
function taoBanHoc3D(w, d, h, topColor, legColor) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.45 });
  const legMat = new THREE.MeshStandardMaterial({ color: legColor, roughness: 0.5, metalness: 0.25 });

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
  return g;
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

  return {
    spec,
    group,
    ringMat,
    statusLampMat,
    anchorY,
    hoverFactor: 0
  };
}

function taoThietBiBanPhim(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-6.5, 0, -2.5);
  g.rotation.y = 0.35;

  g.add(taoBanHoc3D(2.1, 1.3, 0.85, 0xf1f5f9, 0x475569));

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

  return ganHitBoxVaMetadata(g, spec, [2.2, 1.4, 1.5], 0.7, 1.75);
}

function taoThietBiChuot(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-6.5, 0, 1.4);
  g.rotation.y = 0.26;

  g.add(taoBanHoc3D(1.9, 1.25, 0.85, 0xf1f5f9, 0x475569));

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

  return ganHitBoxVaMetadata(g, spec, [2.0, 1.4, 1.4], 0.7, 1.75);
}

function taoThietBiCayThuMuc(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-4.0, 0, -3.5);
  g.rotation.y = 0.1;

  g.add(taoBanHoc3D(2.0, 1.25, 0.85, 0xe2e8f0, 0x334155));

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

  return ganHitBoxVaMetadata(g, spec, [2.7, 2.0, 1.4], 1.0, 2.25);
}

function taoThietBiMeCung(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(-4.0, 0, 2.3);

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
  g.position.set(-1.6, 3.05, -5.65);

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
  g.position.set(1.6, 3.05, -5.65);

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
  g.position.set(0, 0, -1.6);

  g.add(taoBanHoc3D(2.05, 1.28, 0.86, 0xeff6ff, 0x1d4ed8));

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

  return ganHitBoxVaMetadata(g, spec, [2.1, 1.7, 1.4], 0.85, 1.95);
}

function taoThietBiLapTrinh(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(4.1, 0, -2.6);
  g.rotation.y = -0.35;

  g.add(taoBanHoc3D(2.5, 1.32, 0.86, 0x1e293b, 0x7c3aed));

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

  return ganHitBoxVaMetadata(g, spec, [2.6, 2.0, 1.5], 1.0, 2.15);
}

function taoThietBiServerSql(spec) {
  const THREE = lab3dState.THREE;
  const g = new THREE.Group();
  g.position.set(7.2, 0, -3.1);
  g.rotation.y = -0.3;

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
  g.position.set(8.62, 2.95, 1.8);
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
  g.position.set(0, 0, 4.35);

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
  g.position.set(8.76, 0, 4.25);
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

  const doorSignTex = veBienKhuVucTexture("#7c3aed", "#ec4899", "🎮", "QUẢNG TRƯỜNG TRÒ CHƠI");
  const doorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.56),
    new THREE.MeshStandardMaterial({ map: doorSignTex, emissive: 0xffffff, emissiveMap: doorSignTex, emissiveIntensity: 0.5 })
  );
  doorSign.position.set(0, 3.45, 0.06);
  g.add(doorSign);

  return ganHitBoxVaMetadata(g, spec, [2.1, 3.7, 0.7], 1.8, 3.8);
}

/* --- Nhân vật học sinh 3D cho Walk Mode --- */
function taoNhanVatHocSinh3D() {
  const THREE = lab3dState.THREE;
  const root = new THREE.Group();
  root.position.set(lab3dState.player.x, 0, lab3dState.player.z);
  root.rotation.y = lab3dState.player.rotY;
  root.visible = false;

  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const armMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.45 });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.16), legMat);
  legL.position.set(-0.11, 0.21, 0);
  legL.castShadow = true;
  root.add(legL);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.16), legMat);
  legR.position.set(0.11, 0.21, 0);
  legR.castShadow = true;
  root.add(legR);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.5, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 })
  );
  torso.position.y = 0.68;
  torso.castShadow = true;
  root.add(torso);

  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 })
  );
  backpack.position.set(0, 0.68, -0.18);
  backpack.castShadow = true;
  root.add(backpack);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), armMat);
  armL.position.set(-0.29, 0.68, 0);
  armL.castShadow = true;
  root.add(armL);

  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), armMat);
  armR.position.set(0.29, 0.68, 0);
  armR.castShadow = true;
  root.add(armR);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 })
  );
  head.position.y = 1.15;
  head.castShadow = true;
  root.add(head);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.4 })
  );
  cap.position.y = 1.3;
  root.add(cap);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
    eye.position.set(ex, 1.15, 0.2);
    root.add(eye);
  });

  lab3dState.player.group = root;
  lab3dState.player.armL = armL;
  lab3dState.player.armR = armR;
  lab3dState.player.legL = legL;
  lab3dState.player.legR = legR;
  lab3dState.scene.add(root);
}

/* --- Dựng toàn bộ căn phòng Diorama 3D --- */
function xayDungCanhPhongLab3D() {
  const THREE = lab3dState.THREE;
  const scene = lab3dState.scene;
  const isDark = document.body.classList.contains("dark-mode");

  const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, isDark ? 0.48 : 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(isDark ? 0x93c5fd : 0xfff7ed, isDark ? 0.78 : 1.35);
  sun.position.set(-6, 13, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 34;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const ptLeft = new THREE.PointLight(0x22c55e, isDark ? 2.4 : 0.35, 11);
  ptLeft.position.set(-5.6, 4.2, -0.5);
  scene.add(ptLeft);

  const ptMid = new THREE.PointLight(0x38bdf8, isDark ? 2.4 : 0.35, 11);
  ptMid.position.set(0, 4.4, -2.5);
  scene.add(ptMid);

  const ptRight = new THREE.PointLight(0xa855f7, isDark ? 2.8 : 0.35, 11);
  ptRight.position.set(5.6, 4.2, -0.5);
  scene.add(ptRight);

  const floorTexLight = veSanGoTexture(false);
  const floorTexDark = veSanGoTexture(true);
  const floorMat = new THREE.MeshStandardMaterial({
    map: isDark ? floorTexDark : floorTexLight,
    roughness: isDark ? 0.45 : 0.75
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 12), floorMat);
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x1e293b : 0xf8fafc,
    roughness: 0.85
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18.4, 6.2, 0.35), wallMat);
  backWall.position.set(0, 2.9, -6.0);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.2, 12.2), wallMat);
  leftWall.position.set(-9.0, 2.9, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.2, 12.2), wallMat);
  rightWall.position.set(9.0, 2.9, 0);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  const winFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.2, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  winFrame.position.set(-8.82, 3.6, 3.8);
  scene.add(winFrame);

  const winGlassMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x1e3a8a : 0xbae6fd,
    emissive: isDark ? 0x38bdf8 : 0xe0f2fe,
    emissiveIntensity: isDark ? 0.55 : 0.75,
    roughness: 0.1
  });
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.95, 2.15), winGlassMat);
  winGlass.position.set(-8.82, 3.6, 3.8);
  scene.add(winGlass);

  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x6366f1,
    emissiveIntensity: isDark ? 0.9 : 0.12
  });
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(17.7, 0.08, 0.08), baseboardMat);
  baseBack.position.set(0, 0.04, -5.8);
  scene.add(baseBack);

  const rugs = [
    { x: -5.8, z: 0.2, w: 5.4, d: 9.6, color: 0x22c55e },
    { x: 0.0, z: 0.2, w: 5.6, d: 9.6, color: 0x3b82f6 },
    { x: 5.8, z: 0.2, w: 5.4, d: 9.6, color: 0xa855f7 }
  ];
  rugs.forEach((rg) => {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(rg.w, 0.025, rg.d),
      new THREE.MeshStandardMaterial({
        color: rg.color,
        transparent: true,
        opacity: isDark ? 0.2 : 0.15,
        roughness: 0.9
      })
    );
    rug.position.set(rg.x, 0.015, rg.z);
    rug.receiveShadow = true;
    scene.add(rug);
  });

  const signs = [
    { pos: [-8.76, 4.9, -0.4], rotY: Math.PI / 2, tex: veBienKhuVucTexture("#16a34a", "#059669", "🟢", "GÓC TIỂU HỌC") },
    { pos: [0, 5.05, -5.76], rotY: 0, tex: veBienKhuVucTexture("#2563eb", "#0284c7", "🔵", "GÓC THCS") },
    { pos: [8.76, 4.9, -0.4], rotY: -Math.PI / 2, tex: veBienKhuVucTexture("#7c3aed", "#a855f7", "🟣", "GÓC THPT") }
  ];
  signs.forEach((sg) => {
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.88),
      new THREE.MeshStandardMaterial({ map: sg.tex, emissive: 0xffffff, emissiveMap: sg.tex, emissiveIntensity: 0.25 })
    );
    board.position.set(sg.pos[0], sg.pos[1], sg.pos[2]);
    board.rotation.y = sg.rotY;
    scene.add(board);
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
    pixel: taoThietBiPixelArt
  };

  lab3dState.devices = [];
  lab3dState.extraProps = [];
  lab3dState.interactables = [];
  LAB_DEVICE_SPECS.forEach((spec) => {
    const buildFn = builders[spec.key];
    if (!buildFn) return;
    const item = buildFn(spec);
    scene.add(item.group);
    lab3dState.devices.push(item);
    lab3dState.interactables.push(item.group);
  });

  const podiumItem = taoBucTroLy3D(LAB_EXTRA_PROPS[0]);
  scene.add(podiumItem.group);
  lab3dState.extraProps.push(podiumItem);
  lab3dState.interactables.push(podiumItem.group);

  const doorItem = taoCuaKinhTroChoi3D(LAB_EXTRA_PROPS[1]);
  scene.add(doorItem.group);
  lab3dState.extraProps.push(doorItem);
  lab3dState.interactables.push(doorItem.group);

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
  te.winGlassMat.color.setHex(isDark ? 0x1e3a8a : 0xbae6fd);
  te.winGlassMat.emissive.setHex(isDark ? 0x38bdf8 : 0xe0f2fe);
  te.winGlassMat.emissiveIntensity = isDark ? 0.55 : 0.75;
  te.baseboardMat.emissiveIntensity = isDark ? 0.9 : 0.12;
}

/* --- Va chạm AABB & Điều khiển Walk Mode --- */
function viTriHopLeLab3D(px, pz) {
  const r = lab3dState.player.radius;
  if (px < -8.5 + r || px > 8.5 - r || pz < -5.3 + r || pz > 5.45 - r) return false;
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
  if (lab3dState.viewMode !== "walk") {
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
  const isWalk = lab3dState.viewMode === "walk";
  if (isWalk) {
    hint.textContent = isTouch ? "Kéo Joystick · Chạm ⚡" : "WASD / Mũi tên · E / Space";
  } else {
    hint.textContent = isTouch ? "Kéo xoay · Chạm thiết bị" : "Kéo xoay · Bấm thiết bị";
  }
}

function batTatCheDoDiDaoLab3D(forceState) {
  const nextWalk = typeof forceState === "boolean" ? forceState : lab3dState.viewMode !== "walk";
  lab3dState.viewMode = nextWalk ? "walk" : "orbit";
  lab3dState.keys = {};
  lab3dState.joyVec = { x: 0, y: 0 };

  const btn = document.getElementById("lab3DWalkModeBtn");
  const fsWalkBtn = document.getElementById("lab3DFsWalkBtn");
  const joyZone = document.getElementById("lab3DJoystickZone");
  const actionBtn = document.getElementById("lab3DActionBtn");

  if (btn) {
    btn.className = nextWalk ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
    btn.setAttribute("aria-pressed", String(nextWalk));
    btn.textContent = nextWalk ? "🎥 Xoay toàn phòng" : "🚶 Đi dạo tự do";
  }
  if (fsWalkBtn) {
    fsWalkBtn.setAttribute("aria-pressed", String(nextWalk));
    fsWalkBtn.textContent = nextWalk ? "🎥 Xoay" : "🚶 Đi dạo";
    fsWalkBtn.classList.toggle("is-active", nextWalk);
  }

  capNhatGoiYLab3D();

  if (joyZone) joyZone.hidden = !nextWalk;
  if (actionBtn) actionBtn.hidden = !nextWalk;

  if (lab3dState.player.group) {
    lab3dState.player.group.visible = nextWalk;
  }

  if (lab3dState.controls) {
    lab3dState.controls.enabled = !nextWalk;
  }

  if (nextWalk) {
    lab3dState.cameraGoal = null;
    capNhatDoiTuongGanNhatWalkMode();
  } else {
    lab3dState.nearestWalkTarget = null;
    datGocNhinLab3D(lab3dState.activeZone || "overview");
  }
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

  if (host) {
    if (labFsCtrl && labFsCtrl.isActive()) labFsCtrl.exitNativeKeepPseudo();
    host.classList.remove("is-lab-hidden");
    host.classList.add("is-workstation-overlay");
  }
  if (frame) {
    frame.setAttribute("role", "dialog");
    frame.setAttribute("aria-modal", "true");
  }

  if (typeof window.chuyenTabCongCu === "function") {
    window.chuyenTabCongCu(deviceSpec.tabKey);
  }

  const scroller = host ? host.querySelector(".workstation-inner-scroll") : null;
  if (scroller) scroller.scrollTop = 0;
  window.dispatchEvent(new Event("resize"));
}

function dongWorkstationLab3D() {
  if (lab3dState.flyTimer) {
    clearTimeout(lab3dState.flyTimer);
    lab3dState.flyTimer = null;
  }
  const closedKey = lab3dState.activeDeviceKey;
  lab3dState.activeDeviceKey = null;

  const host = document.getElementById("toolsPanelsHost");
  const frame = host ? host.querySelector(".workstation-modal-frame") : null;
  const bar = document.getElementById("lab3DWorkstationBar");

  if (bar) bar.hidden = true;
  if (frame) {
    frame.removeAttribute("role");
    frame.removeAttribute("aria-modal");
  }
  if (host) {
    host.classList.remove("is-workstation-overlay");
    if (lab3dState.mode === "lab3d") host.classList.add("is-lab-hidden");
  }

  if (closedKey === "converter") capNhatBangLedNhiPhanDong(lab3dState.binaryAnimTick);
  if (closedKey === "pixel") dongBoPixelArt3D(performance.now() * 0.001);

  if (lab3dState.mode === "lab3d" && lab3dState.viewMode !== "walk") {
    datGocNhinLab3D(lab3dState.activeZone || "overview");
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

  // Walk Mode di chuyển & camera bám người chơi
  if (lab3dState.viewMode === "walk" && !lab3dState.activeDeviceKey && lab3dState.player.group) {
    let vx = 0;
    let vz = 0;
    const k = lab3dState.keys;
    if (k.KeyW || k.ArrowUp) vz -= 1;
    if (k.KeyS || k.ArrowDown) vz += 1;
    if (k.KeyA || k.ArrowLeft) vx -= 1;
    if (k.KeyD || k.ArrowRight) vx += 1;

    if (Math.hypot(lab3dState.joyVec.x, lab3dState.joyVec.y) > 0.1) {
      vx = lab3dState.joyVec.x;
      vz = lab3dState.joyVec.y;
    }

    const len = Math.hypot(vx, vz);
    const p = lab3dState.player;
    if (len > 0.05) {
      if (len > 1) { vx /= len; vz /= len; }
      diChuyenNhanVatLab3D(vx * p.speed * dt, vz * p.speed * dt);
      p.rotY = Math.atan2(vx, vz);
      p.walkPhase += dt * 11;
      const swing = Math.sin(p.walkPhase) * 0.55;
      p.armL.rotation.x = swing;
      p.armR.rotation.x = -swing;
      p.legL.rotation.x = -swing;
      p.legR.rotation.x = swing;
    } else {
      p.armL.rotation.x *= 0.8;
      p.armR.rotation.x *= 0.8;
      p.legL.rotation.x *= 0.8;
      p.legR.rotation.x *= 0.8;
    }

    p.group.position.set(p.x, 0, p.z);
    p.group.rotation.y = p.rotY;
    capNhatDoiTuongGanNhatWalkMode();

    if (lab3dState.camera && lab3dState.controls && THREE) {
      const isCompact = window.innerWidth <= 640;
      const isShort = window.innerHeight <= 480;
      const camY = isCompact ? 5.1 : (isShort ? 4.5 : 4.3);
      const camZOff = isCompact ? 6.4 : (isShort ? 5.8 : 5.4);
      const camGoalPos = new THREE.Vector3(p.x * 0.72, camY, Math.min(11.4, p.z + camZOff));
      const camGoalTarget = new THREE.Vector3(p.x, 1.15, p.z - 0.7);
      lab3dState.camera.position.lerp(camGoalPos, Math.min(1, dt * 6));
      lab3dState.controls.target.lerp(camGoalTarget, Math.min(1, dt * 7));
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
  const focusKey = lab3dState.viewMode === "walk"
    ? (lab3dState.nearestWalkTarget ? lab3dState.nearestWalkTarget.key : null)
    : lab3dState.hoveredKey;
  let focusedItem = null;

  const allItems = lab3dState.devices.concat(lab3dState.extraProps);
  allItems.forEach((item) => {
    const isFocus = item.spec.key === focusKey;
    const isGuided = lab3dState.guidedZone !== "none" && item.spec.zone === lab3dState.guidedZone;
    item.hoverFactor += ((isFocus ? 1 : 0) - item.hoverFactor) * 0.18;
    const sc = 1 + item.hoverFactor * 0.045;
    item.group.scale.set(sc, sc, sc);
    const guideAlpha = isGuided ? 0.45 + 0.25 * Math.sin(t * 4) : 0;
    item.ringMat.opacity = Math.max(item.hoverFactor * 0.78, guideAlpha);
    if (isFocus) focusedItem = item;
  });

  const isTouchScreen = laCamUngLab3D();
  if (hoverLabel && wrap && focusedItem && !lab3dState.activeDeviceKey && THREE && !(lab3dState.viewMode === "walk" && isTouchScreen)) {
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
      if (e.pointerType === "touch" || lab3dState.activeDeviceKey || lab3dState.viewMode === "walk") return;
      const hit = timThietBiTaiToaDo(e.clientX, e.clientY);
      lab3dState.hoveredKey = hit ? hit.key : null;
      canvas.style.cursor = hit ? "pointer" : "grab";
    });

    canvas.addEventListener("pointerleave", () => {
      lab3dState.hoveredKey = null;
      canvas.style.cursor = "grab";
    });

    canvas.addEventListener("pointerdown", (e) => {
      lab3dState.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener("pointerup", (e) => {
      if (!lab3dState.pointerDownPos) return;
      const dist = Math.hypot(e.clientX - lab3dState.pointerDownPos.x, e.clientY - lab3dState.pointerDownPos.y);
      lab3dState.pointerDownPos = null;
      if (dist > 8) return;
      const hit = timThietBiTaiToaDo(e.clientX, e.clientY);
      if (hit) tuongTacVoiDoiTuong(hit);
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
          return !lab3dState.activeDeviceKey && !(pCard && !pCard.hidden);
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
      const pCard = document.getElementById("lab3DPodiumCard");
      if (pCard && !pCard.hidden) pCard.hidden = true;
    }

    if (lab3dState.mode !== "lab3d" || lab3dState.viewMode !== "walk" || lab3dState.activeDeviceKey) return;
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

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 80);
    const initPreset = window.innerWidth <= 640 ? LAB_CAMERA_PRESETS.overview.mobilePos : LAB_CAMERA_PRESETS.overview.pos;
    camera.position.set(initPreset[0], initPreset[1], initPreset[2]);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 4.2;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 1.4, -0.5);
    controls.addEventListener("start", () => {
      lab3dState.cameraGoal = null;
    });

    lab3dState.renderer = renderer;
    lab3dState.scene = scene;
    lab3dState.camera = camera;
    lab3dState.controls = controls;
    lab3dState.raycaster = new THREE.Raycaster();
    lab3dState.pointerNdc = new THREE.Vector2();

    xayDungCanhPhongLab3D();
    ganSuKienLab3D();
    capNhatKichThuocLab3D();

    lab3dState.initialized = true;
    lab3dState.initializing = false;
    if (loadingBadge) loadingBadge.hidden = true;

    batDauVongLapLab3D();

    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam) {
      const matched = LAB_DEVICE_SPECS.find((d) => d.tabKey === tabParam);
      if (matched) moThietBiLab3D(matched.key, true);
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
window.chonCapHocDanHuongLab3D = chonCapHocDanHuongLab3D;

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
