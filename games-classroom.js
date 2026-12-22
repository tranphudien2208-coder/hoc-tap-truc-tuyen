"use strict";

/* ==========================================================================
   CHẾ ĐỘ CHIẾU LỚP CHIA ĐỘI (2–4 ĐỘI) — GAMES-CLASSROOM.JS
   Tích hợp nguồn câu hỏi từ #gameSourceSelect (bài học, mẫu, câu hỏi nhanh)
   ========================================================================== */

const CLASSROOM_TEAM_DEFAULTS = [
  { name: "Tổ 1", color: "#2563eb", soft: "#eff6ff" },
  { name: "Tổ 2", color: "#7c3aed", soft: "#f5f3ff" },
  { name: "Tổ 3", color: "#059669", soft: "#ecfdf5" },
  { name: "Tổ 4", color: "#ea580c", soft: "#fff7ed" }
];

const CLASSROOM_TILE_PALETTES = [
  "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
  "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
  "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
  "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
  "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
  "linear-gradient(135deg, #6366f1 0%, #4338ca 100%)",
  "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)"
];

const classroomState = {
  initialized: false,
  teamCount: 2,
  tileCount: 12,
  timePerQ: 20,
  soundOn: true,
  activeTeamIdx: 0,
  teams: CLASSROOM_TEAM_DEFAULTS.map((t) => ({
    name: t.name,
    color: t.color,
    soft: t.soft,
    score: 0,
    doubleNext: false
  })),
  tiles: [],
  currentTileIdx: -1,
  answeringTeamIdx: 0,
  disabledOpts: new Set(),
  resolved: false,
  timerRemaining: 0,
  timerId: null,
  audioCtx: null,
  fsCtrl: null,
  confettiRaf: null,
  confettiParticles: [],
  sourceWarning: ""
};

function sanitizeClassroomHtml(raw) {
  if (typeof lamSachHTML === "function") return lamSachHTML(String(raw || ""));
  if (typeof lamSachHtmlAnToanGame === "function") return lamSachHtmlAnToanGame(raw);
  return String(raw || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[c]));
}

function escapeClassroomText(raw) {
  if (typeof maHoaHTML === "function") return maHoaHTML(String(raw || ""));
  return String(raw || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[c]));
}

function shuffleClassroom(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/* --- Âm thanh Web Audio API nhẹ (không cần MP3) --- */
function phatAmThanhClassroom(kind) {
  if (!classroomState.soundOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!classroomState.audioCtx) classroomState.audioCtx = new Ctx();
    const ctx = classroomState.audioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const playTone = (freq, startOffset, duration, type = "triangle", vol = 0.12) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.03);
    };

    if (kind === "open") {
      playTone(523.25, 0, 0.12, "sine", 0.09);
      playTone(659.25, 0.07, 0.14, "sine", 0.09);
    } else if (kind === "correct") {
      playTone(523.25, 0, 0.14, "triangle", 0.14);
      playTone(659.25, 0.11, 0.14, "triangle", 0.14);
      playTone(783.99, 0.22, 0.28, "triangle", 0.16);
    } else if (kind === "wrong") {
      playTone(260, 0, 0.18, "sawtooth", 0.08);
      playTone(196, 0.15, 0.3, "sawtooth", 0.09);
    } else if (kind === "lucky") {
      playTone(587.33, 0, 0.12, "sine", 0.12);
      playTone(783.99, 0.1, 0.12, "sine", 0.12);
      playTone(987.77, 0.2, 0.14, "sine", 0.12);
      playTone(1174.66, 0.31, 0.32, "triangle", 0.15);
    } else if (kind === "timeout") {
      playTone(340, 0, 0.16, "square", 0.06);
      playTone(290, 0.18, 0.22, "square", 0.06);
    } else if (kind === "fanfare") {
      playTone(523.25, 0, 0.16, "triangle", 0.14);
      playTone(659.25, 0.15, 0.16, "triangle", 0.14);
      playTone(783.99, 0.3, 0.16, "triangle", 0.14);
      playTone(1046.5, 0.45, 0.45, "triangle", 0.17);
    }
  } catch (_) {}
}

