"use strict";

/* ==========================================================================
   PIXEL ART <-> DÃY BIT 0/1 & MÃ MÀU RGB / HEX 24-BIT (TIN HỌC 10)
   ========================================================================== */

const PIXEL_PRESETS_BW = {
  heart: [
    "01100110",
    "11111111",
    "11111111",
    "11111111",
    "01111110",
    "00111100",
    "00011000",
    "00000000"
  ],
  smile: [
    "00111100",
    "01000010",
    "10100101",
    "10000001",
    "10100101",
    "10011001",
    "01000010",
    "00111100"
  ],
  arrow: [
    "00011000",
    "00011100",
    "00011110",
    "11111111",
    "11111111",
    "00011110",
    "00011100",
    "00011000"
  ],
  letterA: [
    "00111100",
    "01100110",
    "11000011",
    "11111111",
    "11111111",
    "11000011",
    "11000011",
    "00000000"
  ],
  clear: [
    "00000000",
    "00000000",
    "00000000",
    "00000000",
    "00000000",
    "00000000",
    "00000000",
    "00000000"
  ]
};

const RGB_QUICK_COLORS = [
  "#2563EB",
  "#EF4444",
  "#F59E0B",
  "#16A34A",
  "#06B6D4",
  "#9333EA",
  "#EC4899",
  "#0F172A",
  "#FFFFFF"
];

const pixelState = {
  initialized: false,
  bwMatrix: Array.from({ length: 8 }, () => Array(8).fill(0)),
  rgbMatrix: Array.from({ length: 8 }, () => Array(8).fill("#FFFFFF")),
  bwPaintingVal: null,
  rgbPainting: false,
  currentHex: "#2563EB"
};

function capNhatThongKeBw() {
  const stats = document.getElementById("pixelBwStats");
  if (!stats) return;
  let ones = 0;
  let flat = "";
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const bit = pixelState.bwMatrix[r][c] ? "1" : "0";
      if (bit === "1") ones += 1;
      flat += bit;
    }
  }
  const zeros = 64 - ones;
  // Tính số đoạn RLE đơn giản để học sinh hiểu nén ảnh không mất dữ liệu
  let runs = 1;
  for (let i = 1; i < flat.length; i += 1) {
    if (flat[i] !== flat[i - 1]) runs += 1;
  }
  stats.textContent = `Tổng dung lượng thô: 64 bit = 8 Byte | Điểm đen (1): ${ones}, điểm trắng (0): ${zeros} | Số đoạn lặp (RLE): ${runs}.`;
}

function dongBoBwTuMaTranLenGiaoDien() {
  const grid = document.getElementById("pixelBwGrid");
  const textarea = document.getElementById("pixelBitsInput");
  if (grid) {
    const cells = grid.querySelectorAll(".pixel-cell");
    cells.forEach((cell) => {
      const r = parseInt(cell.dataset.row, 10);
      const c = parseInt(cell.dataset.col, 10);
      const on = pixelState.bwMatrix[r][c] === 1;
      cell.classList.toggle("is-on", on);
      cell.textContent = on ? "1" : "0";
      cell.setAttribute("aria-pressed", String(on));
    });
  }
  if (textarea) {
    textarea.value = pixelState.bwMatrix.map((row) => row.join("")).join("\n");
  }
  capNhatThongKeBw();
}

function napMauBw(presetKey) {
  const pattern = PIXEL_PRESETS_BW[presetKey] || PIXEL_PRESETS_BW.clear;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      pixelState.bwMatrix[r][c] = pattern[r][c] === "1" ? 1 : 0;
    }
  }
  dongBoBwTuMaTranLenGiaoDien();
}

function dongBoBwTuTextarea() {
  const textarea = document.getElementById("pixelBitsInput");
  if (!textarea) return;
  const lines = textarea.value.split(/\r?\n/);
  for (let r = 0; r < 8; r += 1) {
    const clean = (lines[r] || "").replace(/[^01]/g, "");
    for (let c = 0; c < 8; c += 1) {
      pixelState.bwMatrix[r][c] = clean[c] === "1" ? 1 : 0;
    }
  }
  const grid = document.getElementById("pixelBwGrid");
  if (grid) {
    grid.querySelectorAll(".pixel-cell").forEach((cell) => {
      const r = parseInt(cell.dataset.row, 10);
      const c = parseInt(cell.dataset.col, 10);
      const on = pixelState.bwMatrix[r][c] === 1;
      cell.classList.toggle("is-on", on);
      cell.textContent = on ? "1" : "0";
    });
  }
  capNhatThongKeBw();
}

