"use strict";

/* ==========================================================================
   THỰC HÀNH CÔNG THỨC BẢNG TÍNH MINI (TIN HỌC 7-9)
   Hỗ trợ SUM, AVERAGE, IF, COUNTIF, MAX, MIN, COUNT — Không dùng eval()
   ========================================================================== */

const SHEET_COLS = ["A", "B", "C", "D", "E", "F"];
const SHEET_ROWS = 8;

const SHEET_INITIAL_CELLS = {
  A1: "Mã HS", B1: "Họ và tên", C1: "Toán", D1: "Văn", E1: "Tin", F1: "Kết quả",
  A2: "HS01", B2: "An Bình", C2: "8", D2: "7.5", E2: "9", F2: "",
  A3: "HS02", B3: "Bảo Châu", C3: "9", D3: "8.5", E3: "9.5", F3: "",
  A4: "HS03", B4: "Hoàng Dũng", C4: "6", D4: "6.5", E4: "7", F4: "",
  A5: "HS04", B5: "Ngọc Hân", C5: "8.5", D5: "8", E5: "8.5", F5: "",
  A6: "HS05", B6: "Minh Khang", C6: "5.5", D6: "6", E6: "6.5", F6: "",
  A7: "", B7: "Thống kê", C7: "", D7: "", E7: "", F7: "",
  A8: "", B8: "Kết quả khác", C8: "", D8: "", E8: "", F8: ""
};

const SHEET_EXERCISES = [
  {
    id: "0",
    targetCell: "F2",
    sampleFormula: "=AVERAGE(C2:E2)",
    desc: "Bài 1: Chọn ô <strong>F2</strong> và viết công thức dùng hàm <code>AVERAGE</code> tính điểm trung bình 3 môn Toán, Văn, Tin của An Bình (<code>C2:E2</code>).",
    check: (raw, val) => raw.toUpperCase().includes("AVERAGE") && typeof val === "number" && Math.abs(val - 8.1666667) < 0.02,
    successMsg: "Chính xác! =AVERAGE(C2:E2) cho kết quả 8.17.",
    failHint: "Gợi ý: Chọn ô F2 rồi nhập =AVERAGE(C2:E2)."
  },
  {
    id: "1",
    targetCell: "F4",
    sampleFormula: '=IF(E4>=8,"Đạt","Chưa đạt")',
    desc: 'Bài 2: Chọn ô <strong>F4</strong> và viết công thức hàm <code>IF</code>: nếu điểm Tin của Hoàng Dũng (<code>E4</code>) từ 8 trở lên thì ghi <code>"Đạt"</code>, ngược lại ghi <code>"Chưa đạt"</code>.',
    check: (raw, val) => raw.toUpperCase().includes("IF(") && String(val).trim() === "Chưa đạt",
    successMsg: 'Chính xác! Vì E4 = 7 (< 8) nên hàm IF trả về "Chưa đạt".',
    failHint: 'Gợi ý: Chọn ô F4 rồi nhập =IF(E4>=8,"Đạt","Chưa đạt").'
  },
  {
    id: "2",
    targetCell: "E7",
    sampleFormula: '=COUNTIF(E2:E6, ">=8")',
    desc: 'Bài 3: Chọn ô <strong>E7</strong> và viết công thức dùng hàm <code>COUNTIF</code> để đếm có bao nhiêu bạn đạt từ 8 điểm môn Tin học trở lên trong vùng <code>E2:E6</code>.',
    check: (raw, val) => raw.toUpperCase().includes("COUNTIF") && val === 3,
    successMsg: "Tuyệt vời! Có đúng 3 học sinh đạt Tin ≥ 8 (An Bình 9, Bảo Châu 9.5, Ngọc Hân 8.5).",
    failHint: 'Gợi ý: Chọn ô E7 rồi nhập =COUNTIF(E2:E6, ">=8").'
  },
  {
    id: "3",
    targetCell: "C7",
    sampleFormula: "=SUM(C2:C6)",
    desc: "Bài 4: Chọn ô <strong>C7</strong> và dùng hàm <code>SUM</code> tính tổng điểm Toán của cả 5 học sinh (vùng <code>C2:C6</code>).",
    check: (raw, val) => raw.toUpperCase().includes("SUM") && typeof val === "number" && Math.abs(val - 37) < 0.001,
    successMsg: "Chính xác! Tổng điểm Toán của 5 bạn là 37.",
    failHint: "Gợi ý: Chọn ô C7 rồi nhập =SUM(C2:C6)."
  }
];

