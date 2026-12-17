"use strict";

/* ==========================================================================
   TRÒ CHƠI 2: GIẢI MÃ NHỊ PHÂN (BINARY FLIP - LỚP 6 & 10)
   ========================================================================== */

const KHOA_KY_LUC_BINARY = "hocTapBestBinary";

const binState = {
  initialized: false,
  mode: "flip", // "flip" | "decode"
  bitWidth: 6,
  bits: [0, 0, 0, 0, 0, 0],
  targetVal: 42,
  score: 0,
  combo: 1,
  timeLeft: 60,
  timedPlaying: false,
  timerId: null,
  lockedNext: false,
  bonusAnsIdx: 0
};

function docKyLucBinary() {
  try {
    return parseInt(localStorage.getItem(KHOA_KY_LUC_BINARY) || "0", 10) || 0;
  } catch (_) {
    return 0;
  }
}

function luuKyLucBinary(score) {
  if (score > docKyLucBinary()) {
    try {
      localStorage.setItem(KHOA_KY_LUC_BINARY, String(score));
    } catch (_) {}
  }
}

function tamDungBinaryKhiChuyenTab() {
  if (binState.timerId) {
    clearInterval(binState.timerId);
    binState.timerId = null;
    binState.timedPlaying = false;
  }
}

function tinhTongBitHienTai() {
  let sum = 0;
  for (let i = 0; i < binState.bitWidth; i += 1) {
    const power = binState.bitWidth - 1 - i;
    if (binState.bits[i]) sum += Math.pow(2, power);
  }
  return sum;
}

function capNhatChiSoBinary() {
  const scoreEl = document.getElementById("binScoreStat");
  const comboEl = document.getElementById("binComboStat");
  const timerEl = document.getElementById("binTimerStat");
  const bestEl = document.getElementById("binBestStat");

  if (scoreEl) scoreEl.textContent = `Điểm: ${binState.score}`;
  if (comboEl) comboEl.textContent = `Combo: x${binState.combo}`;
  if (timerEl) timerEl.textContent = binState.timedPlaying ? `Thời gian: ${binState.timeLeft}s` : "Chế độ: Tự do";
  if (bestEl) bestEl.textContent = `Kỷ lục: ${Math.max(docKyLucBinary(), binState.score)}`;
}

function sinhMucTieuBinaryMoi() {
  const maxVal = Math.pow(2, binState.bitWidth) - 1;
  let next = Math.floor(Math.random() * maxVal) + 1;
  if (next === binState.targetVal) {
    next = (next % maxVal) + 1;
  }
  binState.targetVal = next;
  binState.lockedNext = false;

  if (binState.mode === "decode") {
    binState.bits = Array.from({ length: binState.bitWidth }, (_, i) => {
      const power = binState.bitWidth - 1 - i;
      return (next & Math.pow(2, power)) ? 1 : 0;
    });
  } else {
    binState.bits = Array(binState.bitWidth).fill(0);
  }

  const labelEl = document.getElementById("binTargetLabel");
  const valEl = document.getElementById("binTargetNumber");
  const decodeBar = document.getElementById("binDecodeBar");
  const decodeInput = document.getElementById("binDecodeInput");

  if (binState.mode === "decode") {
    if (labelEl) labelEl.textContent = "Giải mã dãy bit bên dưới sang số Thập phân:";
    if (valEl) valEl.textContent = `${binState.bits.join("")}₂ = ?`;
    if (decodeBar) decodeBar.hidden = false;
    if (decodeInput) decodeInput.value = "";
  } else {
    if (labelEl) labelEl.textContent = "Bật các công tắc bit để tạo đúng số Thập phân:";
    if (valEl) valEl.textContent = String(binState.targetVal);
    if (decodeBar) decodeBar.hidden = true;
  }

  veCacOChuyenBit();
}

