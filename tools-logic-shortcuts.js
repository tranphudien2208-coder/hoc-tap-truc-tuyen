"use strict";

/* ==========================================================================
   CÔNG CỤ 11: PHÒNG THÍ NGHIỆM CỔNG LOGIC & BẢNG CHÂN TRỊ (TIN HỌC 10)
   CÔNG CỤ 12: LUYỆN PHÍM TẮT THỰC CHIẾN (TIỂU HỌC – THPT)
   ========================================================================== */

/* --- 11. CỔNG LOGIC & BẢNG CHÂN TRỊ --- */
const LOGIC_CIRCUITS = {
  AND: { label: "Cổng AND (A · B)", inputs: ["A", "B"], formula: "A AND B", eval: (v) => (v.A & v.B), singleGate: "AND" },
  OR: { label: "Cổng OR (A + B)", inputs: ["A", "B"], formula: "A OR B", eval: (v) => (v.A | v.B), singleGate: "OR" },
  NOT: { label: "Cổng NOT (¬A)", inputs: ["A"], formula: "NOT A", eval: (v) => (v.A ? 0 : 1), singleGate: "NOT" },
  XOR: { label: "Cổng XOR (A ⊕ B)", inputs: ["A", "B"], formula: "A XOR B", eval: (v) => (v.A ^ v.B), singleGate: "XOR" },
  NAND: { label: "Cổng NAND (¬(A · B))", inputs: ["A", "B"], formula: "NOT (A AND B)", eval: (v) => ((v.A & v.B) ? 0 : 1), singleGate: "NAND" },
  NOR: { label: "Cổng NOR (¬(A + B))", inputs: ["A", "B"], formula: "NOT (A OR B)", eval: (v) => ((v.A | v.B) ? 0 : 1), singleGate: "NOR" },
  COMP1: {
    label: "Mạch ghép: (A AND B) OR C",
    inputs: ["A", "B", "C"],
    formula: "(A AND B) OR C",
    midFormula: "M = A AND B",
    midEval: (v) => (v.A & v.B),
    eval: (v) => ((v.A & v.B) | v.C),
    compound: "and_or"
  },
  COMP2: {
    label: "Mạch ghép: NOT (A OR B)",
    inputs: ["A", "B"],
    formula: "NOT (A OR B)",
    midFormula: "M = A OR B",
    midEval: (v) => (v.A | v.B),
    eval: (v) => ((v.A | v.B) ? 0 : 1),
    compound: "or_not"
  }
};

const LOGIC_PUZZLES = [
  {
    id: "1",
    kind: "switches",
    circuit: "AND",
    title: "Câu đố 1: Bật đèn bằng cổng AND",
    prompt: "Chỉnh công tắc A, B sao cho bóng đèn đầu ra của cổng AND phát sáng (= 1).",
    check: (st) => st.circuit === "AND" && LOGIC_CIRCUITS.AND.eval(st.vals) === 1
  },
  {
    id: "2",
    kind: "switches",
    circuit: "XOR",
    title: "Câu đố 2: Đèn XOR sáng khi 2 công tắc khác nhau",
    prompt: "Với A = 1, hãy chỉnh B để đầu ra của cổng XOR sáng (= 1).",
    preset: { A: 1, B: 1, C: 0 },
    check: (st) => st.circuit === "XOR" && st.vals.A === 1 && LOGIC_CIRCUITS.XOR.eval(st.vals) === 1
  },
  {
    id: "3",
    kind: "switches",
    circuit: "COMP1",
    title: "Câu đố 3: Mạch ghép (A AND B) OR C",
    prompt: "Đặt C = 0 rồi chỉnh A, B sao cho bóng đèn đầu ra vẫn phát sáng (= 1).",
    preset: { A: 0, B: 1, C: 0 },
    check: (st) => st.circuit === "COMP1" && st.vals.C === 0 && LOGIC_CIRCUITS.COMP1.eval(st.vals) === 1
  },
  {
    id: "4",
    kind: "pickGate",
    title: "Câu đố 4: Chọn đúng cổng logic",
    prompt: "Cổng nào CHỈ cho đầu ra = 1 khi CẢ HAI đầu vào A và B đều bằng 0?",
    options: ["AND", "OR", "XOR", "NOR"],
    answer: "NOR"
  },
  {
    id: "5",
    kind: "pickGate",
    title: "Câu đố 5: Chọn đúng cổng phủ định tích",
    prompt: "Cổng nào cho đầu ra = 0 CHỈ KHI A = 1 và B = 1, còn lại đều bằng 1?",
    options: ["AND", "NAND", "XOR", "NOR"],
    answer: "NAND"
  }
];