const sheetState = {
  initialized: false,
  cells: {},
  selectedCell: "F2",
  cache: {}
};

function taoLoiBangTinh(code, msg) {
  return { __sheetError: true, code, message: msg };
}

function laLoiBangTinh(v) {
  return Boolean(v && typeof v === "object" && v.__sheetError);
}

function tachDiaChiO(ref) {
  const m = /^([A-F])([1-8])$/i.exec(String(ref || "").trim());
  if (!m) return null;
  return {
    colIndex: SHEET_COLS.indexOf(m[1].toUpperCase()),
    rowNum: parseInt(m[2], 10)
  };
}

function layDanhSachOTrongVung(startRef, endRef) {
  const s = tachDiaChiO(startRef);
  const e = tachDiaChiO(endRef);
  if (!s || !e) return null;
  const c1 = Math.min(s.colIndex, e.colIndex);
  const c2 = Math.max(s.colIndex, e.colIndex);
  const r1 = Math.min(s.rowNum, e.rowNum);
  const r2 = Math.max(s.rowNum, e.rowNum);
  const list = [];
  for (let r = r1; r <= r2; r += 1) {
    for (let c = c1; c <= c2; c += 1) {
      list.push(`${SHEET_COLS[c]}${r}`);
    }
  }
  return list;
}

function tachTokenCongThuc(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      let text = "";
      while (i < src.length && src[i] !== quote) {
        text += src[i];
        i += 1;
      }
      if (i >= src.length) throw new Error("Thiếu dấu nháy đóng chuỗi.");
      i += 1;
      tokens.push({ type: "string", value: text });
      continue;
    }
    const two = src.slice(i, i + 2);
    if (two === ">=" || two === "<=" || two === "<>" || two === "!=") {
      tokens.push({ type: "op", value: two });
      i += 2;
      continue;
    }
    if ("+-*/(),:=><".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < src.length && /[0-9.]/.test(src[i])) {
        if (src[i] === ".") dotCount += 1;
        numStr += src[i];
        i += 1;
      }
      if (dotCount > 1) throw new Error(`Số không hợp lệ: ${numStr}`);
      tokens.push({ type: "number", value: parseFloat(numStr) });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let id = "";
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) {
        id += src[i];
        i += 1;
      }
      tokens.push({ type: "ident", value: id.toUpperCase() });
      continue;
    }
    throw new Error(`Ký tự không hợp lệ: ${ch}`);
  }
  return tokens;
}

function kiemTraDieuKienCountIf(val, criteria) {
  if (laLoiBangTinh(val)) return false;
  const critStr = String(criteria === null || criteria === undefined ? "" : criteria).trim();
  const cmpMatch = /^(>=|<=|<>|!=|=|>|<)\s*(.+)$/.exec(critStr);
  if (cmpMatch) {
    const op = cmpMatch[1];
    const rhsRaw = cmpMatch[2].trim();
    const rhsNum = Number(rhsRaw);
    const valNum = typeof val === "number" ? val : (val === "" ? NaN : Number(val));
    if (Number.isFinite(rhsNum) && Number.isFinite(valNum)) {
      if (op === ">=") return valNum >= rhsNum;
      if (op === "<=") return valNum <= rhsNum;
      if (op === ">") return valNum > rhsNum;
      if (op === "<") return valNum < rhsNum;
      if (op === "=") return valNum === rhsNum;
      return valNum !== rhsNum;
    }
    const lhsText = String(val).toLowerCase();
    const rhsText = rhsRaw.toLowerCase();
    if (op === "=") return lhsText === rhsText;
    if (op === "<>" || op === "!=") return lhsText !== rhsText;
    return false;
  }
  if (typeof criteria === "number" || (critStr !== "" && Number.isFinite(Number(critStr)))) {
    return typeof val === "number" && val === Number(critStr);
  }
  return String(val).trim().toLowerCase() === critStr.toLowerCase();
}