function capNhatNutAmThanhClassroom() {
  const btn = document.getElementById("classroomSoundBtn");
  if (!btn) return;
  btn.textContent = classroomState.soundOn ? "🔊 Âm thanh" : "🔇 Tắt tiếng";
  btn.setAttribute("aria-pressed", String(classroomState.soundOn));
}

function batTatAmThanhClassroom() {
  classroomState.soundOn = !classroomState.soundOn;
  capNhatNutAmThanhClassroom();
}

/* --- Đọc nguồn câu hỏi đang chọn --- */
function layDanhSachCauHoiChoClassroom(neededCount) {
  classroomState.sourceWarning = "";
  let pool = [];
  if (typeof layNganHangCauHoiGame === "function") {
    const mcOnly = layNganHangCauHoiGame({ includeTrueFalse: false });
    if (mcOnly.length > 0) {
      pool = mcOnly.slice();
    } else {
      const withTf = layNganHangCauHoiGame({ includeTrueFalse: true });
      if (withTf.length > 0) pool = withTf.slice();
    }
  }

  if (pool.length === 0) {
    if (typeof BUILTIN_GAME_QUESTIONS !== "undefined" && Array.isArray(BUILTIN_GAME_QUESTIONS)) {
      pool = BUILTIN_GAME_QUESTIONS.map((item) => ({ ...item, type: "multiple" }));
      classroomState.sourceWarning = "Nguồn đang chọn chưa có câu hỏi mở — đang dùng tạm Bộ câu hỏi Tin học tổng hợp.";
    }
  } else if (pool.length < neededCount) {
    classroomState.sourceWarning = `Nguồn đang chọn có ${pool.length} câu, một số ô sẽ được xoay vòng để đủ ${neededCount} ô câu hỏi.`;
  }

  if (pool.length === 0) return [];
  const shuffled = shuffleClassroom(pool);
  const out = [];
  for (let i = 0; i < neededCount; i += 1) {
    const base = shuffled[i % shuffled.length];
    out.push({
      type: base.type || "multiple",
      q: String(base.q || ""),
      opts: Array.isArray(base.opts) ? base.opts.slice() : [],
      ans: Number(base.ans) || 0,
      explanation: String(base.explanation || "")
    });
  }
  return out;
}

/* --- Khởi tạo ván chơi mới --- */
function taoVanMoiClassroom() {
  dungDongHoClassroom();
  dungConfettiClassroom();
  dongOverlayClassroom();

  const teamSel = document.getElementById("classroomTeamCount");
  const tileSel = document.getElementById("classroomTileCount");
  const timeSel = document.getElementById("classroomTimePerQ");
  if (teamSel) classroomState.teamCount = Math.max(2, Math.min(4, Number(teamSel.value) || 2));
  if (tileSel) classroomState.tileCount = [12, 16, 20].includes(Number(tileSel.value)) ? Number(tileSel.value) : 12;
  if (timeSel) classroomState.timePerQ = [0, 15, 20, 30].includes(Number(timeSel.value)) ? Number(timeSel.value) : 20;

  classroomState.activeTeamIdx = 0;
  classroomState.currentTileIdx = -1;
  classroomState.teams.forEach((team) => {
    team.score = 0;
    team.doubleNext = false;
  });

  const luckyKinds = classroomState.tileCount === 12
    ? ["gift", "double"]
    : ["gift", "double", "pass"];
  const questionNeeded = classroomState.tileCount - luckyKinds.length;
  const questions = layDanhSachCauHoiChoClassroom(questionNeeded);

  const deck = [];
  luckyKinds.forEach((kind) => deck.push({ kind, question: null }));
  for (let i = 0; i < questionNeeded; i += 1) {
    deck.push({ kind: "question", question: questions[i] || null });
  }
  const mixed = shuffleClassroom(deck);

  classroomState.tiles = mixed.map((entry, idx) => ({
    index: idx,
    number: idx + 1,
    kind: entry.kind,
    question: entry.question,
    opened: false,
    colorBg: CLASSROOM_TILE_PALETTES[idx % CLASSROOM_TILE_PALETTES.length]
  }));

  veBangDiemClassroom();
  veBangONumberClassroom();
  capNhatTrangThaiClassroom();
}

