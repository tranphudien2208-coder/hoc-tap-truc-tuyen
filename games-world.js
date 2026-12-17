"use strict";

/* ==========================================================================
   HỌC VIỆN SỐ THẦY ĐIỀN — ĐỘNG CƠ THẾ GIỚI MỞ 2D (CANVAS HIDPI 60 FPS)
   Hợp nhất 4 khu vực trò chơi ôn bài + Joystick + Mini-map + Nhiệm vụ ngày
   ========================================================================== */

const KHOA_TIEN_DO_2D = "hocTapAcademy2D";
const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1600;

const WORLD_STATIONS = [
  {
    key: "arena",
    name: "Đấu Trường Triệu Phú & Tốc Độ",
    shortName: "Đấu Trường",
    x: 520,
    y: 440,
    buildingY: 220,
    color: "#f59e0b",
    accent: "#7c3aed",
    icon: "🏆"
  },
  {
    key: "binary",
    name: "Phòng Lab Nhị Phân",
    shortName: "Nhị Phân",
    x: 1880,
    y: 440,
    buildingY: 220,
    color: "#0ea5e9",
    accent: "#2563eb",
    icon: "💡"
  },
  {
    key: "meteor",
    name: "Trạm Vũ Trụ Gõ Phím",
    shortName: "Thiên Thạch",
    x: 520,
    y: 1220,
    buildingY: 1000,
    color: "#8b5cf6",
    accent: "#ec4899",
    icon: "🛸"
  },
  {
    key: "cyber",
    name: "Văn Phòng Thám Tử Mạng",
    shortName: "Thám Tử",
    x: 1880,
    y: 1220,
    buildingY: 1000,
    color: "#10b981",
    accent: "#059669",
    icon: "🕵️"
  }
];

const WORLD_OBSTACLES = [
  // Tòa nhà 4 khu vực (chỉ phần thân tường phía trên cổng dịch chuyển)
  { x: 370, y: 170, w: 300, h: 145 },
  { x: 1730, y: 170, w: 300, h: 145 },
  { x: 370, y: 950, w: 300, h: 145 },
  { x: 1730, y: 950, w: 300, h: 145 },
  // Đài phun nước trung tâm Quảng trường
  { x: 1145, y: 745, w: 110, h: 110 }
];

const WORLD_TREES = [
  { x: 160, y: 180, s: 1.0, phase: 0.2 },
  { x: 240, y: 580, s: 0.9, phase: 1.4 },
  { x: 900, y: 200, s: 1.1, phase: 2.3 },
  { x: 1500, y: 200, s: 1.0, phase: 0.9 },
  { x: 2220, y: 220, s: 1.05, phase: 3.1 },
  { x: 2200, y: 620, s: 0.95, phase: 2.7 },
  { x: 200, y: 980, s: 1.0, phase: 1.8 },
  { x: 2210, y: 1020, s: 1.0, phase: 0.5 },
  { x: 920, y: 1420, s: 1.05, phase: 2.1 },
  { x: 1480, y: 1420, s: 0.95, phase: 1.1 },
  { x: 210, y: 1440, s: 1.0, phase: 3.4 },
  { x: 2190, y: 1440, s: 1.05, phase: 0.7 }
];

const WORLD_LAMPS = [
  { x: 860, y: 420 },
  { x: 1540, y: 420 },
  { x: 860, y: 1200 },
  { x: 1540, y: 1200 },
  { x: 1050, y: 700 },
  { x: 1350, y: 900 }
];

const WORLD_SKINS = {
  student: { label: "Học sinh", body: "#2563eb", trim: "#f59e0b", head: "#fde68a", hat: "#1e293b", type: "student" },
  robot: { label: "Robot AI", body: "#0ea5e9", trim: "#38bdf8", head: "#cbd5e1", hat: "#0284c7", type: "robot" },
  astronaut: { label: "Phi hành gia", body: "#f8fafc", trim: "#3b82f6", head: "#f59e0b", hat: "#e2e8f0", type: "astronaut" },
  detective: { label: "Thám tử", body: "#78350f", trim: "#f59e0b", head: "#fde68a", hat: "#451a03", type: "detective" }
};

const worldState = {
  initialized: false,
  viewMode: "world", // "world" | "classic"
  stationOpen: null,
  running: false,
  rafId: null,
  lastTs: 0,
  elapsed: 0,
  width: 960,
  height: 490,
  soundOn: true,
  player: {
    x: 1200,
    y: 920,
    radius: 18,
    speed: 250,
    dir: "down",
    walkPhase: 0,
    moving: false,
    skin: "student",
    target: null
  },
  camera: {
    x: 720,
    y: 675
  },
  keys: {},
  joyVec: { x: 0, y: 0 },
  joyPointerId: null,
  nearestTarget: null,
  footprints: [],
  footprintTimer: 0,
  particles: [],
  floatingTexts: [],
  progress: {
    xp: 0,
    bestXp: 0,
    stars: 0,
    skin: "student",
    dailyDate: "",
    questsDone: { arena: false, binary: false, meteor: false, cyber: false },
    badgeUnlocked: false
  },
  pendingCelebrate: null
};

