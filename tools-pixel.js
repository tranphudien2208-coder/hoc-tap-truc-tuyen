"use strict";

/* ==========================================================================
   PIXEL ART <-> DÃY BIT 0/1, MÃ MÀU RGB/HEX, FLOOD FILL, PNG & THỬ THÁCH
   ========================================================================== */

const PIXEL_PRESETS_BW_8 = {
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
  star: [
    "00011000",
    "00011000",
    "11111111",
    "01111110",
    "00111100",
    "01100110",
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

const PIXEL_CHALLENGES = [
  { id: "heart", title: "1. Trái tim bí mật", hint: "Biểu tượng quen thuộc đối xứng trái – phải.", pattern: PIXEL_PRESETS_BW_8.heart },
  { id: "star", title: "2. Ngôi sao lấp lánh", hint: "Có 5 cánh tỏa ra từ tâm.", pattern: PIXEL_PRESETS_BW_8.star },
  { id: "arrow", title: "3. Mũi tên chỉ hướng", hint: "Đầu mũi tên hướng sang bên phải.", pattern: PIXEL_PRESETS_BW_8.arrow },
  { id: "smile", title: "4. Mặt cười vui vẻ", hint: "Có 2 mắt và đường miệng cong ở dưới.", pattern: PIXEL_PRESETS_BW_8.smile }
];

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
  gridSize: 8,
  bwMatrix: Array.from({ length: 8 }, () => Array(8).fill(0)),
  rgbMatrix: Array.from({ length: 8 }, () => Array(8).fill("#FFFFFF")),
  bwTool: "pen",
  rgbTool: "pen",
  bwPaintingVal: null,
  rgbPainting: false,
  currentHex: "#2563EB",
  challengeId: "heart",
  challengeMatrix: Array.from({ length: 8 }, () => Array(8).fill(0)),
  challengePaintVal: null
};

function taoMaTranVuong(size, fillVal) {
  return Array.from({ length: size }, () => Array(size).fill(fillVal));
}

function floodFillMatrix(matrix, startR, startC, newVal) {
  const size = matrix.length;
  if (startR < 0 || startC < 0 || startR >= size || startC >= size) return;
  const targetVal = matrix[startR][startC];
  if (targetVal === newVal) return;
  const queue = [[startR, startC]];
  matrix[startR][startC] = newVal;
  while (queue.length > 0) {
    const [r, c] = queue.shift();
    const neighbors = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    for (let i = 0; i < neighbors.length; i += 1) {
      const [nr, nc] = neighbors[i];
      if (nr >= 0 && nc >= 0 && nr < size && nc < size && matrix[nr][nc] === targetVal) {
        matrix[nr][nc] = newVal;
        queue.push([nr, nc]);
      }
    }
  }
}

function phongToMau8x8(pattern8, targetSize) {
  if (targetSize === 8) return pattern8.map((row) => row.split("").map((ch) => (ch === "1" ? 1 : 0)));
  const out = taoMaTranVuong(targetSize, 0);
  const offset = Math.floor((targetSize - 8) / 2);
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if (r + offset < targetSize && c + offset < targetSize) {
        out[r + offset][c + offset] = pattern8[r][c] === "1" ? 1 : 0;
      }
    }
  }
  return out;
}

function capNhatThongKeBw() {
  const stats = document.getElementById("pixelBwStats");
  if (!stats) return;
  const n = pixelState.gridSize;
  const total = n * n;
  let ones = 0;
  let flat = "";
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const bit = pixelState.bwMatrix[r][c] ? "1" : "0";
      if (bit === "1") ones += 1;
      flat += bit;
    }
  }
  const zeros = total - ones;
  let runs = 1;
  for (let i = 1; i < flat.length; i += 1) {
    if (flat[i] !== flat[i - 1]) runs += 1;
  }
  stats.textContent = `Lưới ${n}×${n}: ${total} bit = ${(total / 8)} Byte thô | Đen (1): ${ones}, trắng (0): ${zeros} | Số đoạn lặp (RLE): ${runs}.`;
}