function tinhGiaTriBieuThucCongThuc(expr, visited) {
  const tokens = tachTokenCongThuc(expr);
  let pos = 0;

  const peek = () => tokens[pos] || null;
  const consume = () => {
    const t = tokens[pos];
    pos += 1;
    return t;
  };
  const matchOp = (op) => {
    const t = peek();
    if (t && t.type === "op" && t.value === op) {
      pos += 1;
      return true;
    }
    return false;
  };

  function toNum(v) {
    if (laLoiBangTinh(v)) return v;
    if (v === "" || v === null || v === undefined) return 0;
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    const n = Number(v);
    if (!Number.isFinite(n)) return taoLoiBangTinh("#LỖI!", "Không thể tính toán với giá trị chữ.");
    return n;
  }

  function parseComparison() {
    let left = parseAddSub();
    if (laLoiBangTinh(left)) return left;
    const t = peek();
    if (t && t.type === "op" && [">=", "<=", "<>", "!=", "=", ">", "<"].includes(t.value)) {
      const op = consume().value;
      const right = parseAddSub();
      if (laLoiBangTinh(right)) return right;
      const lNum = typeof left === "number" ? left : (left !== "" && Number.isFinite(Number(left)) ? Number(left) : null);
      const rNum = typeof right === "number" ? right : (right !== "" && Number.isFinite(Number(right)) ? Number(right) : null);
      if (lNum !== null && rNum !== null) {
        if (op === ">=") return lNum >= rNum;
        if (op === "<=") return lNum <= rNum;
        if (op === ">") return lNum > rNum;
        if (op === "<") return lNum < rNum;
        if (op === "=") return lNum === rNum;
        return lNum !== rNum;
      }
      const ls = String(left).toLowerCase();
      const rs = String(right).toLowerCase();
      if (op === "=") return ls === rs;
      if (op === "<>" || op === "!=") return ls !== rs;
      if (op === ">") return ls > rs;
      if (op === "<") return ls < rs;
      if (op === ">=") return ls >= rs;
      return ls <= rs;
    }
    return left;
  }

  function parseAddSub() {
    let left = parseMulDiv();
    while (!laLoiBangTinh(left)) {
      const t = peek();
      if (t && t.type === "op" && (t.value === "+" || t.value === "-")) {
        const op = consume().value;
        const right = parseMulDiv();
        if (laLoiBangTinh(right)) return right;
        const ln = toNum(left);
        const rn = toNum(right);
        if (laLoiBangTinh(ln)) return ln;
        if (laLoiBangTinh(rn)) return rn;
        left = op === "+" ? ln + rn : ln - rn;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseUnary();
    while (!laLoiBangTinh(left)) {
      const t = peek();
      if (t && t.type === "op" && (t.value === "*" || t.value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        if (laLoiBangTinh(right)) return right;
        const ln = toNum(left);
        const rn = toNum(right);
        if (laLoiBangTinh(ln)) return ln;
        if (laLoiBangTinh(rn)) return rn;
        if (op === "/" && rn === 0) return taoLoiBangTinh("#CHIA 0!", "Lỗi chia cho 0.");
        left = op === "*" ? ln * rn : ln / rn;
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary() {
    const t = peek();
    if (t && t.type === "op" && (t.value === "+" || t.value === "-")) {
      const op = consume().value;
      const val = parseUnary();
      if (laLoiBangTinh(val)) return val;
      const n = toNum(val);
      if (laLoiBangTinh(n)) return n;
      return op === "-" ? -n : n;
    }
    return parsePrimary();
  }

  function thuThapGiaTriVungHoacDoiSo() {
    const t1 = peek();
    const t2 = tokens[pos + 1];
    const t3 = tokens[pos + 2];
    if (t1 && t1.type === "ident" && t2 && t2.type === "op" && t2.value === ":" && t3 && t3.type === "ident") {
      consume();
      consume();
      consume();
      const refs = layDanhSachOTrongVung(t1.value, t3.value);
      if (!refs) return taoLoiBangTinh("#LỖI!", `Vùng ${t1.value}:${t3.value} không hợp lệ (chỉ hỗ trợ A1..F8).`);
      const vals = [];
      for (let i = 0; i < refs.length; i += 1) {
        const v = tinhGiaTriO(refs[i], visited);
        if (laLoiBangTinh(v)) return v;
        vals.push(v);
      }
      return vals;
    }
    const val = parseComparison();
    if (laLoiBangTinh(val)) return val;
    return [val];
  }

  function parseFunctionCall(name) {
    consume(); // '('
    if (name === "IF") {
      const cond = parseComparison();
      if (laLoiBangTinh(cond)) return cond;
      if (!matchOp(",")) return taoLoiBangTinh("#LỖI!", "Hàm IF cần đủ 3 tham số: IF(điều_kiện, đúng, sai).");
      const trueVal = parseComparison();
      if (!matchOp(",")) return taoLoiBangTinh("#LỖI!", "Hàm IF cần đủ 3 tham số.");
      const falseVal = parseComparison();
      if (!matchOp(")")) return taoLoiBangTinh("#LỖI!", "Thiếu dấu ngoặc đóng ) ở hàm IF.");
      return cond ? trueVal : falseVal;
    }

    if (name === "COUNTIF") {
      const rangeVals = thuThapGiaTriVungHoacDoiSo();
      if (laLoiBangTinh(rangeVals)) return rangeVals;
      if (!matchOp(",")) return taoLoiBangTinh("#LỖI!", 'Hàm COUNTIF cần 2 tham số: COUNTIF(vùng, "điều_kiện").');
      const criteria = parseComparison();
      if (laLoiBangTinh(criteria)) return criteria;
      if (!matchOp(")")) return taoLoiBangTinh("#LỖI!", "Thiếu dấu ngoặc đóng ) ở hàm COUNTIF.");
      let matched = 0;
      rangeVals.forEach((v) => {
        if (kiemTraDieuKienCountIf(v, criteria)) matched += 1;
      });
      return matched;
    }

    const args = [];
    if (!matchOp(")")) {
      while (true) {
        const chunk = thuThapGiaTriVungHoacDoiSo();
        if (laLoiBangTinh(chunk)) return chunk;
        args.push(...chunk);
        if (matchOp(",")) continue;
        if (matchOp(")")) break;
        return taoLoiBangTinh("#LỖI!", `Thiếu dấu phẩy hoặc ngoặc đóng ở hàm ${name}.`);
      }
    }

    const nums = args.filter((v) => typeof v === "number" && Number.isFinite(v));
    if (name === "SUM") return nums.reduce((acc, n) => acc + n, 0);
    if (name === "COUNT") return nums.length;
    if (name === "AVERAGE") {
      if (!nums.length) return taoLoiBangTinh("#CHIA 0!", "Không có số nào trong vùng AVERAGE.");
      return nums.reduce((acc, n) => acc + n, 0) / nums.length;
    }
    if (name === "MAX") {
      if (!nums.length) return 0;
      return Math.max(...nums);
    }
    if (name === "MIN") {
      if (!nums.length) return 0;
      return Math.min(...nums);
    }
    return taoLoiBangTinh("#LỖI!", `Chưa hỗ trợ hàm "${name}". Hãy dùng SUM, AVERAGE, IF, COUNTIF, MAX, MIN hoặc COUNT.`);
  }

  function parsePrimary() {
    const t = peek();
    if (!t) return taoLoiBangTinh("#LỖI!", "Công thức chưa đầy đủ.");
    if (t.type === "number" || t.type === "string") {
      consume();
      return t.value;
    }
    if (t.type === "op" && t.value === "(") {
      consume();
      const inside = parseComparison();
      if (laLoiBangTinh(inside)) return inside;
      if (!matchOp(")")) return taoLoiBangTinh("#LỖI!", "Thiếu dấu ngoặc đóng ).");
      return inside;
    }
    if (t.type === "ident") {
      consume();
      const next = peek();
      if (next && next.type === "op" && next.value === "(") {
        return parseFunctionCall(t.value);
      }
      if (t.value === "TRUE") return true;
      if (t.value === "FALSE") return false;
      if (tachDiaChiO(t.value)) {
        return tinhGiaTriO(t.value, visited);
      }
      return taoLoiBangTinh("#LỖI!", `Không hiểu tên "${t.value}". Chỉ dùng ô A1..F8 hoặc tên hàm hợp lệ.`);
    }
    return taoLoiBangTinh("#LỖI!", "Cú pháp công thức không hợp lệ.");
  }

  const out = parseComparison();
  if (laLoiBangTinh(out)) return out;
  if (pos < tokens.length) return taoLoiBangTinh("#LỖI!", "Thừa ký tự ở cuối công thức.");
  return out;
}

function tinhGiaTriO(ref, visited) {
  const key = String(ref || "").toUpperCase();
  if (sheetState.cache[key] !== undefined) return sheetState.cache[key];
  const seen = visited || new Set();
  if (seen.has(key)) return taoLoiBangTinh("#VÒNG LẶP!", `Phát hiện tham chiếu vòng tại ô ${key}.`);

  const raw = sheetState.cells[key] !== undefined ? String(sheetState.cells[key]) : "";
  const trimmed = raw.trim();
  if (!trimmed) {
    sheetState.cache[key] = "";
    return "";
  }
  if (!trimmed.startsWith("=")) {
    const asNum = Number(trimmed);
    const val = Number.isFinite(asNum) ? asNum : raw;
    sheetState.cache[key] = val;
    return val;
  }

  const nextSeen = new Set(seen);
  nextSeen.add(key);
  let val;
  try {
    val = tinhGiaTriBieuThucCongThuc(trimmed.slice(1), nextSeen);
  } catch (err) {
    val = taoLoiBangTinh("#LỖI!", err && err.message ? err.message : "Lỗi cú pháp công thức.");
  }
  sheetState.cache[key] = val;
  return val;
}

function dinhDangHienThiO(val) {
  if (laLoiBangTinh(val)) return val.code;
  if (typeof val === "number") {
    return Number.isInteger(val) ? String(val) : String(Math.round(val * 100) / 100);
  }
  if (typeof val === "boolean") return val ? "TRUE" : "FALSE";
  return String(val);
}

function veBangTinh() {
  const table = document.getElementById("sheetTable");
  if (!table) return;
  sheetState.cache = {};
  table.innerHTML = "";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.className = "sheet-row-header";
  corner.textContent = "";
  headRow.appendChild(corner);
  SHEET_COLS.forEach((col) => {
    const th = document.createElement("th");
    th.textContent = col;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (let r = 1; r <= SHEET_ROWS; r += 1) {
    const tr = document.createElement("tr");
    const rowHead = document.createElement("th");
    rowHead.className = "sheet-row-header";
    rowHead.scope = "row";
    rowHead.textContent = String(r);
    tr.appendChild(rowHead);

    SHEET_COLS.forEach((col) => {
      const ref = `${col}${r}`;
      const raw = sheetState.cells[ref] || "";
      const val = tinhGiaTriO(ref);
      const td = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sheet-cell-btn";
      btn.dataset.ref = ref;
      if (ref === sheetState.selectedCell) btn.classList.add("is-selected");
      if (raw.trim().startsWith("=")) btn.classList.add("is-formula");
      if (laLoiBangTinh(val)) {
        btn.classList.add("is-error");
        btn.title = val.message;
      } else if (typeof val === "number") {
        btn.classList.add("is-number");
      }
      btn.textContent = dinhDangHienThiO(val);
      btn.addEventListener("click", () => chonOSheet(ref));
      td.appendChild(btn);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  capNhatThanhCongThuc();
}

function capNhatThanhCongThuc() {
  const badge = document.getElementById("sheetActiveCellRef");
  const input = document.getElementById("sheetFormulaInput");
  if (badge) badge.textContent = sheetState.selectedCell;
  if (input) input.value = sheetState.cells[sheetState.selectedCell] || "";
}

function chonOSheet(ref) {
  sheetState.selectedCell = ref;
  document.querySelectorAll(".sheet-cell-btn").forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset.ref === ref);
  });
  capNhatThanhCongThuc();
  const feedback = document.getElementById("sheetCheckFeedback");
  const val = tinhGiaTriO(ref);
  if (feedback && laLoiBangTinh(val)) {
    feedback.textContent = `${ref}: ${val.message}`;
  }
}

function apDungGiaTriThanhCongThuc() {
  const input = document.getElementById("sheetFormulaInput");
  const feedback = document.getElementById("sheetCheckFeedback");
  if (!input) return;
  sheetState.cells[sheetState.selectedCell] = input.value;
  veBangTinh();
  const val = tinhGiaTriO(sheetState.selectedCell);
  if (feedback) {
    if (laLoiBangTinh(val)) {
      feedback.textContent = `Ô ${sheetState.selectedCell}: ${val.message}`;
    } else {
      feedback.textContent = `Đã cập nhật ô ${sheetState.selectedCell} = ${dinhDangHienThiO(val)}.`;
    }
  }
}

function capNhatMoTaBaiTapSheet() {
  const sel = document.getElementById("sheetExerciseSelect");
  const desc = document.getElementById("sheetExerciseDesc");
  const feedback = document.getElementById("sheetCheckFeedback");
  if (!sel || !desc) return;

  if (sel.value === "free") {
    desc.innerHTML = "Chế độ tự do: Chạm vào bất kỳ ô nào (<code>A1..F8</code>) và thử các hàm <code>SUM</code>, <code>AVERAGE</code>, <code>IF</code>, <code>COUNTIF</code>, <code>MAX</code>, <code>MIN</code>.";
    if (feedback) feedback.textContent = "Đang ở chế độ thử nghiệm tự do.";
    return;
  }

  const ex = SHEET_EXERCISES.find((item) => item.id === sel.value) || SHEET_EXERCISES[0];
  desc.innerHTML = ex.desc;
  chonOSheet(ex.targetCell);
  if (feedback) feedback.textContent = `Hãy nhập công thức vào ô ${ex.targetCell} rồi bấm Kiểm tra.`;
}

function kiemTraBaiTapSheet() {
  const sel = document.getElementById("sheetExerciseSelect");
  const feedback = document.getElementById("sheetCheckFeedback");
  if (!sel || !feedback) return;

  if (sel.value === "free") {
    feedback.textContent = "Ở chế độ tự do, mọi công thức hợp lệ đều được tính tự động. Hãy chọn Bài 1..4 để chấm điểm!";
    return;
  }
  const ex = SHEET_EXERCISES.find((item) => item.id === sel.value);
  if (!ex) return;

  const raw = String(sheetState.cells[ex.targetCell] || "").trim();
  const val = tinhGiaTriO(ex.targetCell);
  if (ex.check(raw, val)) {
    feedback.textContent = `✅ ${ex.successMsg}`;
  } else {
    feedback.textContent = `❌ Chưa đạt tại ô ${ex.targetCell}. ${ex.failHint}`;
  }
}

function khoiPhucBangSheet() {
  sheetState.cells = Object.assign({}, SHEET_INITIAL_CELLS);
  const sel = document.getElementById("sheetExerciseSelect");
  const ex = sel && sel.value !== "free" ? SHEET_EXERCISES.find((i) => i.id === sel.value) : null;
  sheetState.selectedCell = ex ? ex.targetCell : "F2";
  veBangTinh();
  capNhatMoTaBaiTapSheet();
}

function dienCongThucMauSheet() {
  const sel = document.getElementById("sheetExerciseSelect");
  const feedback = document.getElementById("sheetCheckFeedback");
  const ex = sel ? SHEET_EXERCISES.find((i) => i.id === sel.value) : SHEET_EXERCISES[0];
  if (!ex) {
    if (feedback) feedback.textContent = "Hãy chọn Bài 1..4 để điền công thức mẫu.";
    return;
  }
  sheetState.selectedCell = ex.targetCell;
  sheetState.cells[ex.targetCell] = ex.sampleFormula;
  veBangTinh();
  if (feedback) feedback.textContent = `Đã điền công thức mẫu vào ô ${ex.targetCell}: ${ex.sampleFormula}`;
}

function khoiTaoSheetUI() {
  if (sheetState.initialized) return;
  sheetState.initialized = true;
  sheetState.cells = Object.assign({}, SHEET_INITIAL_CELLS);

  const input = document.getElementById("sheetFormulaInput");
  const btnApply = document.getElementById("sheetApplyFormulaBtn");
  const selEx = document.getElementById("sheetExerciseSelect");
  const btnCheck = document.getElementById("sheetBtnCheck");
  const btnReset = document.getElementById("sheetBtnReset");
  const btnSample = document.getElementById("sheetBtnSample");

  if (btnApply) btnApply.addEventListener("click", apDungGiaTriThanhCongThuc);
  if (input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        apDungGiaTriThanhCongThuc();
      }
    });
  }
  if (selEx) selEx.addEventListener("change", capNhatMoTaBaiTapSheet);
  if (btnCheck) btnCheck.addEventListener("click", kiemTraBaiTapSheet);
  if (btnReset) btnReset.addEventListener("click", khoiPhucBangSheet);
  if (btnSample) btnSample.addEventListener("click", dienCongThucMauSheet);

  veBangTinh();
  capNhatMoTaBaiTapSheet();
}

document.addEventListener("DOMContentLoaded", khoiTaoSheetUI);
