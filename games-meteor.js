"use strict";

/* ==========================================================================
   TRÒ CHƠI 3: BẮN THIÊN THẠCH GÕ PHÍM (TÁI SỬ DỤNG ENGINE TELEX/VNI)
   ========================================================================== */

const KHOA_KY_LUC_METEOR = "hocTapBestMeteor";

const METEOR_WORD_BANKS = {
  primary: [
    "ban phim", "con chuot", "man hinh", "thu muc", "may tinh", "tep tin",
    "tai lieu", "chuong trinh", "soan thao", "tin hoc", "internet", "o dia",
    "luu tru", "trinh chieu", "bang tinh", "phim cach", "enter", "shift"
  ],
  vietnamese: [
    "bàn phím", "máy tính", "thuật toán", "dữ liệu", "mạng máy tính", "bảng tính",
    "phần mềm", "hệ điều hành", "an toàn", "mật khẩu", "lập trình", "trình duyệt",
    "cơ sở dữ liệu", "tìm kiếm", "sắp xếp", "nhị phân", "siêu văn bản",
    "trí tuệ nhân tạo", "điện toán đám mây", "thông tin số", "bộ nhớ"
  ]
};

const meteorState = {
  initialized: false,
  running: false,
  paused: false,
  rafId: null,
  lastTs: 0,
  spawnAccum: 0,
  meteors: [],
  nextId: 1,
  score: 0,
  wave: 1,
  lives: 5,
  destroyed: 0,
  prevInputVal: ""
};

function docKyLucMeteor() {
  try {
    return parseInt(localStorage.getItem(KHOA_KY_LUC_METEOR) || "0", 10) || 0;
  } catch (_) {
    return 0;
  }
}

function luuKyLucMeteor(score) {
  if (score > docKyLucMeteor()) {
    try {
      localStorage.setItem(KHOA_KY_LUC_METEOR, String(score));
    } catch (_) {}
  }
}

function capNhatChiSoMeteor() {
  const scoreEl = document.getElementById("meteorScoreStat");
  const waveEl = document.getElementById("meteorWaveStat");
  const livesEl = document.getElementById("meteorLivesStat");
  const destEl = document.getElementById("meteorDestroyedStat");
  const bestEl = document.getElementById("meteorBestStat");

  if (scoreEl) scoreEl.textContent = `Điểm: ${meteorState.score}`;
  if (waveEl) waveEl.textContent = `Đợt: ${meteorState.wave}`;
  if (livesEl) {
    livesEl.textContent = meteorState.lives > 0
      ? `Lá chắn: ${"❤️".repeat(meteorState.lives)}`
      : "Lá chắn: 💔 0";
  }
  if (destEl) destEl.textContent = `Đã tiêu diệt: ${meteorState.destroyed}`;
  if (bestEl) bestEl.textContent = `Kỷ lục: ${Math.max(docKyLucMeteor(), meteorState.score)}`;
}

function layDanhSachTuThienThach() {
  const topicSel = document.getElementById("meteorTopicSelect");
  const topic = topicSel ? topicSel.value : "vietnamese";
  if (topic === "review" && typeof layTuKhoaOnTapChoThienThach === "function") {
    const customWords = layTuKhoaOnTapChoThienThach();
    if (customWords.length >= 5) return customWords;
  }
  return METEOR_WORD_BANKS[topic] || METEOR_WORD_BANKS.vietnamese;
}

function sinhThienThachMoi() {
  const stage = document.getElementById("meteorStage");
  if (!stage) return;
  const bank = layDanhSachTuThienThach();
  const word = bank[Math.floor(Math.random() * bank.length)];

  const el = document.createElement("div");
  el.className = "meteor-rock";
  el.dataset.id = String(meteorState.nextId);
  el.textContent = word;
  stage.appendChild(el);

  const stageW = stage.clientWidth || 320;
  const rockW = el.offsetWidth || 120;
  const maxX = Math.max(8, stageW - rockW - 10);
  const x = Math.floor(8 + Math.random() * (maxX - 8));
  el.style.left = `${x}px`;
  el.style.top = "-32px";

  const diffSel = document.getElementById("meteorDiffSelect");
  const diff = diffSel ? diffSel.value : "normal";
  const baseSpeed = diff === "easy" ? 28 : (diff === "fast" ? 56 : 40);
  const speed = baseSpeed + (meteorState.wave - 1) * 6 + Math.random() * 10;

  meteorState.meteors.push({
    id: meteorState.nextId,
    text: word,
    y: -26,
    speed,
    el
  });
  meteorState.nextId += 1;
}