function layNgayHomNayChuoi() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function docTienDoTheGioi2D() {
  const today = layNgayHomNayChuoi();
  try {
    const raw = localStorage.getItem(KHOA_TIEN_DO_2D);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && typeof data === "object") {
        worldState.progress.xp = Number(data.xp || 0);
        worldState.progress.bestXp = Math.max(worldState.progress.xp, Number(data.bestXp || 0));
        worldState.progress.stars = Number(data.stars || 0);
        if (WORLD_SKINS[data.skin]) {
          worldState.progress.skin = data.skin;
          worldState.player.skin = data.skin;
        }
        if (data.dailyDate === today && data.questsDone) {
          worldState.progress.dailyDate = today;
          worldState.progress.questsDone = {
            arena: Boolean(data.questsDone.arena),
            binary: Boolean(data.questsDone.binary),
            meteor: Boolean(data.questsDone.meteor),
            cyber: Boolean(data.questsDone.cyber)
          };
          worldState.progress.badgeUnlocked = Boolean(data.badgeUnlocked);
          return;
        }
      }
    }
  } catch (_) {}
  worldState.progress.dailyDate = today;
  worldState.progress.questsDone = { arena: false, binary: false, meteor: false, cyber: false };
  worldState.progress.badgeUnlocked = false;
}

function luuTienDoTheGioi2D() {
  try {
    localStorage.setItem(KHOA_TIEN_DO_2D, JSON.stringify(worldState.progress));
  } catch (_) {}
}

function tinhCapBacHocVien(xp) {
  if (xp >= 2000) return "Hiệp sĩ Công nghệ";
  if (xp >= 1000) return "Kỹ sư Sáng tạo";
  if (xp >= 400) return "Nhà Thám hiểm Số";
  return "Tân binh Số";
}

function capNhatHudVaNhiemVu2D() {
  const xpEl = document.getElementById("worldXpStat");
  const starsEl = document.getElementById("worldStarsStat");
  const rankEl = document.getElementById("worldRankStat");
  const bestEl = document.getElementById("worldBestXpStat");
  const badgeEl = document.getElementById("worldBadgeStatus");
  const questsList = document.getElementById("worldQuestsList");
  const skinSel = document.getElementById("worldSkinSelect");

  const p = worldState.progress;
  if (xpEl) xpEl.textContent = `⚡ XP: ${p.xp}`;
  if (starsEl) starsEl.textContent = `⭐ Sao tri thức: ${p.stars}`;
  if (rankEl) rankEl.textContent = `🎖️ Cấp bậc: ${p.badgeUnlocked ? "Hiệp sĩ Công nghệ" : tinhCapBacHocVien(p.xp)}`;
  if (bestEl) bestEl.textContent = `🏆 Kỷ lục XP: ${p.bestXp}`;
  if (skinSel && skinSel.value !== p.skin) skinSel.value = p.skin;

  if (badgeEl) {
    if (p.badgeUnlocked) {
      badgeEl.className = "saas-pill is-green";
      badgeEl.textContent = "🛡️ Huy hiệu: Hiệp sĩ Công nghệ";
    } else {
      const count = Object.values(p.questsDone).filter(Boolean).length;
      badgeEl.className = "saas-pill is-amber";
      badgeEl.textContent = `Tiến độ ngày: ${count}/4 khu vực`;
    }
  }

  if (questsList) {
    questsList.innerHTML = "";
    WORLD_STATIONS.forEach((st) => {
      const done = Boolean(p.questsDone[st.key]);
      const pill = document.createElement("div");
      pill.className = `world-quest-pill${done ? " is-done" : ""}`;
      pill.textContent = `${done ? "✅" : "⭕"} ${st.icon} ${st.shortName}`;
      questsList.appendChild(pill);
    });
  }
}

function taoHieuUngHat2D(x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 45 + Math.random() * 110;
    worldState.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.9,
      size: 3 + Math.random() * 3.5,
      color
    });
  }
}

function themChuNoi2D(x, y, text, color) {
  worldState.floatingTexts.push({
    x,
    y,
    text,
    color: color || "#fde047",
    life: 1.4
  });
}

function ghiNhanTienDoTheGioi2D(stationKey, xpGained, starsGained) {
  if (!worldState.initialized) docTienDoTheGioi2D();
  const xp = Math.max(0, Math.round(xpGained || 0));
  const stars = Math.max(0, Math.round(starsGained || 0));
  worldState.progress.xp += xp;
  worldState.progress.stars += stars;
  if (worldState.progress.xp > worldState.progress.bestXp) {
    worldState.progress.bestXp = worldState.progress.xp;
  }

  let unlockedNow = false;
  if (stationKey && Object.prototype.hasOwnProperty.call(worldState.progress.questsDone, stationKey)) {
    worldState.progress.questsDone[stationKey] = true;
    const allDone = Object.values(worldState.progress.questsDone).every(Boolean);
    if (allDone && !worldState.progress.badgeUnlocked) {
      worldState.progress.badgeUnlocked = true;
      worldState.progress.xp += 300;
      worldState.progress.stars += 3;
      if (worldState.progress.xp > worldState.progress.bestXp) {
        worldState.progress.bestXp = worldState.progress.xp;
      }
      unlockedNow = true;
    }
  }

  luuTienDoTheGioi2D();
  capNhatHudVaNhiemVu2D();
  if (xp > 0 || unlockedNow) {
    worldState.pendingCelebrate = unlockedNow
      ? { text: "🛡️ MỞ KHÓA HIỆP SĨ CÔNG NGHỆ +300 XP!", color: "#22c55e" }
      : { text: `+${xp} XP${stars ? ` +${stars}⭐` : ""}`, color: "#fde047" };
  }
}

