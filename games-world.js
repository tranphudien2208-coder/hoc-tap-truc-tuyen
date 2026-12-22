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
  { key: "arena", name: "Khu Bắc · Sân Khấu Đấu Trường Tri Thức", shortName: "Đấu Trường", shortLabel: "Bắc", x: 1200, y: 415, zoneBox: { x: 850, y: 118, w: 700, h: 335 }, color: "#f59e0b", accent: "#7c3aed", icon: "🏛️" },
  { key: "binary", name: "Khu Đông · Sân Mạch Điện Nhị Phân", shortName: "Nhị Phân", shortLabel: "Đông", x: 1920, y: 985, zoneBox: { x: 1550, y: 550, w: 675, h: 490 }, color: "#0ea5e9", accent: "#2563eb", icon: "⚡" },
  { key: "meteor", name: "Khu Tây · Bãi Phóng Phi Thuyền", shortName: "Bãi Phóng", shortLabel: "Tây", x: 575, y: 800, zoneBox: { x: 185, y: 555, w: 565, h: 495 }, color: "#8b5cf6", accent: "#ec4899", icon: "🚀" },
  { key: "cyber", name: "Khu Nam · Trạm Máy Chủ An Ninh Mạng", shortName: "An Ninh Mạng", shortLabel: "Nam", x: 1200, y: 1185, zoneBox: { x: 850, y: 1145, w: 700, h: 375 }, color: "#10b981", accent: "#059669", icon: "🕵️" }
];

const LAUNCHPAD_SHIP = { x: 430, y: 725, interactX: 430, interactY: 775, name: "Phi thuyền Bắn Thiên Thạch", shortName: "Phi thuyền" };

const PLAZA_BENCHES = [
  { x: 1048, y: 675 }, { x: 1352, y: 675 },
  { x: 1048, y: 925 }, { x: 1352, y: 925 }
];

const PLAZA_SIGNS = [
  { x: 1095, y: 585, text: "↑ Bắc · Đấu Trường", color: "#f59e0b" },
  { x: 1305, y: 1015, text: "↓ Nam · An Ninh Mạng", color: "#10b981" },
  { x: 895, y: 860, text: "← Tây · Bãi Phóng", color: "#8b5cf6" },
  { x: 1455, y: 700, text: "→ Đông · Nhị Phân", color: "#0ea5e9" }
];

const WORLD_OBSTACLES = [
  { x: 930, y: 65, w: 540, h: 52 },      // Biển Sân khấu Đấu Trường (Bắc)
  { x: 1785, y: 580, w: 280, h: 92 },    // Bảng LED Mục tiêu Nhị Phân (Đông)
  { x: 382, y: 675, w: 96, h: 96 },      // Phi thuyền đậu trên Bãi phóng (Tây)
  { x: 225, y: 615, w: 60, h: 60 },      // Trạm Ăng-ten Radar (Tây)
  { x: 960, y: 1435, w: 480, h: 52 },    // Biển Trạm An Ninh Mạng (Nam)
  { x: 928, y: 1245, w: 64, h: 60 },     // Tủ máy chủ SRV-01
  { x: 1088, y: 1245, w: 64, h: 60 },    // Tủ máy chủ SRV-02
  { x: 1248, y: 1245, w: 64, h: 60 },    // Tủ máy chủ SRV-03
  { x: 1408, y: 1245, w: 64, h: 60 },    // Tủ máy chủ SRV-04
  { x: 1152, y: 742, w: 96, h: 96 },     // Đài phun nước Quảng trường
  { x: 1024, y: 666, w: 48, h: 18 },     // Ghế đá Tây-Bắc
  { x: 1328, y: 666, w: 48, h: 18 },     // Ghế đá Đông-Bắc
  { x: 1024, y: 916, w: 48, h: 18 },     // Ghế đá Tây-Nam
  { x: 1328, y: 916, w: 48, h: 18 }      // Ghế đá Đông-Nam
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
  { idx: 0, letter: "A", x: 965, y: 285, r: 44 },
  { idx: 1, letter: "B", x: 1120, y: 285, r: 44 },
  { idx: 2, letter: "C", x: 1280, y: 285, r: 44 },
  { idx: 3, letter: "D", x: 1435, y: 285, r: 44 }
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
  player: { x: 1200, y: 940, radius: 18, speed: 265, dir: "down", walkPhase: 0, moving: false, skin: "student", target: null },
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
    pausedForRotate: false,
    bottomInset: 78,
    nextId: 1
  }
};

let classicHostAnchor = null;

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

let worldFsCtrl = null;

function capNhatChuRank2D() {
  const rankEl = document.getElementById("worldRankStat");
  if (!rankEl) return;
  const p = worldState.progress;
  const rankName = p.badgeUnlocked ? "Hiệp sĩ Công nghệ" : tinhCapBacHocVien(p.xp);
  rankEl.textContent = window.innerWidth <= 640
    ? `🎖️ ${rankName}`
    : `🎖️ Cấp bậc: ${rankName}`;
}

function capNhatHudVaNhiemVu2D() {
  const xpEl = document.getElementById("worldXpStat");
  const starsEl = document.getElementById("worldStarsStat");
  const bestEl = document.getElementById("worldBestXpStat");
  const badgeEl = document.getElementById("worldBadgeStatus");
  const questsList = document.getElementById("worldQuestsList");
  const skinSel = document.getElementById("worldSkinSelect");

  const p = worldState.progress;
  if (xpEl) xpEl.textContent = `⚡ XP: ${p.xp}`;
  if (starsEl) starsEl.textContent = window.innerWidth <= 640 ? `⭐ Sao: ${p.stars}` : `⭐ Sao tri thức: ${p.stars}`;
  capNhatChuRank2D();
  if (bestEl) bestEl.textContent = window.innerWidth <= 640 ? `🏆 Kỷ lục: ${p.bestXp}` : `🏆 Kỷ lục XP: ${p.bestXp}`;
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
      themChuNoi2D(worldState.player.x, worldState.player.y - 98, label, col);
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
      y: row === 0 ? 785 : 900,
      row,
      col,
      cols,
      r: 34
    });
  }
  return out;
}

