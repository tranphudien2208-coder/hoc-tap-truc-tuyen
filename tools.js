// --- CÔNG CỤ TIN HỌC: HỆ ĐẾM, ĐƠN VỊ LƯU TRỮ & SÂN CHƠI CODE ---
const DIGITS_36 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const CONG_CU_TABS = [
  { key: "converter", btn: "tabBtnConverter", panel: "panelConverter" },
  { key: "playground", btn: "tabBtnCode", panel: "panelPlayground" },
  { key: "typing", btn: "tabBtnTyping", panel: "panelTyping" },
  { key: "mouse", btn: "tabBtnMouse", panel: "panelMouse" },
  { key: "explorer", btn: "tabBtnExplorer", panel: "panelExplorer" },
  { key: "maze", btn: "tabBtnMaze", panel: "panelMaze" },
  { key: "algo", btn: "tabBtnAlgo", panel: "panelAlgo" },
  { key: "sql", btn: "tabBtnSql", panel: "panelSql" },
  { key: "pixel", btn: "tabBtnPixel", panel: "panelPixel" },
  { key: "sheet", btn: "tabBtnSheet", panel: "panelSheet" },
  { key: "logic", btn: "tabBtnLogic", panel: "panelLogic" },
  { key: "shortcuts", btn: "tabBtnShortcuts", panel: "panelShortcuts" },
  { key: "mindmap", btn: "tabBtnMindmap", panel: "panelMindmap" }
];

function chuyenTabCongCu(tab) {
  CONG_CU_TABS.forEach(({ key, btn, panel }) => {
    const active = key === tab;
    const panelEl = document.getElementById(panel);
    const btnEl = document.getElementById(btn);
    if (panelEl) panelEl.hidden = !active;
    if (btnEl) {
      btnEl.classList.toggle("is-active", active);
      btnEl.setAttribute("aria-selected", String(active));
    }
  });
  if (tab === "playground") requestAnimationFrame(() => chayCodeHtml());
  if (tab === "algo" && typeof khoiTaoAlgoUI === "function") khoiTaoAlgoUI();
  if (tab === "sql" && typeof khoiTaoSqlUI === "function") khoiTaoSqlUI();
  if (tab === "pixel" && typeof khoiTaoPixelUI === "function") khoiTaoPixelUI();
  if (tab === "sheet" && typeof khoiTaoSheetUI === "function") khoiTaoSheetUI();
  if (tab === "logic" && typeof khoiTaoLogicUI === "function") khoiTaoLogicUI();
  if (tab === "shortcuts" && typeof khoiTaoShortcutsUI === "function") khoiTaoShortcutsUI();
  if (tab === "mindmap" && typeof khoiTaoMindmapUI === "function") khoiTaoMindmapUI();
}

function chuyenNgonNguCode(lang) {
  const isPy = lang === "python";
  const pyBox = document.getElementById("pythonPlayground");
  const htmlBox = document.getElementById("htmlPlayground");
  const btnPy = document.getElementById("langBtnPython");
  const btnHtml = document.getElementById("langBtnHtml");
  if (pyBox) pyBox.hidden = !isPy;
  if (htmlBox) htmlBox.hidden = isPy;
  if (btnPy) btnPy.classList.toggle("is-active", isPy);
  if (btnHtml) btnHtml.classList.toggle("is-active", !isPy);
  if (!isPy) requestAnimationFrame(() => chayCodeHtml());
}

// --- 1A. CHUYỂN ĐỔI HỆ ĐẾM ---
function parseBigIntBase(rawStr, base) {
  const cleaned = String(rawStr || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!cleaned) return null;
  const regexByBase = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9A-F]+$/
  };
  if (!regexByBase[base] || !regexByBase[base].test(cleaned)) {
    throw new Error(`Số hệ ${base} chứa ký tự không hợp lệ.`);
  }
  if (cleaned.length > 64) {
    throw new Error("Vui lòng nhập tối đa 64 ký tự để giải thích từng bước rõ ràng.");
  }
  let val = 0n;
  const bigBase = BigInt(base);
  for (let i = 0; i < cleaned.length; i += 1) {
    const digit = BigInt(DIGITS_36.indexOf(cleaned[i]));
    val = val * bigBase + digit;
  }
  return { value: val, raw: cleaned };
}

function chiaLienTiepCoBuoc(decimalBigInt, targetBase) {
  if (decimalBigInt === 0n) {
    return {
      result: "0",
      steps: [{ dividend: "0", divisor: targetBase, quotient: "0", remainder: "0", remainderNote: "0" }]
    };
  }
  const bigBase = BigInt(targetBase);
  const steps = [];
  let current = decimalBigInt;
  const remainders = [];
  while (current > 0n) {
    const q = current / bigBase;
    const r = current % bigBase;
    const rChar = DIGITS_36[Number(r)];
    steps.push({
      dividend: current.toString(10),
      divisor: targetBase,
      quotient: q.toString(10),
      remainder: r.toString(10),
      remainderNote: targetBase === 16 && Number(r) >= 10 ? `${r.toString(10)} (${rChar})` : rChar
    });
    remainders.push(rChar);
    current = q;
  }
  return {
    result: remainders.reverse().join(""),
    steps
  };
}

function nhomBitHex(binStr) {
  const paddedLen = Math.ceil(binStr.length / 4) * 4;
  const padded = binStr.padStart(paddedLen, "0");
  const groups = [];
  for (let i = 0; i < padded.length; i += 4) {
    const chunk = padded.slice(i, i + 4);
    groups.push({ bin: chunk, hex: parseInt(chunk, 2).toString(16).toUpperCase() });
  }
  return groups;
}