function capNhatTrangThaiClassroom() {
  const statusEl = document.getElementById("classroomStatusText");
  if (!statusEl) return;
  const openedCount = classroomState.tiles.filter((t) => t.opened).length;
  const total = classroomState.tiles.length;
  const activeTeam = classroomState.teams[classroomState.activeTeamIdx];
  const sel = document.getElementById("gameSourceSelect");
  const sourceLabel = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : "Bộ câu hỏi sẵn có";
  const baseText = `Đã mở ${openedCount}/${total} ô · Lượt: ${activeTeam ? activeTeam.name : "Tổ 1"} · Nguồn: ${sourceLabel}`;
  statusEl.textContent = classroomState.sourceWarning
    ? `${baseText} — ⚠️ ${classroomState.sourceWarning}`
    : baseText;
}

/* --- Bảng điểm các đội --- */
function veBangDiemClassroom() {
  const wrap = document.getElementById("classroomScoreboard");
  if (!wrap) return;
  wrap.style.setProperty("--team-cols", String(classroomState.teamCount));

  const html = [];
  for (let i = 0; i < classroomState.teamCount; i += 1) {
    const team = classroomState.teams[i];
    const isActive = i === classroomState.activeTeamIdx;
    html.push(`
      <div class="cr-team-card${isActive ? " is-active" : ""}" style="--team-color:${team.color};">
        <div class="cr-team-top">
          <input type="text" class="cr-team-name-input" value="${escapeClassroomText(team.name)}" maxlength="18" aria-label="Tên đội ${i + 1}" oninput="capNhatTenDoiClassroom(${i}, this.value)">
          ${isActive ? `<span class="cr-turn-badge">⭐ Đang chọn ô</span>` : `<button type="button" class="cr-select-turn-btn" onclick="datLuotDoiClassroom(${i})">Chọn lượt</button>`}
        </div>
        <div class="cr-team-score-row">
          <span class="cr-team-score">${team.score}</span>
          <span class="cr-team-unit">điểm</span>
          ${team.doubleNext ? `<span class="cr-double-pill" title="Câu đúng tiếp theo được x2 điểm">✨ x2</span>` : ""}
        </div>
        <div class="cr-team-adjust">
          <button type="button" class="cr-adj-btn is-plus" onclick="dieuChinhDiemDoiClassroom(${i}, 10)" title="Thưởng +10 điểm">+10</button>
          <button type="button" class="cr-adj-btn is-minus" onclick="dieuChinhDiemDoiClassroom(${i}, -10)" title="Trừ 10 điểm">-10</button>
        </div>
      </div>
    `);
  }
  wrap.innerHTML = html.join("");
}

function capNhatTenDoiClassroom(teamIdx, value) {
  if (!classroomState.teams[teamIdx]) return;
  const cleaned = String(value || "").trim().slice(0, 18);
  classroomState.teams[teamIdx].name = cleaned || CLASSROOM_TEAM_DEFAULTS[teamIdx].name;
  capNhatTrangThaiClassroom();
}

function datLuotDoiClassroom(teamIdx) {
  if (teamIdx < 0 || teamIdx >= classroomState.teamCount) return;
  classroomState.activeTeamIdx = teamIdx;
  veBangDiemClassroom();
  capNhatTrangThaiClassroom();
}

function doiLuotNhanhClassroom() {
  classroomState.activeTeamIdx = (classroomState.activeTeamIdx + 1) % classroomState.teamCount;
  veBangDiemClassroom();
  capNhatTrangThaiClassroom();
}

function dieuChinhDiemDoiClassroom(teamIdx, delta) {
  const team = classroomState.teams[teamIdx];
  if (!team) return;
  team.score = Math.max(-200, team.score + delta);
  veBangDiemClassroom();
  capNhatTrangThaiClassroom();
}