function toHex2(n) {
  return Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0").toUpperCase();
}

function toBin8(n) {
  return Math.max(0, Math.min(255, n)).toString(2).padStart(8, "0");
}

function apDungMauRgb(r, g, b, skipHexInput) {
  const cr = Math.max(0, Math.min(255, parseInt(r, 10) || 0));
  const cg = Math.max(0, Math.min(255, parseInt(g, 10) || 0));
  const cb = Math.max(0, Math.min(255, parseInt(b, 10) || 0));
  const hex = `#${toHex2(cr)}${toHex2(cg)}${toHex2(cb)}`;
  pixelState.currentHex = hex;

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = String(val);
  };
  setVal("rgbRangeR", cr);
  setVal("rgbNumR", cr);
  setVal("rgbRangeG", cg);
  setVal("rgbNumG", cg);
  setVal("rgbRangeB", cb);
  setVal("rgbNumB", cb);
  if (!skipHexInput) setVal("rgbHexInput", hex);

  const preview = document.getElementById("rgbSwatchPreview");
  const title = document.getElementById("rgbPreviewTitle");
  const sub = document.getElementById("rgbPreviewSub");
  const binText = document.getElementById("rgbBinary24Text");

  const luminance = 0.299 * cr + 0.587 * cg + 0.114 * cb;
  if (preview) {
    preview.style.backgroundColor = hex;
    preview.style.color = luminance > 155 ? "#0f172a" : "#ffffff";
  }
  if (title) title.textContent = hex;
  if (sub) sub.textContent = `rgb(${cr}, ${cg}, ${cb})`;
  if (binText) binText.textContent = `${toBin8(cr)} ${toBin8(cg)} ${toBin8(cb)}`;

  document.querySelectorAll(".palette-swatch-btn").forEach((btn) => {
    btn.classList.toggle("is-active", (btn.dataset.hex || "").toUpperCase() === hex);
  });
}

function capNhatThongKeRgbGrid() {
  const stats = document.getElementById("pixelRgbStats");
  if (!stats) return;
  const distinct = new Set();
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      distinct.add(pixelState.rgbMatrix[r][c]);
    }
  }
  stats.textContent = `Ảnh màu 8×8 (24-bit/pixel) cần 64 × 3 = 192 Byte thô. Hiện dùng ${distinct.size} mã màu khác nhau.`;
}

function veLuoiRgbLenGiaoDien() {
  const grid = document.getElementById("pixelRgbGrid");
  if (!grid) return;
  grid.querySelectorAll(".pixel-cell").forEach((cell) => {
    const r = parseInt(cell.dataset.row, 10);
    const c = parseInt(cell.dataset.col, 10);
    const hex = pixelState.rgbMatrix[r][c];
    cell.style.backgroundColor = hex;
    cell.title = hex;
  });
  capNhatThongKeRgbGrid();
}

function napMauCauVongRgb() {
  const bands = ["#EF4444", "#F59E0B", "#EAB308", "#16A34A", "#06B6D4", "#2563EB", "#9333EA", "#EC4899"];
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const idx = (r + c) % bands.length;
      pixelState.rgbMatrix[r][c] = bands[idx];
    }
  }
  veLuoiRgbLenGiaoDien();
}

function xoaTrangRgb() {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      pixelState.rgbMatrix[r][c] = "#FFFFFF";
    }
  }
  veLuoiRgbLenGiaoDien();
}

function chuyenCheDoPixel(mode) {
  const bwSec = document.getElementById("pixelBwSection");
  const rgbSec = document.getElementById("pixelRgbSection");
  const bwBtn = document.getElementById("pixelModeBwBtn");
  const rgbBtn = document.getElementById("pixelModeRgbBtn");
  const isBw = mode === "bw";

  if (bwSec) bwSec.hidden = !isBw;
  if (rgbSec) rgbSec.hidden = isBw;
  if (bwBtn) {
    bwBtn.className = isBw ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  }
  if (rgbBtn) {
    rgbBtn.className = !isBw ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  }
}