function taoBangChiaHTML(steps, targetBase, resultStr) {
  if (steps.length > 32) {
    return `<p class="hint-text">Số quá dài (${steps.length} phép chia) nên rút gọn kết quả hệ ${targetBase}: <code>${maHoaHTML(resultStr)}</code></p>`;
  }
  return `
    <div class="results-table-wrap">
      <table class="results-table steps-table">
        <thead>
          <tr><th>Số bị chia</th><th>Chia cho</th><th>Thương</th><th>Số dư (đọc từ dưới lên ↑)</th></tr>
        </thead>
        <tbody>
          ${steps.map((s) => `
            <tr>
              <td><code>${maHoaHTML(s.dividend)}</code></td>
              <td>${s.divisor}</td>
              <td><code>${maHoaHTML(s.quotient)}</code></td>
              <td><strong><code>${maHoaHTML(s.remainderNote)}</code></strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
    <p>👉 Đọc ngược cột số dư từ dưới lên: <strong><code>${maHoaHTML(resultStr)}</code></strong> (hệ ${targetBase})</p>
  `;
}

function capNhatHeDemTu(sourceBase) {
  const ids = { 2: "base2Input", 8: "base8Input", 10: "base10Input", 16: "base16Input" };
  const errEl = document.getElementById("loiHeDem");
  const explainEl = document.getElementById("giaiThichHeDem");
  const raw = document.getElementById(ids[sourceBase])?.value || "";

  if (!raw.trim()) {
    Object.values(ids).forEach((id) => {
      if (id !== ids[sourceBase]) {
        const el = document.getElementById(id);
        if (el) el.value = "";
      }
    });
    if (errEl) errEl.hidden = true;
    if (explainEl) explainEl.innerHTML = "<p class='hint-text'>Nhập một số để xem cách quy đổi từng bước.</p>";
    return;
  }

  let parsed;
  try {
    parsed = parseBigIntBase(raw, sourceBase);
  } catch (err) {
    if (errEl) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
    return;
  }
  if (errEl) errEl.hidden = true;

  const val = parsed.value;
  const binStr = val.toString(2);
  const octStr = val.toString(8);
  const decStr = val.toString(10);
  const hexStr = val.toString(16).toUpperCase();

  const valuesByBase = { 2: binStr, 8: octStr, 10: decStr, 16: hexStr };
  Object.entries(ids).forEach(([baseStr, id]) => {
    const b = Number(baseStr);
    if (b !== sourceBase) {
      const el = document.getElementById(id);
      if (el) el.value = valuesByBase[b];
    }
  });

  if (!explainEl) return;
  const blocks = [];
  if (sourceBase !== 10) {
    const digits = parsed.raw.split("");
    if (digits.length <= 24) {
      const terms = digits.map((ch, idx) => {
        const exp = digits.length - 1 - idx;
        const dVal = DIGITS_36.indexOf(ch);
        const label = dVal >= 10 ? `${dVal} (${ch})` : ch;
        return `${label}×${sourceBase}<sup>${exp}</sup>`;
      }).join(" + ");
      blocks.push(`
        <div class="explain-step">
          <h4>Bước 1: Đổi từ hệ ${sourceBase} sang Thập phân (hệ 10)</h4>
          <p><code>${maHoaHTML(parsed.raw)}</code><sub>(${sourceBase})</sub> = ${terms} = <strong><code>${maHoaHTML(decStr)}</code><sub>(10)</sub></strong></p>
        </div>
      `);
    } else {
      blocks.push(`
        <div class="explain-step">
          <h4>Bước 1: Đổi sang Thập phân (hệ 10)</h4>
          <p><code>${maHoaHTML(parsed.raw)}</code><sub>(${sourceBase})</sub> = <strong><code>${maHoaHTML(decStr)}</code><sub>(10)</sub></strong></p>
        </div>
      `);
    }
  }

  const stepLabel = sourceBase === 10 ? "Bước 1" : "Bước 2";
  const binSteps = chiaLienTiepCoBuoc(val, 2);
  blocks.push(`
    <div class="explain-step">
      <h4>${stepLabel}: Đổi từ Thập phân (${maHoaHTML(decStr)}) sang Nhị phân (chia liên tiếp cho 2)</h4>
      ${taoBangChiaHTML(binSteps.steps, 2, binStr)}
    </div>
  `);

  const hexSteps = chiaLienTiepCoBuoc(val, 16);
  const bitGroups = nhomBitHex(binStr);
  blocks.push(`
    <div class="explain-step">
      <h4>Đổi sang Thập lục phân (hệ 16)</h4>
      ${bitGroups.length <= 12 ? `<p><strong>Mẹo nhóm 4 bit từ phải sang trái:</strong> ${bitGroups.map((g) => `<code>${g.bin}</code>→<strong>${g.hex}</strong>`).join(" | ")}</p>` : ""}
      ${taoBangChiaHTML(hexSteps.steps, 16, hexStr)}
    </div>
  `);

  explainEl.innerHTML = blocks.join("");
}

function datViDuHeDem(base, value) {
  const ids = { 2: "base2Input", 8: "base8Input", 10: "base10Input", 16: "base16Input" };
  const input = document.getElementById(ids[base]);
  if (input) {
    input.value = value;
    capNhatHeDemTu(base);
  }
}

// --- 1B. QUY ĐỔI ĐƠN VỊ LƯU TRỮ ---
function dinhDangSoLuuTru(num) {
  if (!Number.isFinite(num)) return "Quá lớn";
  if (num === 0) return "0";
  if (Math.abs(num) >= 1 && Number.isInteger(num) && num < 1e15) {
    return num.toLocaleString("vi-VN");
  }
  if (Math.abs(num) >= 0.0001 && Math.abs(num) < 1e12) {
    return Number(num.toPrecision(8)).toLocaleString("vi-VN", { maximumSignificantDigits: 8 });
  }
  return num.toExponential(4);
}

function capNhatDonViLuuTru() {
  const valRaw = Number(document.getElementById("storageValueInput")?.value);
  const unit = document.getElementById("storageUnitSelect")?.value || "MB";
  const factor = Number(document.getElementById("storageStandardSelect")?.value || 1024);
  const outEl = document.getElementById("ketQuaDonViLuuTru");
  const explainEl = document.getElementById("giaiThichDonViLuuTru");
  if (!outEl) return;

  if (!Number.isFinite(valRaw) || valRaw < 0) {
    outEl.innerHTML = `<p class="inline-status error">Vui lòng nhập giá trị không âm hợp lệ.</p>`;
    if (explainEl) explainEl.innerHTML = "";
    return;
  }

  const bytesMap = {
    bit: 1 / 8,
    B: 1,
    KB: factor,
    MB: factor ** 2,
    GB: factor ** 3,
    TB: factor ** 4
  };
  const labels = {
    bit: "Bit (b)",
    B: "Byte (B)",
    KB: "Kilobyte (KB)",
    MB: "Megabyte (MB)",
    GB: "Gigabyte (GB)",
    TB: "Terabyte (TB)"
  };
  const totalBytes = valRaw * (bytesMap[unit] || 1);
  outEl.innerHTML = Object.keys(bytesMap).map((u) => {
    const converted = totalBytes / bytesMap[u];
    return `
      <div class="storage-card${u === unit ? " is-source" : ""}">
        <span class="storage-unit">${labels[u]}</span>
        <strong class="storage-val mono-text">${dinhDangSoLuuTru(converted)}</strong>
      </div>
    `;
  }).join("");

  if (explainEl) {
    explainEl.innerHTML = `
      <div class="explain-step">
        <h4>Cách quy đổi (chuẩn 1 bậc = ${factor})</h4>
        <p>1 Byte = 8 bit · 1 KB = ${factor} Byte · 1 MB = ${factor} KB · 1 GB = ${factor} MB · 1 TB = ${factor} GB.</p>
        <p><strong>${dinhDangSoLuuTru(valRaw)} ${unit}</strong> = <strong>${dinhDangSoLuuTru(totalBytes)} Byte</strong> = <strong>${dinhDangSoLuuTru(totalBytes * 8)} bit</strong>.</p>
      </div>
    `;
  }
}

// --- 1C. MÃ HÓA VĂN BẢN <-> NHỊ PHÂN (ASCII 8-BIT) ---
function maHoaAsciiSangNhiPhan() {
  const txtEl = document.getElementById("asciiTextInput");
  const binEl = document.getElementById("asciiBinInput");
  const errEl = document.getElementById("loiAscii");
  const tableWrap = document.getElementById("asciiResultTableWrap");
  if (!txtEl || !tableWrap) return;
  const text = txtEl.value || "";
  if (errEl) errEl.hidden = true;

  if (!text) {
    if (binEl) binEl.value = "";
    tableWrap.innerHTML = `<p class="hint-text">Nhập từ hoặc tên (VD: <code>TIN HOC</code>) để xem bảng mã ASCII 8-bit.</p>`;
    return;
  }

  const encoder = new TextEncoder();
  const rows = [];
  const allBins = [];
  let hasNonAscii = false;

  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code <= 127) {
      const bin = code.toString(2).padStart(8, "0");
      const hex = code.toString(16).toUpperCase().padStart(2, "0");
      allBins.push(bin);
      rows.push({ ch: ch === " " ? "(dấu cách)" : ch, dec: code, hex, bin, note: "ASCII 8-bit" });
    } else {
      hasNonAscii = true;
      const bytes = Array.from(encoder.encode(ch));
      const bins = bytes.map((b) => b.toString(2).padStart(8, "0"));
      const hexes = bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
      allBins.push(...bins);
      rows.push({
        ch,
        dec: bytes.join(", "),
        hex: hexes,
        bin: bins.join(" "),
        note: `UTF-8 (${bytes.length} byte)`
      });
    }
  }

  if (binEl) binEl.value = allBins.join(" ");
  tableWrap.innerHTML = `
    ${hasNonAscii ? `<p class="hint-text" style="margin-bottom:8px;">ℹ️ Chuỗi có ký tự tiếng Việt/Unicode ngoài bảng ASCII 0–127 nên tự động biểu diễn theo chuẩn UTF-8 nhiều byte.</p>` : ""}
    <div class="results-table-wrap">
      <table class="results-table steps-table">
        <thead>
          <tr><th>Ký tự</th><th>Thập phân</th><th>HEX</th><th>Chuỗi nhị phân 8-bit</th><th>Chuẩn</th></tr>
        </thead>
        <tbody>
          ${rows.map((r) => `
            <tr>
              <td><strong><code>${maHoaHTML(r.ch)}</code></strong></td>
              <td><code>${maHoaHTML(String(r.dec))}</code></td>
              <td><code>${maHoaHTML(r.hex)}</code></td>
              <td><code class="ascii-bit-code">${maHoaHTML(r.bin)}</code></td>
              <td>${maHoaHTML(r.note)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
    <p class="hint-text" style="margin-top:8px;">Tổng cộng: <strong>${allBins.length} Byte</strong> = <strong>${allBins.length * 8} bit</strong>.</p>
  `;
}

function giaiMaNhiPhanSangAscii() {
  const txtEl = document.getElementById("asciiTextInput");
  const binEl = document.getElementById("asciiBinInput");
  const errEl = document.getElementById("loiAscii");
  const tableWrap = document.getElementById("asciiResultTableWrap");
  if (!binEl || !tableWrap) return;

  const raw = (binEl.value || "").trim();
  if (!raw) {
    if (errEl) errEl.hidden = true;
    if (txtEl) txtEl.value = "";
    tableWrap.innerHTML = `<p class="hint-text">Nhập dãy bit 8-bit (cách nhau bởi dấu cách) để giải mã về chữ.</p>`;
    return;
  }

  const compact = raw.replace(/\s+/g, "");
  if (/[^01]/.test(compact)) {
    if (errEl) {
      errEl.textContent = "Dãy nhị phân chỉ được chứa ký tự 0, 1 và dấu cách.";
      errEl.hidden = false;
    }
    return;
  }

  const chunks = raw.includes(" ")
    ? raw.split(/\s+/).filter(Boolean)
    : (compact.match(/.{1,8}/g) || []);
  if (chunks.some((c) => c.length !== 8)) {
    if (errEl) {
      errEl.textContent = "Mỗi nhóm nhị phân phải đủ đúng 8 bit (ví dụ: 01010100 01001001).";
      errEl.hidden = false;
    }
    return;
  }

  if (errEl) errEl.hidden = true;
  const bytes = chunks.map((c) => parseInt(c, 2));
  let decoded = "";
  try {
    decoded = new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(bytes));
  } catch (_) {
    decoded = bytes.map((b) => String.fromCharCode(b)).join("");
  }
  if (txtEl) txtEl.value = decoded;

  tableWrap.innerHTML = `
    <div class="results-table-wrap">
      <table class="results-table steps-table">
        <thead>
          <tr><th>Nhóm 8-bit</th><th>Thập phân</th><th>HEX</th><th>Ký tự (ASCII / UTF-8)</th></tr>
        </thead>
        <tbody>
          ${chunks.map((c, idx) => {
            const b = bytes[idx];
            const ch = b === 32 ? "(dấu cách)" : (b >= 33 && b <= 126 ? String.fromCharCode(b) : `(byte ${b})`);
            return `
              <tr>
                <td><code class="ascii-bit-code">${c}</code></td>
                <td><code>${b}</code></td>
                <td><code>${b.toString(16).toUpperCase().padStart(2, "0")}</code></td>
                <td><strong><code>${maHoaHTML(ch)}</code></strong></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
    <p class="hint-text" style="margin-top:8px;">👉 Kết quả giải mã: <strong><code>${maHoaHTML(decoded)}</code></strong> (${chunks.length} Byte = ${chunks.length * 8} bit).</p>
  `;
}

function datViDuAscii(str) {
  const txtEl = document.getElementById("asciiTextInput");
  if (txtEl) {
    txtEl.value = str;
    maHoaAsciiSangNhiPhan();
  }
}

// --- 1D. GIẢI BÀI TOÁN DUNG LƯỢNG LƯU TRỮ (TIN HỌC 6) ---
function giaiBaiToanLuuTru() {
  const devVal = Number(document.getElementById("calcDevVal")?.value);
  const devUnit = document.getElementById("calcDevUnit")?.value || "GB";
  const fileVal = Number(document.getElementById("calcFileVal")?.value);
  const fileUnit = document.getElementById("calcFileUnit")?.value || "MB";
  const factor = Number(document.getElementById("calcStandard")?.value || 1024);
  const box = document.getElementById("calcSolutionBox");
  if (!box) return;

  if (!Number.isFinite(devVal) || devVal <= 0 || !Number.isFinite(fileVal) || fileVal <= 0) {
    box.innerHTML = `<p class="inline-status error">Vui lòng nhập dung lượng thiết bị và kích thước 1 tệp lớn hơn 0.</p>`;
    return;
  }

  const order = { B: 0, KB: 1, MB: 2, GB: 3, TB: 4 };
  const devBytes = devVal * (factor ** order[devUnit]);
  const fileBytes = fileVal * (factor ** order[fileUnit]);
  const devInFileUnit = devBytes / (factor ** order[fileUnit]);
  const exactCount = devBytes / fileBytes;
  const maxFiles = Math.floor(exactCount + 1e-12);
  const remainderBytes = Math.max(0, devBytes - maxFiles * fileBytes);
  const remainderInFileUnit = remainderBytes / (factor ** order[fileUnit]);

  const diffPow = order[devUnit] - order[fileUnit];
  let step1Formula = "";
  if (diffPow > 0) {
    const mult = Array.from({ length: diffPow }, () => String(factor)).join(" × ");
    step1Formula = `${dinhDangSoLuuTru(devVal)} ${devUnit} = ${dinhDangSoLuuTru(devVal)} × ${mult} = <strong>${dinhDangSoLuuTru(devInFileUnit)} ${fileUnit}</strong>`;
  } else if (diffPow === 0) {
    step1Formula = `Hai giá trị đã cùng đơn vị <strong>${fileUnit}</strong>: ${dinhDangSoLuuTru(devVal)} ${devUnit}.`;
  } else {
    const div = Array.from({ length: -diffPow }, () => String(factor)).join(" × ");
    step1Formula = `${dinhDangSoLuuTru(devVal)} ${devUnit} = ${dinhDangSoLuuTru(devVal)} ÷ (${div}) = <strong>${dinhDangSoLuuTru(devInFileUnit)} ${fileUnit}</strong>`;
  }

  box.innerHTML = `
    <div class="tool-grade-banner is-pass" style="margin-bottom:10px;">
      ✅ Kết quả: Thiết bị <strong>${dinhDangSoLuuTru(devVal)} ${devUnit}</strong> chứa được tối đa <strong>${maxFiles.toLocaleString("vi-VN")} tệp</strong> (${dinhDangSoLuuTru(fileVal)} ${fileUnit}/tệp).
    </div>
    <div class="explain-step">
      <h4>📝 Lời giải từng bước (chuẩn Tin học 6 — quy ước 1 bậc = ${factor})</h4>
      <p><strong>Bước 1 — Đổi về cùng đơn vị (${fileUnit}):</strong><br>${step1Formula}.</p>
      <p><strong>Bước 2 — Tính số lượng tệp tối đa:</strong><br>
        Số tệp = ⌊${dinhDangSoLuuTru(devInFileUnit)} ÷ ${dinhDangSoLuuTru(fileVal)}⌋ = ⌊${dinhDangSoLuuTru(exactCount)}⌋ = <strong>${maxFiles.toLocaleString("vi-VN")} tệp</strong>.
      </p>
      <p><strong>Bước 3 — Kết luận:</strong><br>
        Thiết bị có thể lưu trữ tối đa <strong>${maxFiles.toLocaleString("vi-VN")} tệp</strong>${remainderInFileUnit > 1e-6 ? ` (còn dư khoảng <strong>${dinhDangSoLuuTru(remainderInFileUnit)} ${fileUnit}</strong> chưa đủ chứa thêm 1 tệp).` : " (vừa khít, không còn dung lượng dư)."}
      </p>
    </div>
  `;
}

function datViDuBaiToanLuuTru(dVal, dUnit, fVal, fUnit, std = 1024) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
  set("calcDevVal", dVal);
  set("calcDevUnit", dUnit);
  set("calcFileVal", fVal);
  set("calcFileUnit", fUnit);
  set("calcStandard", std);
  giaiBaiToanLuuTru();
}

// --- 2. SÂN CHƠI PYTHON & HTML/CSS ---
const PYTHON_PRESETS = {
  hello: {
    code: `# Nhập tên và tuổi từ ô "Dữ liệu đầu vào" bên dưới
ten = input("Nhập tên của bạn: ")
tuoi = int(input("Nhập tuổi: "))
print(f"Xin chào {ten}! Năm nay bạn {tuoi} tuổi.")
print("Tổng các số từ 1 đến tuổi của bạn là:", sum(range(1, tuoi + 1)))`,
    stdin: "Minh\n12"
  },
  loop: {
    code: `# In bảng cửu chương số n
n = int(input("Bạn muốn xem bảng cửu chương mấy? "))
print(f"--- BẢNG CỬU CHƯƠNG {n} ---")
for i in range(1, 11):
    print(f"{n} x {i:2} = {n * i}")`,
    stdin: "7"
  },
  prime: {
    code: `def la_so_nguyen_to(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True

ds = [k for k in range(1, 51) if la_so_nguyen_to(k)]
print("Các số nguyên tố từ 1 đến 50:")
print(ds)`,
    stdin: ""
  },
  list: {
    code: `diem = [8.5, 9.0, 7.25, 10.0, 8.75]
print("Danh sách điểm:", diem)
print("Điểm cao nhất:", max(diem))
print("Điểm trung bình:", round(sum(diem) / len(diem), 2))
print("Sắp xếp giảm dần:", sorted(diem, reverse=True))`,
    stdin: ""
  }
};

const HTML_PRESETS = {
  profile: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; background: #f0f9ff; padding: 20px; }
    .card { max-width: 420px; margin: auto; background: #fff; padding: 20px; border-radius: 14px; box-shadow: 0 8px 20px rgba(0,0,0,0.08); }
    h2 { color: #1d4ed8; margin-top: 0; }
    .tag { display: inline-block; background: #dbeafe; color: #1e40af; padding: 4px 10px; border-radius: 99px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="card">
    <span class="tag">Tin học THCS / THPT</span>
    <h2>Xin chào! Mình là học sinh lớp 8A</h2>
    <p>Sở thích của mình là lập trình <b>Python</b> và thiết kế web với <b>HTML/CSS</b>.</p>
  </div>
</body>
</html>`,
  schedule: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 16px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: center; }
    th { background: #2563eb; color: white; }
    tr:nth-child(even) { background: #f8fafc; }
  </style>
</head>
<body>
  <h3>Thời khóa biểu buổi sáng</h3>
  <table>
    <tr><th>Tiết</th><th>Thứ Hai</th><th>Thứ Ba</th><th>Thứ Tư</th></tr>
    <tr><td>1</td><td>Chào cờ</td><td>Toán</td><td>Tin học</td></tr>
    <tr><td>2</td><td>Ngữ văn</td><td>Tiếng Anh</td><td>Khoa học tự nhiên</td></tr>
  </table>
</body>
</html>`,
  flexbox: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: sans-serif; margin: 0; padding: 16px; background: #f8fafc; }
    .grid { display: flex; gap: 12px; flex-wrap: wrap; }
    .box { flex: 1 1 150px; background: linear-gradient(135deg, #2563eb, #0ea5e9); color: white; padding: 18px; border-radius: 12px; }
  </style>
</head>
<body>
  <div class="grid">
    <div class="box"><h4>HTML</h4><p>Xây dựng cấu trúc trang web</p></div>
    <div class="box"><h4>CSS</h4><p>Trang trí màu sắc &amp; bố cục</p></div>
    <div class="box"><h4>Python</h4><p>Tư duy thuật toán &amp; xử lý dữ liệu</p></div>
  </div>
</body>
</html>`
};

let pyodideInstancePromise = null;

function napMauPython(key) {
  const preset = PYTHON_PRESETS[key] || PYTHON_PRESETS.hello;
  const codeEl = document.getElementById("pythonCodeInput");
  const stdinEl = document.getElementById("pythonStdinInput");
  if (codeEl) {
    codeEl.value = preset.code;
    codeEl.dataset.lastPreset = `preset-${key || "hello"}`;
  }
  if (stdinEl) stdinEl.value = preset.stdin;
}

function napMauHtml(key) {
  const codeEl = document.getElementById("htmlCodeInput");
  if (codeEl) codeEl.value = HTML_PRESETS[key] || HTML_PRESETS.profile;
  chayCodeHtml();
}

function taiScriptBenNgoai(src) {
  return new Promise((resolve, reject) => {
    if (typeof window.loadPyodide === "function") {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", () => reject(new Error("Không tải được Pyodide CDN")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Không tải được trình chạy Python từ CDN (cần kết nối Internet)."));
    document.head.appendChild(script);
  });
}

async function layPyodide() {
  if (pyodideInstancePromise) return pyodideInstancePromise;
  const statusEl = document.getElementById("pythonStatus");
  pyodideInstancePromise = (async () => {
    if (statusEl) {
      statusEl.classList.remove("error");
      statusEl.textContent = "Đang tải trình chạy Python (lần đầu mất khoảng 5–15 giây)...";
    }
    await taiScriptBenNgoai("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
    const pyodide = await window.loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
    });
    if (statusEl) statusEl.textContent = "Đã sẵn sàng chạy Python 3 trên trình duyệt!";
    return pyodide;
  })().catch((err) => {
    pyodideInstancePromise = null;
    throw err;
  });
  return pyodideInstancePromise;
}

function goiYLoiPython(errText) {
  if (/SyntaxError/.test(errText)) return "Gợi ý: Kiểm tra dấu ngoặc (), dấu hai chấm (:), hoặc dấu nháy '\" bị thiếu.";
  if (/IndentationError/.test(errText)) return "Gợi ý: Kiểm tra lại khoảng trắng thụt lề đầu dòng (nên dùng 4 dấu cách).";
  if (/NameError/.test(errText)) return "Gợi ý: Biến hoặc tên hàm chưa được khai báo hoặc bị gõ sai chính tả.";
  if (/TypeError/.test(errText)) return "Gợi ý: Đang cộng/so sánh khác kiểu dữ liệu (ví dụ chữ với số — hãy dùng int() hoặc str()).";
  if (/ValueError/.test(errText)) return "Gợi ý: Dữ liệu chuyển đổi không đúng định dạng (ví dụ int() gặp chuỗi chữ).";
  if (/ZeroDivisionError/.test(errText)) return "Gợi ý: Đang thực hiện phép chia cho 0.";
  if (/IndexError/.test(errText)) return "Gợi ý: Đang truy cập vị trí vượt ngoài độ dài của danh sách hoặc chuỗi.";
  if (/EOFError/.test(errText)) return "Gợi ý: Chương trình gọi input() nhưng thiếu dữ liệu ở ô Dữ liệu đầu vào.";
  return "";
}

function phanTichLoiPython(rawErr) {
  const full = String(rawErr || "").trim();
  const lines = full.split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean);
  const shortLine = (lines[lines.length - 1] || full).trim();
  const m = shortLine.match(/^([A-Za-z_][A-Za-z0-9_]*Error)\b/) || full.match(/([A-Za-z_][A-Za-z0-9_]*Error)\b/);
  const type = m ? m[1] : "";
  const labelMap = {
    SyntaxError: "Lỗi cú pháp (SyntaxError)",
    IndentationError: "Lỗi thụt lề (IndentationError)",
    NameError: "Lỗi tên biến/hàm (NameError)",
    TypeError: "Lỗi kiểu dữ liệu (TypeError)",
    ValueError: "Lỗi giá trị (ValueError)",
    ZeroDivisionError: "Lỗi chia cho 0 (ZeroDivisionError)",
    IndexError: "Lỗi chỉ số mảng (IndexError)",
    EOFError: "Thiếu dữ liệu input (EOFError)"
  };
  const label = type ? (labelMap[type] || `Lỗi chạy (${type})`) : "Lỗi chạy chương trình";
  return { type, label, shortLine, full };
}