/* --- Đồng bộ UI Bối cảnh 4 Khu Vực --- */
function rutGonChuDapAn2D(html, maxLen) {
  const tmp = document.createElement("div");
  tmp.innerHTML = String(html || "");
  const plain = (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
  if (!maxLen || plain.length <= maxLen) return plain;
  return `${plain.slice(0, Math.max(4, maxLen - 1)).trim()}…`;
}

function veChuXuongDong2D(ctx, text, cx, startY, maxWidth, lineHeight, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return;
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const test = `${cur} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      cur = test;
    } else {
      lines.push(cur);
      cur = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [cur].concat(words.slice(i + 1)).join(" ");
        let trimmed = rest;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(trimmed === rest ? rest : `${trimmed.trim()}…`);
        cur = "";
        break;
      }
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  const totalH = (lines.length - 1) * lineHeight;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, cx, startY - totalH / 2 + idx * lineHeight);
  });
}

function capNhatKhungArenaTrong2D() {
  if (typeof arenaState !== "object" || !arenaState.initialized) return;
  const metaEl = document.getElementById("worldArenaMeta");
  const qEl = document.getElementById("worldArenaQText");
  const rowEl = document.getElementById("worldArenaOptsRow");
  const fbEl = document.getElementById("worldArenaFeedback");

  const stMetaEl = document.getElementById("worldArenaStageMeta");
  const stQEl = document.getElementById("worldArenaStageQText");
  const stOptsEl = document.getElementById("worldArenaStageOpts");
  const stFbEl = document.getElementById("worldArenaStageFeedback");
  const stBtn5050 = document.getElementById("worldStageBtn5050");
  const stBtnMill = document.getElementById("worldStageBtnMill");
  const stBtnSpeed = document.getElementById("worldStageBtnSpeed");
  const stBtnNext = document.getElementById("worldStageBtnNext");

  const qItem = arenaState.deck && arenaState.deck[arenaState.index];
  if (!qItem) {
    if (qEl) qEl.innerHTML = "Hãy bấm <strong>🏆 Triệu Phú</strong> hoặc chọn bộ câu hỏi phía trên để bắt đầu!";
    if (rowEl) rowEl.innerHTML = "";
    if (stMetaEl) stMetaEl.textContent = "🏛️ Đấu Trường Tri Thức";
    if (stQEl) stQEl.innerHTML = "Bấm <strong>🏆 Triệu Phú</strong> hoặc <strong>⚡ 60s</strong> để bắt đầu!";
    if (stOptsEl) stOptsEl.innerHTML = "";
    if (stFbEl) stFbEl.hidden = true;
    if (stBtn5050) stBtn5050.hidden = true;
    if (stBtnMill) stBtnMill.hidden = false;
    if (stBtnSpeed) stBtnSpeed.hidden = false;
    if (stBtnNext) stBtnNext.hidden = true;
    return;
  }

  const metaText = arenaState.mode === "speed"
    ? `🏛️ Đấu Trường Tốc Độ (${arenaState.timeLeft}s) · Câu ${arenaState.index + 1}`
    : `🏛️ Đấu Trường Triệu Phú · Câu ${arenaState.index + 1}/${arenaState.deck.length}`;
  if (metaEl) metaEl.textContent = metaText;
  if (stMetaEl) {
    stMetaEl.textContent = arenaState.mode === "speed"
      ? `🏛️ Tốc độ ${arenaState.timeLeft}s · Câu ${arenaState.index + 1}`
      : `🏛️ Câu ${arenaState.index + 1}/${arenaState.deck.length}`;
  }

  const cleanQ = typeof lamSachHtmlAnToanGame === "function" ? lamSachHtmlAnToanGame(qItem.q) : qItem.q;
  if (qEl) {
    qEl.innerHTML = cleanQ;
    if (typeof renderKaTeXNeuCo === "function") renderKaTeXNeuCo(qEl);
  }
  if (stQEl) {
    stQEl.innerHTML = cleanQ;
    if (typeof renderKaTeXNeuCo === "function") renderKaTeXNeuCo(stQEl);
  }

  const opts = arenaState.currentDisplayOpts || qItem.opts || [];
  const labels = ["A", "B", "C", "D"];

  const buildOptBtn = (optHtml, dispIdx, clsName) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = clsName;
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
    btn.innerHTML = `<span class="arena-opt-key">${labels[dispIdx]}</span><span class="world-stage-opt-text">${cleanOpt}</span>`;
    btn.addEventListener("click", () => {
      if (typeof chonDapAnArena === "function") chonDapAnArena(dispIdx);
    });
    return btn;
  };

  if (rowEl) {
    rowEl.innerHTML = "";
    opts.forEach((optHtml, dispIdx) => rowEl.appendChild(buildOptBtn(optHtml, dispIdx, "world-ctx-opt-btn")));
    if (typeof renderKaTeXNeuCo === "function") renderKaTeXNeuCo(rowEl);
  }
  if (stOptsEl) {
    stOptsEl.innerHTML = "";
    opts.forEach((optHtml, dispIdx) => stOptsEl.appendChild(buildOptBtn(optHtml, dispIdx, "world-stage-opt-chip")));
    if (typeof renderKaTeXNeuCo === "function") renderKaTeXNeuCo(stOptsEl);
  }

  if (stBtn5050) {
    const can5050 = arenaState.playing && !arenaState.answeredCurrent && !arenaState.used5050;
    stBtn5050.hidden = !arenaState.playing;
    stBtn5050.disabled = !can5050;
  }
  if (stBtnMill) stBtnMill.hidden = arenaState.playing;
  if (stBtnSpeed) stBtnSpeed.hidden = arenaState.playing;
  if (stBtnNext) {
    const showNext = arenaState.answeredCurrent && !(arenaState.mode === "speed" && arenaState.playing);
    stBtnNext.hidden = !showNext;
    stBtnNext.textContent = arenaState.playing ? "➡️ Câu tiếp" : "🔄 Ván mới";
  }

  if (fbEl) {
    if (!arenaState.answeredCurrent) {
      fbEl.textContent = "💡 Chạy nhân vật lên ô đáp án A / B / C / D trên sàn (hoặc bấm trực tiếp) để chốt đáp án!";
    } else if (arenaState.lastResultOk) {
      fbEl.innerHTML = `✅ Chính xác! <button type="button" class="btn btn-primary btn-sm" style="margin-left:8px;" onclick="if(arenaState.playing){arenaState.index+=1;hienThiCauHoiArena();}else{batDauVanArena();}">➡️ Câu tiếp theo</button>`;
    } else {
      fbEl.innerHTML = `❌ Chưa đúng! <button type="button" class="btn btn-secondary btn-sm" style="margin-left:8px;" onclick="batDauVanArena()">🔄 Chơi ván mới</button>`;
    }
  }
  if (stFbEl) {
    if (!arenaState.answeredCurrent) {
      stFbEl.hidden = true;
      stFbEl.className = "world-arena-stage-fb";
    } else if (arenaState.lastResultOk) {
      stFbEl.hidden = false;
      stFbEl.className = "world-arena-stage-fb is-ok";
      stFbEl.textContent = arenaState.mode === "speed" ? "✅ Chính xác! Đang chuyển câu..." : "✅ Chính xác!";
    } else {
      stFbEl.hidden = false;
      stFbEl.className = "world-arena-stage-fb is-wrong";
      stFbEl.textContent = `❌ Chưa đúng! Đáp án đúng: ${labels[arenaState.currentMappedAns] || ""}`;
    }
  }
}

function capNhatKhungBinaryTrong2D(matchedNow) {
  const status = document.getElementById("worldBinaryStatus");
  const sel = document.getElementById("worldBinWidthSelect");
  const quickBits = document.getElementById("worldBinaryQuickBits");
  if (typeof binState !== "object") return;
  if (matchedNow) worldState.binarySurgeTimer = 1.4;
  if (sel && String(binState.bitWidth) !== sel.value) sel.value = String(binState.bitWidth);
  if (status) {
    const curSum = typeof tinhTongBitHienTai === "function" ? tinhTongBitHienTai() : 0;
    status.textContent = curSum === binState.targetVal
      ? `🎉 TUYỆT VỜI! Mạch điện khớp chính xác ${binState.bits.join("")}₂ = ${binState.targetVal} (+50 XP, +1⭐)!`
      : `🎯 Mục tiêu cổng: ${binState.targetVal} | Tổng mạch điện hiện tại: ${curSum} | Nhị phân: ${binState.bits.join("")}₂`;
  }
  if (quickBits && Array.isArray(binState.bits)) {
    quickBits.innerHTML = "";
    for (let i = 0; i < binState.bitWidth; i += 1) {
      const weight = Math.pow(2, binState.bitWidth - 1 - i);
      const val = binState.bits[i] ? 1 : 0;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `world-bit-chip${val ? " is-on" : ""}`;
      chip.setAttribute("aria-pressed", String(Boolean(val)));
      chip.innerHTML = `<strong>${val}</strong><span>${weight}</span>`;
      chip.addEventListener("click", () => {
        if (typeof daoBitBinaryTaiViTri === "function") daoBitBinaryTaiViTri(i);
      });
      quickBits.appendChild(chip);
    }
  }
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

function khoaHuongManHinh2D(mode) {
  if (typeof screen === "undefined" || !screen.orientation || typeof screen.orientation.lock !== "function") return;
  try {
    const p = screen.orientation.lock(mode);
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (_) {}
}

function capNhatKhungBanPhimPhiThuyen2D() {
  const wrap = document.getElementById("worldStageWrap");
  const playBar = document.getElementById("worldSpacePlayBar");
  const rotateAlert = document.getElementById("worldSpaceRotateAlert");
  const vv = window.visualViewport;
  const barH = playBar && !playBar.hidden ? (playBar.offsetHeight || 44) : 44;
  let kbOffset = 0;

  if (vv && worldState.spaceMode) {
    const isFs = Boolean(worldFsCtrl && worldFsCtrl.isActive());
    const wrapBottom = (!isFs && wrap) ? wrap.getBoundingClientRect().bottom : window.innerHeight;
    const vvBottom = vv.offsetTop + vv.height;
    kbOffset = Math.max(0, Math.round(wrapBottom - vvBottom));
    const maxOffset = Math.max(0, (wrap?.clientHeight || window.innerHeight) - barH - 60);
    kbOffset = Math.min(kbOffset, maxOffset);
  }

  if (playBar) {
    playBar.style.bottom = (worldState.spaceMode && kbOffset > 20) ? `${kbOffset + 6}px` : "";
  }

  const needRotatePause = Boolean(worldState.spaceMode && vv && vv.height < 230);
  worldState.space.pausedForRotate = needRotatePause;
  if (rotateAlert) {
    rotateAlert.hidden = !needRotatePause;
    if (needRotatePause) {
      rotateAlert.style.bottom = `${(kbOffset > 20 ? kbOffset + 6 : 6) + barH + 8}px`;
    } else {
      rotateAlert.style.bottom = "";
    }
  }

  const vw = worldState.width || 800;
  const pad = Math.min(72, Math.max(44, vw * 0.14));
  worldState.space.shipX = Math.max(42, Math.min(Math.max(42, vw - 42), worldState.space.shipX));
  worldState.space.meteors.forEach((m) => {
    m.x = Math.max(pad, Math.min(Math.max(pad, vw - pad), m.x));
  });

  const barVisibleH = playBar && !playBar.hidden ? barH : 0;
  worldState.space.bottomInset = worldState.spaceMode ? (kbOffset + barVisibleH + 14) : 78;
}

function capNhatBannerPhiThuyen2D() {
  const zoneBanner = document.getElementById("worldZoneBanner");
  if (!zoneBanner || !worldState.spaceMode) return;
  const sp = worldState.space;
  zoneBanner.hidden = false;
  zoneBanner.textContent = `🚀 ${sp.score} đ · ${"❤️".repeat(Math.max(0, sp.lives))}`;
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
  const pad = Math.min(72, Math.max(48, vw * 0.16));
  worldState.space.meteors.push({
    id: worldState.space.nextId++,
    text: word,
    x: pad + Math.random() * Math.max(20, vw - pad * 2),
    y: 66,
    speed: 44 + Math.random() * 24 + Math.min(30, worldState.space.destroyed * 2)
  });
}

function batTatCheDoPhiThuyen2D(active) {
  worldState.spaceMode = Boolean(active);
  const stageWrap = document.getElementById("worldStageWrap");
  const playBar = document.getElementById("worldSpacePlayBar");
  const rotateAlert = document.getElementById("worldSpaceRotateAlert");
  const launchBtn = document.getElementById("worldSpaceLaunchBtn");
  const exitBtn = document.getElementById("worldSpaceExitBtn");
  const hud = document.getElementById("worldSpaceHud");
  const zoneBanner = document.getElementById("worldZoneBanner");
  const arenaStageHud = document.getElementById("worldArenaStageHud");
  const miniWrap = document.getElementById("worldMinimapWrap");
  const joyZone = document.getElementById("worldJoystickZone");
  const interactBtn = document.getElementById("worldInteractBtn");
  const inp = document.getElementById("worldSpaceInput");
  const fsExitBtn = stageWrap?.querySelector(".immersive-exit-btn");
  const isTouch = typeof laThietBiCamUngChuan === "function" && laThietBiCamUngChuan();
  const isFs = Boolean(worldFsCtrl && worldFsCtrl.isActive());

  if (stageWrap) stageWrap.classList.toggle("is-space-mode", worldState.spaceMode);
  if (fsExitBtn) fsExitBtn.hidden = worldState.spaceMode || !isFs;
  if (playBar) playBar.hidden = !worldState.spaceMode;
  if (rotateAlert && !worldState.spaceMode) {
    rotateAlert.hidden = true;
    rotateAlert.style.bottom = "";
  }
  if (launchBtn) launchBtn.hidden = worldState.spaceMode;
  if (exitBtn) exitBtn.hidden = !worldState.spaceMode;
  if (miniWrap) miniWrap.hidden = worldState.spaceMode;
  if (arenaStageHud && worldState.spaceMode) arenaStageHud.hidden = true;
  if (joyZone) joyZone.style.display = worldState.spaceMode ? "none" : "";
  if (interactBtn) {
    interactBtn.hidden = worldState.spaceMode;
    if (worldState.spaceMode) interactBtn.disabled = true;
  }

  if (isTouch && isFs) {
    khoaHuongManHinh2D(worldState.spaceMode ? "portrait" : "landscape");
  }

  if (worldState.spaceMode) {
    worldState.space.pausedForRotate = false;
    worldState.space.shipX = (worldState.width || 800) / 2;
    worldState.space.meteors = [];
    worldState.space.lasers = [];
    worldState.space.lives = 5;
    worldState.space.score = 0;
    worldState.space.destroyed = 0;
    worldState.space.spawnTimer = 1.4;
    worldState.space.prevInput = "";
    if (!worldState.space.parallax.length) khoiTaoSaoParallax();
    chinhKichThuocCanvas2D();
    capNhatKhungBanPhimPhiThuyen2D();
    sinhThienThachPhiThuyen();
    capNhatBannerPhiThuyen2D();
    if (worldFsCtrl && typeof worldFsCtrl.refresh === "function") worldFsCtrl.refresh();
    if (hud) hud.textContent = "Điểm vũ trụ: 0 | Đã bắn: 0 | Lá chắn: ❤️❤️❤️❤️❤️";
    if (inp) {
      inp.value = "";
      inp.focus();
    }
    requestAnimationFrame(capNhatKhungBanPhimPhiThuyen2D);
    setTimeout(() => { chinhKichThuocCanvas2D(); capNhatKhungBanPhimPhiThuyen2D(); }, 180);
    setTimeout(() => { chinhKichThuocCanvas2D(); capNhatKhungBanPhimPhiThuyen2D(); }, 400);
  } else {
    worldState.space.pausedForRotate = false;
    if (inp) inp.blur();
    chinhKichThuocCanvas2D();
    capNhatKhungBanPhimPhiThuyen2D();
    if (worldFsCtrl && typeof worldFsCtrl.refresh === "function") worldFsCtrl.refresh();
    if (zoneBanner) zoneBanner.hidden = false;
    if (hud) hud.innerHTML = "Bấm <strong>🚀 Lên phi thuyền bắn thiên thạch</strong> hoặc đi tới bệ phóng ngoài trời để bay lên chiến đấu!";
    worldState._forceCtxSync = true;
    capNhatHienThiPanelKhuVuc();
    setTimeout(() => { chinhKichThuocCanvas2D(); }, 220);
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
  const shipMinY = vh < 260 ? 102 : 125;
  const shipY = Math.max(shipMinY, vh - (sp.bottomInset || 78) - 22);

  if (sp.shake > 0) sp.shake = Math.max(0, sp.shake - dt * 1.4);

  sp.parallax.forEach((st) => {
    st.y += (sp.pausedForRotate ? st.speed * 0.2 : st.speed) * dt;
    if (st.y > vh + 4) {
      st.y = -4;
      st.x = Math.random() * vw;
    }
  });

  if (!sp.pausedForRotate) {
    sp.spawnTimer += dt;
    if (sp.spawnTimer >= 2.2 && sp.meteors.length < 4) {
      sp.spawnTimer = 0;
      sinhThienThachPhiThuyen();
    }

    const remain = [];
    sp.meteors.forEach((m) => {
      m.y += m.speed * dt;
      if (m.y >= shipY - 12) {
        sp.lives = Math.max(0, sp.lives - 1);
        sp.shake = 0.28;
        taoHieuUngHat2D(m.x, shipY - 16, "#ef4444", 16);
        capNhatBannerPhiThuyen2D();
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
  }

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
  const mFontSize = vw < 430 ? 13 : 15;
  sp.meteors.forEach((m) => {
    const match = typed.length > 0 && m.text.toLowerCase().startsWith(typed);
    ctx.font = `800 ${mFontSize}px 'Be Vietnam Pro', sans-serif`;
    const tw = Math.min(vw - 16, ctx.measureText(m.text).width + 24);
    const mx = Math.max(tw / 2 + 8, Math.min(vw - tw / 2 - 8, m.x));
    ctx.fillStyle = match ? "#1e1b4b" : "#1e293b";
    ctx.strokeStyle = match ? "#fde047" : "#64748b";
    ctx.lineWidth = match ? 2.5 : 2;
    veHinhChuNhatBoGoc(ctx, mx - tw / 2, m.y - 17, tw, 34, 17);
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
      ctx.fillText(done, mx - fullW / 2, m.y);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(rest, mx - fullW / 2 + doneW, m.y);
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(m.text, mx, m.y);
    }
  });

  // Phi thuyền chiến đấu nằm gọn phía trên thanh gõ phím & bàn phím ảo
  const sx = Math.max(32, Math.min(Math.max(32, vw - 32), sp.shipX));
  const shipMinY = vh < 260 ? 102 : 125;
  const sy = Math.max(shipMinY, vh - (sp.bottomInset || 78) - 22);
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
  if (y < 475 && x >= 820 && x <= 1580) return "arena";
  if (x > 1525 && y >= 520 && y <= 1080) return "binary";
  if (x < 780 && y >= 520 && y <= 1080) return "meteor";
  if (y > 1125 && x >= 820 && x <= 1580) return "cyber";
  return "plaza";
}

function capNhatHienThiPanelKhuVuc() {
  const zone = xacDinhKhuVucHienTai();
  if (zone === worldState.currentZone && !worldState._forceCtxSync) return;
  worldState.currentZone = zone;
  worldState._forceCtxSync = false;

  const arenaCtx = document.getElementById("worldArenaContext");
  const arenaStageHud = document.getElementById("worldArenaStageHud");
  const zoneBanner = document.getElementById("worldZoneBanner");
  const binCtx = document.getElementById("worldBinaryContext");
  const spaceCtx = document.getElementById("worldSpaceContext");
  const cyberCtx = document.getElementById("worldCyberContext");

  const showArenaHud = zone === "arena" && !worldState.spaceMode && !worldState.stationOpen;
  if (arenaCtx) arenaCtx.hidden = zone !== "arena";
  if (arenaStageHud) arenaStageHud.hidden = !showArenaHud;
  if (zoneBanner) zoneBanner.hidden = showArenaHud;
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
  let bestDist = 115;

  const shipDist = Math.hypot(p.x - LAUNCHPAD_SHIP.interactX, p.y - LAUNCHPAD_SHIP.interactY);
  if (shipDist < 155 && shipDist < bestDist + 45) {
    bestDist = shipDist;
    best = { kind: "launchpad", data: LAUNCHPAD_SHIP, dist: shipDist };
  }

  if (xacDinhKhuVucHienTai() === "cyber") {
    SERVER_TERMINALS.forEach((srv) => {
      const dist = Math.hypot(p.x - srv.x, p.y - srv.y);
      if (dist < 95 && dist < bestDist) {
        bestDist = dist;
        best = { kind: "server", data: srv, dist };
      }
    });
  }

  if (xacDinhKhuVucHienTai() === "binary") {
    const binDist = Math.hypot(p.x - 1925, p.y - 635);
    if (binDist < 175 && binDist < bestDist + 65) {
      bestDist = binDist;
      best = { kind: "binaryBoard", data: { name: "Bảng Giải mã Nhị phân", x: 1925, y: 626 }, dist: binDist };
    }
  }

  const boardDist = Math.hypot(p.x - 1025, p.y - 745);
  if (boardDist < 95 && boardDist < bestDist) {
    bestDist = boardDist;
    best = { kind: "board", data: { name: "Bảng Chọn bài học", x: 1025, y: 745 }, dist: boardDist };
  }

  const mentorDist = Math.hypot(p.x - 1295, p.y - 875);
  if (mentorDist < 120 && mentorDist < bestDist + 20) {
    best = { kind: "mentor", data: { name: "Thầy Điền AI", x: 1295, y: 875 }, dist: mentorDist };
  }
  return best;
}

function tuongTacVoiDoiTuongGanNhat() {
  const target = worldState.nearestTarget;
  if (!target) return;
  if (target.kind === "launchpad") {
    batTatCheDoPhiThuyen2D(true);
  } else if (target.kind === "binaryBoard") {
    moTramTroChoi2D("binary");
  } else if (target.kind === "server") {
    moHoSoCyberTu2D(target.data.caseIdx);
  } else if (target.kind === "board") {
    const exp = document.getElementById("gameSourceExpanded");
    const cfgBtn = document.getElementById("btnToggleSourceConfig");
    if (exp) exp.hidden = false;
    if (cfgBtn) cfgBtn.setAttribute("aria-expanded", "true");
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
      body.textContent = `Chào em! Hãy đi bộ tự do theo 4 con đường lát gạch ra 4 khu ngoài trời: Bắc (Sân khấu A–D), Đông (Mạch điện Nhị phân), Tây (Bãi phóng Phi thuyền), Nam (Tủ máy chủ An ninh mạng). Hiện có ${poolCount} câu hỏi sẵn sàng!`;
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
    p.x = 1200; p.y = 945;
    taoHieuUngHat2D(p.x, p.y, "#38bdf8", 14);
    themChuNoi2D(p.x, p.y - 96, "🏫 Quảng trường!", "#38bdf8");
    worldState._forceCtxSync = true;
    capNhatHienThiPanelKhuVuc();
    return;
  }
  const st = WORLD_STATIONS.find((s) => s.key === zoneKey);
  if (!st) return;
  p.x = st.x;
  p.y = st.y;
  taoHieuUngHat2D(p.x, p.y, st.color, 16);
  worldState._forceCtxSync = true;
  capNhatHienThiPanelKhuVuc();

  if (autoOpenStation) {
    if (st.key === "meteor") batTatCheDoPhiThuyen2D(true);
    else moTramTroChoi2D(st.key);
  } else if (st.key !== "arena") {
    themChuNoi2D(p.x, p.y - 96, `${st.icon} ${st.shortName}`, st.color);
  }
}

function moTramTroChoi2D(stationKey) {
  const st = WORLD_STATIONS.find((s) => s.key === stationKey) || WORLD_STATIONS[0];
  worldState.stationOpen = st.key;
  worldState.keys = {};
  worldState.player.target = null;

  const stageWrap = document.getElementById("worldStageWrap");
  const host = document.getElementById("classicModeHost");
  const modalBar = document.getElementById("worldStationModalBar");
  const modalTitle = document.getElementById("worldStationModalTitle");
  const tabsBar = document.getElementById("classicTabsBar");
  const arenaStageHud = document.getElementById("worldArenaStageHud");

  if (arenaStageHud) arenaStageHud.hidden = true;
  if (tabsBar) tabsBar.hidden = true;
  if (modalTitle) modalTitle.textContent = `${st.icon} ${st.name}`;
  if (modalBar) modalBar.hidden = false;
  if (host) {
    // Đưa #classicModeHost vào trong #worldStageWrap để không phải thoát Native Fullscreen / mất khóa xoay ngang
    if (stageWrap && host.parentElement !== stageWrap) {
      stageWrap.appendChild(host);
    }
    host.classList.remove("is-world-hidden");
    host.classList.add("is-station-modal");
    host.scrollTop = 0;
  }
  if (stageWrap && !(worldFsCtrl && worldFsCtrl.isActive())) {
    stageWrap.scrollIntoView({ behavior: "smooth", block: "center" });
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
    if (classicHostAnchor && classicHostAnchor.parentNode && host.parentElement !== classicHostAnchor.parentNode) {
      classicHostAnchor.parentNode.insertBefore(host, classicHostAnchor.nextSibling);
    }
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
  const normalized = mode === "classic" ? "classic" : (mode === "classroom" ? "classroom" : "world");
  const isWorld = normalized === "world";
  const isClassic = normalized === "classic";
  const isClassroom = normalized === "classroom";
  worldState.viewMode = normalized;

  const worldSec = document.getElementById("world2DSection");
  const classroomSec = document.getElementById("classroomModeSection");
  const host = document.getElementById("classicModeHost");
  const tabsBar = document.getElementById("classicTabsBar");
  const modalBar = document.getElementById("worldStationModalBar");
  const btnW = document.getElementById("btnSwitchWorld2D");
  const btnC = document.getElementById("btnSwitchClassic");
  const btnCR = document.getElementById("btnSwitchClassroom");

  if (btnW) btnW.className = isWorld ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (btnC) btnC.className = isClassic ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (btnCR) btnCR.className = isClassroom ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";

  if (!isClassroom && typeof window.dungClassroomKhiRoiCheDo === "function") {
    window.dungClassroomKhiRoiCheDo();
  }
  if (classroomSec) classroomSec.hidden = !isClassroom;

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
  } else if (isClassic) {
    if (worldFsCtrl && worldFsCtrl.isActive()) worldFsCtrl.exit();
    if (host && classicHostAnchor && classicHostAnchor.parentNode && host.parentElement !== classicHostAnchor.parentNode) {
      classicHostAnchor.parentNode.insertBefore(host, classicHostAnchor.nextSibling);
    }
    batTatCheDoPhiThuyen2D(false);
    dungVongLap2D();
    if (worldSec) worldSec.hidden = true;
    if (modalBar) modalBar.hidden = true;
    if (tabsBar) tabsBar.hidden = false;
    if (host) host.classList.remove("is-station-modal", "is-world-hidden");
    if (typeof chuyenTabTroChoi === "function") {
      chuyenTabTroChoi(gameCoreState && gameCoreState.currentTab ? gameCoreState.currentTab : "arena");
    }
  } else {
    if (worldFsCtrl && worldFsCtrl.isActive()) worldFsCtrl.exit();
    if (host && classicHostAnchor && classicHostAnchor.parentNode && host.parentElement !== classicHostAnchor.parentNode) {
      classicHostAnchor.parentNode.insertBefore(host, classicHostAnchor.nextSibling);
    }
    batTatCheDoPhiThuyen2D(false);
    dungVongLap2D();
    if (worldSec) worldSec.hidden = true;
    if (modalBar) modalBar.hidden = true;
    if (tabsBar) tabsBar.hidden = true;
    if (host) {
      host.classList.remove("is-station-modal");
      host.classList.add("is-world-hidden");
    }
    if (typeof window.khoiTaoClassroomMode === "function") {
      window.khoiTaoClassroomMode();
    }
  }
}

function chinhKichThuocCanvas2D() {
  const canvas = document.getElementById("worldCanvas");
  const wrap = document.getElementById("worldStageWrap");
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const isFs = Boolean(worldFsCtrl && worldFsCtrl.isActive());
  const rawW = isFs ? (wrap?.clientWidth || window.innerWidth) : (canvas.clientWidth || wrap?.clientWidth || 900);
  const rawH = isFs ? (wrap?.clientHeight || window.innerHeight) : (canvas.clientHeight || 400);
  const cw = Math.max(240, rawW);
  const ch = Math.max(200, rawH);
  worldState.width = cw;
  worldState.height = ch;

  const targetW = Math.round(cw * dpr);
  const targetH = Math.round(ch * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  capNhatChuRank2D();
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

function veKhungKhuVucNgoaiTroi(ctx, st, isActive, isDark, t) {
  const b = st.zoneBox;
  ctx.save();
  ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.72)" : "rgba(255, 255, 255, 0.86)";
  ctx.strokeStyle = isActive ? st.color : (isDark ? "#334155" : "#cbd5e1");
  ctx.lineWidth = isActive ? 4 : 2.5;
  veHinhChuNhatBoGoc(ctx, b.x, b.y, b.w, b.h, 22);
  ctx.fill();
  ctx.stroke();

  if (isActive) {
    const pulse = 0.45 + 0.3 * Math.sin(t * 4);
    ctx.strokeStyle = st.color;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 6;
    veHinhChuNhatBoGoc(ctx, b.x - 5, b.y - 5, b.w + 10, b.h + 10, 26);
    ctx.stroke();
  }
  ctx.restore();
}

function veKhuBacDauTruong(ctx, isDark, t) {
  const st = WORLD_STATIONS[0];
  const active = worldState.currentZone === "arena";
  veKhungKhuVucNgoaiTroi(ctx, st, active, isDark, t);

  // Thảm sân khấu mở ngoài trời
  ctx.fillStyle = isDark ? "rgba(124, 58, 237, 0.16)" : "rgba(245, 158, 11, 0.10)";
  ctx.strokeStyle = isDark ? "rgba(245, 158, 11, 0.45)" : "rgba(245, 158, 11, 0.55)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  veHinhChuNhatBoGoc(ctx, 885, 195, 630, 175, 18);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // Biển sân khấu ngoài trời phía trên
  const grad = ctx.createLinearGradient(930, 65, 1470, 117);
  grad.addColorStop(0, "#f59e0b");
  grad.addColorStop(1, "#7c3aed");
  ctx.fillStyle = grad;
  veHinhChuNhatBoGoc(ctx, 930, 65, 540, 52, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 17px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🏛️ SÂN KHẤU ĐẤU TRƯỜNG TRI THỨC (CHẠY VÀO Ô A–D)", 1200, 91);

  // 4 ô sàn đáp án A / B / C / D trực tiếp trên mặt sân kèm nội dung đáp án
  const padColors = ["#3b82f6", "#8b5cf6", "#0ea5e9", "#f59e0b"];
  const curOpts = (typeof arenaState === "object" && arenaState.deck && arenaState.deck[arenaState.index])
    ? (arenaState.currentDisplayOpts || arenaState.deck[arenaState.index].opts || [])
    : [];
  const padW = 140;
  const padH = 88;
  ARENA_PADS.forEach((pad) => {
    const eliminated = typeof arenaState === "object" && arenaState.eliminatedIndices && arenaState.eliminatedIndices.includes(pad.idx);
    const isAnswered = typeof arenaState === "object" && arenaState.answeredCurrent;
    const isCorrect = isAnswered && arenaState.currentMappedAns === pad.idx;
    const isWrongChosen = isAnswered && !isCorrect && arenaState.lastChosenIdx === pad.idx;
    const optShort = curOpts[pad.idx] ? rutGonChuDapAn2D(curOpts[pad.idx], 42) : "";

    ctx.save();
    ctx.globalAlpha = eliminated ? 0.25 : 1;
    ctx.fillStyle = isCorrect ? "#22c55e" : (isWrongChosen ? "#ef4444" : (isDark ? "#0f172a" : "#ffffff"));
    ctx.strokeStyle = isCorrect ? "#16a34a" : padColors[pad.idx];
    ctx.lineWidth = 3.5;
    veHinhChuNhatBoGoc(ctx, pad.x - padW / 2, pad.y - padH / 2, padW, padH, 16);
    ctx.fill();
    ctx.stroke();

    // Viền tiến độ khi học sinh đứng lên ô đáp án
    if (worldState.activeArenaPad === pad.idx && worldState.arenaPadCharge > 0) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 5;
      veHinhChuNhatBoGoc(ctx, pad.x - padW / 2 - 4, pad.y - padH / 2 - 4, padW + 8, padH + 8, 19);
      ctx.stroke();
    }

    // Nhãn chữ cái A/B/C/D gọn ở góc trên hoặc chính giữa khi chưa có đề
    ctx.fillStyle = isCorrect || isWrongChosen ? "#ffffff" : padColors[pad.idx];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (optShort) {
      ctx.font = "800 17px 'JetBrains Mono', monospace";
      ctx.fillText(pad.letter, pad.x, pad.y - 24);
      ctx.fillStyle = isCorrect || isWrongChosen ? "#ffffff" : (isDark ? "#e2e8f0" : "#1e293b");
      ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
      veChuXuongDong2D(ctx, optShort, pad.x, pad.y + 12, padW - 18, 14, 2);
    } else {
      ctx.font = "800 24px 'JetBrains Mono', monospace";
      ctx.fillText(pad.letter, pad.x, pad.y);
    }
    ctx.restore();
  });
}

function diemTrenDuongGapKhuc(pts, prog) {
  let totalLen = 0;
  const segLens = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen <= 0.001) return pts[0];
  let remain = Math.max(0, Math.min(1, prog)) * totalLen;
  for (let i = 0; i < segLens.length; i += 1) {
    if (remain <= segLens[i] || i === segLens.length - 1) {
      const ratio = segLens[i] > 0 ? remain / segLens[i] : 0;
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * ratio,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * ratio
      ];
    }
    remain -= segLens[i];
  }
  return pts[pts.length - 1];
}

function veKhuDongNhiPhan(ctx, isDark, t) {
  const st = WORLD_STATIONS[1];
  const activeZone = worldState.currentZone === "binary";
  veKhungKhuVucNgoaiTroi(ctx, st, activeZone, isDark, t);

  // Dịch Bảng LED Mục tiêu xuống 15px (y=580..672) để không chạm badge tên khu vực góc trên trái
  const boardX = 1785;
  const boardY = 580;
  const boardW = 280;
  const boardH = 92;
  const boardBottom = boardY + boardH;

  const switches = layDanhSachCongTacNhiPhan2D();
  const totalSw = Math.max(1, switches.length);

  // Tính đường dây PCB vuông góc cho từng công tắc (hàng dưới luồn khe hở giữa ô hàng trên / vòng rìa)
  const traces = switches.map((sw, idx) => {
    const pinRatio = totalSw > 1 ? idx / (totalSw - 1) : 0.5;
    const pinX = boardX + 28 + pinRatio * (boardW - 56);
    const laneSpan = Math.min(52, Math.max(0, totalSw - 1) * 12);
    const busStart = 711 - laneSpan / 2;
    const busY = totalSw > 1 ? busStart + (idx / (totalSw - 1)) * laneSpan : 711;
    if (sw.row === 0) {
      return {
        sw,
        pts: [
          [sw.x, sw.y - sw.r],
          [sw.x, busY],
          [pinX, busY],
          [pinX, boardBottom]
        ]
      };
    }
    const midY = 842;
    let chX = sw.x - 67.5;
    if (sw.col === 0) chX = sw.x - sw.r - 28;
    else if (sw.col === sw.cols - 1) chX = sw.x + sw.r + 28;
    return {
      sw,
      pts: [
        [sw.x, sw.y - sw.r],
        [sw.x, midY],
        [chX, midY],
        [chX, busY],
        [pinX, busY],
        [pinX, boardBottom]
      ]
    };
  });

  // LƯỢT 1: Vẽ toàn bộ dây điện PCB + hạt xung điện ở lớp DƯỚI CÙNG
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Vẽ dây tắt trước, dây đang bật sau để ánh sáng xanh/vàng luôn nổi rõ trên rãnh dây
  const orderedTraces = traces.slice().sort((a, b) => {
    const aOn = a.sw.bit === 1 || worldState.binarySurgeTimer > 0 ? 1 : 0;
    const bOn = b.sw.bit === 1 || worldState.binarySurgeTimer > 0 ? 1 : 0;
    return aOn - bOn;
  });
  orderedTraces.forEach(({ sw, pts }) => {
    const active = sw.bit === 1 || worldState.binarySurgeTimer > 0;
    ctx.strokeStyle = active
      ? (worldState.binarySurgeTimer > 0 ? "#22c55e" : "#38bdf8")
      : (isDark ? "#334155" : "#cbd5e1");
    ctx.lineWidth = active ? 4.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();

    // Chấm hàn ở đầu chân cắm vào bảng mục tiêu
    ctx.fillStyle = active ? "#fde047" : (isDark ? "#475569" : "#94a3b8");
    ctx.beginPath();
    ctx.arc(pts[pts.length - 1][0], pts[pts.length - 1][1] + 2, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (active) {
      const prog = (t * 0.95 + sw.idx * 0.17) % 1;
      const [ex, ey] = diemTrenDuongGapKhuc(pts, prog);
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();

  // Bảng LED Mục tiêu số đặt cuối sân (vẽ đè gọn lên đầu dây cắm)
  ctx.fillStyle = isDark ? "#0f172a" : "#1e293b";
  ctx.strokeStyle = worldState.binarySurgeTimer > 0 ? "#22c55e" : "#38bdf8";
  ctx.lineWidth = 3.5;
  veHinhChuNhatBoGoc(ctx, boardX, boardY, boardW, boardH, 16);
  ctx.fill();
  ctx.stroke();

  const tgt = typeof binState === "object" ? binState.targetVal : 42;
  const cur = typeof tinhTongBitHienTai === "function" ? tinhTongBitHienTai() : 0;
  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 12.5px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("⚡ SÂN MẠCH ĐIỆN NHỊ PHÂN", 1925, boardY + 26);
  ctx.fillStyle = worldState.binarySurgeTimer > 0 ? "#4ade80" : "#fde047";
  ctx.font = "800 21px 'JetBrains Mono', monospace";
  ctx.fillText(`MỤC TIÊU: ${tgt} (${cur})`, 1925, boardY + 63);

  // LƯỢT 2: Vẽ toàn bộ các ô công tắc ở lớp TRÊN CÙNG (nền đặc + viền + số bit & giá trị)
  switches.forEach((sw) => {
    ctx.save();
    ctx.fillStyle = sw.bit ? "#2563eb" : (isDark ? "#1e293b" : "#ffffff");
    ctx.strokeStyle = sw.bit ? "#fde047" : "#64748b";
    ctx.lineWidth = 3;
    veHinhChuNhatBoGoc(ctx, sw.x - sw.r, sw.y - sw.r, sw.r * 2, sw.r * 2, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = sw.bit ? "#fde047" : (isDark ? "#f8fafc" : "#0f172a");
    ctx.font = "800 18px 'JetBrains Mono', monospace";
    ctx.fillText(String(sw.bit), sw.x, sw.y - 6);
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = sw.bit ? "#bfdbfe" : "#64748b";
    ctx.fillText(String(sw.weight), sw.x, sw.y + 16);
    ctx.restore();
  });
}

function veKhuTayVuTru(ctx, isDark, t) {
  const st = WORLD_STATIONS[2];
  const activeZone = worldState.currentZone === "meteor";
  veKhungKhuVucNgoaiTroi(ctx, st, activeZone, isDark, t);

  // Biển tên Bãi phóng ngoài trời
  ctx.fillStyle = "#7c3aed";
  veHinhChuNhatBoGoc(ctx, 295, 570, 270, 40, 12);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 14px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🚀 BÃI PHÓNG PHI THUYỀN", 430, 590);

  // Ăng-ten Radar xoay tròn góc Tây-Bắc bãi phóng
  ctx.save();
  ctx.translate(255, 645);
  ctx.fillStyle = isDark ? "#1e293b" : "#e2e8f0";
  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(139, 92, 246, 0.16)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 48, t * 1.4, t * 1.4 + 0.75);
  ctx.closePath();
  ctx.fill();
  ctx.rotate(t * 1.4);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(19, 0);
  ctx.stroke();
  ctx.restore();

  // Bệ phóng tròn ngoài trời
  ctx.save();
  ctx.translate(430, 745);
  ctx.fillStyle = isDark ? "#1e1b4b" : "#e2e8f0";
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = isDark ? "#0f172a" : "#cbd5e1";
  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Chiếc phi thuyền đậu sẵn ngoài trời trên bệ phóng
  ctx.save();
  ctx.translate(LAUNCHPAD_SHIP.x, LAUNCHPAD_SHIP.y);
  const pulse = Math.sin(t * 4) * 1.5;
  ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 32, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cánh phi thuyền
  ctx.fillStyle = "#4f46e5";
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -34 + pulse);
  ctx.lineTo(34, 22 + pulse);
  ctx.lineTo(10, 14 + pulse);
  ctx.lineTo(-10, 14 + pulse);
  ctx.lineTo(-34, 22 + pulse);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thân chính & buồng lái
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.ellipse(0, -2 + pulse, 13, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.ellipse(0, -10 + pulse, 6.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Đèn nháy đầu cánh
  ctx.fillStyle = Math.sin(t * 6) > 0 ? "#fde047" : "#ec4899";
  ctx.beginPath();
  ctx.arc(-30, 19 + pulse, 3.5, 0, Math.PI * 2);
  ctx.arc(30, 19 + pulse, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = isDark ? "#cbd5e1" : "#475569";
  ctx.font = "700 12.5px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Lại gần bệ phóng để lên phi thuyền (Telex / VNI)", 430, 882);
}

function veKhuNamAnNinh(ctx, isDark, t) {
  const st = WORLD_STATIONS[3];
  const activeZone = worldState.currentZone === "cyber";
  veKhungKhuVucNgoaiTroi(ctx, st, activeZone, isDark, t);

  // Dây mạng chạy từ 4 tủ máy chủ xuống bảng chỉ huy
  ctx.strokeStyle = isDark ? "#065f46" : "#6ee7b7";
  ctx.lineWidth = 3;
  SERVER_TERMINALS.forEach((srv) => {
    ctx.beginPath();
    ctx.moveTo(srv.x, srv.y + 30);
    ctx.lineTo(srv.x, 1405);
    ctx.lineTo(1200, 1435);
    ctx.stroke();
  });

  // Biển Trạm An Ninh Mạng ngoài trời phía dưới
  ctx.fillStyle = "#059669";
  veHinhChuNhatBoGoc(ctx, 960, 1435, 480, 52, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 17px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🕵️ TRẠM MÁY CHỦ AN NINH MẠNG NGOÀI TRỜI", 1200, 1461);

  // 4 tủ máy chủ SRV-01..SRV-04 đặt trực tiếp ngoài sân
  const blink = Math.sin(t * 7) > 0;
  SERVER_TERMINALS.forEach((srv) => {
    const isSolved = typeof cyberState === "object" && cyberState.solvedSet && cyberState.solvedSet.has(srv.caseIdx);
    ctx.fillStyle = isDark ? "#0f172a" : "#1e293b";
    ctx.strokeStyle = isSolved ? "#22c55e" : (blink ? "#ef4444" : "#f59e0b");
    ctx.lineWidth = 3.5;
    veHinhChuNhatBoGoc(ctx, srv.x - 32, srv.y - 30, 64, 60, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isSolved ? "#16a34a" : (blink ? "#dc2626" : "#991b1b");
    veHinhChuNhatBoGoc(ctx, srv.x - 22, srv.y - 20, 44, 24, 6);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px 'JetBrains Mono', monospace";
    ctx.fillText(isSolved ? "🛡️ OK" : "🚨!", srv.x, srv.y - 8);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(srv.label, srv.x, srv.y + 17);
  });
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

  // Đại lộ lát gạch nối thẳng Quảng trường ra 4 khu ngoài trời
  ctx.fillStyle = isDark ? "#17253e" : "#f1f5f9";
  ctx.strokeStyle = isDark ? "#38bdf8" : "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.fillRect(1130, 160, 140, 1265);
  ctx.strokeRect(1130, 160, 140, 1265);
  ctx.fillRect(260, 730, 1900, 140);
  ctx.strokeRect(260, 730, 1900, 140);

  // Đường vân gạch lát nhẹ trên đại lộ
  ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let py = 192; py <= 1400; py += 36) {
    ctx.moveTo(1134, py); ctx.lineTo(1266, py);
  }
  for (let px = 292; px <= 2130; px += 36) {
    ctx.moveTo(px, 734); ctx.lineTo(px, 866);
  }
  ctx.stroke();

  // Quảng trường Trung tâm ngoài trời
  ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
  ctx.beginPath();
  ctx.arc(1200, 800, 205, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isDark ? "#a855f7" : "#93c5fd";
  ctx.stroke();

  // 4 ghế đá công viên quanh quảng trường
  PLAZA_BENCHES.forEach((b) => {
    ctx.fillStyle = isDark ? "#334155" : "#cbd5e1";
    ctx.strokeStyle = isDark ? "#64748b" : "#94a3b8";
    ctx.lineWidth = 2;
    veHinhChuNhatBoGoc(ctx, b.x - 24, b.y - 9, 48, 18, 5);
    ctx.fill();
    ctx.stroke();
  });

  // 4 biển chỉ đường dẫn ra 4 hướng Bắc - Đông - Tây - Nam
  PLAZA_SIGNS.forEach((sg) => {
    ctx.font = "800 11px 'Be Vietnam Pro', sans-serif";
    const sw = ctx.measureText(sg.text).width + 18;
    ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
    ctx.strokeStyle = sg.color;
    ctx.lineWidth = 2;
    veHinhChuNhatBoGoc(ctx, sg.x - sw / 2, sg.y - 13, sw, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sg.text, sg.x, sg.y);
  });

  // Đài phun nước trung tâm
  ctx.fillStyle = isDark ? "#0f172a" : "#dbeafe";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1200, 790, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1200, 790, 16 + Math.sin(t * 4) * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Bảng Chọn bài học / Thêm câu hỏi nhanh ở Quảng trường
  ctx.fillStyle = isDark ? "#312e81" : "#eef2ff";
  ctx.strokeStyle = "#6366f1";
  ctx.lineWidth = 2.5;
  veHinhChuNhatBoGoc(ctx, 985, 718, 80, 52, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isDark ? "#e0e7ff" : "#3730a3";
  ctx.font = "800 11px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("📚 BÀI HỌC", 1025, 736);
  ctx.fillText("& CÂU HỎI", 1025, 752);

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
    { y: 875, draw: () => veNhanVat2D(ctx, 1295, 875, "student", "down", 0, false, "👨‍🏫 Thầy Điền AI", true) },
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

  const laCamUng = typeof window.laThietBiCamUngChuan === "function"
    ? window.laThietBiCamUngChuan()
    : Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  if (worldState.nearestTarget && !laCamUng) {
    const trg = worldState.nearestTarget.data;
    const hintLabel = worldState.nearestTarget.kind === "launchpad"
      ? "[E / Space] Lên phi thuyền"
      : (worldState.nearestTarget.kind === "binaryBoard"
        ? "[E] Mở Giải mã Nhị phân"
        : (worldState.nearestTarget.kind === "server"
          ? `[E] Kiểm tra ${trg.label}`
          : (worldState.nearestTarget.kind === "board" ? "[E] Chọn bài / Câu hỏi" : "[E] Hỏi Thầy Điền AI")));
    ctx.font = "800 12px 'Be Vietnam Pro', sans-serif";
    const hw = ctx.measureText(hintLabel).width + 20;
    const hy = (
      worldState.nearestTarget.kind === "mentor"
        ? trg.y - 92
        : (worldState.nearestTarget.kind === "server" || worldState.nearestTarget.kind === "board"
          ? trg.y - 58
          : trg.y - 68)
    ) + Math.sin(t * 5) * 3;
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
  const isDark = document.body.classList.contains("dark-mode");

  ctx.clearRect(0, 0, mw, mh);
  ctx.fillStyle = isDark ? "#0f172a" : "#f8fafc";
  ctx.fillRect(0, 0, mw, mh);

  // Con đường lát gạch chữ thập trên Mini-map
  ctx.strokeStyle = isDark ? "#334155" : "#cbd5e1";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1200 * sx, 220 * sy);
  ctx.lineTo(1200 * sx, 1420 * sy);
  ctx.moveTo(300 * sx, 800 * sy);
  ctx.lineTo(2120 * sx, 800 * sy);
  ctx.stroke();

  // Hình dáng 4 khu trò chơi ngoài trời (không còn cổng)
  WORLD_STATIONS.forEach((st) => {
    const b = st.zoneBox;
    const isCur = worldState.currentZone === st.key;
    ctx.fillStyle = isDark ? `${st.color}33` : `${st.color}26`;
    ctx.strokeStyle = st.color;
    ctx.lineWidth = isCur ? 2 : 1.1;
    veHinhChuNhatBoGoc(ctx, b.x * sx, b.y * sy, b.w * sx, b.h * sy, 4);
    ctx.fill();
    ctx.stroke();

    ctx.font = "9px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
    ctx.fillText(st.icon, (b.x + b.w / 2) * sx, (b.y + b.h / 2) * sy);
  });

  // Quảng trường trung tâm
  ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
  ctx.strokeStyle = isDark ? "#a855f7" : "#6366f1";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(1200 * sx, 800 * sy, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chấm vị trí học sinh
  ctx.fillStyle = isDark ? "#fde047" : "#f59e0b";
  ctx.strokeStyle = isDark ? "#ffffff" : "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(worldState.player.x * sx, worldState.player.y * sy, 4, 0, Math.PI * 2);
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
      && Math.abs(p.x - pad.x) <= 72 && Math.abs(p.y - pad.y) <= 46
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
  let targetCamY = Math.max(0, Math.min(WORLD_HEIGHT - worldState.height, p.y - worldState.height / 2));
  if (zone === "binary") {
    targetCamY = Math.min(targetCamY, 535);
  } else if (zone === "arena") {
    // Chừa khoảng phía trên cho #worldArenaStageHud để 4 ô sàn A/B/C/D không bị che mất
    targetCamY = Math.max(0, Math.min(targetCamY, 72));
  }
  const lerp = Math.min(1, dt * 8.5);
  worldState.camera.x += (targetCamX - worldState.camera.x) * lerp;
  worldState.camera.y += (targetCamY - worldState.camera.y) * lerp;

  worldState.nearestTarget = timDoiTuongGanNhat();
  const interactBtn = document.getElementById("worldInteractBtn");
  const zoneBanner = document.getElementById("worldZoneBanner");
  if (interactBtn) {
    if (worldState.nearestTarget) {
      interactBtn.disabled = false;
      interactBtn.textContent = worldState.nearestTarget.kind === "launchpad"
        ? "🚀 Lên phi thuyền"
        : (worldState.nearestTarget.kind === "binaryBoard"
          ? "🔍 Giải mã +10s"
          : (worldState.nearestTarget.kind === "server"
            ? `🔎 Kiểm tra ${worldState.nearestTarget.data.label}`
            : (worldState.nearestTarget.kind === "board" ? "📚 Chọn bài học" : "💬 Hỏi Thầy Điền")));
    } else {
      interactBtn.disabled = true;
      interactBtn.textContent = "⚡ Tương tác";
    }
  }
  if (zoneBanner) {
    const mobileNarrow = window.innerWidth <= 480 || window.innerHeight <= 420;
    const names = {
      arena: mobileNarrow ? "🏛️ Bắc · Đấu Trường" : "🏛️ Khu Bắc · Sân Khấu Đấu Trường Tri Thức",
      binary: mobileNarrow ? "⚡ Đông · Nhị Phân" : "⚡ Khu Đông · Sân Mạch Điện Nhị Phân",
      meteor: mobileNarrow ? "🚀 Tây · Bãi Phóng" : "🚀 Khu Tây · Bãi Phóng Phi Thuyền",
      cyber: mobileNarrow ? "🕵️ Nam · An Ninh Mạng" : "🕵️ Khu Nam · Trạm Máy Chủ An Ninh Mạng",
      plaza: mobileNarrow ? "🏫 Quảng trường Học Viện Số" : "🏫 Quảng trường Học Viện Số Thầy Điền"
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
    const shipY = Math.max(125, vh - (worldState.space.bottomInset || 78) - 22);
    worldState.space.shipX = target.x;
    worldState.space.lasers.push({ x1: target.x, y1: shipY - 22, x2: target.x, y2: target.y, life: 0.25 });
    worldState.space.shake = 0.2;
    taoHieuUngHat2D(target.x, target.y, "#38bdf8", 22);
    themChuNoi2D(target.x, target.y - 16, `+${50 + target.text.length * 10} 💥`, "#4ade80");

    worldState.space.destroyed += 1;
    worldState.space.score += 50 + target.text.length * 10;
    if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");
    ghiNhanTienDoTheGioi2D("meteor", 35, worldState.space.destroyed % 2 === 0 ? 1 : 0);

    input.value = "";
    worldState.space.prevInput = "";
    capNhatBannerPhiThuyen2D();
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
    if (worldState.viewMode !== "world") return;
    if (worldState.stationOpen) {
      if (e.code === "Escape") {
        e.preventDefault();
        dongTramTroChoi2D();
      }
      return;
    }
    if (worldState.spaceMode) {
      if (e.code === "Escape") {
        e.preventDefault();
        batTatCheDoPhiThuyen2D(false);
      }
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

      // Bấm trực tiếp vào ô đáp án A/B/C/D trong Khu Bắc
      if (xacDinhKhuVucHienTai() === "arena" && typeof arenaState === "object" && arenaState.playing && !arenaState.answeredCurrent) {
        const hitPad = ARENA_PADS.find((pad) => Math.abs(wx - pad.x) <= 72 && Math.abs(wy - pad.y) <= 46);
        if (hitPad && !(arenaState.eliminatedIndices && arenaState.eliminatedIndices.includes(hitPad.idx))) {
          if (typeof chonDapAnArena === "function") chonDapAnArena(hitPad.idx);
          return;
        }
      }

      // Bấm trực tiếp vào công tắc điện hoặc Bảng LED mục tiêu Nhị phân trong Khu Đông
      if (xacDinhKhuVucHienTai() === "binary") {
        if (wx >= 1780 && wx <= 2070 && wy >= 575 && wy <= 680) {
          moTramTroChoi2D("binary");
          return;
        }
        const hitSw = layDanhSachCongTacNhiPhan2D().find((sw) => Math.hypot(wx - sw.x, wy - sw.y) <= sw.r + 6);
        if (hitSw && typeof daoBitBinaryTaiViTri === "function") {
          daoBitBinaryTaiViTri(hitSw.idx);
          taoHieuUngHat2D(hitSw.x, hitSw.y, "#38bdf8", 10);
          return;
        }
      }

      // Bấm trúng tủ máy chủ trong Khu Nam
      if (xacDinhKhuVucHienTai() === "cyber") {
        const hitSrv = SERVER_TERMINALS.find((srv) => Math.hypot(wx - srv.x, wy - srv.y) <= 44);
        if (hitSrv) {
          moHoSoCyberTu2D(hitSrv.caseIdx);
          return;
        }
      }

      // Bấm vào chiếc phi thuyền đậu trên Bãi phóng ngoài trời (Tây)
      if (
        Math.hypot(wx - LAUNCHPAD_SHIP.x, wy - LAUNCHPAD_SHIP.y) <= 68
        && Math.hypot(worldState.player.x - LAUNCHPAD_SHIP.interactX, worldState.player.y - LAUNCHPAD_SHIP.interactY) <= 155
      ) {
        batTatCheDoPhiThuyen2D(true);
        return;
      }

      // Bấm bảng Chọn bài học ở Quảng trường
      if (Math.hypot(wx - 1025, wy - 745) <= 52 && Math.hypot(worldState.player.x - 1025, worldState.player.y - 745) <= 130) {
        const exp = document.getElementById("gameSourceExpanded");
        const cfgBtn = document.getElementById("btnToggleSourceConfig");
        if (exp) exp.hidden = false;
        if (cfgBtn) cfgBtn.setAttribute("aria-expanded", "true");
        document.querySelector(".game-source-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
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

      const hitZone = WORLD_STATIONS.find((st) => {
        const b = st.zoneBox;
        return wx >= b.x - 50 && wx <= b.x + b.w + 50 && wy >= b.y - 50 && wy <= b.y + b.h + 50;
      });
      if (hitZone) {
        dichChuyenNhanh2D(hitZone.key, false);
        return;
      }

      let chosen = "plaza";
      let bestDist = Math.hypot(wx - 1200, wy - 800);
      WORLD_STATIONS.forEach((st) => {
        const cx = st.zoneBox.x + st.zoneBox.w / 2;
        const cy = st.zoneBox.y + st.zoneBox.h / 2;
        const d = Math.hypot(wx - cx, wy - cy);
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

  const spaceImeSel = document.getElementById("worldSpaceIme");
  if (spaceImeSel && typeof laThietBiCamUngChuan === "function" && laThietBiCamUngChuan()) {
    spaceImeSel.value = "off";
  }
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
      soundBtn.innerHTML = worldState.soundOn
        ? '🔊<span class="world-btn-label"> Âm thanh</span>'
        : '🔇<span class="world-btn-label"> Tắt tiếng</span>';
      soundBtn.setAttribute("aria-pressed", String(worldState.soundOn));
    });
  }

  if (fsBtn && stageWrap) {
    const capNhatNhanFs = (entering) => {
      const label = fsBtn.querySelector(".world-btn-label");
      if (label) label.textContent = entering ? " Thoát toàn màn" : " Toàn màn hình";
      fsBtn.setAttribute("aria-pressed", String(entering));
    };
    if (typeof window.taoBoDieuKhienFullscreen === "function") {
      worldFsCtrl = window.taoBoDieuKhienFullscreen({
        stageEl: stageWrap,
        exitLabel: "✕ Thoát",
        canExitOnEsc: () => !worldState.stationOpen && !worldState.spaceMode,
        onChange: (entering) => {
          capNhatNhanFs(entering);
          chinhKichThuocCanvas2D();
        }
      });
      fsBtn.addEventListener("click", () => {
        worldFsCtrl.toggle();
      });
    } else {
      fsBtn.addEventListener("click", () => {
        const entering = !stageWrap.classList.contains("is-immersive-fullscreen");
        stageWrap.classList.toggle("is-immersive-fullscreen", entering);
        capNhatNhanFs(entering);
        setTimeout(chinhKichThuocCanvas2D, 60);
      });
    }
  }

  const minimapToggle = document.getElementById("worldMinimapToggleBtn");
  const minimapWrap = document.getElementById("worldMinimapWrap");
  if (minimapToggle && minimapWrap) {
    const toggleMinimap = (e) => {
      e.stopPropagation();
      const collapsed = minimapWrap.classList.toggle("is-collapsed");
      minimapToggle.setAttribute("aria-expanded", String(!collapsed));
      if (!collapsed) veBanDoNho2D();
    };
    minimapToggle.addEventListener("click", toggleMinimap);
    minimapWrap.addEventListener("click", (e) => {
      if (minimapWrap.classList.contains("is-collapsed") && e.target !== minimapToggle) {
        toggleMinimap(e);
      }
    });
  }

  window.addEventListener("resize", () => {
    chinhKichThuocCanvas2D();
    capNhatKhungBanPhimPhiThuyen2D();
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      chinhKichThuocCanvas2D();
      capNhatKhungBanPhimPhiThuyen2D();
    }, 150);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", capNhatKhungBanPhimPhiThuyen2D);
    window.visualViewport.addEventListener("scroll", capNhatKhungBanPhimPhiThuyen2D);
  }
}

function khoiTaoTheGioi2D() {
  if (worldState.initialized) return;
  worldState.initialized = true;

  const host = document.getElementById("classicModeHost");
  if (host && host.parentNode && !classicHostAnchor) {
    classicHostAnchor = document.createComment("classic-mode-host-anchor");
    host.parentNode.insertBefore(classicHostAnchor, host);
  }

  docTienDoTheGioi2D();
  capNhatHudVaNhiemVu2D();
  ganSuKienDieuKhien2D();
  khoiTaoSaoParallax();

  const minimapWrap = document.getElementById("worldMinimapWrap");
  if (minimapWrap && (window.innerWidth <= 480 || window.innerHeight <= 480)) {
    minimapWrap.classList.add("is-collapsed");
  }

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
