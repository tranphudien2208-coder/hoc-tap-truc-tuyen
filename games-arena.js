"use strict";

/* ==========================================================================
   TRÒ CHƠI 1: AI LÀ TRIỆU PHÚ & ĐẤU TRƯỜNG TỐC ĐỘ 60S
   Dùng trực tiếp câu hỏi từ bài học thầy đăng hoặc bộ câu hỏi nhanh
   ========================================================================== */

const MILLIONAIRE_PRIZES = [100, 200, 500, 1000, 2000, 5000, 10000, 25000, 50000, 100000];
const KHOA_KY_LUC_TRIEU_PHU = "hocTapBestMillionaire";
const KHOA_KY_LUC_TOC_DO = "hocTapBestSpeed";

const arenaState = {
  initialized: false,
  mode: "millionaire", // "millionaire" | "speed"
  soundOn: true,
  audioCtx: null,
  deck: [],
  reserve: [],
  index: 0,
  score: 0,
  streak: 0,
  timeLeft: 60,
  timerId: null,
  autoNextTimer: null,
  playing: false,
  answeredCurrent: false,
  eliminatedIndices: [],
  used5050: false,
  usedAudience: false,
  usedSwap: false,
  currentMappedAns: 0,
  currentExplain: ""
};

function phatAmThanhGame(kind) {
  if (!arenaState.soundOn) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!arenaState.audioCtx) arenaState.audioCtx = new AudioCtx();
    if (arenaState.audioCtx.state === "suspended") arenaState.audioCtx.resume();
    const ctx = arenaState.audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === "win") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (kind === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(165, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  } catch (_) {}
}

function docKyLucArena(mode) {
  try {
    const key = mode === "speed" ? KHOA_KY_LUC_TOC_DO : KHOA_KY_LUC_TRIEU_PHU;
    return parseInt(localStorage.getItem(key) || "0", 10) || 0;
  } catch (_) {
    return 0;
  }
}

function luuKyLucArena(mode, score) {
  const best = docKyLucArena(mode);
  if (score > best) {
    try {
      const key = mode === "speed" ? KHOA_KY_LUC_TOC_DO : KHOA_KY_LUC_TRIEU_PHU;
      localStorage.setItem(key, String(score));
    } catch (_) {}
  }
}

function xoaBoDemThoiGianArena() {
  if (arenaState.timerId) {
    clearInterval(arenaState.timerId);
    arenaState.timerId = null;
  }
  if (arenaState.autoNextTimer) {
    clearTimeout(arenaState.autoNextTimer);
    arenaState.autoNextTimer = null;
  }
}

function tamDungArenaKhiChuyenTab() {
  if (arenaState.mode === "speed" && arenaState.playing) {
    xoaBoDemThoiGianArena();
    arenaState.playing = false;
    const feedback = document.getElementById("arenaFeedbackBanner");
    if (feedback) feedback.textContent = "Đã tạm dừng Đấu Trường Tốc Độ khi bạn chuyển sang trò chơi khác.";
  }
}

function capNhatChiSoArena() {
  const scoreEl = document.getElementById("arenaScoreStat");
  const streakEl = document.getElementById("arenaStreakStat");
  const timerEl = document.getElementById("arenaTimerStat");
  const bestEl = document.getElementById("arenaBestStat");

  if (scoreEl) scoreEl.textContent = `Điểm: ${arenaState.score}`;
  if (streakEl) streakEl.textContent = `Chuỗi đúng: ${arenaState.streak}`;
  if (timerEl) {
    timerEl.textContent = arenaState.mode === "speed"
      ? `Thời gian: ${arenaState.timeLeft}s`
      : `Câu: ${arenaState.deck.length ? Math.min(arenaState.index + 1, arenaState.deck.length) : 0} / ${arenaState.deck.length}`;
  }
  if (bestEl) bestEl.textContent = `Kỷ lục: ${Math.max(docKyLucArena(arenaState.mode), arenaState.score)}`;
}