async function chayCodePython() {
  const code = document.getElementById("pythonCodeInput")?.value || "";
  const stdinRaw = document.getElementById("pythonStdinInput")?.value || "";
  const outEl = document.getElementById("pythonOutput");
  const statusEl = document.getElementById("pythonStatus");
  const btn = document.getElementById("btnRunPython");
  if (!outEl) return;

  if (!code.trim()) {
    outEl.textContent = "(Chưa có mã Python để chạy)";
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = "Đang chạy...";
  }
  try {
    const pyodide = await layPyodide();
    const lines = stdinRaw ? stdinRaw.replace(/\r\n/g, "\n").split("\n") : [];
    let lineIdx = 0;
    const outputChunks = [];
    pyodide.setStdout({ batched: (msg) => outputChunks.push(msg) });
    pyodide.setStderr({ batched: (msg) => outputChunks.push(`[Lỗi] ${msg}`) });

    window.__tdPromptInput = (promptText) => {
      if (lineIdx < lines.length) {
        const val = lines[lineIdx];
        lineIdx += 1;
        outputChunks.push(`${promptText || ""}${val}`);
        return val;
      }
      const typed = window.prompt(promptText ? String(promptText) : "Nhập dữ liệu cho input():", "");
      if (typed === null) throw new Error("Học sinh đã hủy nhập input().");
      outputChunks.push(`${promptText || ""}${typed}`);
      return typed;
    };

    pyodide.globals.set("__td_user_code", code);
    await pyodide.runPythonAsync(`
import builtins, js
def _td_input(prompt=""):
    return js.__tdPromptInput(prompt)
builtins.input = _td_input
exec(compile(__td_user_code, "<bai_thuc_hanh.py>", "exec"), {})
`);
    outEl.classList.remove("has-error");
    outEl.textContent = outputChunks.length ? outputChunks.join("\n") : "(Chương trình chạy xong, không có nội dung in ra bằng print)";
    if (statusEl) {
      statusEl.classList.remove("error");
      statusEl.classList.add("success");
      statusEl.textContent = "Đã chạy xong chương trình Python.";
    }
  } catch (err) {
    const errMsg = String(err && err.message ? err.message : err);
    const hint = goiYLoiPython(errMsg);
    outEl.classList.add("has-error");
    outEl.textContent = `${errMsg}${hint ? `\n\n💡 ${hint}` : ""}`;
    if (statusEl) {
      statusEl.classList.remove("success");
      statusEl.classList.add("error");
      statusEl.textContent = "Chương trình gặp lỗi khi chạy. Xem chi tiết ở khung kết quả.";
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "▶ Chạy Python";
    }
  }
}