function dongBoBwTuMaTranLenGiaoDien() {
  const grid = document.getElementById("pixelBwGrid");
  const textarea = document.getElementById("pixelBitsInput");
  if (grid) {
    grid.querySelectorAll(".pixel-cell").forEach((cell) => {
      const r = parseInt(cell.dataset.row, 10);
      const c = parseInt(cell.dataset.col, 10);
      const on = Boolean(pixelState.bwMatrix[r] && pixelState.bwMatrix[r][c] === 1);
      cell.classList.toggle("is-on", on);
      cell.textContent = pixelState.gridSize <= 12 ? (on ? "1" : "0") : "";
      cell.setAttribute("aria-pressed", String(on));
    });
  }
  if (textarea) {
    textarea.value = pixelState.bwMatrix.map((row) => row.join("")).join("\n");
    textarea.rows = Math.min(16, Math.max(8, pixelState.gridSize));
  }
  const bitsLabel = document.getElementById("pixelBitsLabel");
  if (bitsLabel) {
    const n = pixelState.gridSize;
    bitsLabel.textContent = `Chuỗi ${n * n} bit biểu diễn ảnh (${n} dòng × ${n} bit)`;
  }
  capNhatThongKeBw();
}

function napMauBw(presetKey) {
  const pattern = PIXEL_PRESETS_BW_8[presetKey] || PIXEL_PRESETS_BW_8.clear;
  pixelState.bwMatrix = presetKey === "clear"
    ? taoMaTranVuong(pixelState.gridSize, 0)
    : phongToMau8x8(pattern, pixelState.gridSize);
  dongBoBwTuMaTranLenGiaoDien();
}

function dongBoBwTuTextarea() {
  const textarea = document.getElementById("pixelBitsInput");
  if (!textarea) return;
  const n = pixelState.gridSize;
  const lines = textarea.value.split(/\r?\n/);
  for (let r = 0; r < n; r += 1) {
    const clean = (lines[r] || "").replace(/[^01]/g, "");
    for (let c = 0; c < n; c += 1) {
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
      cell.textContent = n <= 12 ? (on ? "1" : "0") : "";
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
  const n = pixelState.gridSize;
  const distinct = new Set();
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      distinct.add(pixelState.rgbMatrix[r][c]);
    }
  }
  stats.textContent = `Ảnh màu ${n}×${n} (24-bit/pixel) cần ${n * n} × 3 = ${n * n * 3} Byte thô. Hiện dùng ${distinct.size} mã màu khác nhau.`;
}

function veLuoiRgbLenGiaoDien() {
  const grid = document.getElementById("pixelRgbGrid");
  if (!grid) return;
  grid.querySelectorAll(".pixel-cell").forEach((cell) => {
    const r = parseInt(cell.dataset.row, 10);
    const c = parseInt(cell.dataset.col, 10);
    const hex = (pixelState.rgbMatrix[r] && pixelState.rgbMatrix[r][c]) || "#FFFFFF";
    cell.style.backgroundColor = hex;
    cell.title = hex;
  });
  capNhatThongKeRgbGrid();
}

function napMauCauVongRgb() {
  const n = pixelState.gridSize;
  const bands = ["#EF4444", "#F59E0B", "#EAB308", "#16A34A", "#06B6D4", "#2563EB", "#9333EA", "#EC4899"];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      pixelState.rgbMatrix[r][c] = bands[(r + c) % bands.length];
    }
  }
  veLuoiRgbLenGiaoDien();
}

function xoaTrangRgb() {
  pixelState.rgbMatrix = taoMaTranVuong(pixelState.gridSize, "#FFFFFF");
  veLuoiRgbLenGiaoDien();
}