/* --- Lưới ô số bí mật --- */
function veBangONumberClassroom() {
  const grid = document.getElementById("classroomTileGrid");
  if (!grid) return;
  const cols = classroomState.tileCount === 20 ? 5 : 4;
  grid.style.setProperty("--tile-cols", String(cols));

  grid.innerHTML = classroomState.tiles.map((tile) => {
    if (tile.opened) {
      const doneIcon = tile.kind === "gift" ? "🎁" : tile.kind === "double" ? "✨" : tile.kind === "pass" ? "🔄" : "✓";
      const doneText = tile.kind === "gift" ? "+20đ" : tile.kind === "double" ? "x2 điểm" : tile.kind === "pass" ? "Nhường lượt" : "Đã mở";
      return `
        <button type="button" class="cr-tile is-opened" disabled aria-label="Ô ${tile.number} đã mở">
          <span class="cr-tile-num">${tile.number}</span>
          <span class="cr-tile-done">${doneIcon} ${doneText}</span>
        </button>
      `;
    }
    return `
      <button type="button" class="cr-tile" style="background:${tile.colorBg};" onclick="moOClassroom(${tile.index})" aria-label="Mở ô số ${tile.number}">
        <span class="cr-tile-num">${tile.number}</span>
        <span class="cr-tile-sub">Bí mật</span>
      </button>
    `;
  }).join("");
}

/* --- Mở ô số --- */
function moOClassroom(tileIdx) {
  const tile = classroomState.tiles[tileIdx];
  if (!tile || tile.opened) return;

  classroomState.currentTileIdx = tileIdx;
  if (tile.kind === "gift" || tile.kind === "double" || tile.kind === "pass") {
    xuLyOMayManClassroom(tile);
    return;
  }

  phatAmThanhClassroom("open");
  classroomState.answeringTeamIdx = classroomState.activeTeamIdx;
  classroomState.disabledOpts = new Set();
  classroomState.resolved = false;
  hienThiKhungCauHoiClassroom(tile);
}

function xuLyOMayManClassroom(tile) {
  tile.opened = true;
  phatAmThanhClassroom("lucky");
  const team = classroomState.teams[classroomState.activeTeamIdx];
  let title = "";
  let desc = "";
  let icon = "🎁";

  if (tile.kind === "gift") {
    icon = "🎁";
    title = "QUÀ BÍ MẬT! +20 ĐIỂM";
    team.score += 20;
    desc = `Chúc mừng ${team.name} nhận ngay +20 điểm thưởng!`;
  } else if (tile.kind === "double") {
    icon = "✨";
    title = "NHÂN ĐÔI ĐIỂM (×2)";
    team.doubleNext = true;
    desc = `${team.name} được NHÂN ĐÔI điểm (+20đ) cho câu trả lời đúng tiếp theo!`;
  } else {
    icon = "🔄";
    title = "NHƯỜNG QUYỀN CHỌN Ô";
    const oldName = team.name;
    classroomState.activeTeamIdx = (classroomState.activeTeamIdx + 1) % classroomState.teamCount;
    desc = `${oldName} nhường quyền chọn ô tiếp theo cho ${classroomState.teams[classroomState.activeTeamIdx].name}!`;
  }

  veBangDiemClassroom();
  veBangONumberClassroom();
  capNhatTrangThaiClassroom();

  const overlay = document.getElementById("classroomLuckyOverlay");
  const iconEl = document.getElementById("crLuckyIcon");
  const titleEl = document.getElementById("crLuckyTitle");
  const descEl = document.getElementById("crLuckyDesc");
  if (iconEl) iconEl.textContent = icon;
  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;
  if (overlay) overlay.hidden = false;
}

function dongOMayManClassroom() {
  const overlay = document.getElementById("classroomLuckyOverlay");
  if (overlay) overlay.hidden = true;
  kiemTraKetThucVanClassroom();
}