function xoaOutputPython() {
  const outEl = document.getElementById("pythonOutput");
  const statusEl = document.getElementById("pythonStatus");
  if (outEl) {
    outEl.classList.remove("has-error");
    outEl.textContent = '(Bấm "▶ Chạy Python" để xem kết quả tại đây)';
  }
  if (statusEl) {
    statusEl.classList.remove("error", "success");
    statusEl.textContent = "Sẵn sàng.";
  }
}

let htmlPreviewDebounceTimer = null;

function chayCodeHtml(immediate = true) {
  if (htmlPreviewDebounceTimer) {
    clearTimeout(htmlPreviewDebounceTimer);
    htmlPreviewDebounceTimer = null;
  }
  const render = () => {
    const code = document.getElementById("htmlCodeInput")?.value || "";
    const frame = document.getElementById("htmlPreviewFrame");
    if (!frame) return;
    const newFrame = document.createElement("iframe");
    newFrame.id = "htmlPreviewFrame";
    newFrame.className = frame.className;
    newFrame.title = frame.title || "Kết quả HTML/CSS";
    newFrame.setAttribute("sandbox", "allow-scripts");
    newFrame.srcdoc = code;
    frame.replaceWith(newFrame);
  };
  if (immediate) {
    render();
  } else {
    htmlPreviewDebounceTimer = setTimeout(() => {
      htmlPreviewDebounceTimer = null;
      render();
    }, 180);
  }
}

