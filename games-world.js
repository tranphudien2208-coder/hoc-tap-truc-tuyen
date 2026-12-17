"use strict";

/* ==========================================================================
   HỌC VIỆN SỐ THẦY ĐIỀN — THẾ GIỚI MỞ 2D (4 KHU VỰC TÍCH HỢP + PHI THUYỀN)
   Bắc: Đấu Trường (Bục A/B/C/D) | Đông: Nhị Phân (Công tắc điện)
   Tây: Phi Thuyền Gõ Phím (Parallax 3 lớp + Laser) | Nam: An Ninh Mạng
   ========================================================================== */

const KHOA_TIEN_DO_2D = "hocTapAcademy2D";
const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1600;

const WORLD_STATIONS = [
  { key: "arena", name: "Khu Bắc · Đấu Trường Tri Thức", shortName: "Đấu Trường", x: 1200, y: 245, color: "#f59e0b", accent: "#7c3aed", icon: "🏛️" },
  { key: "binary", name: "Khu Đông · Phòng Điện Nhị Phân", shortName: "Nhị Phân", x: 1920, y: 715, color: "#0ea5e9", accent: "#2563eb", icon: "⚡" },
  { key: "meteor", name: "Khu Tây · Trạm Vũ Trụ Gõ Phím", shortName: "Vũ Trụ", x: 450, y: 775, color: "#8b5cf6", accent: "#ec4899", icon: "🚀" },
  { key: "cyber", name: "Khu Nam · Trung Tâm An Ninh Mạng", shortName: "An Ninh Mạng", x: 1200, y: 1320, color: "#10b981", accent: "#059669", icon: "🕵️" }
];

const WORLD_OBSTACLES = [
  { x: 940, y: 65, w: 520, h: 120 },     // Tòa Đấu Trường (Bắc)
  { x: 1790, y: 560, w: 260, h: 105 },   // Cổng Khóa Nhị Phân (Đông)
  { x: 320, y: 575, w: 260, h: 105 },    // Bệ phóng Vũ Trụ (Tây)
  { x: 940, y: 1415, w: 520, h: 115 },   // Trung Tâm An Ninh Mạng (Nam)
  { x: 1152, y: 762, w: 96, h: 96 }      // Đài phun nước Quảng trường
];

const WORLD_TREES = [
  { x: 180, y: 190, s: 1.0, phase: 0.2 }, { x: 640, y: 210, s: 0.95, phase: 1.3 },
  { x: 1750, y: 210, s: 1.05, phase: 2.1 }, { x: 2210, y: 190, s: 1.0, phase: 0.8 },
  { x: 220, y: 1380, s: 1.0, phase: 1.9 }, { x: 640, y: 1380, s: 0.9, phase: 2.9 },
  { x: 1760, y: 1380, s: 0.95, phase: 0.4 }, { x: 2210, y: 1380, s: 1.05, phase: 3.3 }
];

const WORLD_LAMPS = [
  { x: 980, y: 560 }, { x: 1420, y: 560 },
  { x: 980, y: 1040 }, { x: 1420, y: 1040 },
  { x: 760, y: 720 }, { x: 1620, y: 720 }
];

const SERVER_TERMINALS = [
  { x: 960, y: 1275, caseIdx: 0, label: "SRV-01" },
  { x: 1120, y: 1275, caseIdx: 1, label: "SRV-02" },
  { x: 1280, y: 1275, caseIdx: 2, label: "SRV-03" },
  { x: 1440, y: 1275, caseIdx: 3, label: "SRV-04" }
];

const ARENA_PADS = [
  { idx: 0, letter: "A", x: 975, y: 315, r: 44 },
  { idx: 1, letter: "B", x: 1125, y: 315, r: 44 },
  { idx: 2, letter: "C", x: 1275, y: 315, r: 44 },
  { idx: 3, letter: "D", x: 1425, y: 315, r: 44 }
];

const WORLD_SKINS = {
  student: { label: "Học sinh", body: "#2563eb", trim: "#f59e0b", head: "#fde68a", hat: "#1e293b", type: "student" },
  robot: { label: "Robot AI", body: "#0ea5e9", trim: "#38bdf8", head: "#cbd5e1", hat: "#0284c7", type: "robot" },
  astronaut: { label: "Phi hành gia", body: "#f8fafc", trim: "#3b82f6", head: "#f59e0b", hat: "#e2e8f0", type: "astronaut" },
  detective: { label: "Thám tử", body: "#78350f", trim: "#f59e0b", head: "#fde68a", hat: "#451a03", type: "detective" }
};

const worldState = {
  initialized: false,
  viewMode: "world",
  stationOpen: null,
  currentZone: "plaza",
  spaceMode: false,
  running: false,
  rafId: null,
  lastTs: 0,
  elapsed: 0,
  width: 960,
  height: 490,
  soundOn: true,
  player: { x: 1200, y: 920, radius: 18, speed: 265, dir: "down", walkPhase: 0, moving: false, skin: "student", target: null },
  camera: { x: 720, y: 675 },
  keys: {},
  joyVec: { x: 0, y: 0 },
  joyPointerId: null,
  nearestTarget: null,
  activeArenaPad: -1,
  arenaPadCharge: 0,
  activeSwitchIdx: -1,
  binarySurgeTimer: 0,
  starsOnMap: [
    { id: 0, x: 1060, y: 800, taken: false },
    { id: 1, x: 1340, y: 800, taken: false },
    { id: 2, x: 1200, y: 635, taken: false },
    { id: 3, x: 1200, y: 985, taken: false },
    { id: 4, x: 860, y: 800, taken: false },
    { id: 5, x: 1540, y: 800, taken: false }
  ],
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
  pendingCelebrate: null,
  space: {
    shipX: 480,
    score: 0,
    destroyed: 0,
    lives: 5,
    meteors: [],
    lasers: [],
    parallax: [],
    spawnTimer: 0,
    shake: 0,
    prevInput: "",
    nextId: 1
  }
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
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const spd = 55 + Math.random() * 145;
    worldState.particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0.65 + Math.random() * 0.4,
      maxLife: 1.05,
      size: 3 + Math.random() * 3.5,
      color
    });
  }
}

function phaoGiayArena2D() {
  const colors = ["#f59e0b", "#22c55e", "#38bdf8", "#a855f7", "#ef4444", "#fde047"];
  ARENA_PADS.forEach((pad) => {
    taoHieuUngHat2D(pad.x, pad.y - 10, colors[pad.idx % colors.length], 14);
  });
}

function themChuNoi2D(x, y, text, color) {
  worldState.floatingTexts.push({ x, y, text, color: color || "#fde047", life: 1.5 });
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
    if (Object.values(worldState.progress.questsDone).every(Boolean) && !worldState.progress.badgeUnlocked) {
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
    const label = unlockedNow
      ? "🛡️ HIỆP SĨ CÔNG NGHỆ +300 XP!"
      : `+${xp} XP${stars ? ` +${stars}⭐` : ""}`;
    const col = unlockedNow ? "#22c55e" : "#fde047";
    if (worldState.stationOpen || worldState.spaceMode) {
      worldState.pendingCelebrate = { text: label, color: col };
    } else {
      taoHieuUngHat2D(worldState.player.x, worldState.player.y - 10, col, 22);
      themChuNoi2D(worldState.player.x, worldState.player.y - 42, label, col);
    }
  }
}