function kiemTraVaChamChuNhat(px, py, radius, box) {
  const closestX = Math.max(box.x, Math.min(px, box.x + box.w));
  const closestY = Math.max(box.y, Math.min(py, box.y + box.h));
  const dx = px - closestX;
  const dy = py - closestY;
  return dx * dx + dy * dy < radius * radius;
}

function viTriHopLe2D(px, py) {
  const r = worldState.player.radius;
  if (px < 60 + r || px > WORLD_WIDTH - 60 - r || py < 60 + r || py > WORLD_HEIGHT - 60 - r) {
    return false;
  }
  for (let i = 0; i < WORLD_OBSTACLES.length; i += 1) {
    if (kiemTraVaChamChuNhat(px, py, r, WORLD_OBSTACLES[i])) return false;
  }
  return true;
}

function diChuyenNhanVatCoVaCham(dx, dy) {
  const p = worldState.player;
  if (dx !== 0 && viTriHopLe2D(p.x + dx, p.y)) {
    p.x += dx;
  }
  if (dy !== 0 && viTriHopLe2D(p.x, p.y + dy)) {
    p.y += dy;
  }
}

function timDoiTuongGanNhat() {
  const p = worldState.player;
  let best = null;
  let bestDist = 115;

  WORLD_STATIONS.forEach((st) => {
    const dist = Math.hypot(p.x - st.x, p.y - st.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = { kind: "station", data: st, dist };
    }
  });

  const mentorDist = Math.hypot(p.x - 1200, p.y - 710);
  if (mentorDist < 105 && mentorDist < bestDist) {
    best = { kind: "mentor", data: { name: "Thầy Điền", x: 1200, y: 710 }, dist: mentorDist };
  }
  return best;
}

function tuongTacVoiDoiTuongGanNhat() {
  const target = worldState.nearestTarget;
  if (!target) return;
  if (target.kind === "station") {
    moTramTroChoi2D(target.data.key);
  } else if (target.kind === "mentor") {
    const toast = document.getElementById("worldNpcToast");
    const title = document.getElementById("worldNpcTitle");
    const body = document.getElementById("worldNpcBody");
    const poolCount = typeof layNganHangCauHoiGame === "function"
      ? layNganHangCauHoiGame({ includeTrueFalse: true }).length
      : 0;
    if (title) title.textContent = "👨‍🏫 Thầy Điền — Hiệu trưởng Học Viện Số";
    if (body) {
      body.textContent = `Chào em! Hiện có ${poolCount} câu hỏi ôn tập sẵn sàng. Hãy ghé thăm 4 cổng thử thách quanh quảng trường (hoặc bấm lên Bản đồ nhỏ) để nhận đủ 4 dấu tích mở khóa huy hiệu Hiệp sĩ Công nghệ nhé!`;
    }
    if (toast) toast.hidden = false;
  }
}

function dichChuyenNhanh2D(zoneKey, autoOpenStation) {
  if (worldState.viewMode !== "world") {
    chuyenCheDoTrangTroChoi("world");
  }
  const p = worldState.player;
  p.target = null;
  if (zoneKey === "plaza") {
    p.x = 1200;
    p.y = 920;
    taoHieuUngHat2D(p.x, p.y, "#38bdf8", 16);
    themChuNoi2D(p.x, p.y - 36, "🏫 Quảng trường!", "#38bdf8");
    return;
  }
  const st = WORLD_STATIONS.find((s) => s.key === zoneKey);
  if (!st) return;
  p.x = st.x;
  p.y = st.y + 62;
  taoHieuUngHat2D(p.x, p.y, st.color, 18);
  if (autoOpenStation) {
    moTramTroChoi2D(st.key);
  } else {
    themChuNoi2D(p.x, p.y - 38, `${st.icon} ${st.shortName}`, st.color);
  }
}

function moTramTroChoi2D(stationKey) {
  const st = WORLD_STATIONS.find((s) => s.key === stationKey) || WORLD_STATIONS[0];
  worldState.stationOpen = st.key;
  worldState.keys = {};
  worldState.player.target = null;

  const host = document.getElementById("classicModeHost");
  const modalBar = document.getElementById("worldStationModalBar");
  const modalTitle = document.getElementById("worldStationModalTitle");
  const tabsBar = document.getElementById("classicTabsBar");

  if (tabsBar) tabsBar.hidden = true;
  if (modalTitle) modalTitle.textContent = `${st.icon} ${st.name}`;
  if (modalBar) modalBar.hidden = false;
  if (host) {
    host.classList.remove("is-world-hidden");
    host.classList.add("is-station-modal");
  }
  if (typeof chuyenTabTroChoi === "function") {
    chuyenTabTroChoi(st.key);
  }
}

function dongTramTroChoi2D() {
  worldState.stationOpen = null;
  if (typeof tamDungArenaKhiChuyenTab === "function") tamDungArenaKhiChuyenTab();
  if (typeof tamDungBinaryKhiChuyenTab === "function") tamDungBinaryKhiChuyenTab();
  if (typeof tamDungMeteorKhiChuyenTab === "function") tamDungMeteorKhiChuyenTab();

  const host = document.getElementById("classicModeHost");
  const modalBar = document.getElementById("worldStationModalBar");
  if (modalBar) modalBar.hidden = true;
  if (host && worldState.viewMode === "world") {
    host.classList.remove("is-station-modal");
    host.classList.add("is-world-hidden");
  }

  if (worldState.pendingCelebrate) {
    taoHieuUngHat2D(worldState.player.x, worldState.player.y - 10, worldState.pendingCelebrate.color, 24);
    themChuNoi2D(worldState.player.x, worldState.player.y - 42, worldState.pendingCelebrate.text, worldState.pendingCelebrate.color);
    worldState.pendingCelebrate = null;
  }
}