function taiFileCode(lang) {
  const isPy = lang === "python";
  const content = document.getElementById(isPy ? "pythonCodeInput" : "htmlCodeInput")?.value || "";
  const blob = new Blob([content], { type: isPy ? "text/x-python;charset=utf-8" : "text/html;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = isPy ? "bai_thuc_hanh.py" : "trang_web_thuc_hanh.html";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 300);
}

// Hỗ trợ phím Tab thụt lề 4 dấu cách trong trình soạn code
document.addEventListener("keydown", (event) => {
  const target = event.target;
  if (!target || !target.classList || !target.classList.contains("code-editor-textarea")) return;
  if (event.key === "Tab") {
    event.preventDefault();
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const val = target.value;
    target.value = `${val.slice(0, start)}    ${val.slice(end)}`;
    target.selectionStart = target.selectionEnd = start + 4;
  }
});

// Khởi tạo giá trị mặc định
capNhatHeDemTu(10);
capNhatDonViLuuTru();
napMauPython("hello");
napMauHtml("profile");

// ==========================================================================
// TIỆN ÍCH CHUNG CHO BÀI TẬP THỰC HÀNH (THƯỞNG XP, LINK GIAO BÀI, TỰ CHẤM)
// ==========================================================================
const KHOA_THU_THACH_CONG_CU = "hocTapToolChallengesDoneV1";

function docThuThachCongCuDaXong() {
  try {
    const raw = localStorage.getItem(KHOA_THU_THACH_CONG_CU);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((k) => typeof k === "string" && k.trim())) : new Set();
  } catch (_) {
    return new Set();
  }
}

function daHoanThanhThuThachCongCu(challengeKey) {
  return docThuThachCongCuDaXong().has(String(challengeKey || ""));
}

function hienThongBaoCongCu(message) {
  let toast = document.getElementById("toolChallengeToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toolChallengeToast";
    toast.className = "passport-reward-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<strong class="passport-toast-main">${maHoaHTML(String(message || ""))}</strong>`;
  toast.classList.add("is-visible");
  clearTimeout(window.__toolToastTimer);
  window.__toolToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3400);
}

function congThuongBaiThucHanh(challengeKey, xp = 25, reason = "Hoàn thành bài thực hành") {
  const key = String(challengeKey || "").trim();
  if (!key) return { awarded: false, alreadyDone: false };
  const doneSet = docThuThachCongCuDaXong();
  if (doneSet.has(key)) {
    return { awarded: false, alreadyDone: true };
  }
  doneSet.add(key);
  try {
    localStorage.setItem(KHOA_THU_THACH_CONG_CU, JSON.stringify(Array.from(doneSet)));
  } catch (_) {}
  if (typeof window.congThuongHocTap === "function") {
    window.congThuongHocTap({ xp, reason });
  } else {
    hienThongBaoCongCu(`+${xp} XP · ${reason}`);
  }
  capNhatNhanHoanThanhDropdownPython();
  capNhatNhanHoanThanhDropdownHtml();
  if (typeof window.capNhatNhanHoanThanhDropdownSql === "function") {
    window.capNhatNhanHoanThanhDropdownSql();
  }
  return { awarded: true, alreadyDone: false };
}

function saoChepLinkGiaoBaiCongCu(tabKey, challengeId) {
  const url = `${location.origin}/cong-cu.html?tab=${encodeURIComponent(String(tabKey || ""))}&challenge=${encodeURIComponent(String(challengeId || ""))}`;
  const notify = () => hienThongBaoCongCu("Đã sao chép link giao bài!");
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(url).then(notify).catch(() => {
      window.prompt("Sao chép link giao bài bên dưới:", url);
    });
  } else {
    const tmp = document.createElement("input");
    tmp.value = url;
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand("copy");
      notify();
    } catch (_) {
      window.prompt("Sao chép link giao bài bên dưới:", url);
    }
    tmp.remove();
  }
  return url;
}

window.congThuongBaiThucHanh = congThuongBaiThucHanh;
window.saoChepLinkGiaoBaiCongCu = saoChepLinkGiaoBaiCongCu;
window.daHoanThanhThuThachCongCu = daHoanThanhThuThachCongCu;

/* --- 6 BÀI TẬP PYTHON TỰ CHẤM (TIN HỌC 10–11) --- */
const pythonSolutionViewedIds = new Set();