function veCacOChuyenBit() {
  const row = document.getElementById("binTilesRow");
  const formulaEl = document.getElementById("binLiveFormula");
  if (!row) return;

  row.innerHTML = "";
  const activeWeights = [];

  for (let i = 0; i < binState.bitWidth; i += 1) {
    const power = binState.bitWidth - 1 - i;
    const weight = Math.pow(2, power);
    const bitVal = binState.bits[i] ? 1 : 0;
    if (bitVal) activeWeights.push(weight);

    const card = document.createElement("div");
    card.className = "binary-tile-card";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `binary-tile-btn${bitVal ? " is-on" : ""}`;
    btn.textContent = String(bitVal);
    btn.disabled = binState.mode === "decode" || binState.lockedNext;
    btn.setAttribute("aria-label", `Bit trọng số ${weight}, giá trị ${bitVal}`);
    btn.addEventListener("click", () => {
      if (binState.mode !== "flip" || binState.lockedNext) return;
      binState.bits[i] = binState.bits[i] ? 0 : 1;
      veCacOChuyenBit();
      kiemTraTrungKhopFlip();
    });

    const wEl = document.createElement("span");
    wEl.className = "binary-tile-weight";
    wEl.textContent = String(weight);

    card.appendChild(btn);
    card.appendChild(wEl);
    row.appendChild(card);
  }

  if (formulaEl && !binState.lockedNext) {
    if (binState.mode === "decode") {
      formulaEl.textContent = "Gợi ý: Cộng trọng số của các ô có bit = 1 để tìm số Thập phân.";
    } else {
      const sum = tinhTongBitHienTai();
      const expr = activeWeights.length ? activeWeights.join(" + ") : "0";
      formulaEl.textContent = `Tổng hiện tại: ${expr} = ${sum} / Mục tiêu: ${binState.targetVal}`;
    }
  }
  if (typeof capNhatKhungBinaryTrong2D === "function") capNhatKhungBinaryTrong2D();
}

function daoBitBinaryTaiViTri(idx) {
  if (binState.lockedNext) return;
  if (binState.mode !== "flip") chuyenCheDoBinary("flip");
  if (idx < 0 || idx >= binState.bitWidth) return;
  binState.bits[idx] = binState.bits[idx] ? 0 : 1;
  veCacOChuyenBit();
  kiemTraTrungKhopFlip();
}

function kiemTraTrungKhopFlip() {
  const sum = tinhTongBitHienTai();
  if (sum !== binState.targetVal) return;

  binState.lockedNext = true;
  const gain = 100 * binState.combo;
  binState.score += gain;
  binState.combo = Math.min(8, binState.combo + 1);
  luuKyLucBinary(binState.score);
  capNhatChiSoBinary();
  if (typeof ghiNhanTienDoTheGioi2D === "function") {
    ghiNhanTienDoTheGioi2D("binary", 50, 1);
  }
  if (typeof capNhatKhungBinaryTrong2D === "function") capNhatKhungBinaryTrong2D(true);
  if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");

  const formulaEl = document.getElementById("binLiveFormula");
  if (formulaEl) {
    formulaEl.textContent = `🎉 Tuyệt vời! ${binState.bits.join("")}₂ = ${binState.targetVal} (+${gain} điểm, Combo x${binState.combo})`;
  }

  setTimeout(() => {
    sinhMucTieuBinaryMoi();
  }, 500);
}

function kiemTraDapAnDecode() {
  if (binState.mode !== "decode" || binState.lockedNext) return;
  const input = document.getElementById("binDecodeInput");
  const formulaEl = document.getElementById("binLiveFormula");
  const val = parseInt(input ? input.value : "", 10);
  if (!Number.isInteger(val)) {
    if (formulaEl) formulaEl.textContent = "⚠️ Hãy nhập một số nguyên hợp lệ rồi bấm Kiểm tra.";
    return;
  }

  if (val === binState.targetVal) {
    binState.lockedNext = true;
    const gain = 120 * binState.combo;
    binState.score += gain;
    binState.combo = Math.min(8, binState.combo + 1);
    luuKyLucBinary(binState.score);
    capNhatChiSoBinary();
    if (typeof ghiNhanTienDoTheGioi2D === "function") {
      ghiNhanTienDoTheGioi2D("binary", 60, 1);
    }
    if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");
    if (formulaEl) formulaEl.textContent = `✅ Chuẩn xác! ${binState.bits.join("")}₂ = ${binState.targetVal} (+${gain} điểm).`;
    setTimeout(sinhMucTieuBinaryMoi, 550);
  } else {
    binState.combo = 1;
    capNhatChiSoBinary();
    if (typeof phatAmThanhGame === "function") phatAmThanhGame("wrong");
    if (formulaEl) formulaEl.textContent = `❌ Chưa đúng (${val} ≠ đáp án). Cộng lại các trọng số có bit = 1 nhé!`;
  }
}