function taiAnhPngPixel(kind) {
  const n = pixelState.gridSize;
  const scale = n >= 16 ? 24 : (n >= 12 ? 32 : 40);
  const canvas = document.createElement("canvas");
  canvas.width = n * scale;
  canvas.height = n * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      ctx.fillStyle = kind === "rgb"
        ? (pixelState.rgbMatrix[r][c] || "#FFFFFF")
        : (pixelState.bwMatrix[r][c] ? "#0f172a" : "#ffffff");
      ctx.fillRect(c * scale, r * scale, scale, scale);
    }
  }

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = `pixel-art-${kind}-${n}x${n}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function datCongCuVePixel(kind, tool) {
  if (kind === "bw") {
    pixelState.bwTool = tool;
    document.getElementById("pixelBwToolPen")?.classList.toggle("is-active", tool === "pen");
    document.getElementById("pixelBwToolFill")?.classList.toggle("is-active", tool === "fill");
  } else {
    pixelState.rgbTool = tool;
    document.getElementById("pixelRgbToolPen")?.classList.toggle("is-active", tool === "pen");
    document.getElementById("pixelRgbToolFill")?.classList.toggle("is-active", tool === "fill");
  }
}

function dungLaiLuoiPixel(size) {
  const n = [8, 12, 16].includes(Number(size)) ? Number(size) : 8;
  pixelState.gridSize = n;
  pixelState.bwMatrix = taoMaTranVuong(n, 0);
  pixelState.rgbMatrix = taoMaTranVuong(n, "#FFFFFF");

  const bwGrid = document.getElementById("pixelBwGrid");
  const rgbGrid = document.getElementById("pixelRgbGrid");

  const applyGridLayout = (el) => {
    if (!el) return;
    el.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
    el.classList.toggle("is-dense", n >= 12);
    el.classList.toggle("is-ultra-dense", n >= 16);
  };

  if (bwGrid) {
    bwGrid.innerHTML = "";
    applyGridLayout(bwGrid);
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "pixel-cell";
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.setAttribute("aria-label", `Ô (${r + 1}, ${c + 1})`);
        cell.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          const nextVal = pixelState.bwMatrix[r][c] ? 0 : 1;
          if (pixelState.bwTool === "fill") {
            floodFillMatrix(pixelState.bwMatrix, r, c, nextVal);
            pixelState.bwPaintingVal = null;
          } else {
            pixelState.bwPaintingVal = nextVal;
            pixelState.bwMatrix[r][c] = nextVal;
          }
          dongBoBwTuMaTranLenGiaoDien();
        });
        cell.addEventListener("pointerenter", () => {
          if (pixelState.bwTool === "pen" && pixelState.bwPaintingVal !== null) {
            pixelState.bwMatrix[r][c] = pixelState.bwPaintingVal;
            dongBoBwTuMaTranLenGiaoDien();
          }
        });
        bwGrid.appendChild(cell);
      }
    }
  }

  if (rgbGrid) {
    rgbGrid.innerHTML = "";
    applyGridLayout(rgbGrid);
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "pixel-cell";
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.setAttribute("aria-label", `Ô màu (${r + 1}, ${c + 1})`);
        cell.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          if (pixelState.rgbTool === "fill") {
            floodFillMatrix(pixelState.rgbMatrix, r, c, pixelState.currentHex);
            pixelState.rgbPainting = false;
          } else {
            pixelState.rgbPainting = true;
            pixelState.rgbMatrix[r][c] = pixelState.currentHex;
          }
          veLuoiRgbLenGiaoDien();
        });
        cell.addEventListener("pointerenter", () => {
          if (pixelState.rgbTool === "pen" && pixelState.rgbPainting) {
            pixelState.rgbMatrix[r][c] = pixelState.currentHex;
            veLuoiRgbLenGiaoDien();
          }
        });
        rgbGrid.appendChild(cell);
      }
    }
  }

  napMauBw("heart");
  napMauCauVongRgb();
}

/* --- CHẾ ĐỘ THỬ THÁCH GIẢI MÃ TRANH TỪ DÃY BIT 0/1 --- */
function capNhatDropdownThuThachPixel() {
  const sel = document.getElementById("pixelChallengeSelect");
  if (!sel) return;
  const cur = sel.value || pixelState.challengeId;
  sel.innerHTML = PIXEL_CHALLENGES.map((ch) => {
    const done = typeof window.daHoanThanhThuThachCongCu === "function" && window.daHoanThanhThuThachCongCu(`pixel-${ch.id}`);
    return `<option value="${ch.id}">${done ? "✅ " : ""}${maHoaHTML(ch.title)}</option>`;
  }).join("");
  if (PIXEL_CHALLENGES.some((c) => c.id === cur)) sel.value = cur;
}

function veLuoiThuThachPixel() {
  const wrap = document.getElementById("pixelChallengeBoard");
  if (!wrap) return;
  const ch = PIXEL_CHALLENGES.find((c) => c.id === pixelState.challengeId) || PIXEL_CHALLENGES[0];
  wrap.innerHTML = ch.pattern.map((rowBits, r) => `
    <div class="pixel-ch-row">
      <code class="pixel-ch-bits" title="Dòng ${r + 1}">D${r + 1}: ${rowBits}</code>
      <div class="pixel-ch-cells">
        ${rowBits.split("").map((_, c) => {
          const on = pixelState.challengeMatrix[r][c] === 1;
          return `<button type="button" class="pixel-cell pixel-ch-cell${on ? " is-on" : ""}" data-cr="${r}" data-cc="${c}" aria-label="Dòng ${r + 1} cột ${c + 1}">${on ? "1" : "0"}</button>`;
        }).join("")}
      </div>
    </div>
  `).join("");

  wrap.querySelectorAll(".pixel-ch-cell").forEach((btn) => {
    const r = parseInt(btn.dataset.cr, 10);
    const c = parseInt(btn.dataset.cc, 10);
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const next = pixelState.challengeMatrix[r][c] ? 0 : 1;
      pixelState.challengePaintVal = next;
      pixelState.challengeMatrix[r][c] = next;
      btn.classList.toggle("is-on", next === 1);
      btn.textContent = next === 1 ? "1" : "0";
    });
    btn.addEventListener("pointerenter", () => {
      if (pixelState.challengePaintVal !== null) {
        pixelState.challengeMatrix[r][c] = pixelState.challengePaintVal;
        btn.classList.toggle("is-on", pixelState.challengePaintVal === 1);
        btn.textContent = pixelState.challengePaintVal === 1 ? "1" : "0";
      }
    });
  });
}

function chonThuThachPixel(id) {
  const ch = PIXEL_CHALLENGES.find((c) => c.id === id) || PIXEL_CHALLENGES[0];
  pixelState.challengeId = ch.id;
  pixelState.challengeMatrix = taoMaTranVuong(8, 0);
  const hint = document.getElementById("pixelChallengeHint");
  if (hint) hint.textContent = `Gợi ý: ${ch.hint} Bấm hoặc kéo trên lưới để tô bit 1 (đen) đúng theo dãy bit bên trái mỗi dòng.`;
  const status = document.getElementById("pixelChallengeStatus");
  if (status) {
    status.className = "tool-notice";
    status.textContent = "Tô xong 8 dòng bit rồi bấm \"✅ Kiểm tra tranh\".";
  }
  veLuoiThuThachPixel();
}

function kiemTraThuThachPixel() {
  const ch = PIXEL_CHALLENGES.find((c) => c.id === pixelState.challengeId) || PIXEL_CHALLENGES[0];
  const status = document.getElementById("pixelChallengeStatus");
  if (!status) return;
  let wrongCount = 0;
  let firstWrongRow = -1;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const expected = ch.pattern[r][c] === "1" ? 1 : 0;
      if (pixelState.challengeMatrix[r][c] !== expected) {
        wrongCount += 1;
        if (firstWrongRow < 0) firstWrongRow = r + 1;
      }
    }
  }
  if (wrongCount === 0) {
    let rewardMsg = "";
    if (typeof window.congThuongBaiThucHanh === "function") {
      const rw = window.congThuongBaiThucHanh(`pixel-${ch.id}`, 25, `Giải mã tranh nhị phân: ${ch.title}`);
      rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP vào Hồ sơ Học sinh!" : " · (Bức tranh này đã nhận thưởng XP trước đó)";
    }
    status.className = "tool-grade-banner is-pass";
    status.textContent = `✅ Chính xác tuyệt đối! Em đã giải mã thành công bức tranh "${ch.title}"${rewardMsg}`;
    capNhatDropdownThuThachPixel();
  } else {
    status.className = "tool-grade-banner is-fail";
    status.textContent = `❌ Còn ${wrongCount} ô chưa khớp với dãy bit (gợi ý kiểm tra lại dòng D${firstWrongRow}).`;
  }
}

function chuyenCheDoPixel(mode) {
  const bwSec = document.getElementById("pixelBwSection");
  const rgbSec = document.getElementById("pixelRgbSection");
  const chSec = document.getElementById("pixelChallengeSection");
  const bwBtn = document.getElementById("pixelModeBwBtn");
  const rgbBtn = document.getElementById("pixelModeRgbBtn");
  const chBtn = document.getElementById("pixelModeChallengeBtn");

  if (bwSec) bwSec.hidden = mode !== "bw";
  if (rgbSec) rgbSec.hidden = mode !== "rgb";
  if (chSec) chSec.hidden = mode !== "challenge";
  if (bwBtn) bwBtn.className = mode === "bw" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (rgbBtn) rgbBtn.className = mode === "rgb" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (chBtn) chBtn.className = mode === "challenge" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (mode === "challenge") {
    capNhatDropdownThuThachPixel();
    veLuoiThuThachPixel();
  }
}

function khoiTaoPixelUI() {
  if (pixelState.initialized) return;
  pixelState.initialized = true;

  window.addEventListener("pointerup", () => {
    pixelState.bwPaintingVal = null;
    pixelState.rgbPainting = false;
    pixelState.challengePaintVal = null;
  });
  window.addEventListener("pointercancel", () => {
    pixelState.bwPaintingVal = null;
    pixelState.rgbPainting = false;
    pixelState.challengePaintVal = null;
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
        apDungMauRgb(
          parseInt(hex.slice(1, 3), 16),
          parseInt(hex.slice(3, 5), 16),
          parseInt(hex.slice(5, 7), 16),
          false
        );
      });
      palette.appendChild(btn);
    });
  }

  const syncFromSliders = () => {
    apDungMauRgb(
      document.getElementById("rgbRangeR")?.value || 0,
      document.getElementById("rgbRangeG")?.value || 0,
      document.getElementById("rgbRangeB")?.value || 0,
      false
    );
  };
  const syncFromNums = () => {
    apDungMauRgb(
      document.getElementById("rgbNumR")?.value || 0,
      document.getElementById("rgbNumG")?.value || 0,
      document.getElementById("rgbNumB")?.value || 0,
      false
    );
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

  document.getElementById("pixelSizeSelect")?.addEventListener("change", (e) => dungLaiLuoiPixel(e.target.value));
  document.getElementById("pixelBitsInput")?.addEventListener("input", dongBoBwTuTextarea);
  document.getElementById("pixelPresetHeart")?.addEventListener("click", () => napMauBw("heart"));
  document.getElementById("pixelPresetSmile")?.addEventListener("click", () => napMauBw("smile"));
  document.getElementById("pixelPresetArrow")?.addEventListener("click", () => napMauBw("arrow"));
  document.getElementById("pixelPresetLetterA")?.addEventListener("click", () => napMauBw("letterA"));
  document.getElementById("pixelBtnClearBw")?.addEventListener("click", () => napMauBw("clear"));
  document.getElementById("pixelBwToolPen")?.addEventListener("click", () => datCongCuVePixel("bw", "pen"));
  document.getElementById("pixelBwToolFill")?.addEventListener("click", () => datCongCuVePixel("bw", "fill"));
  document.getElementById("pixelBwDownloadPng")?.addEventListener("click", () => taiAnhPngPixel("bw"));

  document.getElementById("pixelModeBwBtn")?.addEventListener("click", () => chuyenCheDoPixel("bw"));
  document.getElementById("pixelModeRgbBtn")?.addEventListener("click", () => chuyenCheDoPixel("rgb"));
  document.getElementById("pixelModeChallengeBtn")?.addEventListener("click", () => chuyenCheDoPixel("challenge"));
  document.getElementById("pixelBtnSampleRgb")?.addEventListener("click", napMauCauVongRgb);
  document.getElementById("pixelBtnClearRgb")?.addEventListener("click", xoaTrangRgb);
  document.getElementById("pixelRgbToolPen")?.addEventListener("click", () => datCongCuVePixel("rgb", "pen"));
  document.getElementById("pixelRgbToolFill")?.addEventListener("click", () => datCongCuVePixel("rgb", "fill"));
  document.getElementById("pixelRgbDownloadPng")?.addEventListener("click", () => taiAnhPngPixel("rgb"));

  document.getElementById("pixelChallengeSelect")?.addEventListener("change", (e) => chonThuThachPixel(e.target.value));
  document.getElementById("pixelChallengeCheckBtn")?.addEventListener("click", kiemTraThuThachPixel);
  document.getElementById("pixelChallengeResetBtn")?.addEventListener("click", () => chonThuThachPixel(pixelState.challengeId));

  dungLaiLuoiPixel(8);
  apDungMauRgb(37, 99, 235, false);
  capNhatDropdownThuThachPixel();
  chonThuThachPixel("heart");
}

document.addEventListener("DOMContentLoaded", khoiTaoPixelUI);