const PYTHON_CHALLENGES = [
  {
    id: "1",
    title: "1. Kiểm tra chẵn / lẻ",
    desc: "Đọc một số nguyên n từ input(). In ra CHAN nếu n chia hết cho 2, ngược lại in ra LE.",
    exampleIn: "4",
    exampleOut: "CHAN",
    starter: `n = int(input())\n# Viết lệnh kiểm tra chẵn/lẻ và in CHAN hoặc LE tại đây\n`,
    solution: `n = int(input())\nif n % 2 == 0:\n    print("CHAN")\nelse:\n    print("LE")`,
    tests: [
      { input: "4", expected: "CHAN" },
      { input: "7", expected: "LE" },
      { input: "0", expected: "CHAN" },
      { input: "-3", expected: "LE" }
    ]
  },
  {
    id: "2",
    title: "2. Tìm số lớn nhất trong 3 số",
    desc: "Đọc 3 số nguyên a, b, c trên 3 dòng riêng biệt bằng input(). In ra số lớn nhất.",
    exampleIn: "5\n12\n9",
    exampleOut: "12",
    starter: `a = int(input())\nb = int(input())\nc = int(input())\n# Viết lệnh tìm và in số lớn nhất tại đây\n`,
    solution: `a = int(input())\nb = int(input())\nc = int(input())\nprint(max(a, b, c))`,
    tests: [
      { input: "5\n12\n9", expected: "12" },
      { input: "100\n45\n80", expected: "100" },
      { input: "-5\n-2\n-10", expected: "-2" },
      { input: "7\n7\n7", expected: "7" }
    ]
  },
  {
    id: "3",
    title: "3. Tính tổng 1..N",
    desc: "Đọc số nguyên dương N từ input(). Tính và in ra tổng S = 1 + 2 + ... + N.",
    exampleIn: "5",
    exampleOut: "15",
    starter: `n = int(input())\n# Viết lệnh tính tổng 1 + 2 + ... + n và in kết quả tại đây\n`,
    solution: `n = int(input())\ntong = 0\nfor i in range(1, n + 1):\n    tong += i\nprint(tong)`,
    tests: [
      { input: "5", expected: "15" },
      { input: "10", expected: "55" },
      { input: "1", expected: "1" },
      { input: "100", expected: "5050" }
    ]
  },
  {
    id: "4",
    title: "4. Kiểm tra số nguyên tố",
    desc: "Đọc số nguyên n từ input(). In ra YES nếu n là số nguyên tố, ngược lại in ra NO.",
    exampleIn: "7",
    exampleOut: "YES",
    starter: `n = int(input())\n# Viết lệnh kiểm tra số nguyên tố và in YES hoặc NO tại đây\n`,
    solution: `n = int(input())\ndef la_snt(x):\n    if x < 2:\n        return False\n    for i in range(2, int(x ** 0.5) + 1):\n        if x % i == 0:\n            return False\n    return True\n\nprint("YES" if la_snt(n) else "NO")`,
    tests: [
      { input: "7", expected: "YES" },
      { input: "1", expected: "NO" },
      { input: "9", expected: "NO" },
      { input: "2", expected: "YES" }
    ]
  },
  {
    id: "5",
    title: "5. Đếm số nguyên âm trong chuỗi",
    desc: "Đọc 1 chuỗi ký tự s từ input(). Đếm và in ra số lượng nguyên âm (a, e, i, o, u — không phân biệt hoa thường).",
    exampleIn: "Hello World",
    exampleOut: "3",
    starter: `s = input()\n# Viết lệnh đếm các nguyên âm (a, e, i, o, u) và in kết quả tại đây\n`,
    solution: `s = input().lower()\ndem = sum(1 for ch in s if ch in "aeiou")\nprint(dem)`,
    tests: [
      { input: "Hello World", expected: "3" },
      { input: "Python", expected: "1" },
      { input: "AEIOU", expected: "5" }
    ]
  },
  {
    id: "6",
    title: "6. Sắp xếp dãy số tăng dần",
    desc: "Đọc 1 dòng gồm các số nguyên cách nhau bởi dấu cách. In ra dãy số đã sắp xếp tăng dần, cách nhau 1 dấu cách.",
    exampleIn: "5 2 8 1",
    exampleOut: "1 2 5 8",
    starter: `arr = list(map(int, input().split()))\n# Viết lệnh sắp xếp tăng dần và in các số cách nhau 1 dấu cách tại đây\n`,
    solution: `arr = list(map(int, input().split()))\narr.sort()\nprint(" ".join(map(str, arr)))`,
    tests: [
      { input: "5 2 8 1", expected: "1 2 5 8" },
      { input: "-3 10 0 4", expected: "-3 0 4 10" },
      { input: "7", expected: "7" }
    ]
  }
];

function capNhatNhanHoanThanhDropdownPython() {
  const sel = document.getElementById("pythonChallengeSelect");
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = `<option value="">-- Chế độ tự do (không chấm) --</option>` + PYTHON_CHALLENGES.map((ch) => {
    const done = daHoanThanhThuThachCongCu(`py-${ch.id}`);
    return `<option value="${ch.id}">${done ? "✅ " : ""}${maHoaHTML(ch.title)}</option>`;
  }).join("");
  if (cur) sel.value = cur;
}

function dongBoDropdownBaiMauPython(dangLamBaiTap) {
  const group = document.getElementById("pythonPresetGroup");
  const presetSel = document.getElementById("pythonPresetSelect");
  if (group) group.hidden = Boolean(dangLamBaiTap);
  if (!presetSel) return;
  let placeholderOpt = presetSel.querySelector('option[data-challenge-placeholder="1"]');
  if (dangLamBaiTap) {
    if (!placeholderOpt) {
      placeholderOpt = document.createElement("option");
      placeholderOpt.value = "";
      placeholderOpt.dataset.challengePlaceholder = "1";
      placeholderOpt.textContent = "-- Đang làm bài tập tự chấm --";
      placeholderOpt.hidden = true;
      presetSel.insertBefore(placeholderOpt, presetSel.firstChild);
    }
    presetSel.value = "";
  } else {
    if (placeholderOpt) placeholderOpt.remove();
    if (!presetSel.value) presetSel.value = "hello";
  }
}

function chonBaiTapPython(id) {
  const ch = PYTHON_CHALLENGES.find((c) => c.id === String(id || ""));
  const descEl = document.getElementById("pythonChallengeDesc");
  const gradeBtn = document.getElementById("btnGradePython");
  const copyBtn = document.getElementById("btnCopyPythonLink");
  const solBtn = document.getElementById("btnShowPythonSolution");
  const resultWrap = document.getElementById("pythonTestResultWrap");

  if (!ch) {
    if (descEl) descEl.hidden = true;
    if (gradeBtn) gradeBtn.hidden = true;
    if (copyBtn) copyBtn.hidden = true;
    if (solBtn) solBtn.hidden = true;
    if (resultWrap) resultWrap.hidden = true;
    dongBoDropdownBaiMauPython(false);
    const codeEl = document.getElementById("pythonCodeInput");
    if (codeEl && /^[0-9]+$/.test(codeEl.dataset.lastPreset || "")) {
      codeEl.dataset.lastPreset = "";
    }
    return;
  }

  dongBoDropdownBaiMauPython(true);
  if (descEl) {
    descEl.hidden = false;
    const viewedNote = pythonSolutionViewedIds.has(ch.id)
      ? `<p class="hint-text" style="margin:6px 0 0;">ℹ️ Em đã xem lời giải mẫu của bài này trong phiên hiện tại nên sẽ không cộng thưởng XP tự làm.</p>`
      : "";
    descEl.innerHTML = `
      <p><strong>Đề bài:</strong> ${maHoaHTML(ch.desc)}</p>
      <div class="tool-example-pair">
        <div><span>Ví dụ Input:</span><pre>${maHoaHTML(ch.exampleIn)}</pre></div>
        <div><span>Ví dụ Output:</span><pre>${maHoaHTML(ch.exampleOut)}</pre></div>
      </div>
      ${viewedNote}
    `;
  }
  if (gradeBtn) gradeBtn.hidden = false;
  if (copyBtn) copyBtn.hidden = false;
  if (solBtn) solBtn.hidden = false;
  if (resultWrap) {
    resultWrap.hidden = true;
    resultWrap.innerHTML = "";
  }
  const codeEl = document.getElementById("pythonCodeInput");
  const stdinEl = document.getElementById("pythonStdinInput");
  if (codeEl && (!codeEl.value.trim() || codeEl.dataset.lastPreset !== ch.id)) {
    codeEl.value = ch.starter;
    codeEl.dataset.lastPreset = ch.id;
  }
  if (stdinEl) stdinEl.value = ch.exampleIn;
}

function xemLoiGiaiMauPython() {
  const id = document.getElementById("pythonChallengeSelect")?.value || "";
  const ch = PYTHON_CHALLENGES.find((c) => c.id === id);
  if (!ch || !ch.solution) return;
  const ok = window.confirm(
    `Bạn có chắc muốn xem và điền lời giải mẫu cho "${ch.title}"?\n(Nếu xem lời giải mẫu trong phiên này, bài này sẽ không cộng thưởng XP tự làm.)`
  );
  if (!ok) return;
  pythonSolutionViewedIds.add(ch.id);
  const codeEl = document.getElementById("pythonCodeInput");
  if (codeEl) {
    codeEl.value = ch.solution;
    codeEl.dataset.lastPreset = ch.id;
  }
  const statusEl = document.getElementById("pythonStatus");
  if (statusEl) {
    statusEl.classList.remove("error", "success");
    statusEl.textContent = "Đã điền lời giải mẫu (không cộng thưởng XP tự làm cho bài này trong phiên hiện tại).";
  }
  const descEl = document.getElementById("pythonChallengeDesc");
  if (descEl && !descEl.hidden && !descEl.textContent.includes("không cộng thưởng XP")) {
    const note = document.createElement("p");
    note.className = "hint-text";
    note.style.margin = "6px 0 0";
    note.textContent = "ℹ️ Em đã xem lời giải mẫu của bài này trong phiên hiện tại nên sẽ không cộng thưởng XP tự làm.";
    descEl.appendChild(note);
  }
}

function copyLinkBaiTapPython() {
  const id = document.getElementById("pythonChallengeSelect")?.value || "";
  if (!id) return;
  saoChepLinkGiaoBaiCongCu("playground", `py-${id}`);
}