const logicState = {
  initialized: false,
  circuit: "AND",
  vals: { A: 0, B: 0, C: 0 },
  puzzleId: ""
};

function mauDayLogic(bit) {
  return bit ? "#22c55e" : "#64748b";
}

function veKyHieuCongSvg(type, x, y) {
  if (type === "NOT") {
    return `<g transform="translate(${x},${y})">
      <polygon points="0,-24 44,0 0,24" fill="#1e293b" stroke="#60a5fa" stroke-width="2.6"/>
      <circle cx="51" cy="0" r="6" fill="#0f172a" stroke="#60a5fa" stroke-width="2.6"/>
      <text x="15" y="4" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle">NOT</text>
    </g>`;
  }
  if (type === "AND" || type === "NAND") {
    const bubble = type === "NAND" ? `<circle cx="62" cy="0" r="6" fill="#0f172a" stroke="#60a5fa" stroke-width="2.6"/>` : "";
    return `<g transform="translate(${x},${y})">
      <path d="M0,-26 H28 A26,26 0 0 1 28,26 H0 Z" fill="#1e293b" stroke="#60a5fa" stroke-width="2.6"/>
      ${bubble}
      <text x="25" y="4" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle">${type}</text>
    </g>`;
  }
  const extraArc = (type === "XOR") ? `<path d="M-9,-26 Q4,0 -9,26" fill="none" stroke="#60a5fa" stroke-width="2.6"/>` : "";
  const bubble = (type === "NOR") ? `<circle cx="62" cy="0" r="6" fill="#0f172a" stroke="#60a5fa" stroke-width="2.6"/>` : "";
  return `<g transform="translate(${x},${y})">
    ${extraArc}
    <path d="M0,-26 Q16,0 0,26 H20 Q44,24 55,0 Q44,-24 20,-26 Z" fill="#1e293b" stroke="#60a5fa" stroke-width="2.6"/>
    ${bubble}
    <text x="26" y="4" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle">${type}</text>
  </g>`;
}