/* --- Vị trí công tắc Nhị phân trên sàn Khu Đông --- */
function layDanhSachCongTacNhiPhan2D() {
  const width = (typeof binState === "object" && binState.bitWidth) ? binState.bitWidth : 6;
  const cols = width <= 4 ? 4 : Math.ceil(width / 2);
  const startX = width <= 4 ? 1710 : 1710 + (4 - cols) * 65;
  const out = [];
  for (let i = 0; i < width; i += 1) {
    const power = width - 1 - i;
    const weight = Math.pow(2, power);
    const row = width <= 4 ? 0 : (i < cols ? 0 : 1);
    const col = width <= 4 ? i : (i < cols ? i : i - cols);
    out.push({
      idx: i,
      weight,
      bit: (typeof binState === "object" && binState.bits) ? (binState.bits[i] ? 1 : 0) : 0,
      x: startX + col * 135,
      y: row === 0 ? 775 : 890,
      r: 34
    });
  }
  return out;
}

/* --- Đồng bộ UI Bối cảnh 4 Khu Vực --- */
function capNhatKhungArenaTrong2D() {
  if (typeof arenaState !== "object" || !arenaState.initialized) return;
  const metaEl = document.getElementById("worldArenaMeta");
  const qEl = document.getElementById("worldArenaQText");
  const rowEl = document.getElementById("worldArenaOptsRow");
  const fbEl = document.getElementById("worldArenaFeedback");
  if (!qEl || !rowEl) return;

  const qItem = arenaState.deck && arenaState.deck[arenaState.index];
  if (!qItem) {
    qEl.innerHTML = "Hãy bấm <strong>🏆 Triệu Phú</strong> hoặc chọn bộ câu hỏi phía trên để bắt đầu!";
    rowEl.innerHTML = "";
    return;
  }

  if (metaEl) {
    metaEl.textContent = arenaState.mode === "speed"
      ? `🏛️ Đấu Trường Tốc Độ (${arenaState.timeLeft}s) · Câu ${arenaState.index + 1}`
      : `🏛️ Đấu Trường Triệu Phú · Câu ${arenaState.index + 1}/${arenaState.deck.length}`;
  }
  qEl.innerHTML = typeof lamSachHtmlAnToanGame === "function" ? lamSachHtmlAnToanGame(qItem.q) : qItem.q;
  if (typeof renderKaTeXNeuCo === "function") renderKaTeXNeuCo(qEl);

  const opts = arenaState.currentDisplayOpts || qItem.opts || [];
  const labels = ["A", "B", "C", "D"];
  rowEl.innerHTML = "";
  opts.forEach((optHtml, dispIdx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "world-ctx-opt-btn";
    if (arenaState.eliminatedIndices && arenaState.eliminatedIndices.includes(dispIdx)) {
      btn.classList.add("is-eliminated");
      btn.disabled = true;
    }
    if (arenaState.answeredCurrent) {
      btn.disabled = true;
      if (dispIdx === arenaState.currentMappedAns) btn.classList.add("is-correct");
      else if (dispIdx === arenaState.lastChosenIdx) btn.classList.add("is-wrong");
    }
    const cleanOpt = typeof lamSachHtmlAnToanGame === "function" ? lamSachHtmlAnToanGame(optHtml) : optHtml;
    btn.innerHTML = `<span class="arena-opt-key">${labels[dispIdx]}</span><span>${cleanOpt}</span>`;
    btn.addEventListener("click", () => {
      if (typeof chonDapAnArena === "function") chonDapAnArena(dispIdx);
    });
    rowEl.appendChild(btn);
  });

  if (fbEl) {
    if (!arenaState.answeredCurrent) {
      fbEl.textContent = "💡 Chạy nhân vật lên bục phát sáng A / B / C / D trên sàn (hoặc bấm trực tiếp) để chốt đáp án!";
    } else if (arenaState.lastResultOk) {
      fbEl.innerHTML = `✅ Chính xác! <button type="button" class="btn btn-primary btn-sm" style="margin-left:8px;" onclick="if(arenaState.playing){arenaState.index+=1;hienThiCauHoiArena();}else{batDauVanArena();}">➡️ Câu tiếp theo</button>`;
    } else {
      fbEl.innerHTML = `❌ Chưa đúng! <button type="button" class="btn btn-secondary btn-sm" style="margin-left:8px;" onclick="batDauVanArena()">🔄 Chơi ván mới</button>`;
    }
  }
}

function capNhatKhungBinaryTrong2D(matchedNow) {
  const status = document.getElementById("worldBinaryStatus");
  const sel = document.getElementById("worldBinWidthSelect");
  if (typeof binState !== "object") return;
  if (matchedNow) worldState.binarySurgeTimer = 1.4;
  if (sel && String(binState.bitWidth) !== sel.value) sel.value = String(binState.bitWidth);
  if (!status) return;
  const curSum = typeof tinhTongBitHienTai === "function" ? tinhTongBitHienTai() : 0;
  status.textContent = curSum === binState.targetVal
    ? `🎉 TUYỆT VỜI! Mạch điện khớp chính xác ${binState.bits.join("")}₂ = ${binState.targetVal} (+50 XP, +1⭐)!`
    : `🎯 Mục tiêu cổng: ${binState.targetVal} | Tổng mạch điện hiện tại: ${curSum} | Nhị phân: ${binState.bits.join("")}₂`;
}

function capNhatKhungCyberTrong2D() {
  const status = document.getElementById("worldCyberStatus");
  if (!status || typeof cyberState !== "object") return;
  const solvedCount = cyberState.solvedSet ? cyberState.solvedSet.size : 0;
  const totalShown = SERVER_TERMINALS.length;
  status.textContent = `Đã bảo vệ ${Math.min(solvedCount, totalShown)}/${totalShown} máy chủ trọng yếu · Tổng điểm Thám tử: ${cyberState.score || 0}`;
}

function moHoSoCyberTu2D(caseIndex) {
  if (typeof cyberState === "object" && Number.isInteger(caseIndex) && cyberState.cases[caseIndex]) {
    cyberState.index = caseIndex;
    if (typeof veHoSoCyberHienTai === "function") veHoSoCyberHienTai();
  }
  moTramTroChoi2D("cyber");
}

/* --- Chế độ Phi Thuyền Gõ Phím (Parallax 3 lớp + Laser + Nổ hạt) --- */
function khoiTaoSaoParallax() {
  const stars = [];
  for (let i = 0; i < 65; i += 1) {
    const layer = i % 3;
    stars.push({
      x: Math.random() * 1200,
      y: Math.random() * 600,
      speed: layer === 0 ? 22 : (layer === 1 ? 52 : 95),
      size: layer === 0 ? 1.2 : (layer === 1 ? 2.0 : 2.8),
      alpha: layer === 0 ? 0.45 : (layer === 1 ? 0.72 : 0.95)
    });
  }
  worldState.space.parallax = stars;
}

function diChuyenPhiThuyenNgang(dir) {
  const vw = worldState.width || 800;
  worldState.space.shipX = Math.max(42, Math.min(vw - 42, worldState.space.shipX + dir * 48));
}