function veThangDiemTrieuPhu() {
  const list = document.getElementById("arenaLadderList");
  const wrap = document.getElementById("arenaLadderWrap");
  const layout = document.querySelector(".arena-layout");
  if (!list || !wrap || !layout) return;

  const isSpeed = arenaState.mode === "speed";
  layout.classList.toggle("is-speed-mode", isSpeed);
  if (isSpeed) return;

  const total = Math.max(1, Math.min(10, arenaState.deck.length || 10));
  list.innerHTML = "";
  for (let i = 0; i < total; i += 1) {
    const li = document.createElement("li");
    li.className = "arena-ladder-item";
    if (i === 3 || i === 7 || i === total - 1) li.classList.add("is-milestone");
    if (arenaState.playing && i === arenaState.index) li.classList.add("is-current");
    else if (i < arenaState.index) li.classList.add("is-passed");

    const stepSpan = document.createElement("span");
    stepSpan.textContent = `Câu ${i + 1}`;
    const prizeSpan = document.createElement("span");
    prizeSpan.textContent = `${MILLIONAIRE_PRIZES[i] || (i + 1) * 1000} đ`;
    li.appendChild(stepSpan);
    li.appendChild(prizeSpan);
    list.appendChild(li);
  }
}

function renderKaTeXNeuCo(el) {
  if (!el || typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false
    });
  } catch (_) {}
}

function capNhatNutTroGiup() {
  const row = document.getElementById("arenaLifelinesRow");
  const b50 = document.getElementById("lifeBtn5050");
  const bAud = document.getElementById("lifeBtnAudience");
  const bSwap = document.getElementById("lifeBtnSwap");
  const isMillionaire = arenaState.mode === "millionaire";

  if (row) row.hidden = !isMillionaire;
  const disableAll = !arenaState.playing || arenaState.answeredCurrent || !isMillionaire;
  if (b50) b50.disabled = disableAll || arenaState.used5050;
  if (bAud) bAud.disabled = disableAll || arenaState.usedAudience;
  if (bSwap) bSwap.disabled = disableAll || arenaState.usedSwap || arenaState.reserve.length === 0;
}

function hienThiCauHoiArena() {
  const metaEl = document.getElementById("arenaQuestionMeta");
  const textEl = document.getElementById("arenaQuestionText");
  const grid = document.getElementById("arenaOptionsGrid");
  const nextBtn = document.getElementById("arenaNextBtn");
  const audChart = document.getElementById("arenaAudienceChart");
  const feedback = document.getElementById("arenaFeedbackBanner");

  if (!grid || !textEl) return;
  if (audChart) audChart.hidden = true;
  if (nextBtn) nextBtn.hidden = true;
  arenaState.answeredCurrent = false;
  arenaState.eliminatedIndices = [];

  const qItem = arenaState.deck[arenaState.index];
  if (!qItem) {
    ketThucVanArena(true);
    return;
  }

  if (metaEl) {
    metaEl.textContent = arenaState.mode === "speed"
      ? `⚡ Đấu Trường Tốc Độ — Câu ${arenaState.index + 1}`
      : `🏆 Câu ${arenaState.index + 1} / ${arenaState.deck.length} — Mốc ${MILLIONAIRE_PRIZES[arenaState.index] || 1000} điểm`;
  }

  textEl.innerHTML = lamSachHtmlAnToanGame(qItem.q);
  renderKaTeXNeuCo(textEl);

  // Xáo trộn thứ tự hiển thị đáp án (trừ câu Đúng/Sai giữ Đúng trước)
  const rawIndices = qItem.opts.map((_, idx) => idx);
  const order = qItem.type === "tf" ? rawIndices : xaoTronMangGame(rawIndices);
  arenaState.currentMappedAns = order.indexOf(qItem.ans);
  arenaState.currentExplain = qItem.explanation || "";
  arenaState.currentDisplayOpts = order.map((origIdx) => qItem.opts[origIdx]);
  arenaState.lastChosenIdx = -1;
  arenaState.lastResultOk = null;

  const labels = ["A", "B", "C", "D"];
  grid.innerHTML = "";
  order.forEach((origIdx, dispIdx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "arena-opt-btn";
    btn.dataset.dispIdx = String(dispIdx);

    const keyBadge = document.createElement("span");
    keyBadge.className = "arena-opt-key";
    keyBadge.textContent = labels[dispIdx] || String(dispIdx + 1);

    const optText = document.createElement("span");
    optText.innerHTML = lamSachHtmlAnToanGame(qItem.opts[origIdx]);
    renderKaTeXNeuCo(optText);

    btn.appendChild(keyBadge);
    btn.appendChild(optText);
    btn.addEventListener("click", () => chonDapAnArena(dispIdx));
    grid.appendChild(btn);
  });

  if (feedback && arenaState.mode === "millionaire") {
    feedback.textContent = "Chọn đáp án đúng nhất. Bạn có thể dùng 3 quyền trợ giúp bên trên nếu cần!";
  }
  capNhatChiSoArena();
  veThangDiemTrieuPhu();
  capNhatNutTroGiup();
  if (typeof capNhatKhungArenaTrong2D === "function") capNhatKhungArenaTrong2D();
}