function veSoDoCongLogicSvg() {
  const host = document.getElementById("logicSvgWrap");
  if (!host) return;
  const spec = LOGIC_CIRCUITS[logicState.circuit] || LOGIC_CIRCUITS.AND;
  const v = logicState.vals;
  const out = spec.eval(v);
  const bulbFill = out ? "#facc15" : "#334155";
  const bulbGlow = out ? `<circle cx="385" cy="95" r="34" fill="#facc15" opacity="0.28"/>` : "";
  const outWire = mauDayLogic(out);

  let innerSvg = "";
  if (spec.singleGate === "NOT") {
    innerSvg = `
      <line x1="70" y1="95" x2="178" y2="95" stroke="${mauDayLogic(v.A)}" stroke-width="5" stroke-linecap="round"/>
      ${veKyHieuCongSvg("NOT", 178, 95)}
      <line x1="235" y1="95" x2="360" y2="95" stroke="${outWire}" stroke-width="5" stroke-linecap="round"/>
      <text x="48" y="100" fill="${mauDayLogic(v.A)}" font-size="15" font-weight="800">A=${v.A}</text>
    `;
  } else if (spec.singleGate) {
    const outX = (spec.singleGate === "NAND" || spec.singleGate === "NOR") ? 246 : 233;
    innerSvg = `
      <polyline points="70,70 132,70 132,82 178,82" fill="none" stroke="${mauDayLogic(v.A)}" stroke-width="5" stroke-linejoin="round"/>
      <polyline points="70,120 132,120 132,108 178,108" fill="none" stroke="${mauDayLogic(v.B)}" stroke-width="5" stroke-linejoin="round"/>
      ${veKyHieuCongSvg(spec.singleGate, 178, 95)}
      <line x1="${outX}" y1="95" x2="360" y2="95" stroke="${outWire}" stroke-width="5" stroke-linecap="round"/>
      <text x="16" y="75" fill="${mauDayLogic(v.A)}" font-size="15" font-weight="800">A=${v.A}</text>
      <text x="16" y="125" fill="${mauDayLogic(v.B)}" font-size="15" font-weight="800">B=${v.B}</text>
    `;
  } else if (spec.compound === "and_or") {
    const mid = spec.midEval(v);
    innerSvg = `
      <polyline points="62,48 118,48 118,56 135,56" fill="none" stroke="${mauDayLogic(v.A)}" stroke-width="4.5" stroke-linejoin="round"/>
      <polyline points="62,88 118,88 118,80 135,80" fill="none" stroke="${mauDayLogic(v.B)}" stroke-width="4.5" stroke-linejoin="round"/>
      ${veKyHieuCongSvg("AND", 135, 68)}
      <polyline points="190,68 232,68 232,88 262,88" fill="none" stroke="${mauDayLogic(mid)}" stroke-width="4.5" stroke-linejoin="round"/>
      <text x="208" y="56" fill="${mauDayLogic(mid)}" font-size="12" font-weight="700">M=${mid}</text>
      <polyline points="62,142 232,142 232,112 262,112" fill="none" stroke="${mauDayLogic(v.C)}" stroke-width="4.5" stroke-linejoin="round"/>
      ${veKyHieuCongSvg("OR", 262, 100)}
      <line x1="317" y1="100" x2="360" y2="100" stroke="${outWire}" stroke-width="5" stroke-linecap="round"/>
      <text x="14" y="53" fill="${mauDayLogic(v.A)}" font-size="14" font-weight="800">A=${v.A}</text>
      <text x="14" y="93" fill="${mauDayLogic(v.B)}" font-size="14" font-weight="800">B=${v.B}</text>
      <text x="14" y="147" fill="${mauDayLogic(v.C)}" font-size="14" font-weight="800">C=${v.C}</text>
    `;
  } else {
    const mid = spec.midEval(v);
    innerSvg = `
      <polyline points="62,70 112,70 112,82 132,82" fill="none" stroke="${mauDayLogic(v.A)}" stroke-width="4.5" stroke-linejoin="round"/>
      <polyline points="62,120 112,120 112,108 132,108" fill="none" stroke="${mauDayLogic(v.B)}" stroke-width="4.5" stroke-linejoin="round"/>
      ${veKyHieuCongSvg("OR", 132, 95)}
      <line x1="187" y1="95" x2="255" y2="95" stroke="${mauDayLogic(mid)}" stroke-width="4.5"/>
      <text x="218" y="83" fill="${mauDayLogic(mid)}" font-size="12" font-weight="700" text-anchor="middle">M=${mid}</text>
      ${veKyHieuCongSvg("NOT", 255, 95)}
      <line x1="312" y1="95" x2="360" y2="95" stroke="${outWire}" stroke-width="5" stroke-linecap="round"/>
      <text x="14" y="75" fill="${mauDayLogic(v.A)}" font-size="14" font-weight="800">A=${v.A}</text>
      <text x="14" y="125" fill="${mauDayLogic(v.B)}" font-size="14" font-weight="800">B=${v.B}</text>
    `;
  }

  host.innerHTML = `
    <svg viewBox="0 0 450 190" class="logic-svg-diagram" role="img" aria-label="Sơ đồ mạch ${maHoaHTML(spec.formula)}">
      <rect x="2" y="2" width="446" height="186" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      ${innerSvg}
      ${bulbGlow}
      <circle cx="385" cy="95" r="22" fill="${bulbFill}" stroke="${out ? "#fde047" : "#64748b"}" stroke-width="3"/>
      <text x="385" y="101" fill="${out ? "#0f172a" : "#e2e8f0"}" font-size="16" font-weight="800" text-anchor="middle">${out}</text>
      <text x="385" y="138" fill="${out ? "#fde047" : "#94a3b8"}" font-size="12" font-weight="700" text-anchor="middle">${out ? "SÁNG (1)" : "TẮT (0)"}</text>
      <text x="225" y="176" fill="#94a3b8" font-size="12" text-anchor="middle">Biểu thức: ${maHoaHTML(spec.formula)} = ${out}</text>
    </svg>
  `;
}

function capNhatNutCongTacLogic() {
  const wrap = document.getElementById("logicSwitchesWrap");
  if (!wrap) return;
  const spec = LOGIC_CIRCUITS[logicState.circuit] || LOGIC_CIRCUITS.AND;
  wrap.innerHTML = spec.inputs.map((k) => {
    const on = logicState.vals[k] === 1;
    return `<button type="button" class="logic-switch-btn${on ? " is-on" : ""}" onclick="daoCongTacLogic('${k}')" aria-pressed="${on}">
      <span>Công tắc ${k}</span>
      <strong>${on ? "1 (BẬT)" : "0 (TẮT)"}</strong>
    </button>`;
  }).join("");
}