function toMauTienToThienThach() {
  const input = document.getElementById("meteorInput");
  const typed = (input ? input.value : "").trim().toLowerCase();

  meteorState.meteors.forEach((m) => {
    const lower = m.text.toLowerCase();
    const match = typed.length > 0 && lower.startsWith(typed);
    m.el.classList.toggle("is-targeted", match);
    if (match) {
      const donePart = m.text.slice(0, typed.length);
      const restPart = m.text.slice(typed.length);
      m.el.innerHTML = `<span class="meteor-rock-typed">${maHoaHTML(donePart)}</span>${maHoaHTML(restPart)}`;
    } else {
      m.el.textContent = m.text;
    }
  });
}

function huyThienThach(meteorObj) {
  meteorObj.el.classList.add("is-zapped");
  setTimeout(() => {
    if (meteorObj.el && meteorObj.el.parentNode) {
      meteorObj.el.parentNode.removeChild(meteorObj.el);
    }
  }, 200);
}

function ketThucGameMeteor(reasonText) {
  meteorState.running = false;
  meteorState.paused = false;
  if (meteorState.rafId) {
    cancelAnimationFrame(meteorState.rafId);
    meteorState.rafId = null;
  }
  const placeholder = document.getElementById("meteorPlaceholder");
  if (placeholder) {
    placeholder.hidden = false;
    placeholder.innerHTML = reasonText;
  }
  const pauseBtn = document.getElementById("meteorBtnPause");
  if (pauseBtn) pauseBtn.textContent = "⏸️ Tạm dừng";
}

function vongLapMeteor(now) {
  if (!meteorState.running || meteorState.paused) return;
  if (!meteorState.lastTs) meteorState.lastTs = now;
  const dt = Math.min(0.08, Math.max(0.001, (now - meteorState.lastTs) / 1000));
  meteorState.lastTs = now;

  const stage = document.getElementById("meteorStage");
  const shieldLimit = (stage ? stage.clientHeight : 340) - 42;
  const spawnInterval = Math.max(1.25, 2.7 - (meteorState.wave - 1) * 0.18);

  meteorState.spawnAccum += dt;
  if (meteorState.spawnAccum >= spawnInterval && meteorState.meteors.length < 5) {
    meteorState.spawnAccum = 0;
    sinhThienThachMoi();
  }

  const survivors = [];
  for (let i = 0; i < meteorState.meteors.length; i += 1) {
    const m = meteorState.meteors[i];
    m.y += m.speed * dt;
    m.el.style.top = `${Math.round(m.y)}px`;
    if (m.y >= shieldLimit) {
      meteorState.lives = Math.max(0, meteorState.lives - 1);
      if (m.el && m.el.parentNode) m.el.parentNode.removeChild(m.el);
      if (typeof phatAmThanhGame === "function") phatAmThanhGame("wrong");
    } else {
      survivors.push(m);
    }
  }
  meteorState.meteors = survivors;
  capNhatChiSoMeteor();

  if (meteorState.lives <= 0) {
    ketThucGameMeteor(
      `💥 Hết lá chắn! Bạn tiêu diệt <strong>${meteorState.destroyed}</strong> thiên thạch và đạt <strong>${meteorState.score}</strong> điểm. Bấm 🚀 Bắt đầu để chơi lại!`
    );
    return;
  }

  meteorState.rafId = requestAnimationFrame(vongLapMeteor);
}

function tamDungMeteorKhiChuyenTab() {
  if (meteorState.running && !meteorState.paused) {
    meteorState.paused = true;
    if (meteorState.rafId) {
      cancelAnimationFrame(meteorState.rafId);
      meteorState.rafId = null;
    }
    const pauseBtn = document.getElementById("meteorBtnPause");
    if (pauseBtn) pauseBtn.textContent = "▶️ Tiếp tục";
  }
}

function xoaSachThienThachTrenSan() {
  meteorState.meteors.forEach((m) => {
    if (m.el && m.el.parentNode) m.el.parentNode.removeChild(m.el);
  });
  meteorState.meteors = [];
}

function batDauGameMeteor() {
  if (meteorState.rafId) {
    cancelAnimationFrame(meteorState.rafId);
    meteorState.rafId = null;
  }
  xoaSachThienThachTrenSan();
  meteorState.running = true;
  meteorState.paused = false;
  meteorState.score = 0;
  meteorState.wave = 1;
  meteorState.lives = 5;
  meteorState.destroyed = 0;
  meteorState.spawnAccum = 2.0;
  meteorState.lastTs = 0;
  meteorState.prevInputVal = "";

  const placeholder = document.getElementById("meteorPlaceholder");
  if (placeholder) placeholder.hidden = true;
  const pauseBtn = document.getElementById("meteorBtnPause");
  if (pauseBtn) pauseBtn.textContent = "⏸️ Tạm dừng";

  const input = document.getElementById("meteorInput");
  if (input) {
    input.value = "";
    input.focus();
  }
  sinhThienThachMoi();
  capNhatChiSoMeteor();
  meteorState.rafId = requestAnimationFrame(vongLapMeteor);
}