function chonDapAnArena(dispIdx) {
  if (!arenaState.playing || arenaState.answeredCurrent) return;
  arenaState.answeredCurrent = true;
  arenaState.lastChosenIdx = dispIdx;
  arenaState.lastResultOk = dispIdx === arenaState.currentMappedAns;
  capNhatNutTroGiup();

  const buttons = document.querySelectorAll("#arenaOptionsGrid .arena-opt-btn");
  const isCorrect = dispIdx === arenaState.currentMappedAns;
  buttons.forEach((btn) => {
    btn.disabled = true;
    const i = parseInt(btn.dataset.dispIdx, 10);
    if (i === arenaState.currentMappedAns) btn.classList.add("is-correct");
    else if (i === dispIdx && !isCorrect) btn.classList.add("is-wrong");
  });

  const feedback = document.getElementById("arenaFeedbackBanner");
  const nextBtn = document.getElementById("arenaNextBtn");
  const explainSuffix = arenaState.currentExplain ? ` 💡 ${arenaState.currentExplain}` : "";

  if (arenaState.mode === "speed") {
    if (isCorrect) {
      arenaState.streak += 1;
      const mult = Math.min(4, 1 + Math.floor((arenaState.streak - 1) / 3));
      const gain = 100 * mult;
      arenaState.score += gain;
      let bonusMsg = "";
      if (arenaState.streak % 3 === 0) {
        arenaState.timeLeft += 3;
        bonusMsg = " (+3 giây thưởng chuỗi!)";
      }
      phatAmThanhGame("win");
      if (typeof ghiNhanTienDoTheGioi2D === "function") {
        ghiNhanTienDoTheGioi2D("arena", 40, arenaState.streak % 3 === 0 ? 1 : 0);
      }
      if (feedback) feedback.textContent = `⚡ Chính xác! +${gain} điểm (x${mult})${bonusMsg}.${explainSuffix}`;
    } else {
      arenaState.streak = 0;
      phatAmThanhGame("wrong");
      if (feedback) feedback.textContent = `❌ Chưa đúng! Đáp án đúng đã được tô xanh.${explainSuffix}`;
    }
    luuKyLucArena("speed", arenaState.score);
    capNhatChiSoArena();
    if (typeof capNhatKhungArenaTrong2D === "function") capNhatKhungArenaTrong2D();

    arenaState.autoNextTimer = setTimeout(() => {
      if (!arenaState.playing) return;
      arenaState.index += 1;
      if (arenaState.index >= arenaState.deck.length) {
        // Nạp lại bộ câu đã xáo trộn mới để chơi hết 60s không bị dừng sớm
        arenaState.deck = xaoTronMangGame(layNganHangCauHoiGame({ includeTrueFalse: true }));
        arenaState.index = 0;
      }
      hienThiCauHoiArena();
    }, 650);
    return;
  }

  // Chế độ Ai Là Triệu Phú
  if (isCorrect) {
    arenaState.streak += 1;
    arenaState.score = MILLIONAIRE_PRIZES[arenaState.index] || (arenaState.index + 1) * 1000;
    luuKyLucArena("millionaire", arenaState.score);
    phatAmThanhGame("win");
    if (typeof ghiNhanTienDoTheGioi2D === "function") {
      ghiNhanTienDoTheGioi2D("arena", 50, 1);
    }
    if (typeof phaoGiayArena2D === "function") phaoGiayArena2D();
    veThangDiemTrieuPhu();
    capNhatChiSoArena();

    if (arenaState.index >= arenaState.deck.length - 1) {
      if (feedback) feedback.textContent = `🎉 CHÚC MỪNG TRIỆU PHÚ TIN HỌC! Bạn đã vượt qua toàn bộ ${arenaState.deck.length} câu hỏi với ${arenaState.score} điểm!${explainSuffix}`;
      ketThucVanArena(true);
      if (typeof capNhatKhungArenaTrong2D === "function") capNhatKhungArenaTrong2D();
      return;
    }
    if (feedback) feedback.textContent = `✅ Chính xác! Đạt mốc ${arenaState.score} điểm.${explainSuffix}`;
    if (nextBtn) {
      nextBtn.hidden = false;
      nextBtn.textContent = "➡️ Câu tiếp theo";
    }
  } else {
    phatAmThanhGame("wrong");
    const safeScore = arenaState.index >= 8
      ? MILLIONAIRE_PRIZES[7]
      : (arenaState.index >= 4 ? MILLIONAIRE_PRIZES[3] : 0);
    arenaState.score = safeScore;
    luuKyLucArena("millionaire", safeScore);
    if (feedback) feedback.textContent = `❌ Rất tiếc! Câu trả lời chưa chính xác. Bạn dừng chân ở mốc an toàn: ${safeScore} điểm.${explainSuffix}`;
    ketThucVanArena(false);
  }
  if (typeof capNhatKhungArenaTrong2D === "function") capNhatKhungArenaTrong2D();
}