function chuyenCheDoTrangTroChoi(mode) {
  const isWorld = mode !== "classic";
  worldState.viewMode = isWorld ? "world" : "classic";

  const worldSec = document.getElementById("world2DSection");
  const host = document.getElementById("classicModeHost");
  const tabsBar = document.getElementById("classicTabsBar");
  const modalBar = document.getElementById("worldStationModalBar");
  const btnW = document.getElementById("btnSwitchWorld2D");
  const btnC = document.getElementById("btnSwitchClassic");

  if (btnW) btnW.className = isWorld ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (btnC) btnC.className = !isWorld ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";

  if (isWorld) {
    if (worldSec) worldSec.hidden = false;
    if (modalBar) modalBar.hidden = true;
    if (tabsBar) tabsBar.hidden = true;
    if (host) {
      host.classList.remove("is-station-modal");
      host.classList.add("is-world-hidden");
    }
    chinhKichThuocCanvas2D();
    batDauVongLap2D();
  } else {
    dungVongLap2D();
    if (worldSec) worldSec.hidden = true;
    if (modalBar) modalBar.hidden = true;
    if (tabsBar) tabsBar.hidden = false;
    if (host) {
      host.classList.remove("is-station-modal", "is-world-hidden");
    }
    if (typeof chuyenTabTroChoi === "function") {
      chuyenTabTroChoi(gameCoreState && gameCoreState.currentTab ? gameCoreState.currentTab : "arena");
    }
  }
}