/* --- Khung câu hỏi máy chiếu --- */
function hienThiKhungCauHoiClassroom(tile) {
  const overlay = document.getElementById("classroomQuestionOverlay");
  const qData = tile.question;
  if (!overlay || !qData) return;

  const badgeEl = document.getElementById("crQBadge");
  const teamEl = document.getElementById("crQTeamPill");
  const qTextEl = document.getElementById("crQText");
  const optsEl = document.getElementById("crQOptions");
  const feedbackEl = document.getElementById("crQFeedback");
  const explainEl = document.getElementById("crQExplanation");
  const passBtn = document.getElementById("crBtnPassTeam");

  const ansTeam = classroomState.teams[classroomState.answeringTeamIdx];
  const pts = ansTeam && ansTeam.doubleNext ? 20 : 10;
  if (badgeEl) badgeEl.textContent = `Ô SỐ ${tile.number} · +${pts}Đ`;
  if (teamEl && ansTeam) {
    teamEl.textContent = `Lượt: ${ansTeam.name}${ansTeam.doubleNext ? " (✨ x2)" : ""}`;
    teamEl.style.background = ansTeam.color;
  }

  if (qTextEl) qTextEl.innerHTML = sanitizeClassroomHtml(qData.q);
  if (feedbackEl) {
    feedbackEl.hidden = true;
    feedbackEl.className = "cr-q-feedback";
    feedbackEl.textContent = "";
  }
  if (explainEl) {
    explainEl.hidden = true;
    explainEl.innerHTML = "";
  }
  if (passBtn) passBtn.hidden = true;

  const labels = ["A", "B", "C", "D"];
  if (optsEl) {
    optsEl.classList.toggle("is-two-opts", qData.opts.length <= 2);
    optsEl.innerHTML = qData.opts.map((opt, idx) => `
      <button type="button" class="cr-opt-btn cr-opt-${idx}" data-opt-idx="${idx}" onclick="chonDapAnClassroom(${idx})">
        <span class="cr-opt-letter">${labels[idx] || idx + 1}</span>
        <span class="cr-opt-text">${sanitizeClassroomHtml(opt)}</span>
      </button>
    `).join("");
  }

  overlay.hidden = false;
  if (typeof renderMathTrong === "function") {
    if (qTextEl) renderMathTrong(qTextEl);
    if (optsEl) renderMathTrong(optsEl);
  }
  batDauDongHoClassroom();
}

function batDauDongHoClassroom() {
  dungDongHoClassroom();
  const barWrap = document.getElementById("crTimerWrap");
  const fill = document.getElementById("crTimerFill");
  const label = document.getElementById("crTimerText");
  const total = classroomState.timePerQ;

  if (!total || total <= 0) {
    if (barWrap) barWrap.hidden = true;
    return;
  }

  if (barWrap) barWrap.hidden = false;
  classroomState.timerRemaining = total;
  const paint = () => {
    const pct = Math.max(0, Math.min(100, (classroomState.timerRemaining / total) * 100));
    if (fill) {
      fill.style.width = `${pct}%`;
      fill.classList.toggle("is-danger", classroomState.timerRemaining <= 5);
    }
    if (label) label.textContent = `${classroomState.timerRemaining}s`;
  };
  paint();

  classroomState.timerId = setInterval(() => {
    classroomState.timerRemaining -= 1;
    paint();
    if (classroomState.timerRemaining <= 0) {
      dungDongHoClassroom();
      if (!classroomState.resolved) {
        phatAmThanhClassroom("timeout");
        const feedbackEl = document.getElementById("crQFeedback");
        if (feedbackEl) {
          feedbackEl.hidden = false;
          feedbackEl.className = "cr-q-feedback is-wrong";
          feedbackEl.textContent = "⏰ Hết giờ! Giáo viên có thể nhường quyền trả lời cho đội khác hoặc về bảng ô số.";
        }
        const passBtn = document.getElementById("crBtnPassTeam");
        if (passBtn) passBtn.hidden = false;
        const tile = classroomState.tiles[classroomState.currentTileIdx];
        if (tile) tile.opened = true;
        veBangONumberClassroom();
      }
    }
  }, 1000);
}

function dungDongHoClassroom() {
  if (classroomState.timerId) {
    clearInterval(classroomState.timerId);
    classroomState.timerId = null;
  }
}