function ketThucVanArena(won) {
  xoaBoDemThoiGianArena();
  arenaState.playing = false;
  capNhatChiSoArena();
  capNhatNutTroGiup();
  const nextBtn = document.getElementById("arenaNextBtn");
  if (nextBtn) nextBtn.hidden = true;
  const startBtn = document.getElementById("arenaStartBtn");
  if (startBtn) startBtn.textContent = "🔄 Chơi lại ván mới";

  if (arenaState.mode === "speed") {
    const feedback = document.getElementById("arenaFeedbackBanner");
    if (feedback) {
      feedback.textContent = `⏱️ HẾT GIỜ! Tổng điểm Đấu Trường Tốc Độ của bạn là ${arenaState.score} điểm (Kỷ lục: ${docKyLucArena("speed")}).`;
    }
  } else if (won) {
    const listItems = document.querySelectorAll("#arenaLadderList .arena-ladder-item");
    listItems.forEach((li) => {
      li.classList.remove("is-current");
      li.classList.add("is-passed");
    });
  }
}

function batDauVanArena() {
  xoaBoDemThoiGianArena();
  const isSpeed = arenaState.mode === "speed";
  const pool = xaoTronMangGame(layNganHangCauHoiGame({ includeTrueFalse: isSpeed }));
  const feedback = document.getElementById("arenaFeedbackBanner");
  const startBtn = document.getElementById("arenaStartBtn");
  if (startBtn) startBtn.textContent = "🎮 Chơi lại từ đầu";

  if (pool.length === 0) {
    arenaState.playing = false;
    if (feedback) {
      feedback.textContent = "⚠️ Nguồn câu hỏi hiện tại chưa có câu trắc nghiệm phù hợp. Hãy chọn bài học khác hoặc thêm câu hỏi nhanh ở phía trên!";
    }
    return;
  }

  arenaState.playing = true;
  arenaState.score = 0;
  arenaState.streak = 0;
  arenaState.index = 0;
  arenaState.used5050 = false;
  arenaState.usedAudience = false;
  arenaState.usedSwap = false;

  if (isSpeed) {
    arenaState.deck = pool;
    arenaState.reserve = [];
    arenaState.timeLeft = 60;
    arenaState.timerId = setInterval(() => {
      arenaState.timeLeft = Math.max(0, arenaState.timeLeft - 1);
      capNhatChiSoArena();
      if (arenaState.timeLeft <= 0) {
        ketThucVanArena(true);
      }
    }, 1000);
  } else {
    const ladderSize = Math.min(10, pool.length);
    arenaState.deck = pool.slice(0, ladderSize);
    arenaState.reserve = pool.slice(ladderSize);
  }

  hienThiCauHoiArena();
}

function dungTroGiup5050() {
  if (!arenaState.playing || arenaState.answeredCurrent || arenaState.used5050) return;
  arenaState.used5050 = true;
  const wrongIndices = [0, 1, 2, 3].filter((i) => i !== arenaState.currentMappedAns);
  const toHide = xaoTronMangGame(wrongIndices).slice(0, 2);
  arenaState.eliminatedIndices = toHide;
  document.querySelectorAll("#arenaOptionsGrid .arena-opt-btn").forEach((btn) => {
    const i = parseInt(btn.dataset.dispIdx, 10);
    if (toHide.includes(i)) {
      btn.disabled = true;
      btn.classList.add("is-eliminated");
    }
  });
  phatAmThanhGame("click");
  capNhatNutTroGiup();
  if (typeof capNhatKhungArenaTrong2D === "function") capNhatKhungArenaTrong2D();
}