function xuLyNhapBanThienThach(event) {
  const input = document.getElementById("meteorInput");
  const imeSelect = document.getElementById("meteorImeSelect");
  if (!input) return;

  let val = input.value;
  const imeMode = imeSelect ? imeSelect.value : "telex";
  const isSingleInsert = val.length === meteorState.prevInputVal.length + 1
    && (!event.inputType || event.inputType === "insertText" || event.inputType === "insertCompositionText")
    && !event.isComposing;

  if (isSingleInsert && imeMode !== "off" && typeof xuLyBoGoTiengViet === "function") {
    const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
    const keyChar = cursor > 0 ? val[cursor - 1] : "";
    if (keyChar && keyChar.length === 1) {
      const before = val.slice(0, cursor - 1);
      const transformed = xuLyBoGoTiengViet(before, keyChar, imeMode);
      if (transformed !== null) {
        const after = val.slice(cursor);
        val = transformed + after;
        input.value = val;
        try {
          input.selectionStart = input.selectionEnd = transformed.length;
        } catch (_) {}
      }
    }
  }

  meteorState.prevInputVal = val;
  const typedLower = val.trim().toLowerCase();
  if (meteorState.running && !meteorState.paused && typedLower) {
    const hitIdx = meteorState.meteors.findIndex((m) => m.text.toLowerCase() === typedLower);
    if (hitIdx >= 0) {
      const target = meteorState.meteors.splice(hitIdx, 1)[0];
      huyThienThach(target);
      meteorState.destroyed += 1;
      meteorState.score += 50 + target.text.length * 10;
      meteorState.wave = 1 + Math.floor(meteorState.destroyed / 6);
      luuKyLucMeteor(meteorState.score);
      if (typeof ghiNhanTienDoTheGioi2D === "function") {
        ghiNhanTienDoTheGioi2D("meteor", 35, meteorState.destroyed % 3 === 0 ? 1 : 0);
      }
      if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");

      input.value = "";
      meteorState.prevInputVal = "";
      capNhatChiSoMeteor();
      if (meteorState.meteors.length === 0) sinhThienThachMoi();
    }
  }

  toMauTienToThienThach();
}

function capNhatHuongDanBoGoMeteor() {
  const imeSelect = document.getElementById("meteorImeSelect");
  const guide = document.getElementById("meteorGuideBanner");
  if (!imeSelect || !guide) return;
  if (imeSelect.value === "vni") {
    guide.textContent = "Mẹo VNI: a6→â, a8→ă, e6→ê, o6→ô, o7→ơ, u7→ư, d9→đ | 1=sắc, 2=huyền, 3=hỏi, 4=ngã, 5=nặng.";
  } else if (imeSelect.value === "off") {
    guide.textContent = "Đang tắt bộ gõ tích hợp — phù hợp gõ từ khóa không dấu/tiếng Anh hoặc dùng bộ gõ có sẵn trên máy.";
  } else {
    guide.textContent = "Mẹo Telex: aa→â, aw→ă, ee→ê, oo→ô, ow→ơ, uw→ư, dd→đ | s=sắc, f=huyền, r=hỏi, x=ngã, j=nặng.";
  }
}

function khoiTaoMeteorUI() {
  if (meteorState.initialized) return;
  meteorState.initialized = true;

  document.getElementById("meteorBtnStart")?.addEventListener("click", batDauGameMeteor);
  document.getElementById("meteorBtnPause")?.addEventListener("click", () => {
    if (!meteorState.running) return;
    const pauseBtn = document.getElementById("meteorBtnPause");
    if (meteorState.paused) {
      meteorState.paused = false;
      meteorState.lastTs = 0;
      if (pauseBtn) pauseBtn.textContent = "⏸️ Tạm dừng";
      meteorState.rafId = requestAnimationFrame(vongLapMeteor);
    } else {
      tamDungMeteorKhiChuyenTab();
    }
  });
  document.getElementById("meteorInput")?.addEventListener("input", xuLyNhapBanThienThach);
  document.getElementById("meteorClearBtn")?.addEventListener("click", () => {
    const input = document.getElementById("meteorInput");
    if (input) {
      input.value = "";
      meteorState.prevInputVal = "";
      toMauTienToThienThach();
      input.focus();
    }
  });
  document.getElementById("meteorImeSelect")?.addEventListener("change", capNhatHuongDanBoGoMeteor);

  capNhatHuongDanBoGoMeteor();
  capNhatChiSoMeteor();
}

document.addEventListener("DOMContentLoaded", khoiTaoMeteorUI);