async function chamTestCasePython() {
  const id = document.getElementById("pythonChallengeSelect")?.value || "";
  const ch = PYTHON_CHALLENGES.find((c) => c.id === id);
  const code = document.getElementById("pythonCodeInput")?.value || "";
  const resultWrap = document.getElementById("pythonTestResultWrap");
  const outEl = document.getElementById("pythonOutput");
  const statusEl = document.getElementById("pythonStatus");
  const btn = document.getElementById("btnGradePython");
  if (!ch || !resultWrap) return;
  if (!code.trim()) {
    resultWrap.hidden = false;
    resultWrap.innerHTML = `<p class="tool-grade-banner is-fail">⚠️ Chưa có mã Python để chấm.</p>`;
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = "⏳ Đang chấm...";
  }
  if (outEl) {
    outEl.classList.remove("has-error");
    outEl.textContent = `⏳ Đang chấm ${ch.tests.length} Test Case...`;
  }
  if (statusEl) {
    statusEl.classList.remove("error", "success");
    statusEl.textContent = `Đang chấm ${ch.tests.length} Test Case trên Pyodide...`;
  }
  resultWrap.hidden = false;
  resultWrap.innerHTML = `<p class="hint-text">⏳ Đang chạy ${ch.tests.length} Test Case trên Pyodide...</p>`;

  try {
    const pyodide = await layPyodide();
    let passed = 0;
    let firstError = null;
    const rows = [];

    for (let i = 0; i < ch.tests.length; i += 1) {
      const tc = ch.tests[i];
      const inLines = tc.input ? tc.input.replace(/\r\n/g, "\n").split("\n") : [];
      let lineIdx = 0;
      const outChunks = [];
      pyodide.setStdout({ batched: (msg) => outChunks.push(msg) });
      pyodide.setStderr({ batched: (msg) => outChunks.push(`[Lỗi] ${msg}`) });

      // Không echo lời nhắc input() vào stdout khi chấm Test Case
      window.__tdPromptInput = () => {
        if (lineIdx < inLines.length) {
          const v = inLines[lineIdx];
          lineIdx += 1;
          return v;
        }
        throw new Error("EOFError: Thiếu dữ liệu input.");
      };

      let actual = "";
      let errInfo = null;
      try {
        pyodide.globals.set("__td_user_code", code);
        await pyodide.runPythonAsync(`
import builtins, js
def _td_input(prompt=""):
    return js.__tdPromptInput(prompt)
builtins.input = _td_input
exec(compile(__td_user_code, "<bai_cham.py>", "exec"), {})
`);
        actual = outChunks.join("\n").replace(/\r\n/g, "\n").trim();
      } catch (runErr) {
        errInfo = phanTichLoiPython(runErr && runErr.message ? runErr.message : runErr);
        if (!firstError) firstError = errInfo;
        actual = errInfo.label;
      }
      const normActual = actual.split("\n").map((l) => l.trim()).join("\n").trim();
      const normExp = tc.expected.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).join("\n").trim();
      const ok = !errInfo && normActual === normExp;
      if (ok) passed += 1;
      rows.push({ idx: i + 1, input: tc.input, expected: normExp, actual: normActual, ok });
    }

    const allPass = passed === ch.tests.length;
    let rewardMsg = "";
    if (allPass) {
      if (pythonSolutionViewedIds.has(ch.id)) {
        rewardMsg = " · (Đã xem lời giải mẫu trong phiên này — không cộng thưởng XP tự làm)";
      } else {
        const rw = congThuongBaiThucHanh(`py-${ch.id}`, 30, `Hoàn thành bài tập Python: ${ch.title}`);
        rewardMsg = rw.awarded ? " · 🎉 Đã cộng +30 XP vào Hồ sơ Học sinh!" : " · (Bài này đã nhận thưởng XP trước đó)";
      }
    }

    if (outEl) {
      if (firstError) {
        const hint = goiYLoiPython(firstError.full || firstError.shortLine);
        outEl.classList.add("has-error");
        outEl.textContent = `${firstError.shortLine}${hint ? `\n\n💡 ${hint}` : ""}`;
      } else {
        outEl.classList.remove("has-error");
        outEl.textContent = allPass
          ? `✅ Đã chấm xong: Pass ${passed}/${ch.tests.length} Test Case.`
          : `📊 Đã chấm xong: Pass ${passed}/${ch.tests.length} Test Case. Hãy kiểm tra bảng kết quả bên trên để sửa lại code.`;
      }
    }

    resultWrap.innerHTML = `
      <p class="tool-grade-banner ${allPass ? "is-pass" : "is-fail"}">
        ${allPass ? `✅ Xuất sắc! Pass ${passed}/${ch.tests.length} Test Case${rewardMsg}` : `❌ Đạt ${passed}/${ch.tests.length} Test Case — Kiểm tra lại các dòng bên dưới.`}
      </p>
      <div class="results-table-wrap">
        <table class="results-table steps-table">
          <thead>
            <tr><th>Test</th><th>Input</th><th>Kết quả mong đợi</th><th>Kết quả của em</th><th>Trạng thái</th></tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                <td>#${r.idx}</td>
                <td><code>${maHoaHTML(r.input.replace(/\n/g, " ↵ "))}</code></td>
                <td><code>${maHoaHTML(r.expected)}</code></td>
                <td><code>${maHoaHTML(r.actual || "(trống)")}</code></td>
                <td><strong>${r.ok ? "✅ Pass" : "❌ Fail"}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
    if (statusEl) {
      statusEl.classList.toggle("error", Boolean(firstError) || !allPass);
      statusEl.classList.toggle("success", allPass && !firstError);
      statusEl.textContent = firstError
        ? `Gặp ${firstError.label} khi chấm. Xem gợi ý ở khung Kết quả chạy.`
        : `Đã chấm xong: ${passed}/${ch.tests.length} Test Case đạt${allPass ? "!" : "."}`;
    }
  } catch (err) {
    const errInfo = phanTichLoiPython(err && err.message ? err.message : err);
    if (outEl) {
      const hint = goiYLoiPython(errInfo.full || errInfo.shortLine);
      outEl.classList.add("has-error");
      outEl.textContent = `${errInfo.shortLine}${hint ? `\n\n💡 ${hint}` : ""}`;
    }
    if (statusEl) {
      statusEl.classList.remove("success");
      statusEl.classList.add("error");
      statusEl.textContent = "Không thể chạy chấm điểm. Xem chi tiết ở khung kết quả.";
    }
    resultWrap.innerHTML = `<p class="tool-grade-banner is-fail">⚠️ Không thể chạy chấm điểm: ${maHoaHTML(errInfo.shortLine)}</p>`;
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "✅ Chấm Test Case";
    }
  }
}

/* --- 4 THỬ THÁCH HTML/CSS TỰ CHẤM (TIN HỌC 12) --- */
const HTML_CHALLENGES = [
  {
    id: "1",
    title: "1. Bảng thời khóa biểu <table>",
    desc: "Tạo bảng thời khóa biểu bằng thẻ <table>, có tối thiểu 2 hàng <tr>, thẻ tiêu đề <th>, ô dữ liệu <td> và CSS border / border-collapse.",
    preset: "schedule",
    checks: [
      { label: "Có thẻ <table>", test: (doc) => Boolean(doc.querySelector("table")) },
      { label: "Có ít nhất 2 hàng <tr>", test: (doc) => doc.querySelectorAll("tr").length >= 2 },
      { label: "Có thẻ tiêu đề cột <th>", test: (doc) => Boolean(doc.querySelector("th")) },
      { label: "Có ô dữ liệu <td>", test: (doc) => doc.querySelectorAll("td").length >= 2 },
      { label: "Có CSS viền bảng (border hoặc border-collapse)", test: (_, css) => /border(?:-collapse)?\s*:/i.test(css) }
    ]
  },
  {
    id: "2",
    title: "2. Biểu mẫu đăng ký <form>",
    desc: "Thiết kế biểu mẫu đăng ký CLB Tin học gồm <form>, ít nhất 2 <label>, ô nhập <input> (text/email) và nút gửi (<button type=\"submit\"> hoặc <input type=\"submit\">).",
    starter: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 16px; background: #f8fafc; }
    form { max-width: 360px; margin: auto; background: #fff; padding: 18px; border-radius: 12px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 6px 16px rgba(0,0,0,0.08); }
    input { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
    button { padding: 10px; border: none; border-radius: 8px; background: #2563eb; color: #fff; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <form>
    <h3>Đăng ký CLB Tin học</h3>
    <label for="ten">Họ và tên:</label>
    <input id="ten" type="text" placeholder="Nguyễn An">
    <label for="email">Email:</label>
    <input id="email" type="email" placeholder="an@example.com">
    <button type="submit">Gửi đăng ký</button>
  </form>
</body>
</html>`,
    checks: [
      { label: "Có thẻ <form>", test: (doc) => Boolean(doc.querySelector("form")) },
      { label: "Có ít nhất 2 thẻ <label>", test: (doc) => doc.querySelectorAll("label").length >= 2 },
      { label: "Có ô <input type=\"text\"> hoặc <input type=\"email\">", test: (doc) => Boolean(doc.querySelector('form input[type="text"], form input[type="email"]')) },
      { label: "Có nút gửi submit", test: (doc) => Boolean(doc.querySelector('form button[type="submit"], form input[type="submit"]')) }
    ]
  },
  {
    id: "3",
    title: "3. Thẻ hồ sơ CSS Box Model / Flexbox",
    desc: "Tạo bố cục Flexbox gồm ít nhất 2 thẻ con bên trong container có display: flex, kèm padding và border-radius.",
    preset: "flexbox",
    checks: [
      { label: "Có CSS display: flex", test: (_, css) => /display\s*:\s*flex/i.test(css) },
      { label: "Có thuộc tính padding", test: (_, css) => /padding\s*:/i.test(css) },
      { label: "Có thuộc tính border-radius", test: (_, css) => /border-radius\s*:/i.test(css) },
      { label: "Có ít nhất 2 thẻ nội dung con trong <body>", test: (doc) => doc.querySelectorAll("body div > *, body section > *").length >= 2 }
    ]
  },
  {
    id: "4",
    title: "4. Thanh menu điều hướng (<nav>)",
    desc: "Tạo thanh menu điều hướng dùng thẻ <nav> chứa ít nhất 3 liên kết <a> và dàn ngang bằng CSS display: flex.",
    starter: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; }
    nav { display: flex; gap: 16px; align-items: center; background: #1e293b; padding: 12px 18px; }
    nav a { color: #f8fafc; text-decoration: none; font-weight: bold; }
    nav a:hover { color: #38bdf8; }
  </style>
</head>
<body>
  <nav>
    <a href="#trang-chu">Trang chủ</a>
    <a href="#bai-hoc">Bài học</a>
    <a href="#lien-he">Liên hệ</a>
  </nav>
</body>
</html>`,
    checks: [
      { label: "Có thẻ <nav>", test: (doc) => Boolean(doc.querySelector("nav")) },
      { label: "Có ít nhất 3 thẻ <a> bên trong <nav>", test: (doc) => doc.querySelectorAll("nav a").length >= 3 },
      { label: "Có CSS display: flex", test: (_, css) => /display\s*:\s*flex/i.test(css) },
      { label: "Liên kết có thuộc tính href", test: (doc) => doc.querySelectorAll("nav a[href]").length >= 3 }
    ]
  }
];

function capNhatNhanHoanThanhDropdownHtml() {
  const sel = document.getElementById("htmlChallengeSelect");
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = `<option value="">-- Chế độ tự do (không chấm) --</option>` + HTML_CHALLENGES.map((ch) => {
    const done = daHoanThanhThuThachCongCu(`html-${ch.id}`);
    return `<option value="${ch.id}">${done ? "✅ " : ""}${maHoaHTML(ch.title)}</option>`;
  }).join("");
  if (cur) sel.value = cur;
}

function chonThuThachHtml(id) {
  const ch = HTML_CHALLENGES.find((c) => c.id === String(id || ""));
  const descEl = document.getElementById("htmlChallengeDesc");
  const checkBtn = document.getElementById("btnCheckHtml");
  const copyBtn = document.getElementById("btnCopyHtmlLink");
  const resultWrap = document.getElementById("htmlCheckResultWrap");

  if (!ch) {
    if (descEl) descEl.hidden = true;
    if (checkBtn) checkBtn.hidden = true;
    if (copyBtn) copyBtn.hidden = true;
    if (resultWrap) resultWrap.hidden = true;
    return;
  }

  if (descEl) {
    descEl.hidden = false;
    descEl.innerHTML = `<p><strong>Yêu cầu:</strong> ${maHoaHTML(ch.desc)}</p>`;
  }
  if (checkBtn) checkBtn.hidden = false;
  if (copyBtn) copyBtn.hidden = false;
  if (resultWrap) {
    resultWrap.hidden = true;
    resultWrap.innerHTML = "";
  }
  const codeEl = document.getElementById("htmlCodeInput");
  if (codeEl) {
    codeEl.value = ch.starter || HTML_PRESETS[ch.preset] || HTML_PRESETS.profile;
    chayCodeHtml();
  }
}

function copyLinkThuThachHtml() {
  const id = document.getElementById("htmlChallengeSelect")?.value || "";
  if (!id) return;
  saoChepLinkGiaoBaiCongCu("playground", `html-${id}`);
}

function datKichThuocPreviewHtml(mode) {
  const frameWrap = document.getElementById("htmlPreviewFrameWrap");
  const btnD = document.getElementById("htmlPreviewDesktopBtn");
  const btnM = document.getElementById("htmlPreviewMobileBtn");
  const isMobile = mode === "mobile";
  if (frameWrap) frameWrap.classList.toggle("is-mobile-preview", isMobile);
  if (btnD) btnD.classList.toggle("is-active", !isMobile);
  if (btnM) btnM.classList.toggle("is-active", isMobile);
}

function kiemTraMaHtmlCss() {
  const id = document.getElementById("htmlChallengeSelect")?.value || "";
  const ch = HTML_CHALLENGES.find((c) => c.id === id);
  const code = document.getElementById("htmlCodeInput")?.value || "";
  const resultWrap = document.getElementById("htmlCheckResultWrap");
  if (!ch || !resultWrap) return;

  // Phân tích an toàn bằng DOMParser (không thực thi JS, giữ nguyên iframe sandbox="allow-scripts")
  const doc = new DOMParser().parseFromString(code, "text/html");
  const cssText = Array.from(doc.querySelectorAll("style")).map((s) => s.textContent || "").join("\n")
    + "\n" + Array.from(doc.querySelectorAll("[style]")).map((el) => el.getAttribute("style") || "").join(";");

  let passed = 0;
  const itemsHtml = ch.checks.map((ck) => {
    const ok = Boolean(ck.test(doc, cssText));
    if (ok) passed += 1;
    return `<li class="${ok ? "is-ok" : "is-miss"}">${ok ? "✅" : "❌"} ${maHoaHTML(ck.label)}</li>`;
  }).join("");

  const allPass = passed === ch.checks.length;
  let rewardMsg = "";
  if (allPass) {
    const rw = congThuongBaiThucHanh(`html-${ch.id}`, 25, `Hoàn thành thử thách HTML/CSS: ${ch.title}`);
    rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP vào Hồ sơ Học sinh!" : " · (Bài này đã nhận thưởng XP trước đó)";
  }

  resultWrap.hidden = false;
  resultWrap.innerHTML = `
    <p class="tool-grade-banner ${allPass ? "is-pass" : "is-fail"}">
      ${allPass ? `✅ Đạt ${passed}/${ch.checks.length} tiêu chí HTML/CSS${rewardMsg}` : `❌ Mới đạt ${passed}/${ch.checks.length} tiêu chí — Bổ sung các mục còn thiếu bên dưới:`}
    </p>
    <ul class="tool-html-checklist">${itemsHtml}</ul>
  `;
}

capNhatNhanHoanThanhDropdownPython();
capNhatNhanHoanThanhDropdownHtml();

document.addEventListener("DOMContentLoaded", () => {
  maHoaAsciiSangNhiPhan();
  giaiBaiToanLuuTru();
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get("tab");
  const chParam = params.get("challenge") || "";
  if (tabParam && CONG_CU_TABS.some((t) => t.key === tabParam)) {
    chuyenTabCongCu(tabParam);
  }
  if (chParam) {
    if (tabParam === "playground") {
      if (/^html-/i.test(chParam)) {
        chuyenNgonNguCode("html");
        const hId = chParam.replace(/^html-/i, "");
        const hSel = document.getElementById("htmlChallengeSelect");
        if (hSel) {
          hSel.value = hId;
          chonThuThachHtml(hId);
        }
      } else {
        chuyenNgonNguCode("python");
        const pId = chParam.replace(/^py-/i, "");
        const pSel = document.getElementById("pythonChallengeSelect");
        if (pSel) {
          pSel.value = pId;
          chonBaiTapPython(pId);
        }
      }
    } else if (tabParam === "sql" && typeof window.napThuThachSqlById === "function") {
      window.napThuThachSqlById(chParam.replace(/^sql-/i, ""));
    }
  }
});