function dungTroGiupKhanGia() {
  if (!arenaState.playing || arenaState.answeredCurrent || arenaState.usedAudience) return;
  arenaState.usedAudience = true;
  const chart = document.getElementById("arenaAudienceChart");
  if (!chart) return;

  const active = [0, 1, 2, 3].filter((i) => !arenaState.eliminatedIndices.includes(i));
  const weights = [0, 0, 0, 0];
  let remain = 100;
  const correctPct = Math.min(82, 48 + Math.floor(Math.random() * 25));
  weights[arenaState.currentMappedAns] = correctPct;
  remain -= correctPct;

  const others = active.filter((i) => i !== arenaState.currentMappedAns);
  others.forEach((idx, pos) => {
    if (pos === others.length - 1) {
      weights[idx] = remain;
    } else {
      const share = Math.floor(Math.random() * (remain + 1));
      weights[idx] = share;
      remain -= share;
    }
  });

  const labels = ["A", "B", "C", "D"];
  chart.innerHTML = "";
  labels.forEach((lbl, idx) => {
    const col = document.createElement("div");
    col.className = "arena-aud-col";
    const pct = document.createElement("div");
    pct.textContent = `${weights[idx]}%`;
    const track = document.createElement("div");
    track.className = "arena-aud-track";
    const bar = document.createElement("div");
    bar.className = "arena-aud-bar";
    bar.style.height = `${weights[idx]}%`;
    track.appendChild(bar);
    const key = document.createElement("div");
    key.textContent = lbl;
    col.appendChild(pct);
    col.appendChild(track);
    col.appendChild(key);
    chart.appendChild(col);
  });
  chart.hidden = false;
  phatAmThanhGame("click");
  capNhatNutTroGiup();
  if (typeof capNhatKhungArenaTrong2D === "function") capNhatKhungArenaTrong2D();
}

function dungTroGiupDoiCau() {
  if (!arenaState.playing || arenaState.answeredCurrent || arenaState.usedSwap || !arenaState.reserve.length) return;
  arenaState.usedSwap = true;
  arenaState.deck[arenaState.index] = arenaState.reserve.shift();
  phatAmThanhGame("click");
  hienThiCauHoiArena();
}

function chonCheDoArena(mode) {
  xoaBoDemThoiGianArena();
  arenaState.mode = mode === "speed" ? "speed" : "millionaire";
  arenaState.playing = false;

  const mBtn = document.getElementById("arenaModeMillionaireBtn");
  const sBtn = document.getElementById("arenaModeSpeedBtn");
  if (mBtn) mBtn.className = arenaState.mode === "millionaire" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (sBtn) sBtn.className = arenaState.mode === "speed" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";

  veThangDiemTrieuPhu();
  capNhatChiSoArena();
  capNhatNutTroGiup();
  batDauVanArena();
}

function lamMoiArenaKhiDoiNguon() {
  if (!arenaState.initialized) return;
  if (gameCoreState.currentTab === "arena") {
    batDauVanArena();
  }
}

function khoiTaoArenaUI() {
  if (arenaState.initialized) return;
  arenaState.initialized = true;

  document.getElementById("arenaModeMillionaireBtn")?.addEventListener("click", () => chonCheDoArena("millionaire"));
  document.getElementById("arenaModeSpeedBtn")?.addEventListener("click", () => chonCheDoArena("speed"));
  document.getElementById("arenaStartBtn")?.addEventListener("click", batDauVanArena);
  document.getElementById("lifeBtn5050")?.addEventListener("click", dungTroGiup5050);
  document.getElementById("lifeBtnAudience")?.addEventListener("click", dungTroGiupKhanGia);
  document.getElementById("lifeBtnSwap")?.addEventListener("click", dungTroGiupDoiCau);
  document.getElementById("arenaNextBtn")?.addEventListener("click", () => {
    if (!arenaState.playing) return;
    arenaState.index += 1;
    hienThiCauHoiArena();
  });

  const soundBtn = document.getElementById("arenaSoundBtn");
  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      arenaState.soundOn = !arenaState.soundOn;
      soundBtn.textContent = arenaState.soundOn ? "🔊 Âm thanh: Bật" : "🔇 Âm thanh: Tắt";
      soundBtn.setAttribute("aria-pressed", String(arenaState.soundOn));
    });
  }

  veThangDiemTrieuPhu();
  capNhatChiSoArena();
  batDauVanArena();
}

document.addEventListener("DOMContentLoaded", khoiTaoArenaUI);
