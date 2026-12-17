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
  { key: "sheet", btn: "tabBtnSheet", panel: "panelSheet" }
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
  if (tab === "playground") chayCodeHtml();
  if (tab === "algo" && typeof khoiTaoAlgoUI === "function") khoiTaoAlgoUI();
  if (tab === "sql" && typeof khoiTaoSqlUI === "function") khoiTaoSqlUI();
  if (tab === "pixel" && typeof khoiTaoPixelUI === "function") khoiTaoPixelUI();
  if (tab === "sheet" && typeof khoiTaoSheetUI === "function") khoiTaoSheetUI();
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
  if (!isPy) chayCodeHtml();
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
  const resEl = document.getElementById("ketQuaDonViLuuTru");
  const explainEl = document.getElementById("giaiThichDonViLuuTru");
  if (!resEl || !explainEl) return;

  if (!Number.isFinite(valRaw) || valRaw < 0) {
    resEl.innerHTML = "";
    explainEl.innerHTML = "<p class='hint-text'>Vui lòng nhập số không âm để quy đổi.</p>";
    return;
  }

  const byteMultipliers = {
    bit: 1 / 8,
    B: 1,
    KB: factor,
    MB: factor ** 2,
    GB: factor ** 3,
    TB: factor ** 4
  };
  const bytes = valRaw * byteMultipliers[unit];
  const unitsMeta = [
    { key: "bit", name: "Bit (b)", value: bytes * 8 },
    { key: "B", name: "Byte (B)", value: bytes },
    { key: "KB", name: "Kilobyte (KB)", value: bytes / factor },
    { key: "MB", name: "Megabyte (MB)", value: bytes / (factor ** 2) },
    { key: "GB", name: "Gigabyte (GB)", value: bytes / (factor ** 3) },
    { key: "TB", name: "Terabyte (TB)", value: bytes / (factor ** 4) }
  ];

  resEl.innerHTML = unitsMeta.map((u) => `
    <div class="stat-card${u.key === unit ? " is-source-unit" : ""}">
      <span>${maHoaHTML(u.name)}</span>
      <strong><code>${maHoaHTML(dinhDangSoLuuTru(u.value))}</code></strong>
    </div>
  `).join("");

  const order = ["bit", "B", "KB", "MB", "GB", "TB"];
  const idx = order.indexOf(unit);
  const steps = [];
  if (unit === "bit") {
    steps.push(`1 Byte = 8 bit → <code>${valRaw}</code> bit = ${valRaw} ÷ 8 = <strong><code>${dinhDangSoLuuTru(bytes)}</code> Byte</strong>.`);
  } else if (unit === "B") {
    steps.push(`Đổi sang Bit: <code>${valRaw}</code> Byte × 8 = <strong><code>${dinhDangSoLuuTru(bytes * 8)}</code> bit</strong>.`);
  } else {
    const pow = idx - 1;
    steps.push(`Từ <strong>${unit}</strong> về <strong>Byte</strong>: nhân với ${factor}<sup>${pow}</sup> → <code>${valRaw} × ${Math.pow(factor, pow).toLocaleString("vi-VN")} = <strong>${dinhDangSoLuuTru(bytes)} Byte</strong></code>.`);
    steps.push(`Đổi tiếp sang <strong>Bit</strong>: nhân 8 → <code><strong>${dinhDangSoLuuTru(bytes * 8)} bit</strong></code>.`);
  }
  const approxMb = bytes / (1024 * 1024);
  const hintVisual = approxMb < 0.05
    ? "Tương đương vài trang văn bản thuần (.txt)."
    : approxMb < 5
      ? `Tương đương khoảng ${Math.max(1, Math.round(approxMb * 2))} ảnh chụp cơ bản hoặc ${Math.max(1, Math.round(approxMb * 500))} trang văn bản.`
      : approxMb < 1024
        ? `Tương đương khoảng ${Math.max(1, Math.round(approxMb / 4))} bài hát MP3 (~4 MB/bài).`
        : `Tương đương khoảng ${Math.max(1, Math.round((approxMb / 1024) * 250))} bài hát MP3 hoặc ${(approxMb / 1024).toFixed(1)} GB tài liệu học tập.`;

  explainEl.innerHTML = `
    <div class="explain-step">
      <h4>Cách quy đổi theo chuẩn ${factor === 1024 ? "Tin học (1 bậc = 1024; 1 Byte = 8 bit)" : "SI thập phân (1 bậc = 1000; 1 Byte = 8 bit)"}</h4>
      <ul>${steps.map((s) => `<li>${s}</li>`).join("")}</ul>
      <p class="hint-text">💡 Ước lượng trực quan: ${maHoaHTML(hintVisual)}</p>
    </div>
  `;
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
  if (codeEl) codeEl.value = preset.code;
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
  if (/EOFError/.test(errText)) return "Gợi ý: Chương trình gọi input() nhưng thiếu dữ liệu ở ô Dữ liệu đầu vào.";
  return "";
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
      statusEl.textContent = "Đã chạy xong chương trình Python.";
    }
  } catch (err) {
    const errMsg = String(err && err.message ? err.message : err);
    const hint = goiYLoiPython(errMsg);
    outEl.classList.add("has-error");
    outEl.textContent = `${errMsg}${hint ? `\n\n💡 ${hint}` : ""}`;
    if (statusEl) {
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
  if (outEl) {
    outEl.classList.remove("has-error");
    outEl.textContent = '(Bấm "▶ Chạy Python" để xem kết quả tại đây)';
  }
}

function chayCodeHtml() {
  const code = document.getElementById("htmlCodeInput")?.value || "";
  const frame = document.getElementById("htmlPreviewFrame");
  if (frame) {
    frame.srcdoc = code;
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

document.addEventListener("DOMContentLoaded", () => {
  const tabParam = new URLSearchParams(window.location.search).get("tab");
  if (tabParam && CONG_CU_TABS.some((t) => t.key === tabParam)) {
    chuyenTabCongCu(tabParam);
  }
});