function veBangChanTriLogic() {
  const wrap = document.getElementById("logicTruthTableWrap");
  if (!wrap) return;
  const spec = LOGIC_CIRCUITS[logicState.circuit] || LOGIC_CIRCUITS.AND;
  const cols = spec.inputs;
  const totalRows = 1 << cols.length;
  const rows = [];
  for (let mask = 0; mask < totalRows; mask += 1) {
    const rowVals = { A: 0, B: 0, C: 0 };
    cols.forEach((k, idx) => {
      rowVals[k] = (mask >> (cols.length - 1 - idx)) & 1;
    });
    const out = spec.eval(rowVals);
    const isActive = cols.every((k) => rowVals[k] === logicState.vals[k]);
    rows.push(`
      <tr class="${isActive ? "is-active-row" : ""}">
        ${cols.map((k) => `<td><code>${rowVals[k]}</code></td>`).join("")}
        ${spec.midEval ? `<td><code>${spec.midEval(rowVals)}</code></td>` : ""}
        <td><strong class="logic-out-pill ${out ? "is-on" : ""}">${out}</strong></td>
      </tr>
    `);
  }

  wrap.innerHTML = `
    <div class="results-table-wrap">
      <table class="results-table steps-table logic-truth-table">
        <thead>
          <tr>
            ${cols.map((k) => `<th>${k}</th>`).join("")}
            ${spec.midEval ? `<th>${maHoaHTML(spec.midFormula)}</th>` : ""}
            <th>Đầu ra (${maHoaHTML(spec.formula)})</th>
          </tr>
        </thead>
        <tbody>${rows.join("")}</tbody>
      </table>
    </div>
  `;
}

function capNhatGiaoDienLogic() {
  capNhatNutCongTacLogic();
  veSoDoCongLogicSvg();
  veBangChanTriLogic();
}

function chonCongLogic(key) {
  logicState.circuit = LOGIC_CIRCUITS[key] ? key : "AND";
  const sel = document.getElementById("logicCircuitSelect");
  if (sel) sel.value = logicState.circuit;
  capNhatGiaoDienLogic();
}

function daoCongTacLogic(inputKey) {
  if (!Object.prototype.hasOwnProperty.call(logicState.vals, inputKey)) return;
  logicState.vals[inputKey] = logicState.vals[inputKey] ? 0 : 1;
  capNhatGiaoDienLogic();
}

function capNhatDropdownCauDoLogic() {
  const sel = document.getElementById("logicPuzzleSelect");
  if (!sel) return;
  const cur = sel.value || logicState.puzzleId;
  sel.innerHTML = `<option value="">-- Chế độ tự do khám phá --</option>` + LOGIC_PUZZLES.map((p) => {
    const done = typeof window.daHoanThanhThuThachCongCu === "function" && window.daHoanThanhThuThachCongCu(`logic-${p.id}`);
    return `<option value="${p.id}">${done ? "✅ " : ""}${maHoaHTML(p.title)}</option>`;
  }).join("");
  if (cur && LOGIC_PUZZLES.some((p) => p.id === cur)) sel.value = cur;
}

function chonCauDoLogic(id) {
  logicState.puzzleId = String(id || "");
  const p = LOGIC_PUZZLES.find((x) => x.id === logicState.puzzleId);
  const desc = document.getElementById("logicPuzzleDesc");
  const pickWrap = document.getElementById("logicPickGateWrap");
  const checkBtn = document.getElementById("logicCheckPuzzleBtn");
  const fb = document.getElementById("logicPuzzleStatus");
  if (fb) {
    fb.className = "tool-notice";
    fb.hidden = !p;
    fb.textContent = p ? "Thực hiện yêu cầu rồi bấm Kiểm tra!" : "";
  }
  if (!p) {
    if (desc) desc.hidden = true;
    if (pickWrap) pickWrap.hidden = true;
    if (checkBtn) checkBtn.hidden = true;
    return;
  }
  if (desc) {
    desc.hidden = false;
    desc.innerHTML = `<strong>${maHoaHTML(p.title)}:</strong> ${maHoaHTML(p.prompt)}`;
  }
  if (p.kind === "switches") {
    if (pickWrap) pickWrap.hidden = true;
    if (checkBtn) checkBtn.hidden = false;
    logicState.vals = p.preset ? { ...p.preset } : { A: 0, B: 0, C: 0 };
    chonCongLogic(p.circuit);
  } else {
    if (checkBtn) checkBtn.hidden = true;
    if (pickWrap) {
      pickWrap.hidden = false;
      pickWrap.innerHTML = p.options.map((opt) => (
        `<button type="button" class="btn btn-secondary btn-sm" onclick="traLoiChonCongLogic('${opt}')">${opt}</button>`
      )).join("");
    }
  }
}