function sinhThienThachPhiThuyen() {
  const topicSel = document.getElementById("worldSpaceTopic");
  const topic = topicSel ? topicSel.value : "vietnamese";
  let bank = (typeof METEOR_WORD_BANKS === "object" && METEOR_WORD_BANKS[topic])
    ? METEOR_WORD_BANKS[topic]
    : ["bàn phím", "thuật toán", "dữ liệu", "an toàn"];
  if (topic === "review" && typeof layTuKhoaOnTapChoThienThach === "function") {
    const custom = layTuKhoaOnTapChoThienThach();
    if (custom.length >= 4) bank = custom;
  }
  const word = bank[Math.floor(Math.random() * bank.length)];
  const vw = worldState.width || 800;
  worldState.space.meteors.push({
    id: worldState.space.nextId++,
    text: word,
    x: Math.max(70, Math.min(vw - 70, 70 + Math.random() * (vw - 140))),
    y: -26,
    speed: 44 + Math.random() * 24 + Math.min(30, worldState.space.destroyed * 2)
  });
}

function batTatCheDoPhiThuyen2D(active) {
  worldState.spaceMode = Boolean(active);
  const playBar = document.getElementById("worldSpacePlayBar");
  const launchBtn = document.getElementById("worldSpaceLaunchBtn");
  const exitBtn = document.getElementById("worldSpaceExitBtn");
  const hud = document.getElementById("worldSpaceHud");
  const zoneBanner = document.getElementById("worldZoneBanner");
  const miniWrap = document.getElementById("worldMinimapWrap");
  const joyZone = document.getElementById("worldJoystickZone");
  const inp = document.getElementById("worldSpaceInput");

  if (playBar) playBar.hidden = !active;
  if (launchBtn) launchBtn.hidden = active;
  if (exitBtn) exitBtn.hidden = !active;
  if (miniWrap) miniWrap.hidden = active;
  if (joyZone) joyZone.style.display = active ? "none" : "";

  if (active) {
    worldState.space.shipX = (worldState.width || 800) / 2;
    worldState.space.meteors = [];
    worldState.space.lasers = [];
    worldState.space.lives = 5;
    worldState.space.score = 0;
    worldState.space.destroyed = 0;
    worldState.space.spawnTimer = 1.4;
    worldState.space.prevInput = "";
    if (!worldState.space.parallax.length) khoiTaoSaoParallax();
    sinhThienThachPhiThuyen();
    if (zoneBanner) zoneBanner.textContent = "🚀 PHI THUYỀN GÕ PHÍM (Telex/VNI) · Gõ từ khóa để bắn laser!";
    if (hud) hud.textContent = "Điểm vũ trụ: 0 | Đã bắn: 0 | Lá chắn: ❤️❤️❤️❤️❤️";
    if (inp) {
      inp.value = "";
      inp.focus();
    }
  } else {
    if (hud) hud.innerHTML = "Bấm <strong>🚀 Cất cánh ngay</strong> hoặc phím <code>E</code> để lên phi thuyền chiến đấu trên nền sao 3 lớp!";
    if (worldState.pendingCelebrate) {
      taoHieuUngHat2D(worldState.player.x, worldState.player.y - 10, worldState.pendingCelebrate.color, 24);
      themChuNoi2D(worldState.player.x, worldState.player.y - 42, worldState.pendingCelebrate.text, worldState.pendingCelebrate.color);
      worldState.pendingCelebrate = null;
    }
  }
}