function chinhKichThuocCanvas2D() {
  const canvas = document.getElementById("worldCanvas");
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth || 900;
  const ch = canvas.clientHeight || 490;
  worldState.width = cw;
  worldState.height = ch;

  const targetW = Math.round(cw * dpr);
  const targetH = Math.round(ch * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
}

function veHinhChuNhatBoGoc(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function veToaNha2D(ctx, st, isDark, t) {
  const bx = st.x - 150;
  const by = st.buildingY - 40;
  const bw = 300;
  const bh = 140;

  // Bóng đổ công trình
  ctx.fillStyle = isDark ? "rgba(0,0,0,0.45)" : "rgba(15, 23, 42, 0.14)";
  veHinhChuNhatBoGoc(ctx, bx + 10, by + 16, bw, bh, 18);
  ctx.fill();

  // Mặt tiền tòa nhà isometric-lite
  ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
  ctx.strokeStyle = isDark ? st.color : "#cbd5e1";
  ctx.lineWidth = 2.5;
  veHinhChuNhatBoGoc(ctx, bx, by + 32, bw, bh - 32, 16);
  ctx.fill();
  ctx.stroke();

  // Mái nổi phát sáng trên
  const roofGrad = ctx.createLinearGradient(bx, by, bx + bw, by + 64);
  roofGrad.addColorStop(0, st.color);
  roofGrad.addColorStop(1, st.accent);
  ctx.fillStyle = roofGrad;
  veHinhChuNhatBoGoc(ctx, bx - 6, by, bw + 12, 62, 16);
  ctx.fill();

  // Bảng tên khu vực trên mái
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 17px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${st.icon} ${st.shortName.toUpperCase()}`, st.x, by + 31);

  // Cửa sổ / Màn hình LED nhấp nháy ở mặt tiền
  for (let i = 0; i < 4; i += 1) {
    const wx = bx + 28 + i * 68;
    const wy = by + 76;
    const blink = Math.sin(t * 4 + i * 1.3 + st.x) > 0;
    ctx.fillStyle = st.key === "binary" && blink
      ? "#38bdf8"
      : (isDark ? "#0f172a" : "#e2e8f0");
    veHinhChuNhatBoGoc(ctx, wx, wy, 42, 34, 8);
    ctx.fill();
    if (st.key === "binary") {
      ctx.fillStyle = blink ? "#0f172a" : "#38bdf8";
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillText(blink ? "1010" : "0101", wx + 21, wy + 17);
    }
  }

  // Vòng cổng dịch chuyển xoay tròn
  ctx.save();
  ctx.translate(st.x, st.y);
  const pulse = 1 + 0.08 * Math.sin(t * 3.5);
  const portalGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 56 * pulse);
  portalGlow.addColorStop(0, `${st.color}cc`);
  portalGlow.addColorStop(1, "transparent");
  ctx.fillStyle = portalGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 56 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(t * 1.5);
  ctx.strokeStyle = st.color;
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate(-t * 2.6);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function veCay2D(ctx, tree, isDark, t) {
  const sway = Math.sin(t * 1.8 + tree.phase) * 3.5;
  ctx.save();
  ctx.translate(tree.x, tree.y);
  ctx.scale(tree.s, tree.s);

  ctx.fillStyle = isDark ? "rgba(0,0,0,0.4)" : "rgba(15, 23, 42, 0.14)";
  ctx.beginPath();
  ctx.ellipse(4, 24, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#78350f";
  ctx.fillRect(-6, 4, 12, 22);

  ctx.fillStyle = isDark ? "#065f46" : "#16a34a";
  ctx.beginPath();
  ctx.arc(sway, -8, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDark ? "#10b981" : "#4ade80";
  ctx.beginPath();
  ctx.arc(sway - 6, -16, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function veNhanVat2D(ctx, x, y, skinKey, dir, walkPhase, moving, labelText, isMentor) {
  const skin = WORLD_SKINS[skinKey] || WORLD_SKINS.student;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(worldState.elapsed * 2.5) * 1.2;
  const stride = moving ? Math.sin(walkPhase) * 6 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Bóng chân
  ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 16, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hai chân bước
  ctx.fillStyle = "#1e293b";
  veHinhChuNhatBoGoc(ctx, -10, 6 + stride * 0.5, 7, 11, 3);
  ctx.fill();
  veHinhChuNhatBoGoc(ctx, 3, 6 - stride * 0.5, 7, 11, 3);
  ctx.fill();

  // Thân áo
  ctx.fillStyle = isMentor ? "#7c3aed" : skin.body;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  veHinhChuNhatBoGoc(ctx, -13, -12 - bob, 26, 22, 8);
  ctx.fill();
  ctx.stroke();

  // Dải nhấn áo
  ctx.fillStyle = isMentor ? "#fde047" : skin.trim;
  ctx.fillRect(-11, -3 - bob, 22, 4);

  // Đầu nhân vật
  ctx.fillStyle = isMentor ? "#fde68a" : skin.head;
  ctx.beginPath();
  if (skin.type === "robot") {
    veHinhChuNhatBoGoc(ctx, -13, -34 - bob, 26, 22, 7);
    ctx.fill();
    ctx.stroke();
    // Ăng-ten robot phát sáng
    ctx.beginPath();
    ctx.moveTo(0, -34 - bob);
    ctx.lineTo(0, -42 - bob);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, -44 - bob, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(0, -23 - bob, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (skin.type === "detective") {
      ctx.fillStyle = skin.hat;
      ctx.fillRect(-16, -33 - bob, 32, 4);
      veHinhChuNhatBoGoc(ctx, -10, -41 - bob, 20, 10, 4);
      ctx.fill();
    } else if (skin.type === "astronaut") {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -23 - bob, 15.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Tóc học sinh / thầy giáo
      ctx.fillStyle = isMentor ? "#334155" : skin.hat;
      ctx.beginPath();
      ctx.arc(0, -26 - bob, 12.5, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mắt hướng theo chiều đi
  if (dir !== "up") {
    const eyeOffX = dir === "left" ? -4 : (dir === "right" ? 4 : 0);
    ctx.fillStyle = skin.type === "robot" ? "#0f172a" : "#0f172a";
    ctx.beginPath();
    ctx.arc(-4.5 + eyeOffX, -23 - bob, 2.2, 0, Math.PI * 2);
    ctx.arc(4.5 + eyeOffX, -23 - bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bảng tên trên đầu
  ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
  const textW = ctx.measureText(labelText).width + 16;
  ctx.fillStyle = isMentor ? "rgba(124, 58, 237, 0.92)" : "rgba(15, 23, 42, 0.82)";
  veHinhChuNhatBoGoc(ctx, -textW / 2, -62 - bob, textW, 20, 999);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(labelText, 0, -52 - bob);

  ctx.restore();
}

function veKhungCanhTheGioi() {
  const canvas = document.getElementById("worldCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  chinhKichThuocCanvas2D();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const vw = worldState.width;
  const vh = worldState.height;
  const isDark = document.body.classList.contains("dark-mode");
  const t = worldState.elapsed;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);

  ctx.save();
  ctx.translate(-Math.round(worldState.camera.x), -Math.round(worldState.camera.y));

  // 1. Nền sân Học viện (Ngày / Đêm Cyberpunk)
  ctx.fillStyle = isDark ? "#0b1120" : "#e8f7ee";
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Lưới ô vuông nhẹ tạo cảm giác sân vector sắc nét
  ctx.strokeStyle = isDark ? "rgba(56, 189, 248, 0.06)" : "rgba(22, 163, 74, 0.08)";
  ctx.lineWidth = 1;
  const gridStep = 80;
  const startX = Math.floor(worldState.camera.x / gridStep) * gridStep;
  const endX = Math.min(WORLD_WIDTH, worldState.camera.x + vw + gridStep);
  const startY = Math.floor(worldState.camera.y / gridStep) * gridStep;
  const endY = Math.min(WORLD_HEIGHT, worldState.camera.y + vh + gridStep);
  ctx.beginPath();
  for (let gx = startX; gx <= endX; gx += gridStep) {
    ctx.moveTo(gx, startY);
    ctx.lineTo(gx, endY);
  }
  for (let gy = startY; gy <= endY; gy += gridStep) {
    ctx.moveTo(startX, gy);
    ctx.lineTo(endX, gy);
  }
  ctx.stroke();

  // Viền hàng rào học viện
  ctx.strokeStyle = isDark ? "#334155" : "#86efac";
  ctx.lineWidth = 12;
  ctx.strokeRect(48, 48, WORLD_WIDTH - 96, WORLD_HEIGHT - 96);

  // 2. Đường lát gạch nối 4 khu vực qua Quảng trường trung tâm
  const pathFill = isDark ? "#17253e" : "#f1f5f9";
  const pathEdge = isDark ? "#38bdf8" : "#cbd5e1";
  ctx.fillStyle = pathFill;
  ctx.strokeStyle = pathEdge;
  ctx.lineWidth = 3;

  // Đại lộ ngang trên & dưới & dọc
  const paths = [
    { x: 460, y: 380, w: 1480, h: 120 },
    { x: 460, y: 1160, w: 1480, h: 120 },
    { x: 460, y: 380, w: 120, h: 900 },
    { x: 1820, y: 380, w: 120, h: 900 },
    { x: 1130, y: 380, w: 140, h: 900 },
    { x: 460, y: 740, w: 1480, h: 120 }
  ];
  paths.forEach((pRect) => {
    ctx.fillRect(pRect.x, pRect.y, pRect.w, pRect.h);
    ctx.strokeRect(pRect.x, pRect.y, pRect.w, pRect.h);
  });

  // Quảng trường trung tâm
  ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
  ctx.beginPath();
  ctx.arc(1200, 800, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isDark ? "#a855f7" : "#93c5fd";
  ctx.stroke();

  // Đài phun nước trung tâm
  ctx.fillStyle = isDark ? "#0f172a" : "#dbeafe";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1200, 800, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1200, 800, 18 + Math.sin(t * 4) * 5, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Hiệu ứng dấu chân
  worldState.footprints.forEach((fp) => {
    ctx.fillStyle = isDark ? `rgba(56, 189, 248, ${fp.alpha})` : `rgba(37, 99, 235, ${fp.alpha})`;
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Điểm đích Click-to-move
  if (worldState.player.target) {
    const trg = worldState.player.target;
    const rad = 10 + Math.sin(t * 8) * 4;
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(trg.x, trg.y, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4. Các tòa nhà & cổng dịch chuyển
  WORLD_STATIONS.forEach((st) => veToaNha2D(ctx, st, isDark, t));

  // 5. Cây cối đung đưa & Đèn đường
  WORLD_TREES.forEach((tree) => veCay2D(ctx, tree, isDark, t));
  WORLD_LAMPS.forEach((lamp) => {
    if (isDark) {
      const halo = ctx.createRadialGradient(lamp.x, lamp.y - 20, 4, lamp.x, lamp.y - 20, 75);
      halo.addColorStop(0, "rgba(253, 224, 71, 0.35)");
      halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y - 20, 75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#475569";
    ctx.fillRect(lamp.x - 3, lamp.y - 24, 6, 30);
    ctx.fillStyle = isDark ? "#fde047" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y - 27, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 6. Thầy Điền NPC (trước đài phun nước) & Nhân vật chính (sắp xếp theo trục Y)
  const entities = [
    {
      y: 710,
      draw: () => veNhanVat2D(ctx, 1200, 710, "student", "down", 0, false, "👨‍🏫 Thầy Điền", true)
    },
    {
      y: worldState.player.y,
      draw: () => {
        const p = worldState.player;
        const label = (WORLD_SKINS[p.skin] || WORLD_SKINS.student).label;
        veNhanVat2D(ctx, p.x, p.y, p.skin, p.dir, p.walkPhase, p.moving, label, false);
      }
    }
  ].sort((a, b) => a.y - b.y);
  entities.forEach((e) => e.draw());

  // 7. Gợi ý phím [E] / [Space] nổi trên cổng hoặc NPC gần nhất
  if (worldState.nearestTarget) {
    const trg = worldState.nearestTarget.data;
    const hintLabel = worldState.nearestTarget.kind === "station"
      ? `[E / Space] Vào ${trg.shortName}`
      : "[E / Space] Nói chuyện với Thầy Điền";
    ctx.font = "800 12px 'Be Vietnam Pro', sans-serif";
    const hw = ctx.measureText(hintLabel).width + 20;
    const hy = trg.y - 68 + Math.sin(t * 5) * 3;
    ctx.fillStyle = "rgba(124, 58, 237, 0.94)";
    veHinhChuNhatBoGoc(ctx, trg.x - hw / 2, hy, hw, 24, 999);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hintLabel, trg.x, hy + 12);
  }

  // 8. Hạt nổ & chữ điểm nổi
  worldState.particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  worldState.floatingTexts.forEach((ft) => {
    ctx.globalAlpha = Math.min(1, ft.life);
    ctx.font = "800 15px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;

  ctx.restore();
  veBanDoNho2D();
}

function veBanDoNho2D() {
  const mini = document.getElementById("worldMinimapCanvas");
  if (!mini) return;
  const ctx = mini.getContext("2d");
  if (!ctx) return;
  const mw = mini.width;
  const mh = mini.height;
  const sx = mw / WORLD_WIDTH;
  const sy = mh / WORLD_HEIGHT;

  ctx.clearRect(0, 0, mw, mh);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, mw, mh);

  // Vẽ trục đường nối
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.strokeRect(520 * sx, 440 * sy, (1880 - 520) * sx, (1220 - 440) * sy);
  ctx.beginPath();
  ctx.moveTo(1200 * sx, 440 * sy);
  ctx.lineTo(1200 * sx, 1220 * sy);
  ctx.moveTo(520 * sx, 800 * sy);
  ctx.lineTo(1880 * sx, 800 * sy);
  ctx.stroke();

  // Điểm Quảng trường
  ctx.fillStyle = "#a855f7";
  ctx.beginPath();
  ctx.arc(1200 * sx, 800 * sy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Điểm 4 trạm
  WORLD_STATIONS.forEach((st) => {
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.arc(st.x * sx, st.y * sy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nhân vật hiện tại
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(worldState.player.x * sx, worldState.player.y * sy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function capNhatTrangThaiTheGioi(dt) {
  worldState.elapsed += dt;
  const p = worldState.player;
  const k = worldState.keys;

  let vx = 0;
  let vy = 0;
  if (k.KeyW || k.ArrowUp) vy -= 1;
  if (k.KeyS || k.ArrowDown) vy += 1;
  if (k.KeyA || k.ArrowLeft) vx -= 1;
  if (k.KeyD || k.ArrowRight) vx += 1;

  if (Math.hypot(worldState.joyVec.x, worldState.joyVec.y) > 0.1) {
    vx = worldState.joyVec.x;
    vy = worldState.joyVec.y;
  }

  if (vx !== 0 || vy !== 0) {
    p.target = null;
    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
  } else if (p.target) {
    const dx = p.target.x - p.x;
    const dy = p.target.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 10) {
      p.target = null;
    } else {
      vx = dx / dist;
      vy = dy / dist;
    }
  }

  p.moving = Math.hypot(vx, vy) > 0.05;
  if (p.moving) {
    const prevX = p.x;
    const prevY = p.y;
    diChuyenNhanVatCoVaCham(vx * p.speed * dt, vy * p.speed * dt);
    if (Math.abs(vx) > Math.abs(vy)) {
      p.dir = vx < 0 ? "left" : "right";
    } else {
      p.dir = vy < 0 ? "up" : "down";
    }
    p.walkPhase += dt * 13;

    worldState.footprintTimer += dt;
    if (worldState.footprintTimer >= 0.18 && Math.hypot(p.x - prevX, p.y - prevY) > 0.5) {
      worldState.footprintTimer = 0;
      worldState.footprints.push({ x: p.x, y: p.y + 15, alpha: 0.35 });
      if (worldState.footprints.length > 18) worldState.footprints.shift();
    }
  }

  worldState.footprints = worldState.footprints.filter((fp) => {
    fp.alpha -= dt * 0.25;
    return fp.alpha > 0.02;
  });

  worldState.particles = worldState.particles.filter((pt) => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  worldState.floatingTexts = worldState.floatingTexts.filter((ft) => {
    ft.y -= 28 * dt;
    ft.life -= dt;
    return ft.life > 0;
  });

  // Camera bám mượt
  const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - worldState.width, p.x - worldState.width / 2));
  const targetCamY = Math.max(0, Math.min(WORLD_HEIGHT - worldState.height, p.y - worldState.height / 2));
  const lerp = Math.min(1, dt * 8.5);
  worldState.camera.x += (targetCamX - worldState.camera.x) * lerp;
  worldState.camera.y += (targetCamY - worldState.camera.y) * lerp;

  // Kiểm tra cổng / NPC gần nhất
  worldState.nearestTarget = timDoiTuongGanNhat();
  const interactBtn = document.getElementById("worldInteractBtn");
  const zoneBanner = document.getElementById("worldZoneBanner");
  if (interactBtn) {
    if (worldState.nearestTarget) {
      interactBtn.disabled = false;
      interactBtn.textContent = worldState.nearestTarget.kind === "station"
        ? `⚡ Vào ${worldState.nearestTarget.data.shortName}`
        : "💬 Hỏi Thầy Điền";
    } else {
      interactBtn.disabled = true;
      interactBtn.textContent = "⚡ Tương tác";
    }
  }
  if (zoneBanner) {
    if (worldState.nearestTarget && worldState.nearestTarget.kind === "station") {
      zoneBanner.textContent = `${worldState.nearestTarget.data.icon} Cổng ${worldState.nearestTarget.data.name} · Bấm E / Space để vào`;
    } else {
      zoneBanner.textContent = "🏫 Học Viện Số Thầy Điền · Dùng WASD / Mũi tên / Click để khám phá";
    }
  }
}

function vongLapChinh2D(now) {
  if (!worldState.running || worldState.viewMode !== "world") return;
  if (!worldState.lastTs) worldState.lastTs = now;
  const dt = Math.min(0.05, Math.max(0.001, (now - worldState.lastTs) / 1000));
  worldState.lastTs = now;

  if (!worldState.stationOpen) {
    capNhatTrangThaiTheGioi(dt);
  }
  veKhungCanhTheGioi();
  worldState.rafId = requestAnimationFrame(vongLapChinh2D);
}

function batDauVongLap2D() {
  if (worldState.running) return;
  worldState.running = true;
  worldState.lastTs = 0;
  worldState.rafId = requestAnimationFrame(vongLapChinh2D);
}

function dungVongLap2D() {
  worldState.running = false;
  if (worldState.rafId) {
    cancelAnimationFrame(worldState.rafId);
    worldState.rafId = null;
  }
}

function ganSuKienDieuKhien2D() {
  const canvas = document.getElementById("worldCanvas");
  const mini = document.getElementById("worldMinimapCanvas");
  const joyZone = document.getElementById("worldJoystickZone");
  const joyKnob = document.getElementById("worldJoystickKnob");
  const interactBtn = document.getElementById("worldInteractBtn");
  const skinSel = document.getElementById("worldSkinSelect");
  const soundBtn = document.getElementById("worldSoundBtn");
  const fsBtn = document.getElementById("worldFullscreenBtn");
  const stageWrap = document.getElementById("worldStageWrap");

  window.addEventListener("keydown", (e) => {
    if (worldState.viewMode !== "world" || worldState.stationOpen) return;
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
      worldState.keys[e.code] = true;
    } else if (e.code === "KeyE" || e.code === "Space") {
      if (worldState.nearestTarget) {
        e.preventDefault();
        tuongTacVoiDoiTuongGanNhat();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    delete worldState.keys[e.code];
  });

  window.addEventListener("blur", () => {
    worldState.keys = {};
  });

  if (canvas) {
    canvas.addEventListener("click", (e) => {
      if (worldState.viewMode !== "world" || worldState.stationOpen) return;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const wx = sx + worldState.camera.x;
      const wy = sy + worldState.camera.y;

      // Nếu bấm trúng cổng đang ở ngay gần -> mở trạm luôn
      const hitStation = WORLD_STATIONS.find((st) => Math.hypot(wx - st.x, wy - st.y) <= 46);
      if (hitStation && Math.hypot(worldState.player.x - hitStation.x, worldState.player.y - hitStation.y) <= 125) {
        moTramTroChoi2D(hitStation.key);
        return;
      }

      worldState.player.target = {
        x: Math.max(85, Math.min(WORLD_WIDTH - 85, wx)),
        y: Math.max(85, Math.min(WORLD_HEIGHT - 85, wy))
      };
    });
  }

  if (mini) {
    mini.addEventListener("click", (e) => {
      const rect = mini.getBoundingClientRect();
      const wx = ((e.clientX - rect.left) / rect.width) * WORLD_WIDTH;
      const wy = ((e.clientY - rect.top) / rect.height) * WORLD_HEIGHT;

      let chosen = "plaza";
      let bestDist = Math.hypot(wx - 1200, wy - 800);
      WORLD_STATIONS.forEach((st) => {
        const d = Math.hypot(wx - st.x, wy - st.y);
        if (d < bestDist) {
          bestDist = d;
          chosen = st.key;
        }
      });
      dichChuyenNhanh2D(chosen, false);
    });
  }

  if (joyZone && joyKnob) {
    const updateJoy = (clientX, clientY) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = 30;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      worldState.joyVec = { x: dx / maxR, y: dy / maxR };
    };
    const resetJoy = () => {
      worldState.joyPointerId = null;
      joyKnob.style.transform = "translate(0px, 0px)";
      worldState.joyVec = { x: 0, y: 0 };
    };
    joyZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      worldState.joyPointerId = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointermove", (e) => {
      if (worldState.joyPointerId !== e.pointerId) return;
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointerup", resetJoy);
    joyZone.addEventListener("pointercancel", resetJoy);
  }

  if (interactBtn) interactBtn.addEventListener("click", tuongTacVoiDoiTuongGanNhat);
  document.getElementById("worldNpcCloseBtn")?.addEventListener("click", () => {
    const toast = document.getElementById("worldNpcToast");
    if (toast) toast.hidden = true;
  });

  if (skinSel) {
    skinSel.addEventListener("change", () => {
      const key = WORLD_SKINS[skinSel.value] ? skinSel.value : "student";
      worldState.player.skin = key;
      worldState.progress.skin = key;
      luuTienDoTheGioi2D();
      taoHieuUngHat2D(worldState.player.x, worldState.player.y, "#38bdf8", 12);
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      worldState.soundOn = !worldState.soundOn;
      if (typeof arenaState === "object") arenaState.soundOn = worldState.soundOn;
      soundBtn.textContent = worldState.soundOn ? "🔊 Âm thanh" : "🔇 Tắt tiếng";
      soundBtn.setAttribute("aria-pressed", String(worldState.soundOn));
    });
  }

  if (fsBtn && stageWrap) {
    fsBtn.addEventListener("click", () => {
      const entering = !stageWrap.classList.contains("is-fullscreen");
      stageWrap.classList.toggle("is-fullscreen", entering);
      fsBtn.textContent = entering ? "✕ Thoát toàn màn" : "⛶ Toàn màn hình";
      setTimeout(chinhKichThuocCanvas2D, 60);
    });
  }

  window.addEventListener("resize", chinhKichThuocCanvas2D);
}

function khoiTaoTheGioi2D() {
  if (worldState.initialized) return;
  worldState.initialized = true;
  docTienDoTheGioi2D();
  capNhatHudVaNhiemVu2D();
  ganSuKienDieuKhien2D();

  // Căn camera ban đầu quanh nhân vật
  chinhKichThuocCanvas2D();
  worldState.camera.x = Math.max(0, Math.min(WORLD_WIDTH - worldState.width, worldState.player.x - worldState.width / 2));
  worldState.camera.y = Math.max(0, Math.min(WORLD_HEIGHT - worldState.height, worldState.player.y - worldState.height / 2));

  const params = new URLSearchParams(window.location.search);
  const modeParam = params.get("mode");
  if (modeParam === "classic" || params.get("game")) {
    chuyenCheDoTrangTroChoi("classic");
  } else {
    chuyenCheDoTrangTroChoi("world");
  }
}

document.addEventListener("DOMContentLoaded", khoiTaoTheGioi2D);