function xuLyDungCauDoLogic(p) {
  const fb = document.getElementById("logicPuzzleStatus");
  let rewardMsg = "";
  if (typeof window.congThuongBaiThucHanh === "function") {
    const rw = window.congThuongBaiThucHanh(`logic-${p.id}`, 25, `Giải đúng mạch Cổng Logic: ${p.title}`);
    rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP vào Hồ sơ Học sinh!" : " · (Câu đố này đã nhận thưởng XP trước đó)";
  }
  if (fb) {
    fb.hidden = false;
    fb.className = "tool-grade-banner is-pass";
    fb.textContent = `✅ Chính xác! Em đã giải đúng "${p.title}"${rewardMsg}`;
  }
  capNhatDropdownCauDoLogic();
}

function kiemTraCauDoLogic() {
  const p = LOGIC_PUZZLES.find((x) => x.id === logicState.puzzleId);
  if (!p || p.kind !== "switches") return;
  if (p.check(logicState)) {
    xuLyDungCauDoLogic(p);
  } else {
    const fb = document.getElementById("logicPuzzleStatus");
    if (fb) {
      fb.hidden = false;
      fb.className = "tool-grade-banner is-fail";
      fb.textContent = "❌ Chưa đúng trạng thái yêu cầu. Hãy bật/tắt công tắc và nhìn bóng đèn đầu ra nhé!";
    }
  }
}

function traLoiChonCongLogic(chosen) {
  const p = LOGIC_PUZZLES.find((x) => x.id === logicState.puzzleId);
  if (!p || p.kind !== "pickGate") return;
  if (chosen === p.answer) {
    chonCongLogic(chosen);
    xuLyDungCauDoLogic(p);
  } else {
    const fb = document.getElementById("logicPuzzleStatus");
    if (fb) {
      fb.hidden = false;
      fb.className = "tool-grade-banner is-fail";
      fb.textContent = `❌ Cổng ${chosen} chưa khớp mô tả. Thử xem lại bảng chân trị để kiểm chứng nhé!`;
    }
  }
}

function khoiTaoLogicUI() {
  if (logicState.initialized) return;
  logicState.initialized = true;
  capNhatDropdownCauDoLogic();
  chonCongLogic("AND");
}