function khoiTaoPixelUI() {
  if (pixelState.initialized) return;
  pixelState.initialized = true;

  const bwGrid = document.getElementById("pixelBwGrid");
  const rgbGrid = document.getElementById("pixelRgbGrid");

  if (bwGrid && bwGrid.childElementCount === 0) {
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "pixel-cell";
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.setAttribute("aria-label", `Ô (${r + 1}, ${c + 1})`);
        cell.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          const nextVal = pixelState.bwMatrix[r][c] ? 0 : 1;
          pixelState.bwPaintingVal = nextVal;
          pixelState.bwMatrix[r][c] = nextVal;
          dongBoBwTuMaTranLenGiaoDien();
        });
        cell.addEventListener("pointerenter", () => {
          if (pixelState.bwPaintingVal !== null) {
            pixelState.bwMatrix[r][c] = pixelState.bwPaintingVal;
            dongBoBwTuMaTranLenGiaoDien();
          }
        });
        bwGrid.appendChild(cell);
      }
    }
  }

  if (rgbGrid && rgbGrid.childElementCount === 0) {
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "pixel-cell";
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.setAttribute("aria-label", `Ô màu (${r + 1}, ${c + 1})`);
        cell.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          pixelState.rgbPainting = true;
          pixelState.rgbMatrix[r][c] = pixelState.currentHex;
          veLuoiRgbLenGiaoDien();
        });
        cell.addEventListener("pointerenter", () => {
          if (pixelState.rgbPainting) {
            pixelState.rgbMatrix[r][c] = pixelState.currentHex;
            veLuoiRgbLenGiaoDien();
          }
        });
        rgbGrid.appendChild(cell);
      }
    }
  }

  window.addEventListener("pointerup", () => {
    pixelState.bwPaintingVal = null;
    pixelState.rgbPainting = false;
  });
  window.addEventListener("pointercancel", () => {
    pixelState.bwPaintingVal = null;
    pixelState.rgbPainting = false;
  });

  const palette = document.getElementById("rgbQuickPalette");
  if (palette && palette.childElementCount === 0) {
    RGB_QUICK_COLORS.forEach((hex) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-swatch-btn";
      btn.dataset.hex = hex;
      btn.style.backgroundColor = hex;
      btn.title = `Chọn màu ${hex}`;
      btn.setAttribute("aria-label", `Chọn màu ${hex}`);
      btn.addEventListener("click", () => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        apDungMauRgb(r, g, b, false);
      });
      palette.appendChild(btn);
    });
  }

  const syncFromSliders = () => {
    const r = document.getElementById("rgbRangeR")?.value || 0;
    const g = document.getElementById("rgbRangeG")?.value || 0;
    const b = document.getElementById("rgbRangeB")?.value || 0;
    apDungMauRgb(r, g, b, false);
  };
  const syncFromNums = () => {
    const r = document.getElementById("rgbNumR")?.value || 0;
    const g = document.getElementById("rgbNumG")?.value || 0;
    const b = document.getElementById("rgbNumB")?.value || 0;
    apDungMauRgb(r, g, b, false);
  };

  ["rgbRangeR", "rgbRangeG", "rgbRangeB"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", syncFromSliders);
  });
  ["rgbNumR", "rgbNumG", "rgbNumB"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", syncFromNums);
  });

  document.getElementById("rgbHexInput")?.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      apDungMauRgb(
        parseInt(val.slice(1, 3), 16),
        parseInt(val.slice(3, 5), 16),
        parseInt(val.slice(5, 7), 16),
        true
      );
    }
  });

  document.getElementById("pixelBitsInput")?.addEventListener("input", dongBoBwTuTextarea);
  document.getElementById("pixelPresetHeart")?.addEventListener("click", () => napMauBw("heart"));
  document.getElementById("pixelPresetSmile")?.addEventListener("click", () => napMauBw("smile"));
  document.getElementById("pixelPresetArrow")?.addEventListener("click", () => napMauBw("arrow"));
  document.getElementById("pixelPresetLetterA")?.addEventListener("click", () => napMauBw("letterA"));
  document.getElementById("pixelBtnClearBw")?.addEventListener("click", () => napMauBw("clear"));
  document.getElementById("pixelModeBwBtn")?.addEventListener("click", () => chuyenCheDoPixel("bw"));
  document.getElementById("pixelModeRgbBtn")?.addEventListener("click", () => chuyenCheDoPixel("rgb"));
  document.getElementById("pixelBtnSampleRgb")?.addEventListener("click", napMauCauVongRgb);
  document.getElementById("pixelBtnClearRgb")?.addEventListener("click", xoaTrangRgb);

  napMauBw("heart");
  apDungMauRgb(37, 99, 235, false);
  napMauCauVongRgb();
}

document.addEventListener("DOMContentLoaded", khoiTaoPixelUI);