function chonDapAnClassroom(optIdx) {
  const tile = classroomState.tiles[classroomState.currentTileIdx];
  if (!tile || !tile.question || classroomState.resolved) return;
  if (classroomState.disabledOpts.has(optIdx)) return;

  const qData = tile.question;
  const isCorrect = optIdx === Number(qData.ans);
  const team = classroomState.teams[classroomState.answeringTeamIdx];
  const optBtns = document.querySelectorAll("#crQOptions .cr-opt-btn");
  const feedbackEl = document.getElementById("crQFeedback");
  const explainEl = document.getElementById("crQExplanation");
  const passBtn = document.getElementById("crBtnPassTeam");

  dungDongHoClassroom();

  if (isCorrect) {
    classroomState.resolved = true;
    tile.opened = true;
    phatAmThanhClassroom("correct");

    const gain = team.doubleNext ? 20 : 10;
    const usedDouble = team.doubleNext;
    team.score += gain;
    team.doubleNext = false;

    optBtns.forEach((btn) => {
      const idx = Number(btn.dataset.optIdx);
      btn.disabled = true;
      if (idx === optIdx) btn.classList.add("is-correct");
    });

    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.className = "cr-q-feedback is-correct";
      feedbackEl.textContent = `🎉 Chính xác! ${team.name} được +${gain} điểm${usedDouble ? " (nhân đôi ×2!)" : ""}!`;
    }
    if (explainEl && qData.explanation) {
      explainEl.hidden = false;
      explainEl.innerHTML = `<strong>💡 Giải thích:</strong> ${sanitizeClassroomHtml(qData.explanation)}`;
      if (typeof renderMathTrong === "function") renderMathTrong(explainEl);
    }
    if (passBtn) passBtn.hidden = true;

    classroomState.activeTeamIdx = (classroomState.answeringTeamIdx + 1) % classroomState.teamCount;
    veBangDiemClassroom();
    veBangONumberClassroom();
    capNhatTrangThaiClassroom();
  } else {
    phatAmThanhClassroom("wrong");
    classroomState.disabledOpts.add(optIdx);
    tile.opened = true;

    const clickedBtn = document.querySelector(`#crQOptions .cr-opt-btn[data-opt-idx="${optIdx}"]`);
    if (clickedBtn) {
      clickedBtn.disabled = true;
      clickedBtn.classList.add("is-wrong");
    }

    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.className = "cr-q-feedback is-wrong";
      feedbackEl.textContent = `❌ Chưa chính xác (${team.name}). Có thể nhường đội khác trả lời!`;
    }
    if (passBtn) {
      passBtn.hidden = classroomState.disabledOpts.size >= qData.opts.length;
    }

    if (classroomState.disabledOpts.size >= qData.opts.length) {
      classroomState.resolved = true;
      const correctBtn = document.querySelector(`#crQOptions .cr-opt-btn[data-opt-idx="${qData.ans}"]`);
      if (correctBtn) correctBtn.classList.add("is-correct");
      if (explainEl && qData.explanation) {
        explainEl.hidden = false;
        explainEl.innerHTML = `<strong>💡 Đáp án đúng &amp; giải thích:</strong> ${sanitizeClassroomHtml(qData.explanation)}`;
        if (typeof renderMathTrong === "function") renderMathTrong(explainEl);
      }
      classroomState.activeTeamIdx = (classroomState.activeTeamIdx + 1) % classroomState.teamCount;
    }

    veBangONumberClassroom();
    capNhatTrangThaiClassroom();
  }
}

function nhuongDoiKhacClassroom() {
  const tile = classroomState.tiles[classroomState.currentTileIdx];
  if (!tile || classroomState.resolved) return;

  classroomState.answeringTeamIdx = (classroomState.answeringTeamIdx + 1) % classroomState.teamCount;
  const nextTeam = classroomState.teams[classroomState.answeringTeamIdx];
  const pts = nextTeam.doubleNext ? 20 : 10;

  const badgeEl = document.getElementById("crQBadge");
  const teamEl = document.getElementById("crQTeamPill");
  const feedbackEl = document.getElementById("crQFeedback");
  const passBtn = document.getElementById("crBtnPassTeam");

  if (badgeEl) badgeEl.textContent = `Ô SỐ ${tile.number} · +${pts}Đ`;
  if (teamEl) {
    teamEl.textContent = `Cướp quyền: ${nextTeam.name}${nextTeam.doubleNext ? " (✨ x2)" : ""}`;
    teamEl.style.background = nextTeam.color;
  }
  if (feedbackEl) {
    feedbackEl.hidden = false;
    feedbackEl.className = "cr-q-feedback";
    feedbackEl.textContent = `🔄 Mời ${nextTeam.name} chọn đáp án!`;
  }
  if (passBtn) passBtn.hidden = true;
  batDauDongHoClassroom();
}