/* --- 12. LUYỆN PHÍM TẮT THỰC CHIẾN --- */
const SHORTCUT_PACKS = {
  windows: {
    label: "Windows cơ bản",
    items: [
      { desc: "Sao chép đối tượng đã chọn", keys: ["Ctrl", "C"], combo: "ctrl+c", osLocked: false },
      { desc: "Cắt (di chuyển) đối tượng", keys: ["Ctrl", "X"], combo: "ctrl+x", osLocked: false },
      { desc: "Dán từ bộ nhớ tạm", keys: ["Ctrl", "V"], combo: "ctrl+v", osLocked: false },
      { desc: "Hoàn tác thao tác vừa làm", keys: ["Ctrl", "Z"], combo: "ctrl+z", osLocked: false },
      { desc: "Làm lại thao tác đã hoàn tác", keys: ["Ctrl", "Y"], combo: "ctrl+y", osLocked: false },
      { desc: "Chọn tất cả trong cửa sổ", keys: ["Ctrl", "A"], combo: "ctrl+a", osLocked: false }
    ]
  },
  word: {
    label: "Soạn thảo Word",
    items: [
      { desc: "In đậm chữ đang chọn", keys: ["Ctrl", "B"], combo: "ctrl+b", osLocked: false },
      { desc: "In nghiêng chữ đang chọn", keys: ["Ctrl", "I"], combo: "ctrl+i", osLocked: false },
      { desc: "Gạch chân chữ đang chọn", keys: ["Ctrl", "U"], combo: "ctrl+u", osLocked: false },
      { desc: "Lưu văn bản đang soạn", keys: ["Ctrl", "S"], combo: "ctrl+s", osLocked: false },
      { desc: "Tìm kiếm từ/cụm từ", keys: ["Ctrl", "F"], combo: "ctrl+f", osLocked: false },
      { desc: "Tìm và thay thế", keys: ["Ctrl", "H"], combo: "ctrl+h", osLocked: false }
    ]
  },
  excel: {
    label: "Bảng tính Excel",
    items: [
      { desc: "Lưu bảng tính hiện tại", keys: ["Ctrl", "S"], combo: "ctrl+s", osLocked: false },
      { desc: "Hoàn tác công thức vừa sửa", keys: ["Ctrl", "Z"], combo: "ctrl+z", osLocked: false },
      { desc: "Sao chép ô/dải ô", keys: ["Ctrl", "C"], combo: "ctrl+c", osLocked: false },
      { desc: "Chọn toàn bộ bảng dữ liệu", keys: ["Ctrl", "A"], combo: "ctrl+a", osLocked: false },
      { desc: "Tìm kiếm dữ liệu trong bảng", keys: ["Ctrl", "F"], combo: "ctrl+f", osLocked: false },
      { desc: "In đậm dòng tiêu đề cột", keys: ["Ctrl", "B"], combo: "ctrl+b", osLocked: false }
    ]
  },
  browser: {
    label: "Trình duyệt & Quản lý cửa sổ",
    items: [
      { desc: "Tìm chữ trên trang web hiện tại", keys: ["Ctrl", "F"], combo: "ctrl+f", osLocked: false },
      { desc: "Mở thẻ (tab) mới", keys: ["Ctrl", "T"], combo: "ctrl+t", osLocked: true },
      { desc: "Đóng thẻ (tab) hiện tại", keys: ["Ctrl", "W"], combo: "ctrl+w", osLocked: true },
      { desc: "Mở lại thẻ vừa lỡ đóng", keys: ["Ctrl", "Shift", "T"], combo: "ctrl+shift+t", osLocked: true },
      { desc: "Chuyển nhanh giữa các cửa sổ", keys: ["Alt", "Tab"], combo: "alt+tab", osLocked: true },
      { desc: "Tải lại trang web", keys: ["F5"], combo: "f5", osLocked: false }
    ]
  }
};

const shortcutState = {
  initialized: false,
  mode: "lookup", // "lookup" | "quiz"
  pack: "windows",
  queue: [],
  idx: 0,
  correct: 0,
  streak: 0,
  bestStreak: 0,
  qStartAt: 0,
  times: [],
  finished: false,
  listeningKey: false
};

function chuyenCheDoPhimTat(mode) {
  shortcutState.mode = mode === "quiz" ? "quiz" : "lookup";
  const lookupSec = document.getElementById("shortcutLookupSection");
  const quizSec = document.getElementById("shortcutQuizSection");
  const btnLookup = document.getElementById("shortcutModeLookupBtn");
  const btnQuiz = document.getElementById("shortcutModeQuizBtn");

  if (lookupSec) lookupSec.hidden = shortcutState.mode !== "lookup";
  if (quizSec) quizSec.hidden = shortcutState.mode !== "quiz";
  if (btnLookup) btnLookup.className = shortcutState.mode === "lookup" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
  if (btnQuiz) btnQuiz.className = shortcutState.mode === "quiz" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";

  shortcutState.listeningKey = shortcutState.mode === "quiz" && !shortcutState.finished;
  if (shortcutState.mode === "lookup") {
    veBangTraCuuPhimTat();
  } else if (shortcutState.queue.length === 0) {
    batDauThiPhimTat();
  }
}

function chonBoPhimTat(packKey) {
  shortcutState.pack = SHORTCUT_PACKS[packKey] ? packKey : "windows";
  veBangTraCuuPhimTat();
  if (shortcutState.mode === "quiz") batDauThiPhimTat();
}