function capNhatPhiThuyen2D(dt) {
  const sp = worldState.space;
  const vw = worldState.width || 800;
  const vh = worldState.height || 490;

  if (sp.shake > 0) sp.shake = Math.max(0, sp.shake - dt * 1.4);

  sp.parallax.forEach((st) => {
    st.y += st.speed * dt;
    if (st.y > vh + 4) {
      st.y = -4;
      st.x = Math.random() * vw;
    }
  });

  sp.spawnTimer += dt;
  if (sp.spawnTimer >= 2.2 && sp.meteors.length < 4) {
    sp.spawnTimer = 0;
    sinhThienThachPhiThuyen();
  }

  const remain = [];
  sp.meteors.forEach((m) => {
    m.y += m.speed * dt;
    if (m.y >= vh - 68) {
      sp.lives = Math.max(0, sp.lives - 1);
      sp.shake = 0.28;
      taoHieuUngHat2D(m.x, vh - 72, "#ef4444", 16);
      if (sp.lives <= 0) {
        sp.meteors = [];
        const hud = document.getElementById("worldSpaceHud");
        if (hud) hud.textContent = `💥 Hết lá chắn! Đạt ${sp.score} điểm (${sp.destroyed} thiên thạch). Bấm Cất cánh để chơi lại!`;
        batTatCheDoPhiThuyen2D(false);
        return;
      }
      const hud = document.getElementById("worldSpaceHud");
      if (hud) hud.textContent = `Điểm vũ trụ: ${sp.score} | Đã bắn: ${sp.destroyed} | Lá chắn: ${"❤️".repeat(sp.lives)}`;
    } else {
      remain.push(m);
    }
  });
  if (worldState.spaceMode) sp.meteors = remain;

  sp.lasers = sp.lasers.filter((ls) => {
    ls.life -= dt;
    return ls.life > 0;
  });

  worldState.particles = worldState.particles.filter((pt) => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  worldState.floatingTexts = worldState.floatingTexts.filter((ft) => {
    ft.y -= 32 * dt;
    ft.life -= dt;
    return ft.life > 0;
  });
}

function vePhiThuyen2D(ctx, vw, vh) {
  const sp = worldState.space;
  ctx.save();
  if (sp.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10 * sp.shake * 3, (Math.random() - 0.5) * 10 * sp.shake * 3);
  }

  // Nền không gian sâu
  const bg = ctx.createLinearGradient(0, 0, 0, vh);
  bg.addColorStop(0, "#020617");
  bg.addColorStop(1, "#0f172a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, vw, vh);

  // 3 lớp sao parallax
  sp.parallax.forEach((st) => {
    ctx.fillStyle = `rgba(224, 242, 254, ${st.alpha})`;
    ctx.beginPath();
    ctx.arc(st.x % vw, st.y, st.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // Tia Laser
  sp.lasers.forEach((ls) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ls.life * 4);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(ls.x1, ls.y1);
    ctx.lineTo(ls.x2, ls.y2);
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });

  // Thiên thạch & tiền tố khớp chữ đã gõ
  const typed = (sp.prevInput || "").trim().toLowerCase();
  sp.meteors.forEach((m) => {
    const match = typed.length > 0 && m.text.toLowerCase().startsWith(typed);
    ctx.font = "800 15px 'Be Vietnam Pro', sans-serif";
    const tw = ctx.measureText(m.text).width + 28;
    ctx.fillStyle = match ? "#1e1b4b" : "#1e293b";
    ctx.strokeStyle = match ? "#fde047" : "#64748b";
    ctx.lineWidth = match ? 2.5 : 2;
    veHinhChuNhatBoGoc(ctx, m.x - tw / 2, m.y - 18, tw, 36, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (match) {
      const done = m.text.slice(0, typed.length);
      const rest = m.text.slice(typed.length);
      const fullW = ctx.measureText(m.text).width;
      const doneW = ctx.measureText(done).width;
      ctx.textAlign = "left";
      ctx.fillStyle = "#4ade80";
      ctx.fillText(done, m.x - fullW / 2, m.y);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(rest, m.x - fullW / 2 + doneW, m.y);
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(m.text, m.x, m.y);
    }
  });

  // Phi thuyền chiến đấu ở đáy
  const sx = sp.shipX;
  const sy = vh - 46;
  ctx.save();
  ctx.translate(sx, sy);
  // Lửa động cơ
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(-8, 16);
  ctx.lineTo(0, 26 + Math.random() * 8);
  ctx.lineTo(8, 16);
  ctx.closePath();
  ctx.fill();

  // Thân tàu
  ctx.fillStyle = "#3b82f6";
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(22, 16);
  ctx.lineTo(6, 10);
  ctx.lineTo(-6, 10);
  ctx.lineTo(-22, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(0, -4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hạt nổ & chữ nổi
  worldState.particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  });
  worldState.floatingTexts.forEach((ft) => {
    ctx.globalAlpha = Math.min(1, ft.life);
    ctx.font = "800 15px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* --- Va chạm & Điều hướng Khu vực --- */
function kiemTraVaChamChuNhat(px, py, radius, box) {
  const closestX = Math.max(box.x, Math.min(px, box.x + box.w));
  const closestY = Math.max(box.y, Math.min(py, box.y + box.h));
  const dx = px - closestX;
  const dy = py - closestY;
  return dx * dx + dy * dy < radius * radius;
}

function viTriHopLe2D(px, py) {
  const r = worldState.player.radius;
  if (px < 60 + r || px > WORLD_WIDTH - 60 - r || py < 60 + r || py > WORLD_HEIGHT - 60 - r) return false;
  for (let i = 0; i < WORLD_OBSTACLES.length; i += 1) {
    if (kiemTraVaChamChuNhat(px, py, r, WORLD_OBSTACLES[i])) return false;
  }
  return true;
}

function diChuyenNhanVatCoVaCham(dx, dy) {
  const p = worldState.player;
  if (dx !== 0 && viTriHopLe2D(p.x + dx, p.y)) p.x += dx;
  if (dy !== 0 && viTriHopLe2D(p.x, p.y + dy)) p.y += dy;
}

function xacDinhKhuVucHienTai() {
  const { x, y } = worldState.player;
  if (y < 470 && Math.abs(x - 1200) < 420) return "arena";
  if (x > 1520 && Math.abs(y - 800) < 350) return "binary";
  if (x < 780 && Math.abs(y - 800) < 350) return "meteor";
  if (y > 1130 && Math.abs(x - 1200) < 420) return "cyber";
  return "plaza";
}

function capNhatHienThiPanelKhuVuc() {
  const zone = xacDinhKhuVucHienTai();
  if (zone === worldState.currentZone && !worldState._forceCtxSync) return;
  worldState.currentZone = zone;
  worldState._forceCtxSync = false;

  const arenaCtx = document.getElementById("worldArenaContext");
  const binCtx = document.getElementById("worldBinaryContext");
  const spaceCtx = document.getElementById("worldSpaceContext");
  const cyberCtx = document.getElementById("worldCyberContext");

  if (arenaCtx) arenaCtx.hidden = zone !== "arena";
  if (binCtx) binCtx.hidden = zone !== "binary";
  if (spaceCtx) spaceCtx.hidden = zone !== "meteor" && !worldState.spaceMode;
  if (cyberCtx) cyberCtx.hidden = zone !== "cyber";

  if (zone === "arena") capNhatKhungArenaTrong2D();
  else if (zone === "binary") capNhatKhungBinaryTrong2D();
  else if (zone === "cyber") capNhatKhungCyberTrong2D();
}

function timDoiTuongGanNhat() {
  const p = worldState.player;
  let best = null;
  let bestDist = 110;

  WORLD_STATIONS.forEach((st) => {
    const dist = Math.hypot(p.x - st.x, p.y - st.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = { kind: "station", data: st, dist };
    }
  });

  if (xacDinhKhuVucHienTai() === "cyber") {
    SERVER_TERMINALS.forEach((srv) => {
      const dist = Math.hypot(p.x - srv.x, p.y - srv.y);
      if (dist < 85 && dist < bestDist) {
        bestDist = dist;
        best = { kind: "server", data: srv, dist };
      }
    });
  }

  const boardDist = Math.hypot(p.x - 1035, p.y - 740);
  if (boardDist < 95 && boardDist < bestDist) {
    bestDist = boardDist;
    best = { kind: "board", data: { name: "Bảng Chọn bài học", x: 1035, y: 740 }, dist: boardDist };
  }

  const mentorDist = Math.hypot(p.x - 1200, p.y - 715);
  if (mentorDist < 100 && mentorDist < bestDist) {
    best = { kind: "mentor", data: { name: "Thầy Điền AI", x: 1200, y: 715 }, dist: mentorDist };
  }
  return best;
}

function tuongTacVoiDoiTuongGanNhat() {
  const target = worldState.nearestTarget;
  if (!target) return;
  if (target.kind === "station") {
    if (target.data.key === "meteor") batTatCheDoPhiThuyen2D(true);
    else moTramTroChoi2D(target.data.key);
  } else if (target.kind === "server") {
    moHoSoCyberTu2D(target.data.caseIdx);
  } else if (target.kind === "board") {
    document.querySelector(".game-source-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
    const sel = document.getElementById("gameSourceSelect");
    if (sel) sel.focus();
  } else if (target.kind === "mentor") {
    const toast = document.getElementById("worldNpcToast");
    const title = document.getElementById("worldNpcTitle");
    const body = document.getElementById("worldNpcBody");
    const poolCount = typeof layNganHangCauHoiGame === "function"
      ? layNganHangCauHoiGame({ includeTrueFalse: true }).length
      : 0;
    if (title) title.textContent = "👨‍🏫 Thầy Điền AI — Hướng dẫn viên Học Viện Số";
    if (body) {
      body.textContent = `Chào em! Hãy thu thập Sao tri thức ⭐ quanh quảng trường và ghé 4 khu vực Bắc (Đấu Trường A-D), Đông (Mạch điện Nhị phân), Tây (Phi thuyền Gõ phím), Nam (An ninh mạng). Hiện có ${poolCount} câu hỏi ôn tập sẵn sàng!`;
    }
    if (toast) toast.hidden = false;
  }
}

function dichChuyenNhanh2D(zoneKey, autoOpenStation) {
  if (worldState.viewMode !== "world") chuyenCheDoTrangTroChoi("world");
  if (worldState.spaceMode) batTatCheDoPhiThuyen2D(false);

  const p = worldState.player;
  p.target = null;
  if (zoneKey === "plaza") {
    p.x = 1200; p.y = 920;
    taoHieuUngHat2D(p.x, p.y, "#38bdf8", 16);
    themChuNoi2D(p.x, p.y - 36, "🏫 Quảng trường!", "#38bdf8");
    capNhatHienThiPanelKhuVuc();
    return;
  }
  const st = WORLD_STATIONS.find((s) => s.key === zoneKey);
  if (!st) return;
  p.x = st.x;
  p.y = st.key === "arena" ? 395 : (st.key === "binary" ? 840 : (st.key === "meteor" ? 820 : 1220));
  taoHieuUngHat2D(p.x, p.y, st.color, 18);
  worldState._forceCtxSync = true;
  capNhatHienThiPanelKhuVuc();

  if (autoOpenStation) {
    if (st.key === "meteor") batTatCheDoPhiThuyen2D(true);
    else moTramTroChoi2D(st.key);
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
  if (typeof chuyenTabTroChoi === "function") chuyenTabTroChoi(st.key);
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
  worldState._forceCtxSync = true;
  capNhatHienThiPanelKhuVuc();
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
    worldState._forceCtxSync = true;
    capNhatHienThiPanelKhuVuc();
    batDauVongLap2D();
  } else {
    batTatCheDoPhiThuyen2D(false);
    dungVongLap2D();
    if (worldSec) worldSec.hidden = true;
    if (modalBar) modalBar.hidden = true;
    if (tabsBar) tabsBar.hidden = false;
    if (host) host.classList.remove("is-station-modal", "is-world-hidden");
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

function veNgoiSaoVang2D(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const ang = (Math.PI * i) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function veKhuBacDauTruong(ctx, isDark, t) {
  // Tòa Đấu Trường Bắc
  ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  veHinhChuNhatBoGoc(ctx, 940, 65, 520, 120, 18);
  ctx.fill();
  ctx.stroke();

  const grad = ctx.createLinearGradient(940, 65, 1460, 120);
  grad.addColorStop(0, "#f59e0b");
  grad.addColorStop(1, "#7c3aed");
  ctx.fillStyle = grad;
  veHinhChuNhatBoGoc(ctx, 935, 55, 530, 56, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 19px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🏛️ ĐẤU TRƯỜNG TRI THỨC (A · B · C · D)", 1200, 83);

  // Sàn bục 4 đáp án A / B / C / D
  const padColors = ["#3b82f6", "#8b5cf6", "#0ea5e9", "#f59e0b"];
  ARENA_PADS.forEach((pad) => {
    const eliminated = typeof arenaState === "object" && arenaState.eliminatedIndices && arenaState.eliminatedIndices.includes(pad.idx);
    const isAnswered = typeof arenaState === "object" && arenaState.answeredCurrent;
    const isCorrect = isAnswered && arenaState.currentMappedAns === pad.idx;
    const isWrongChosen = isAnswered && !isCorrect && arenaState.lastChosenIdx === pad.idx;

    ctx.save();
    ctx.globalAlpha = eliminated ? 0.25 : 1;
    ctx.fillStyle = isCorrect ? "#22c55e" : (isWrongChosen ? "#ef4444" : (isDark ? "#0f172a" : "#ffffff"));
    ctx.strokeStyle = isCorrect ? "#16a34a" : padColors[pad.idx];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, pad.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vòng tiến độ khi học sinh đứng lên bục
    if (worldState.activeArenaPad === pad.idx && worldState.arenaPadCharge > 0) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(pad.x, pad.y, pad.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, worldState.arenaPadCharge / 0.52));
      ctx.stroke();
    }

    ctx.fillStyle = isCorrect || isWrongChosen ? "#ffffff" : (isDark ? "#f8fafc" : "#0f172a");
    ctx.font = "800 22px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pad.letter, pad.x, pad.y);
    ctx.restore();
  });

  // Cổng chính Triệu Phú / Đổi chế độ
  veCongDichChuyen2D(ctx, 1200, 225, "#f59e0b", t);
}

function veKhuDongNhiPhan(ctx, isDark, t) {
  // Cổng Khóa Số phía trên Phòng Điện Nhị Phân
  ctx.fillStyle = isDark ? "#0f172a" : "#1e293b";
  ctx.strokeStyle = worldState.binarySurgeTimer > 0 ? "#22c55e" : "#38bdf8";
  ctx.lineWidth = 3.5;
  veHinhChuNhatBoGoc(ctx, 1790, 560, 260, 105, 16);
  ctx.fill();
  ctx.stroke();

  const tgt = typeof binState === "object" ? binState.targetVal : 42;
  const cur = typeof tinhTongBitHienTai === "function" ? tinhTongBitHienTai() : 0;
  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 13px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("⚡ CỔNG KHÓA NHỊ PHÂN", 1920, 588);
  ctx.fillStyle = worldState.binarySurgeTimer > 0 ? "#4ade80" : "#fde047";
  ctx.font = "800 21px 'JetBrains Mono', monospace";
  ctx.fillText(`MỤC TIÊU: ${tgt} (${cur})`, 1920, 626);

  // Vẽ dây dẫn điện & công tắc sàn 128..1
  const switches = layDanhSachCongTacNhiPhan2D();
  switches.forEach((sw) => {
    const active = sw.bit === 1 || worldState.binarySurgeTimer > 0;
    ctx.strokeStyle = active ? (worldState.binarySurgeTimer > 0 ? "#22c55e" : "#38bdf8") : (isDark ? "#334155" : "#cbd5e1");
    ctx.lineWidth = active ? 4.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(sw.x, sw.y - sw.r);
    ctx.lineTo(sw.x, 705);
    ctx.lineTo(1920, 665);
    ctx.stroke();

    // Hạt xung điện chạy trên dây đang bật
    if (active) {
      const prog = (t * 1.4 + sw.idx * 0.15) % 1;
      const ex = sw.x + (1920 - sw.x) * Math.max(0, (prog - 0.5) * 2);
      const ey = prog < 0.5 ? (sw.y - sw.r) - (sw.y - sw.r - 705) * (prog * 2) : 705 - 40 * ((prog - 0.5) * 2);
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Công tắc sàn hình vuông phát sáng
    ctx.fillStyle = sw.bit ? "#2563eb" : (isDark ? "#1e293b" : "#ffffff");
    ctx.strokeStyle = sw.bit ? "#fde047" : "#64748b";
    ctx.lineWidth = 3;
    veHinhChuNhatBoGoc(ctx, sw.x - sw.r, sw.y - sw.r, sw.r * 2, sw.r * 2, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = sw.bit ? "#fde047" : (isDark ? "#f8fafc" : "#0f172a");
    ctx.font = "800 18px 'JetBrains Mono', monospace";
    ctx.fillText(String(sw.bit), sw.x, sw.y - 6);
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = sw.bit ? "#bfdbfe" : "#64748b";
    ctx.fillText(String(sw.weight), sw.x, sw.y + 16);
  });

  veCongDichChuyen2D(ctx, 1920, 715, "#0ea5e9", t);
}

function veKhuTayVuTru(ctx, isDark, t) {
  ctx.fillStyle = isDark ? "#1e1b4b" : "#ffffff";
  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 3;
  veHinhChuNhatBoGoc(ctx, 320, 575, 260, 105, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#8b5cf6";
  veHinhChuNhatBoGoc(ctx, 316, 565, 268, 48, 14);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 16px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🚀 TRẠM VŨ TRỤ GÕ PHÍM", 450, 589);

  ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
  ctx.font = "700 12.5px 'Be Vietnam Pro', sans-serif";
  ctx.fillText("Telex / VNI · Bắn Laser", 450, 646);

  veCongDichChuyen2D(ctx, 450, 775, "#8b5cf6", t);
}

function veKhuNamAnNinh(ctx, isDark, t) {
  ctx.fillStyle = isDark ? "#064e3b" : "#ffffff";
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 3;
  veHinhChuNhatBoGoc(ctx, 940, 1415, 520, 115, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#059669";
  veHinhChuNhatBoGoc(ctx, 935, 1415, 530, 50, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 18px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🕵️ TRUNG TÂM AN NINH MẠNG", 1200, 1440);

  // 4 trạm máy chủ cảnh báo Đỏ / Xanh bảo vệ
  const blink = Math.sin(t * 7) > 0;
  SERVER_TERMINALS.forEach((srv) => {
    const isSolved = typeof cyberState === "object" && cyberState.solvedSet && cyberState.solvedSet.has(srv.caseIdx);
    ctx.fillStyle = isDark ? "#0f172a" : "#1e293b";
    ctx.strokeStyle = isSolved ? "#22c55e" : (blink ? "#ef4444" : "#f59e0b");
    ctx.lineWidth = 3.5;
    veHinhChuNhatBoGoc(ctx, srv.x - 36, srv.y - 34, 72, 68, 12);
    ctx.fill();
    ctx.stroke();

    // Màn hình cảnh báo trên máy chủ
    ctx.fillStyle = isSolved ? "#16a34a" : (blink ? "#dc2626" : "#991b1b");
    veHinhChuNhatBoGoc(ctx, srv.x - 24, srv.y - 22, 48, 28, 6);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px 'JetBrains Mono', monospace";
    ctx.fillText(isSolved ? "🛡️ OK" : "🚨!", srv.x, srv.y - 8);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(srv.label, srv.x, srv.y + 20);
  });

  veCongDichChuyen2D(ctx, 1200, 1345, "#10b981", t);
}

function veCongDichChuyen2D(ctx, x, y, color, t) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 1 + 0.08 * Math.sin(t * 3.5);
  const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 48 * pulse);
  glow.addColorStop(0, `${color}cc`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(t * 1.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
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

  ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 16, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1e293b";
  veHinhChuNhatBoGoc(ctx, -10, 6 + stride * 0.5, 7, 11, 3);
  ctx.fill();
  veHinhChuNhatBoGoc(ctx, 3, 6 - stride * 0.5, 7, 11, 3);
  ctx.fill();

  ctx.fillStyle = isMentor ? "#7c3aed" : skin.body;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  veHinhChuNhatBoGoc(ctx, -13, -12 - bob, 26, 22, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isMentor ? "#fde047" : skin.trim;
  ctx.fillRect(-11, -3 - bob, 22, 4);

  ctx.fillStyle = isMentor ? "#fde68a" : skin.head;
  ctx.beginPath();
  if (skin.type === "robot") {
    veHinhChuNhatBoGoc(ctx, -13, -34 - bob, 26, 22, 7);
    ctx.fill();
    ctx.stroke();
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
      ctx.fillStyle = isMentor ? "#334155" : skin.hat;
      ctx.beginPath();
      ctx.arc(0, -26 - bob, 12.5, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  }

  if (dir !== "up") {
    const eyeOffX = dir === "left" ? -4 : (dir === "right" ? 4 : 0);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-4.5 + eyeOffX, -23 - bob, 2.2, 0, Math.PI * 2);
    ctx.arc(4.5 + eyeOffX, -23 - bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
  const textW = ctx.measureText(labelText).width + 16;
  ctx.fillStyle = isMentor ? "rgba(124, 58, 237, 0.92)" : "rgba(15, 23, 42, 0.82)";
  veHinhChuNhatBoGoc(ctx, -textW / 2, -62 - bob, textW, 20, 10);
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

  if (worldState.spaceMode) {
    vePhiThuyen2D(ctx, vw, vh);
    return;
  }

  ctx.save();
  ctx.translate(-Math.round(worldState.camera.x), -Math.round(worldState.camera.y));

  // Sân học viện + lưới sắc nét
  ctx.fillStyle = isDark ? "#0b1120" : "#e8f7ee";
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  ctx.strokeStyle = isDark ? "rgba(56, 189, 248, 0.06)" : "rgba(22, 163, 74, 0.08)";
  ctx.lineWidth = 1;
  const gridStep = 80;
  const startX = Math.floor(worldState.camera.x / gridStep) * gridStep;
  const endX = Math.min(WORLD_WIDTH, worldState.camera.x + vw + gridStep);
  const startY = Math.floor(worldState.camera.y / gridStep) * gridStep;
  const endY = Math.min(WORLD_HEIGHT, worldState.camera.y + vh + gridStep);
  ctx.beginPath();
  for (let gx = startX; gx <= endX; gx += gridStep) {
    ctx.moveTo(gx, startY); ctx.lineTo(gx, endY);
  }
  for (let gy = startY; gy <= endY; gy += gridStep) {
    ctx.moveTo(startX, gy); ctx.lineTo(endX, gy);
  }
  ctx.stroke();

  ctx.strokeStyle = isDark ? "#334155" : "#86efac";
  ctx.lineWidth = 12;
  ctx.strokeRect(48, 48, WORLD_WIDTH - 96, WORLD_HEIGHT - 96);

  // Đại lộ chữ thập nối 4 khu vực Bắc - Đông - Tây - Nam với Quảng trường
  ctx.fillStyle = isDark ? "#17253e" : "#f1f5f9";
  ctx.strokeStyle = isDark ? "#38bdf8" : "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.fillRect(1130, 185, 140, 1230);
  ctx.strokeRect(1130, 185, 140, 1230);
  ctx.fillRect(430, 730, 1520, 140);
  ctx.strokeRect(430, 730, 1520, 140);

  // Quảng trường Trung tâm
  ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
  ctx.beginPath();
  ctx.arc(1200, 800, 195, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isDark ? "#a855f7" : "#93c5fd";
  ctx.stroke();

  // Đài phun nước trung tâm
  ctx.fillStyle = isDark ? "#0f172a" : "#dbeafe";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1200, 810, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1200, 810, 16 + Math.sin(t * 4) * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Bảng Chọn bài học / Thêm câu hỏi nhanh ở Quảng trường
  ctx.fillStyle = isDark ? "#312e81" : "#eef2ff";
  ctx.strokeStyle = "#6366f1";
  ctx.lineWidth = 2.5;
  veHinhChuNhatBoGoc(ctx, 995, 715, 80, 52, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isDark ? "#e0e7ff" : "#3730a3";
  ctx.font = "800 11px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("📚 BÀI HỌC", 1035, 734);
  ctx.fillText("& CÂU HỎI", 1035, 750);

  // Vẽ 4 Khu vực Chuyên đề
  veKhuBacDauTruong(ctx, isDark, t);
  veKhuDongNhiPhan(ctx, isDark, t);
  veKhuTayVuTru(ctx, isDark, t);
  veKhuNamAnNinh(ctx, isDark, t);

  // Sao tri thức thu thập quanh Quảng trường
  worldState.starsOnMap.forEach((st) => {
    if (!st.taken) veNgoiSaoVang2D(ctx, st.x, st.y + Math.sin(t * 3 + st.id) * 4, 14, t * 0.8);
  });

  // Dấu chân & đích click
  worldState.footprints.forEach((fp) => {
    ctx.fillStyle = isDark ? `rgba(56, 189, 248, ${fp.alpha})` : `rgba(37, 99, 235, ${fp.alpha})`;
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  if (worldState.player.target) {
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(worldState.player.target.x, worldState.player.target.y, 10 + Math.sin(t * 8) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cây & đèn đường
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

  // Thầy Điền AI & Nhân vật chính
  const entities = [
    { y: 715, draw: () => veNhanVat2D(ctx, 1200, 715, "student", "down", 0, false, "👨‍🏫 Thầy Điền AI", true) },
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

  if (worldState.nearestTarget) {
    const trg = worldState.nearestTarget.data;
    const hintLabel = worldState.nearestTarget.kind === "station"
      ? `[E / Space] Vào ${trg.shortName}`
      : (worldState.nearestTarget.kind === "server"
        ? `[E] Kiểm tra ${trg.label}`
        : (worldState.nearestTarget.kind === "board" ? "[E] Chọn bài / Câu hỏi" : "[E] Hỏi Thầy Điền AI"));
    ctx.font = "800 12px 'Be Vietnam Pro', sans-serif";
    const hw = ctx.measureText(hintLabel).width + 20;
    const hy = trg.y - 66 + Math.sin(t * 5) * 3;
    ctx.fillStyle = "rgba(124, 58, 237, 0.94)";
    veHinhChuNhatBoGoc(ctx, trg.x - hw / 2, hy, hw, 24, 12);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hintLabel, trg.x, hy + 12);
  }

  worldState.particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  });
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

  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1200 * sx, 245 * sy);
  ctx.lineTo(1200 * sx, 1345 * sy);
  ctx.moveTo(450 * sx, 800 * sy);
  ctx.lineTo(1920 * sx, 800 * sy);
  ctx.stroke();

  ctx.fillStyle = "#a855f7";
  ctx.beginPath();
  ctx.arc(1200 * sx, 800 * sy, 4, 0, Math.PI * 2);
  ctx.fill();

  WORLD_STATIONS.forEach((st) => {
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.arc(st.x * sx, st.y * sy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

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
  if (worldState.binarySurgeTimer > 0) worldState.binarySurgeTimer = Math.max(0, worldState.binarySurgeTimer - dt);

  if (worldState.spaceMode) {
    capNhatPhiThuyen2D(dt);
    return;
  }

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
    if (len > 1) { vx /= len; vy /= len; }
  } else if (p.target) {
    const dx = p.target.x - p.x;
    const dy = p.target.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 10) p.target = null;
    else { vx = dx / dist; vy = dy / dist; }
  }

  p.moving = Math.hypot(vx, vy) > 0.05;
  if (p.moving) {
    const prevX = p.x;
    const prevY = p.y;
    diChuyenNhanVatCoVaCham(vx * p.speed * dt, vy * p.speed * dt);
    p.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? "left" : "right") : (vy < 0 ? "up" : "down");
    p.walkPhase += dt * 13;

    worldState.footprintTimer += dt;
    if (worldState.footprintTimer >= 0.18 && Math.hypot(p.x - prevX, p.y - prevY) > 0.5) {
      worldState.footprintTimer = 0;
      worldState.footprints.push({ x: p.x, y: p.y + 15, alpha: 0.35 });
      if (worldState.footprints.length > 18) worldState.footprints.shift();
    }
  }

  // Thu thập Sao tri thức quanh quảng trường
  worldState.starsOnMap.forEach((st) => {
    if (!st.taken && Math.hypot(p.x - st.x, p.y - st.y) <= 34) {
      st.taken = true;
      if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");
      ghiNhanTienDoTheGioi2D(null, 15, 1);
    }
  });

  // Tương tác trực tiếp trên sàn Khu Bắc (Đứng lên bục A/B/C/D để chốt đáp án)
  const zone = xacDinhKhuVucHienTai();
  if (zone === "arena" && typeof arenaState === "object" && arenaState.playing && !arenaState.answeredCurrent) {
    const standing = ARENA_PADS.find((pad) => (
      !(arenaState.eliminatedIndices && arenaState.eliminatedIndices.includes(pad.idx))
      && Math.hypot(p.x - pad.x, p.y - pad.y) <= pad.r + 4
    ));
    if (standing) {
      if (worldState.activeArenaPad !== standing.idx) {
        worldState.activeArenaPad = standing.idx;
        worldState.arenaPadCharge = 0;
      } else {
        worldState.arenaPadCharge += dt;
        if (worldState.arenaPadCharge >= 0.52) {
          worldState.activeArenaPad = -1;
          worldState.arenaPadCharge = 0;
          if (typeof chonDapAnArena === "function") chonDapAnArena(standing.idx);
        }
      }
    } else {
      worldState.activeArenaPad = -1;
      worldState.arenaPadCharge = 0;
    }
  } else {
    worldState.activeArenaPad = -1;
    worldState.arenaPadCharge = 0;
  }

  // Tương tác trực tiếp trên sàn Khu Đông (Dẫm lên công tắc điện Nhị phân)
  if (zone === "binary") {
    const switches = layDanhSachCongTacNhiPhan2D();
    const hit = switches.find((sw) => Math.hypot(p.x - sw.x, p.y - sw.y) <= sw.r + 4);
    if (hit) {
      if (worldState.activeSwitchIdx !== hit.idx) {
        worldState.activeSwitchIdx = hit.idx;
        if (typeof daoBitBinaryTaiViTri === "function") daoBitBinaryTaiViTri(hit.idx);
        taoHieuUngHat2D(hit.x, hit.y, "#38bdf8", 10);
      }
    } else {
      worldState.activeSwitchIdx = -1;
    }
  } else {
    worldState.activeSwitchIdx = -1;
  }

  capNhatHienThiPanelKhuVuc();

  worldState.footprints = worldState.footprints.filter((fp) => { fp.alpha -= dt * 0.25; return fp.alpha > 0.02; });
  worldState.particles = worldState.particles.filter((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; return pt.life > 0; });
  worldState.floatingTexts = worldState.floatingTexts.filter((ft) => { ft.y -= 28 * dt; ft.life -= dt; return ft.life > 0; });

  const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - worldState.width, p.x - worldState.width / 2));
  const targetCamY = Math.max(0, Math.min(WORLD_HEIGHT - worldState.height, p.y - worldState.height / 2));
  const lerp = Math.min(1, dt * 8.5);
  worldState.camera.x += (targetCamX - worldState.camera.x) * lerp;
  worldState.camera.y += (targetCamY - worldState.camera.y) * lerp;

  worldState.nearestTarget = timDoiTuongGanNhat();
  const interactBtn = document.getElementById("worldInteractBtn");
  const zoneBanner = document.getElementById("worldZoneBanner");
  if (interactBtn) {
    if (worldState.nearestTarget) {
      interactBtn.disabled = false;
      interactBtn.textContent = worldState.nearestTarget.kind === "station"
        ? `⚡ Vào ${worldState.nearestTarget.data.shortName}`
        : (worldState.nearestTarget.kind === "server"
          ? `🔎 Kiểm tra ${worldState.nearestTarget.data.label}`
          : (worldState.nearestTarget.kind === "board" ? "📚 Chọn bài học" : "💬 Hỏi Thầy Điền"));
    } else {
      interactBtn.disabled = true;
      interactBtn.textContent = "⚡ Tương tác";
    }
  }
  if (zoneBanner) {
    const names = {
      arena: "🏛️ Khu Bắc · Đấu Trường Tri Thức",
      binary: "⚡ Khu Đông · Phòng Điện Nhị Phân",
      meteor: "🚀 Khu Tây · Trạm Vũ Trụ Gõ Phím",
      cyber: "🕵️ Khu Nam · Trung Tâm An Ninh Mạng",
      plaza: "🏫 Quảng trường Học Viện Số Thầy Điền"
    };
    zoneBanner.textContent = names[zone] || names.plaza;
  }
}

function vongLapChinh2D(now) {
  if (!worldState.running || worldState.viewMode !== "world") return;
  if (!worldState.lastTs) worldState.lastTs = now;
  const dt = Math.min(0.05, Math.max(0.001, (now - worldState.lastTs) / 1000));
  worldState.lastTs = now;

  if (!worldState.stationOpen) capNhatTrangThaiTheGioi(dt);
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

function xuLyNhapPhiThuyen2D(event) {
  const input = document.getElementById("worldSpaceInput");
  const imeSel = document.getElementById("worldSpaceIme");
  if (!input || !worldState.spaceMode) return;

  let val = input.value;
  const imeMode = imeSel ? imeSel.value : "telex";
  const isSingle = val.length === worldState.space.prevInput.length + 1
    && (!event.inputType || event.inputType === "insertText" || event.inputType === "insertCompositionText")
    && !event.isComposing;

  if (isSingle && imeMode !== "off" && typeof xuLyBoGoTiengViet === "function") {
    const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
    const keyChar = cursor > 0 ? val[cursor - 1] : "";
    if (keyChar && keyChar.length === 1) {
      const before = val.slice(0, cursor - 1);
      const trans = xuLyBoGoTiengViet(before, keyChar, imeMode);
      if (trans !== null) {
        val = trans + val.slice(cursor);
        input.value = val;
        try { input.selectionStart = input.selectionEnd = trans.length; } catch (_) {}
      }
    }
  }

  worldState.space.prevInput = val;
  const typedLower = val.trim().toLowerCase();
  if (!typedLower) return;

  const hitIdx = worldState.space.meteors.findIndex((m) => m.text.toLowerCase() === typedLower);
  if (hitIdx >= 0) {
    const target = worldState.space.meteors.splice(hitIdx, 1)[0];
    const vh = worldState.height || 490;
    worldState.space.shipX = target.x;
    worldState.space.lasers.push({ x1: target.x, y1: vh - 68, x2: target.x, y2: target.y, life: 0.25 });
    worldState.space.shake = 0.2;
    taoHieuUngHat2D(target.x, target.y, "#38bdf8", 22);
    themChuNoi2D(target.x, target.y - 16, `+${50 + target.text.length * 10} 💥`, "#4ade80");

    worldState.space.destroyed += 1;
    worldState.space.score += 50 + target.text.length * 10;
    if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");
    ghiNhanTienDoTheGioi2D("meteor", 35, worldState.space.destroyed % 2 === 0 ? 1 : 0);

    input.value = "";
    worldState.space.prevInput = "";
    const hud = document.getElementById("worldSpaceHud");
    if (hud) {
      hud.textContent = `Điểm vũ trụ: ${worldState.space.score} | Đã bắn: ${worldState.space.destroyed} | Lá chắn: ${"❤️".repeat(worldState.space.lives)}`;
    }
    if (worldState.space.meteors.length === 0) sinhThienThachPhiThuyen();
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
    if (worldState.spaceMode) {
      if (e.code === "Escape") batTatCheDoPhiThuyen2D(false);
      return;
    }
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

  window.addEventListener("keyup", (e) => { delete worldState.keys[e.code]; });
  window.addEventListener("blur", () => { worldState.keys = {}; });

  if (canvas) {
    canvas.addEventListener("click", (e) => {
      if (worldState.viewMode !== "world" || worldState.stationOpen) return;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      if (worldState.spaceMode) {
        worldState.space.shipX = Math.max(42, Math.min((worldState.width || 800) - 42, sx));
        return;
      }

      const wx = sx + worldState.camera.x;
      const wy = sy + worldState.camera.y;

      // Bấm trực tiếp vào bục đáp án A/B/C/D trong Khu Bắc
      if (xacDinhKhuVucHienTai() === "arena" && typeof arenaState === "object" && arenaState.playing && !arenaState.answeredCurrent) {
        const hitPad = ARENA_PADS.find((pad) => Math.hypot(wx - pad.x, wy - pad.y) <= pad.r + 6);
        if (hitPad && !(arenaState.eliminatedIndices && arenaState.eliminatedIndices.includes(hitPad.idx))) {
          if (typeof chonDapAnArena === "function") chonDapAnArena(hitPad.idx);
          return;
        }
      }

      // Bấm trực tiếp vào công tắc điện Nhị phân trong Khu Đông
      if (xacDinhKhuVucHienTai() === "binary") {
        const hitSw = layDanhSachCongTacNhiPhan2D().find((sw) => Math.hypot(wx - sw.x, wy - sw.y) <= sw.r + 6);
        if (hitSw && typeof daoBitBinaryTaiViTri === "function") {
          daoBitBinaryTaiViTri(hitSw.idx);
          taoHieuUngHat2D(hitSw.x, hitSw.y, "#38bdf8", 10);
          return;
        }
      }

      // Bấm trúng trạm máy chủ trong Khu Nam
      if (xacDinhKhuVucHienTai() === "cyber") {
        const hitSrv = SERVER_TERMINALS.find((srv) => Math.hypot(wx - srv.x, wy - srv.y) <= 44);
        if (hitSrv) {
          moHoSoCyberTu2D(hitSrv.caseIdx);
          return;
        }
      }

      // Bấm cổng gần đó
      const hitStation = WORLD_STATIONS.find((st) => Math.hypot(wx - st.x, wy - st.y) <= 46);
      if (hitStation && Math.hypot(worldState.player.x - hitStation.x, worldState.player.y - hitStation.y) <= 135) {
        if (hitStation.key === "meteor") batTatCheDoPhiThuyen2D(true);
        else moTramTroChoi2D(hitStation.key);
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
        if (d < bestDist) { bestDist = d; chosen = st.key; }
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
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      worldState.joyVec = { x: dx / maxR, y: dy / maxR };
    };
    const resetJoy = () => {
      worldState.joyPointerId = null;
      joyKnob.style.transform = "translate(0px, 0px)";
      worldState.joyVec = { x: 0, y: 0 };
    };
    joyZone.addEventListener("pointerdown", (e) => {
      e.preventDefault(); e.stopPropagation();
      worldState.joyPointerId = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointermove", (e) => {
      if (worldState.joyPointerId === e.pointerId) updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointerup", resetJoy);
    joyZone.addEventListener("pointercancel", resetJoy);
  }

  if (interactBtn) interactBtn.addEventListener("click", tuongTacVoiDoiTuongGanNhat);
  document.getElementById("worldNpcCloseBtn")?.addEventListener("click", () => {
    const toast = document.getElementById("worldNpcToast");
    if (toast) toast.hidden = true;
  });

  document.getElementById("worldBinWidthSelect")?.addEventListener("change", (e) => {
    const w = parseInt(e.target.value, 10) || 6;
    const mainSel = document.getElementById("binLevelSelect");
    if (mainSel) mainSel.value = String(w);
    if (typeof binState === "object") {
      binState.bitWidth = w;
      if (typeof sinhMucTieuBinaryMoi === "function") sinhMucTieuBinaryMoi();
    }
  });

  document.getElementById("worldSpaceInput")?.addEventListener("input", xuLyNhapPhiThuyen2D);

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
  khoiTaoSaoParallax();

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