function dongKhungCauHoiClassroom() {
  dungDongHoClassroom();
  const tile = classroomState.tiles[classroomState.currentTileIdx];
  if (tile && !classroomState.resolved && tile.opened) {
    // Advance turn when teacher exits after wrong/timeout without passing
    classroomState.activeTeamIdx = (classroomState.activeTeamIdx + 1) % classroomState.teamCount;
  }
  const overlay = document.getElementById("classroomQuestionOverlay");
  if (overlay) overlay.hidden = true;
  classroomState.currentTileIdx = -1;
  veBangDiemClassroom();
  capNhatTrangThaiClassroom();
  kiemTraKetThucVanClassroom();
}

function dongOverlayClassroom() {
  const qOv = document.getElementById("classroomQuestionOverlay");
  const lOv = document.getElementById("classroomLuckyOverlay");
  const pOv = document.getElementById("classroomPodiumOverlay");
  if (qOv) qOv.hidden = true;
  if (lOv) lOv.hidden = true;
  if (pOv) pOv.hidden = true;
}

/* --- Bục vinh danh tổng kết + pháo giấy nhẹ --- */
function kiemTraKetThucVanClassroom() {
  if (classroomState.tiles.length > 0 && classroomState.tiles.every((t) => t.opened)) {
    hienThiTongKetClassroom();
  }
}

function hienThiTongKetClassroom() {
  dungDongHoClassroom();
  const qOv = document.getElementById("classroomQuestionOverlay");
  const lOv = document.getElementById("classroomLuckyOverlay");
  if (qOv) qOv.hidden = true;
  if (lOv) lOv.hidden = true;

  const ranked = [];
  for (let i = 0; i < classroomState.teamCount; i += 1) {
    ranked.push({ ...classroomState.teams[i], idx: i });
  }
  ranked.sort((a, b) => b.score - a.score);

  const medals = ["🥇", "🥈", "🥉", "🏅"];
  const listEl = document.getElementById("crPodiumList");
  if (listEl) {
    let prevScore = null;
    let displayRank = 0;
    listEl.innerHTML = ranked.map((team, pos) => {
      if (prevScore === null || team.score < prevScore) displayRank = pos;
      prevScore = team.score;
      return `
        <div class="cr-podium-row is-rank-${displayRank + 1}" style="--team-color:${team.color};">
          <span class="cr-podium-medal">${medals[displayRank] || "🏅"}</span>
          <strong class="cr-podium-name">${escapeClassroomText(team.name)}</strong>
          <span class="cr-podium-score">${team.score} điểm</span>
        </div>
      `;
    }).join("");
  }

  const pOv = document.getElementById("classroomPodiumOverlay");
  if (pOv) pOv.hidden = false;
  phatAmThanhClassroom("fanfare");
  chayConfettiClassroom();
}

function dongTongKetClassroom() {
  dungConfettiClassroom();
  const pOv = document.getElementById("classroomPodiumOverlay");
  if (pOv) pOv.hidden = true;
}

function chayConfettiClassroom() {
  const canvas = document.getElementById("crPodiumConfetti");
  if (!canvas) return;
  const rect = canvas.parentElement?.getBoundingClientRect() || { width: 800, height: 500 };
  canvas.width = Math.max(300, Math.round(rect.width));
  canvas.height = Math.max(240, Math.round(rect.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const palette = ["#2563eb", "#7c3aed", "#10b981", "#f59e0b", "#ec4899", "#06b6d4"];
  classroomState.confettiParticles = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: -Math.random() * canvas.height * 0.6,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 2.2,
    vy: 2.2 + Math.random() * 3.0,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.16,
    color: palette[Math.floor(Math.random() * palette.length)]
  }));

  dungConfettiClassroom(false);
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    classroomState.confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y > canvas.height + 16) {
        p.y = -12;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    classroomState.confettiRaf = requestAnimationFrame(tick);
  };
  classroomState.confettiRaf = requestAnimationFrame(tick);
}