function veBangTraCuuPhimTat() {
  const wrap = document.getElementById("shortcutLookupTableWrap");
  if (!wrap) return;
  const pack = SHORTCUT_PACKS[shortcutState.pack] || SHORTCUT_PACKS.windows;
  wrap.innerHTML = `
    <div class="results-table-wrap">
      <table class="results-table steps-table">
        <thead>
          <tr><th>Tổ hợp phím</th><th>Chức năng</th><th>Ghi chú</th></tr>
        </thead>
        <tbody>
          ${pack.items.map((it) => `
            <tr>
              <td>${it.keys.map((k) => `<kbd class="sc-kbd">${maHoaHTML(k)}</kbd>`).join(" + ")}</td>
              <td>${maHoaHTML(it.desc)}</td>
              <td>${it.osLocked ? "Dùng nút ảo trong bài thi" : "Bấm thật trên bàn phím"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function capNhatStatsPhimTat() {
  const sEl = document.getElementById("scStatScore");
  const stEl = document.getElementById("scStatStreak");
  const spEl = document.getElementById("scStatSpeed");
  if (sEl) sEl.textContent = `${shortcutState.correct}/${shortcutState.queue.length || 0}`;
  if (stEl) stEl.textContent = String(shortcutState.streak);
  if (spEl) {
    const avg = shortcutState.times.length
      ? (shortcutState.times.reduce((a, b) => a + b, 0) / shortcutState.times.length).toFixed(1)
      : "0.0";
    spEl.textContent = `${avg}s`;
  }
}

function batDauThiPhimTat() {
  const pack = SHORTCUT_PACKS[shortcutState.pack] || SHORTCUT_PACKS.windows;
  const shuffled = pack.items.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  shortcutState.queue = shuffled;
  shortcutState.idx = 0;
  shortcutState.correct = 0;
  shortcutState.streak = 0;
  shortcutState.bestStreak = 0;
  shortcutState.times = [];
  shortcutState.finished = false;
  shortcutState.listeningKey = true;
  hienThiCauHoiPhimTat();
}

function hienThiCauHoiPhimTat() {
  const promptEl = document.getElementById("scQuizPrompt");
  const virtualWrap = document.getElementById("scVirtualButtonsWrap");
  const fbEl = document.getElementById("scQuizFeedback");
  const metaEl = document.getElementById("scQuizMeta");
  capNhatStatsPhimTat();

  if (shortcutState.idx >= shortcutState.queue.length) {
    shortcutState.finished = true;
    shortcutState.listeningKey = false;
    const total = shortcutState.queue.length || 1;
    const pct = Math.round((shortcutState.correct / total) * 100);
    let rewardMsg = "";
    if (pct >= 80 && typeof window.congThuongBaiThucHanh === "function") {
      const rw = window.congThuongBaiThucHanh(`shortcuts-${shortcutState.pack}`, 25, `Hoàn thành Luyện Phím tắt (${SHORTCUT_PACKS[shortcutState.pack].label})`);
      rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP!" : " · (Bộ phím tắt này đã nhận thưởng XP trước đó)";
    } else if (pct < 80) {
      rewardMsg = " (Đạt ≥ 80% để nhận +25 XP!)";
    }
    if (metaEl) metaEl.textContent = `Hoàn thành bộ "${SHORTCUT_PACKS[shortcutState.pack].label}"`;
    if (promptEl) promptEl.innerHTML = `🏁 Kết quả: <strong>${shortcutState.correct}/${total} (${pct}%)</strong> · Chuỗi cao nhất: <strong>${shortcutState.bestStreak}</strong>${rewardMsg}`;
    if (virtualWrap) virtualWrap.innerHTML = `<button type="button" class="btn btn-primary btn-sm" onclick="batDauThiPhimTat()">🔁 Thi lại vòng mới</button>`;
    if (fbEl) fbEl.textContent = "";
    return;
  }

  const cur = shortcutState.queue[shortcutState.idx];
  shortcutState.qStartAt = performance.now();
  if (metaEl) metaEl.textContent = `Câu ${shortcutState.idx + 1}/${shortcutState.queue.length} · ${SHORTCUT_PACKS[shortcutState.pack].label}`;
  if (promptEl) {
    promptEl.innerHTML = `Hãy bấm tổ hợp phím cho yêu cầu: <strong>"${maHoaHTML(cur.desc)}"</strong>`;
  }
  if (fbEl) {
    fbEl.className = "tool-notice";
    fbEl.textContent = cur.osLocked
      ? "⚠️ Tổ hợp hệ thống trình duyệt không cho chặn — hãy bấm nút tổ hợp ảo bên dưới!"
      : "⌨️ Bấm trực tiếp trên bàn phím PC hoặc chọn nút tổ hợp ảo (dành cho Điện thoại/Tablet):";
  }

  // Tạo 4 lựa chọn ảo gồm đáp án đúng + 3 lựa chọn khác
  const allItems = SHORTCUT_PACKS[shortcutState.pack].items;
  const options = [cur];
  allItems.forEach((it) => {
    if (options.length < 4 && it.combo !== cur.combo) options.push(it);
  });
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  if (virtualWrap) {
    virtualWrap.innerHTML = options.map((opt) => (
      `<button type="button" class="btn btn-secondary btn-sm sc-virtual-btn" onclick="chamPhimTat('${opt.combo}')">${opt.keys.map((k) => `<kbd class="sc-kbd">${maHoaHTML(k)}</kbd>`).join(" + ")}</button>`
    )).join("");
  }
}

function chamPhimTat(pressedCombo) {
  if (shortcutState.mode !== "quiz" || shortcutState.finished) return;
  const cur = shortcutState.queue[shortcutState.idx];
  if (!cur) return;
  const fbEl = document.getElementById("scQuizFeedback");
  const elapsed = Math.max(0.1, (performance.now() - shortcutState.qStartAt) / 1000);
  const ok = pressedCombo === cur.combo;

  if (ok) {
    shortcutState.correct += 1;
    shortcutState.streak += 1;
    shortcutState.bestStreak = Math.max(shortcutState.bestStreak, shortcutState.streak);
    shortcutState.times.push(elapsed);
    if (fbEl) {
      fbEl.className = "tool-grade-banner is-pass";
      fbEl.textContent = `✅ Chuẩn xác! ${cur.keys.join(" + ")} (${elapsed.toFixed(1)}s)`;
    }
  } else {
    shortcutState.streak = 0;
    if (fbEl) {
      fbEl.className = "tool-grade-banner is-fail";
      fbEl.textContent = `❌ Chưa đúng! Em vừa bấm ${pressedCombo.toUpperCase()} — đáp án đúng là ${cur.keys.join(" + ")}.`;
    }
  }
  capNhatStatsPhimTat();
  shortcutState.idx += 1;
  setTimeout(() => {
    if (shortcutState.mode === "quiz") hienThiCauHoiPhimTat();
  }, 650);
}

function chuanHoaToHopPhim(e) {
  const parts = [];
  if (e.ctrlKey || e.metaKey) parts.push("ctrl");
  if (e.altKey) parts.push("alt");
  if (e.shiftKey) parts.push("shift");
  const key = (e.key || "").toLowerCase();
  if (["control", "shift", "alt", "meta"].includes(key)) return "";
  parts.push(key);
  return parts.join("+");
}

function khoiTaoShortcutsUI() {
  if (shortcutState.initialized) return;
  shortcutState.initialized = true;
  veBangTraCuuPhimTat();

  document.addEventListener("keydown", (e) => {
    const panel = document.getElementById("panelShortcuts");
    if (!panel || panel.hidden || shortcutState.mode !== "quiz" || shortcutState.finished) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    const combo = chuanHoaToHopPhim(e);
    if (!combo) return;
    const safeBlock = /^ctrl\+[sbifuahzy]$|^f5$/i.test(combo);
    if (safeBlock) e.preventDefault();
    chamPhimTat(combo);
  });
}

window.khoiTaoLogicUI = khoiTaoLogicUI;
window.khoiTaoShortcutsUI = khoiTaoShortcutsUI;
window.chonCongLogic = chonCongLogic;
window.daoCongTacLogic = daoCongTacLogic;
window.chonCauDoLogic = chonCauDoLogic;
window.kiemTraCauDoLogic = kiemTraCauDoLogic;
window.traLoiChonCongLogic = traLoiChonCongLogic;
window.chuyenCheDoPhimTat = chuyenCheDoPhimTat;
window.chonBoPhimTat = chonBoPhimTat;
window.batDauThiPhimTat = batDauThiPhimTat;
window.chamPhimTat = chamPhimTat;

document.addEventListener("DOMContentLoaded", () => {
  khoiTaoLogicUI();
  khoiTaoShortcutsUI();
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab");
  const ch = params.get("challenge") || "";
  if (tab === "logic" && ch) {
    const id = ch.replace(/^logic-/i, "");
    const sel = document.getElementById("logicPuzzleSelect");
    if (sel) {
      sel.value = id;
      chonCauDoLogic(id);
    }
  } else if (tab === "shortcuts" && ch) {
    const pack = ch.replace(/^shortcuts-/i, "");
    if (SHORTCUT_PACKS[pack]) {
      const sel = document.getElementById("shortcutPackSelect");
      if (sel) sel.value = pack;
      chonBoPhimTat(pack);
      chuyenCheDoPhimTat("quiz");
    }
  }
});