function batDauChoiTinhGioBinary() {
  tamDungBinaryKhiChuyenTab();
  binState.timedPlaying = true;
  binState.timeLeft = 60;
  binState.score = 0;
  binState.combo = 1;
  capNhatChiSoBinary();
  sinhMucTieuBinaryMoi();

  binState.timerId = setInterval(() => {
    binState.timeLeft = Math.max(0, binState.timeLeft - 1);
    capNhatChiSoBinary();
    if (binState.timeLeft <= 0) {
      tamDungBinaryKhiChuyenTab();
      binState.lockedNext = true;
      veCacOChuyenBit();
      const formulaEl = document.getElementById("binLiveFormula");
      if (formulaEl) {
        formulaEl.textContent = `⏱️ HẾT GIỜ! Tổng điểm Giải Mã Nhị Phân: ${binState.score} (Kỷ lục: ${docKyLucBinary()}). Bấm '▶️ Chơi tính giờ' để thử lại!`;
      }
    }
  }, 1000);
}

function moCauHoiThuongBinary() {
  const card = document.getElementById("binQuizBonusCard");
  const promptEl = document.getElementById("binBonusPrompt");
  const optsEl = document.getElementById("binBonusOpts");
  const pool = typeof layNganHangCauHoiGame === "function"
    ? layNganHangCauHoiGame({ includeTrueFalse: false })
    : [];
  if (!card || !promptEl || !optsEl || !pool.length) return;

  const qItem = pool[Math.floor(Math.random() * pool.length)];
  const order = xaoTronMangGame([0, 1, 2, 3]);
  binState.bonusAnsIdx = order.indexOf(qItem.ans);

  promptEl.innerHTML = `⚡ Câu hỏi thưởng (+10 giây &amp; +50 điểm): ${lamSachHtmlAnToanGame(qItem.q)}`;
  optsEl.innerHTML = "";
  const labels = ["A", "B", "C", "D"];
  order.forEach((origIdx, dispIdx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "arena-opt-btn";
    btn.innerHTML = `<span class="arena-opt-key">${labels[dispIdx]}</span><span>${lamSachHtmlAnToanGame(qItem.opts[origIdx])}</span>`;
    btn.addEventListener("click", () => {
      const ok = dispIdx === binState.bonusAnsIdx;
      optsEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      btn.classList.add(ok ? "is-correct" : "is-wrong");
      const formulaEl = document.getElementById("binLiveFormula");
      if (ok) {
        binState.score += 50;
        if (binState.timedPlaying) binState.timeLeft += 10;
        luuKyLucBinary(binState.score);
        capNhatChiSoBinary();
        if (typeof ghiNhanTienDoTheGioi2D === "function") {
          ghiNhanTienDoTheGioi2D("binary", 50, 1);
        }
        if (formulaEl) formulaEl.textContent = "⚡ Trả lời đúng câu hỏi ôn bài! Thưởng +50 điểm và +10 giây!";
      } else if (formulaEl) {
        formulaEl.textContent = "❌ Chưa đúng câu hỏi thưởng. Tiếp tục lật bit nào!";
      }
      setTimeout(() => { card.hidden = true; }, 900);
    });
    optsEl.appendChild(btn);
  });
  card.hidden = false;
}

function chuyenCheDoBinary(mode) {
  binState.mode = mode === "decode" ? "decode" : "flip";
  const flipBtn = document.getElementById("binModeFlipBtn");
  const decBtn = document.getElementById("binModeDecodeBtn");
  if (flipBtn) flipBtn.className = binState.mode === "flip" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (decBtn) decBtn.className = binState.mode === "decode" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  sinhMucTieuBinaryMoi();
}

function khoiTaoBinaryUI() {
  if (binState.initialized) return;
  binState.initialized = true;

  document.getElementById("binModeFlipBtn")?.addEventListener("click", () => chuyenCheDoBinary("flip"));
  document.getElementById("binModeDecodeBtn")?.addEventListener("click", () => chuyenCheDoBinary("decode"));
  document.getElementById("binLevelSelect")?.addEventListener("change", (e) => {
    binState.bitWidth = parseInt(e.target.value, 10) || 6;
    sinhMucTieuBinaryMoi();
  });
  document.getElementById("binBtnStart")?.addEventListener("click", batDauChoiTinhGioBinary);
  document.getElementById("binDecodeSubmitBtn")?.addEventListener("click", kiemTraDapAnDecode);
  document.getElementById("binDecodeInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      kiemTraDapAnDecode();
    }
  });
  document.getElementById("binBtnQuizBonus")?.addEventListener("click", moCauHoiThuongBinary);

  capNhatChiSoBinary();
  sinhMucTieuBinaryMoi();
}

document.addEventListener("DOMContentLoaded", khoiTaoBinaryUI);