function dungConfettiClassroom(clearCanvas = true) {
  if (classroomState.confettiRaf) {
    cancelAnimationFrame(classroomState.confettiRaf);
    classroomState.confettiRaf = null;
  }
  if (clearCanvas) {
    const canvas = document.getElementById("crPodiumConfetti");
    const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/* --- Phím tắt 1–4 / A–D khi chiếu lớp --- */
function xuLyPhimTatClassroom(e) {
  const sec = document.getElementById("classroomModeSection");
  const qOv = document.getElementById("classroomQuestionOverlay");
  if (!sec || sec.hidden || !qOv || qOv.hidden) return;
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea" || tag === "select") return;

  const key = String(e.key || "").toLowerCase();
  const map = { "1": 0, "a": 0, "2": 1, "b": 1, "3": 2, "c": 2, "4": 3, "d": 3 };
  if (Object.prototype.hasOwnProperty.call(map, key) && !classroomState.resolved) {
    const idx = map[key];
    const tile = classroomState.tiles[classroomState.currentTileIdx];
    if (tile && tile.question && idx < tile.question.opts.length) {
      e.preventDefault();
      chonDapAnClassroom(idx);
    }
  } else if (key === "escape") {
    e.preventDefault();
    dongKhungCauHoiClassroom();
  }
}

/* --- Khởi tạo khi mở Chế độ Chiếu lớp --- */
function khoiTaoClassroomMode() {
  if (!classroomState.initialized) {
    classroomState.initialized = true;
    const stageWrap = document.getElementById("classroomStageWrap");
    const fsBtn = document.getElementById("classroomFsBtn");
    if (stageWrap && fsBtn && typeof window.taoBoDieuKhienFullscreen === "function") {
      classroomState.fsCtrl = window.taoBoDieuKhienFullscreen({
        stageEl: stageWrap,
        exitLabel: "✕ Thoát",
        canExitOnEsc: () => {
          const qOv = document.getElementById("classroomQuestionOverlay");
          const lOv = document.getElementById("classroomLuckyOverlay");
          const pOv = document.getElementById("classroomPodiumOverlay");
          return (!qOv || qOv.hidden) && (!lOv || lOv.hidden) && (!pOv || pOv.hidden);
        },
        onChange: (entering) => {
          fsBtn.textContent = entering ? "✕ Thoát toàn màn hình" : "⛶ Chiếu Toàn màn hình";
        }
      });
      fsBtn.addEventListener("click", () => classroomState.fsCtrl.toggle());
    }
    document.addEventListener("keydown", xuLyPhimTatClassroom);
  }
  capNhatNutAmThanhClassroom();
  if (classroomState.tiles.length === 0) {
    taoVanMoiClassroom();
  } else {
    veBangDiemClassroom();
    veBangONumberClassroom();
    capNhatTrangThaiClassroom();
  }
}

function dungClassroomKhiRoiCheDo() {
  dungDongHoClassroom();
  dungConfettiClassroom();
  if (classroomState.fsCtrl && classroomState.fsCtrl.isActive()) {
    classroomState.fsCtrl.exit();
  }
}

window.khoiTaoClassroomMode = khoiTaoClassroomMode;
window.dungClassroomKhiRoiCheDo = dungClassroomKhiRoiCheDo;
window.taoVanMoiClassroom = taoVanMoiClassroom;
window.batTatAmThanhClassroom = batTatAmThanhClassroom;
window.capNhatTenDoiClassroom = capNhatTenDoiClassroom;
window.datLuotDoiClassroom = datLuotDoiClassroom;
window.doiLuotNhanhClassroom = doiLuotNhanhClassroom;
window.dieuChinhDiemDoiClassroom = dieuChinhDiemDoiClassroom;
window.moOClassroom = moOClassroom;
window.dongOMayManClassroom = dongOMayManClassroom;
window.chonDapAnClassroom = chonDapAnClassroom;
window.nhuongDoiKhacClassroom = nhuongDoiKhacClassroom;
window.dongKhungCauHoiClassroom = dongKhungCauHoiClassroom;
window.hienThiTongKetClassroom = hienThiTongKetClassroom;
window.dongTongKetClassroom = dongTongKetClassroom;
