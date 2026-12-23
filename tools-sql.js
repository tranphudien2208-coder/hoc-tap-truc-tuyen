"use strict";

/* ==========================================================================
   PHÒNG THÍ NGHIỆM SQL TRỰC TUYẾN (SQL.JS / SQLITE WASM - TIN HỌC 11)
   2 CSDL mẫu (Học sinh & Âm nhạc SGK) + 8 Thử thách tự chấm + Link giao bài
   ========================================================================== */

const SQL_WASM_BASE = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3";

const SQL_DATABASES = {
  school: {
    label: "Quản lý Học sinh & Điểm",
    schemas: [
      { name: "HocSinh", cols: "MaHS (PK), HoTen, Lop, GioiTinh, NamSinh" },
      { name: "MonHoc", cols: "MaMon (PK), TenMon, SoTiet" },
      { name: "DiemThi", cols: "MaHS (FK), MaMon (FK), DiemGiuaKy, DiemCuoiKy" }
    ],
    samples: [
      { label: "Mẫu 1: Học sinh lớp 11A1 (SELECT & WHERE)", sql: "SELECT MaHS, HoTen, Lop, NamSinh\nFROM HocSinh\nWHERE Lop = '11A1'\nORDER BY HoTen ASC;" },
      { label: "Mẫu 2: Top điểm cao nhất (ORDER BY)", sql: "SELECT hs.HoTen, hs.Lop, mh.TenMon, dt.DiemCuoiKy\nFROM DiemThi dt\nJOIN HocSinh hs ON dt.MaHS = hs.MaHS\nJOIN MonHoc mh ON dt.MaMon = mh.MaMon\nORDER BY dt.DiemCuoiKy DESC\nLIMIT 6;" },
      { label: "Mẫu 3: Ghép 3 bảng (INNER JOIN)", sql: "SELECT hs.MaHS, hs.HoTen, mh.TenMon,\n       ROUND((dt.DiemGiuaKy + dt.DiemCuoiKy * 2) / 3.0, 2) AS DiemTB\nFROM DiemThi dt\nINNER JOIN HocSinh hs ON dt.MaHS = hs.MaHS\nINNER JOIN MonHoc mh ON dt.MaMon = mh.MaMon\nWHERE mh.MaMon = 'TIN'\nORDER BY DiemTB DESC;" },
      { label: "Mẫu 4: Điểm TB từng môn (GROUP BY)", sql: "SELECT mh.TenMon,\n       COUNT(*) AS SoBaiThi,\n       ROUND(AVG(dt.DiemCuoiKy), 2) AS DiemTBCuoiKy,\n       MAX(dt.DiemCuoiKy) AS DiemCaoNhat\nFROM DiemThi dt\nJOIN MonHoc mh ON dt.MaMon = mh.MaMon\nGROUP BY mh.MaMon, mh.TenMon;" },
      { label: "Mẫu 5: Thêm bản ghi & xem lại (INSERT)", sql: "INSERT INTO HocSinh (MaHS, HoTen, Lop, GioiTinh, NamSinh)\nVALUES ('HS08', 'Lê Minh Tuấn', '11A2', 'Nam', 2009);\n\nSELECT * FROM HocSinh ORDER BY MaHS DESC LIMIT 4;" },
      { label: "Mẫu 6: Xem cấu trúc các bảng", sql: "SELECT name AS TenBang, sql AS CauTrucTaoBang\nFROM sqlite_master\nWHERE type = 'table';" }
    ],
    seed: `
DROP TABLE IF EXISTS DiemThi;
DROP TABLE IF EXISTS MonHoc;
DROP TABLE IF EXISTS HocSinh;

CREATE TABLE HocSinh (
  MaHS TEXT PRIMARY KEY,
  HoTen TEXT NOT NULL,
  Lop TEXT NOT NULL,
  GioiTinh TEXT,
  NamSinh INTEGER
);

CREATE TABLE MonHoc (
  MaMon TEXT PRIMARY KEY,
  TenMon TEXT NOT NULL,
  SoTiet INTEGER
);

CREATE TABLE DiemThi (
  MaHS TEXT NOT NULL,
  MaMon TEXT NOT NULL,
  DiemGiuaKy REAL,
  DiemCuoiKy REAL,
  PRIMARY KEY (MaHS, MaMon),
  FOREIGN KEY (MaHS) REFERENCES HocSinh(MaHS),
  FOREIGN KEY (MaMon) REFERENCES MonHoc(MaMon)
);

INSERT INTO HocSinh VALUES
  ('HS01', 'Nguyễn An Bình', '11A1', 'Nam', 2009),
  ('HS02', 'Trần Thị Bảo Châu', '11A1', 'Nữ', 2009),
  ('HS03', 'Lê Hoàng Dũng', '11A2', 'Nam', 2009),
  ('HS04', 'Phạm Ngọc Hân', '11A1', 'Nữ', 2009),
  ('HS05', 'Võ Minh Khang', '11A2', 'Nam', 2009),
  ('HS06', 'Đặng Thu Thảo', '11A3', 'Nữ', 2009),
  ('HS07', 'Huỳnh Gia Bảo', '11A3', 'Nam', 2009);

INSERT INTO MonHoc VALUES
  ('TIN', 'Tin học', 70),
  ('TOAN', 'Toán học', 105),
  ('VAN', 'Ngữ văn', 105);

INSERT INTO DiemThi VALUES
  ('HS01', 'TIN', 8.5, 9.2),
  ('HS02', 'TIN', 9.0, 9.5),
  ('HS03', 'TIN', 7.5, 8.0),
  ('HS04', 'TIN', 8.8, 9.0),
  ('HS05', 'TIN', 6.5, 7.2),
  ('HS06', 'TIN', 9.2, 9.8),
  ('HS01', 'TOAN', 8.0, 8.5),
  ('HS02', 'TOAN', 8.5, 9.0),
  ('HS03', 'TOAN', 7.0, 7.8),
  ('HS04', 'VAN', 8.2, 8.6),
  ('HS06', 'TOAN', 9.0, 9.4);
`
  },
  music: {
    label: "Quản lý Âm nhạc (SGK Tin học 11)",
    schemas: [
      { name: "NhacSi", cols: "MaNhacSi (PK), TenNhacSi, QueQuan" },
      { name: "CaSi", cols: "MaCaSi (PK), TenCaSi, NamSinh" },
      { name: "BanThuAm", cols: "MaBTA (PK), TenBaiHat, NamSangTac, MaNhacSi (FK), MaCaSi (FK)" }
    ],
    samples: [
      { label: "Mẫu 1: Toàn bộ nhạc sĩ (SELECT)", sql: "SELECT * FROM NhacSi;" },
      { label: "Mẫu 2: Bản thu âm từ 2015 (WHERE)", sql: "SELECT TenBaiHat, NamSangTac\nFROM BanThuAm\nWHERE NamSangTac >= 2015\nORDER BY NamSangTac DESC;" },
      { label: "Mẫu 3: Ghép 3 bảng Âm nhạc (INNER JOIN)", sql: "SELECT b.TenBaiHat, n.TenNhacSi, c.TenCaSi, b.NamSangTac\nFROM BanThuAm b\nINNER JOIN NhacSi n ON b.MaNhacSi = n.MaNhacSi\nINNER JOIN CaSi c ON b.MaCaSi = c.MaCaSi;" },
      { label: "Mẫu 4: Đếm bài theo nhạc sĩ (GROUP BY)", sql: "SELECT n.TenNhacSi, COUNT(*) AS SoBanThu\nFROM BanThuAm b\nJOIN NhacSi n ON b.MaNhacSi = n.MaNhacSi\nGROUP BY n.MaNhacSi, n.TenNhacSi;" }
    ],
    seed: `
DROP TABLE IF EXISTS BanThuAm;
DROP TABLE IF EXISTS CaSi;
DROP TABLE IF EXISTS NhacSi;

CREATE TABLE NhacSi (
  MaNhacSi TEXT PRIMARY KEY,
  TenNhacSi TEXT NOT NULL,
  QueQuan TEXT
);

CREATE TABLE CaSi (
  MaCaSi TEXT PRIMARY KEY,
  TenCaSi TEXT NOT NULL,
  NamSinh INTEGER
);

CREATE TABLE BanThuAm (
  MaBTA TEXT PRIMARY KEY,
  TenBaiHat TEXT NOT NULL,
  NamSangTac INTEGER,
  MaNhacSi TEXT NOT NULL,
  MaCaSi TEXT NOT NULL,
  FOREIGN KEY (MaNhacSi) REFERENCES NhacSi(MaNhacSi),
  FOREIGN KEY (MaCaSi) REFERENCES CaSi(MaCaSi)
);

INSERT INTO NhacSi VALUES
  ('NS01', 'Trịnh Công Sơn', 'Huế'),
  ('NS02', 'Phan Mạnh Quỳnh', 'Nghệ An'),
  ('NS03', 'Hoàng Dũng', 'Thái Nguyên'),
  ('NS04', 'Văn Cao', 'Hải Phòng');

INSERT INTO CaSi VALUES
  ('CS01', 'Hồng Nhung', 1970),
  ('CS02', 'Hà Anh Tuấn', 1984),
  ('CS03', 'Mỹ Tâm', 1981),
  ('CS04', 'Quang Dũng', 1975);

INSERT INTO BanThuAm VALUES
  ('B01', 'Diễm xưa', 1960, 'NS01', 'CS01'),
  ('B02', 'Có chàng trai viết lên cây', 2018, 'NS02', 'CS02'),
  ('B03', 'Nàng thơ', 2020, 'NS03', 'CS02'),
  ('B04', 'Nhớ mùa thu Hà Nội', 1985, 'NS01', 'CS01'),
  ('B05', 'Từ đó', 2019, 'NS02', 'CS04'),
  ('B06', 'Làng tôi', 1947, 'NS04', 'CS03'),
  ('B07', 'Hạ trắng', 1961, 'NS01', 'CS04');
`
  }
};

const SQL_CHALLENGES = [
  {
    id: "1",
    db: "school",
    title: "1. [Học sinh] Lọc lớp 11A1 (SELECT/WHERE)",
    desc: "Liệt kê mã học sinh (MaHS) và họ tên (HoTen) của tất cả học sinh học lớp '11A1'.",
    hint: "Dùng SELECT MaHS, HoTen FROM HocSinh WHERE Lop = '11A1';",
    checkOrder: false,
    solution: "SELECT MaHS, HoTen FROM HocSinh WHERE Lop = '11A1';"
  },
  {
    id: "2",
    db: "school",
    title: "2. [Học sinh] Điểm Tin học giảm dần (ORDER BY)",
    desc: "Liệt kê MaHS và DiemCuoiKy của môn 'TIN', sắp xếp theo DiemCuoiKy GIẢM DẦN.",
    hint: "Dùng WHERE MaMon = 'TIN' kết hợp ORDER BY DiemCuoiKy DESC;",
    checkOrder: true,
    solution: "SELECT MaHS, DiemCuoiKy FROM DiemThi WHERE MaMon = 'TIN' ORDER BY DiemCuoiKy DESC;"
  },
  {
    id: "3",
    db: "school",
    title: "3. [Học sinh] Thống kê theo môn (GROUP BY)",
    desc: "Thống kê mỗi MaMon có bao nhiêu bài thi và điểm cuối kỳ trung bình (làm tròn 2 chữ số thập phân).",
    hint: "Dùng SELECT MaMon, COUNT(*), ROUND(AVG(DiemCuoiKy), 2) FROM DiemThi GROUP BY MaMon;",
    checkOrder: false,
    solution: "SELECT MaMon, COUNT(*), ROUND(AVG(DiemCuoiKy), 2) FROM DiemThi GROUP BY MaMon;"
  },
  {
    id: "4",
    db: "school",
    title: "4. [Học sinh] Điểm ≥ 9.0 ghép 3 bảng (INNER JOIN)",
    desc: "Hiển thị HoTen, TenMon, DiemCuoiKy của các lượt thi đạt DiemCuoiKy >= 9.0 (nối 3 bảng DiemThi, HocSinh, MonHoc).",
    hint: "Dùng 2 lệnh INNER JOIN qua MaHS và MaMon, thêm WHERE dt.DiemCuoiKy >= 9.0;",
    checkOrder: false,
    solution: "SELECT hs.HoTen, mh.TenMon, dt.DiemCuoiKy FROM DiemThi dt INNER JOIN HocSinh hs ON dt.MaHS = hs.MaHS INNER JOIN MonHoc mh ON dt.MaMon = mh.MaMon WHERE dt.DiemCuoiKy >= 9.0;"
  },
  {
    id: "5",
    db: "music",
    title: "5. [Âm nhạc] Bài hát từ năm 2015 (SELECT/WHERE)",
    desc: "Liệt kê TenBaiHat và NamSangTac của các bản thu âm có NamSangTac >= 2015.",
    hint: "Dùng SELECT TenBaiHat, NamSangTac FROM BanThuAm WHERE NamSangTac >= 2015;",
    checkOrder: false,
    solution: "SELECT TenBaiHat, NamSangTac FROM BanThuAm WHERE NamSangTac >= 2015;"
  },
  {
    id: "6",
    db: "music",
    title: "6. [Âm nhạc] Sắp xếp ca sĩ theo năm sinh (ORDER BY)",
    desc: "Liệt kê TenCaSi và NamSinh của bảng CaSi, sắp xếp theo NamSinh TĂNG DẦN.",
    hint: "Dùng SELECT TenCaSi, NamSinh FROM CaSi ORDER BY NamSinh ASC;",
    checkOrder: true,
    solution: "SELECT TenCaSi, NamSinh FROM CaSi ORDER BY NamSinh ASC;"
  },
  {
    id: "7",
    db: "music",
    title: "7. [Âm nhạc] Số bản thu âm theo nhạc sĩ (GROUP BY)",
    desc: "Đếm số lượng bản thu âm (COUNT(*)) của từng mã nhạc sĩ (MaNhacSi) trong bảng BanThuAm.",
    hint: "Dùng SELECT MaNhacSi, COUNT(*) FROM BanThuAm GROUP BY MaNhacSi;",
    checkOrder: false,
    solution: "SELECT MaNhacSi, COUNT(*) FROM BanThuAm GROUP BY MaNhacSi;"
  },
  {
    id: "8",
    db: "music",
    title: "8. [Âm nhạc] Ghép 3 bảng bản thu âm (INNER JOIN)",
    desc: "Hiển thị TenBaiHat, TenNhacSi, TenCaSi của tất cả các bản thu âm (nối BanThuAm, NhacSi, CaSi).",
    hint: "Dùng INNER JOIN NhacSi ON b.MaNhacSi = n.MaNhacSi INNER JOIN CaSi ON b.MaCaSi = c.MaCaSi;",
    checkOrder: false,
    solution: "SELECT b.TenBaiHat, n.TenNhacSi, c.TenCaSi FROM BanThuAm b INNER JOIN NhacSi n ON b.MaNhacSi = n.MaNhacSi INNER JOIN CaSi c ON b.MaCaSi = c.MaCaSi;"
  }
];

const sqlState = {
  uiBound: false,
  SQLModule: null,
  db: null,
  activeDbKey: "school",
  loadingPromise: null
};

function veSoDoBangSql() {
  const grid = document.getElementById("sqlSchemaGrid");
  if (!grid) return;
  const dbCfg = SQL_DATABASES[sqlState.activeDbKey] || SQL_DATABASES.school;
  grid.innerHTML = "";
  dbCfg.schemas.forEach((tbl) => {
    const card = document.createElement("div");
    card.className = "sql-table-chip";
    const strong = document.createElement("strong");
    strong.textContent = tbl.name;
    const code = document.createElement("code");
    code.textContent = tbl.cols;
    card.appendChild(strong);
    card.appendChild(code);
    grid.appendChild(card);
  });
}

function capNhatSampleDropdownSql() {
  const sampleSelect = document.getElementById("sqlSampleSelect");
  if (!sampleSelect) return;
  const dbCfg = SQL_DATABASES[sqlState.activeDbKey] || SQL_DATABASES.school;
  sampleSelect.innerHTML = dbCfg.samples
    .map((s, idx) => `<option value="${idx}">${s.label}</option>`)
    .join("");
}

function capNhatNhanHoanThanhDropdownSql() {
  const sel = document.getElementById("sqlChallengeSelect");
  if (!sel) return;
  const cur = sel.value;
  const isDone = (k) => (typeof window.daHoanThanhThuThachCongCu === "function" ? window.daHoanThanhThuThachCongCu(k) : false);
  sel.innerHTML = `<option value="">-- Chế độ tự do (không chấm) --</option>` + SQL_CHALLENGES.map((ch) => (
    `<option value="${ch.id}">${isDone(`sql-${ch.id}`) ? "✅ " : ""}${ch.title}</option>`
  )).join("");
  if (cur) sel.value = cur;
}

function taiThuVienSqlJs() {
  if (sqlState.SQLModule) return Promise.resolve(sqlState.SQLModule);
  if (sqlState.loadingPromise) return sqlState.loadingPromise;

  sqlState.loadingPromise = new Promise((resolve, reject) => {
    const khoiTaoEngine = () => {
      if (typeof window.initSqlJs !== "function") {
        reject(new Error("Không tìm thấy hàm initSqlJs sau khi nạp thư viện."));
        return;
      }
      window.initSqlJs({
        locateFile: (file) => `${SQL_WASM_BASE}/${file}`
      })
        .then((SQL) => {
          sqlState.SQLModule = SQL;
          resolve(SQL);
        })
        .catch(reject);
    };

    if (typeof window.initSqlJs === "function") {
      khoiTaoEngine();
      return;
    }

    const script = document.createElement("script");
    script.src = `${SQL_WASM_BASE}/sql-wasm.js`;
    script.async = true;
    script.onload = khoiTaoEngine;
    script.onerror = () => reject(new Error("Không thể tải SQLite WebAssembly từ CDN. Vui lòng kiểm tra kết nối mạng."));
    document.head.appendChild(script);
  }).catch((err) => {
    sqlState.loadingPromise = null;
    throw err;
  });

  return sqlState.loadingPromise;
}

function khoiTaoDuLieuMauSql(SQL, dbKey = sqlState.activeDbKey) {
  const safeKey = SQL_DATABASES[dbKey] ? dbKey : "school";
  sqlState.activeDbKey = safeKey;
  if (sqlState.db && typeof sqlState.db.close === "function") {
    sqlState.db.close();
  }
  sqlState.db = new SQL.Database();
  sqlState.db.run(SQL_DATABASES[safeKey].seed);
  veSoDoBangSql();
}

function dichLoiSqlSangTiengViet(msg) {
  const text = String(msg || "");
  if (text.includes("no such table")) return `Lỗi SQL: Bảng không tồn tại (${text}). Hãy kiểm tra đúng CSDL đang chọn.`;
  if (text.includes("no such column")) return `Lỗi SQL: Tên cột không tồn tại (${text}).`;
  if (text.includes("syntax error")) return `Lỗi cú pháp SQL (${text}). Kiểm tra lại dấu phẩy, ngoặc hoặc từ khóa SELECT/FROM/WHERE.`;
  if (text.includes("UNIQUE constraint failed")) return `Vi phạm khóa chính/duy nhất (${text}). Mã bản ghi này đã tồn tại.`;
  return `Lỗi thực thi SQL: ${text}`;
}

function hienThiKetQuaSql(results, modifiedCount) {
  const wrap = document.getElementById("sqlResultWrap");
  const status = document.getElementById("sqlStatus");
  if (!wrap) return;
  wrap.innerHTML = "";

  if (!results || !results.length) {
    if (status) {
      status.textContent = modifiedCount > 0
        ? `Thực thi thành công! Số dòng dữ liệu bị thay đổi: ${modifiedCount}.`
        : "Câu lệnh đã thực thi thành công (không có bảng kết quả trả về).";
    }
    return;
  }

  let totalRows = 0;
  results.forEach((res) => {
    totalRows += res.values.length;
    const table = document.createElement("table");
    table.className = "sql-result-table";

    const thead = document.createElement("thead");
    const trHead = document.createElement("tr");
    res.columns.forEach((colName) => {
      const th = document.createElement("th");
      th.textContent = colName;
      trHead.appendChild(th);
    });
    thead.appendChild(trHead);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    res.values.forEach((row) => {
      const tr = document.createElement("tr");
      row.forEach((cell) => {
        const td = document.createElement("td");
        td.textContent = cell === null || cell === undefined ? "NULL" : String(cell);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
  });

  if (status) {
    status.textContent = `Thực thi thành công: trả về ${results.length} bảng với tổng cộng ${totalRows} dòng.`;
  }
}

async function chuyenCsdlSql(dbKey, silent = false) {
  const safeKey = SQL_DATABASES[dbKey] ? dbKey : "school";
  sqlState.activeDbKey = safeKey;
  const dbSel = document.getElementById("sqlDbSelect");
  if (dbSel) dbSel.value = safeKey;
  veSoDoBangSql();
  capNhatSampleDropdownSql();

  const editor = document.getElementById("sqlEditor");
  if (!silent && editor) editor.value = SQL_DATABASES[safeKey].samples[0].sql;

  const status = document.getElementById("sqlStatus");
  const wrap = document.getElementById("sqlResultWrap");
  if (wrap) wrap.innerHTML = "";
  if (sqlState.SQLModule) {
    khoiTaoDuLieuMauSql(sqlState.SQLModule, safeKey);
    if (status && !silent) status.textContent = `Đã chuyển sang CSDL: ${SQL_DATABASES[safeKey].label}.`;
  } else if (status && !silent) {
    status.textContent = `Đã chọn CSDL: ${SQL_DATABASES[safeKey].label}. Bấm ▶️ Chạy SQL hoặc ✅ Chấm truy vấn.`;
  }
}

function napThuThachSqlById(id) {
  const ch = SQL_CHALLENGES.find((c) => c.id === String(id || ""));
  const sel = document.getElementById("sqlChallengeSelect");
  const descEl = document.getElementById("sqlChallengeDesc");
  const hintEl = document.getElementById("sqlChallengeHint");
  const resultWrap = document.getElementById("sqlChallengeResultWrap");
  const btnGrade = document.getElementById("sqlBtnGrade");
  const btnHint = document.getElementById("sqlBtnHint");
  const btnCopy = document.getElementById("sqlBtnCopyLink");

  if (!ch) {
    if (descEl) descEl.hidden = true;
    if (hintEl) hintEl.hidden = true;
    if (resultWrap) resultWrap.hidden = true;
    if (btnGrade) btnGrade.hidden = true;
    if (btnHint) btnHint.hidden = true;
    if (btnCopy) btnCopy.hidden = true;
    return;
  }

  if (sel) sel.value = ch.id;
  chuyenCsdlSql(ch.db, true);

  if (descEl) {
    descEl.hidden = false;
    descEl.innerHTML = `<p><strong>Yêu cầu (CSDL ${ch.db === "music" ? "Âm nhạc SGK Tin học 11" : "Học sinh & Điểm"}):</strong> ${maHoaHTML(ch.desc)}</p>`;
  }
  if (hintEl) {
    hintEl.hidden = true;
    hintEl.textContent = `💡 Gợi ý: ${ch.hint}`;
  }
  if (resultWrap) {
    resultWrap.hidden = true;
    resultWrap.innerHTML = "";
  }
  if (btnGrade) btnGrade.hidden = false;
  if (btnHint) btnHint.hidden = false;
  if (btnCopy) btnCopy.hidden = false;
  const editor = document.getElementById("sqlEditor");
  if (editor && !editor.dataset.userEditedFor) {
    editor.value = `SELECT \nFROM `;
  } else if (editor && editor.dataset.challengeId !== ch.id) {
    editor.value = `SELECT \nFROM `;
  }
  if (editor) editor.dataset.challengeId = ch.id;
}

function normalizeSqlCell(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
  return String(val).trim();
}

function normalizeSqlRows(resultSet, keepOrder) {
  const rows = (resultSet.values || []).map((r) => r.map(normalizeSqlCell));
  if (!keepOrder) {
    rows.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b), "vi"));
  }
  return rows;
}

async function chamTruyVanSql() {
  const id = document.getElementById("sqlChallengeSelect")?.value || "";
  const ch = SQL_CHALLENGES.find((c) => c.id === id);
  const editor = document.getElementById("sqlEditor");
  const resultWrap = document.getElementById("sqlChallengeResultWrap");
  const status = document.getElementById("sqlStatus");
  const userSql = editor ? editor.value.trim() : "";

  if (!ch || !resultWrap) return;
  if (!userSql) {
    resultWrap.hidden = false;
    resultWrap.innerHTML = `<p class="tool-grade-banner is-fail">⚠️ Hãy nhập câu lệnh SQL trước khi bấm Chấm truy vấn.</p>`;
    return;
  }

  resultWrap.hidden = false;
  resultWrap.innerHTML = `<p class="hint-text">⏳ Đang chạy và đối chiếu kết quả trên SQLite...</p>`;

  try {
    const SQL = await taiThuVienSqlJs();
    // Chạy trên bản sao CSDL sạch để thao tác INSERT/DELETE trước đó không làm sai kết quả chấm
    const cleanDb = new SQL.Database();
    let userResults = [];
    let expectedResults = [];
    try {
      cleanDb.run(SQL_DATABASES[ch.db].seed);
      expectedResults = cleanDb.exec(ch.solution);
    } finally {
      cleanDb.close();
    }

    const userDb = new SQL.Database();
    try {
      userDb.run(SQL_DATABASES[ch.db].seed);
      userResults = userDb.exec(userSql);
    } finally {
      userDb.close();
    }

    hienThiKetQuaSql(userResults, 0);

    if (!userResults.length) {
      resultWrap.innerHTML = `<p class="tool-grade-banner is-fail">❌ Truy vấn của em chưa trả về bảng kết quả nào.</p>`;
      return;
    }

    const expRes = expectedResults[0];
    const usrRes = userResults[userResults.length - 1];
    const expCols = expRes.columns.length;
    const usrCols = usrRes.columns.length;
    const expRows = normalizeSqlRows(expRes, ch.checkOrder);
    const usrRows = normalizeSqlRows(usrRes, ch.checkOrder);

    const sameCols = expCols === usrCols;
    const sameRowCount = expRows.length === usrRows.length;
    const sameData = sameCols && sameRowCount && JSON.stringify(expRows) === JSON.stringify(usrRows);

    if (sameData) {
      let rewardMsg = "";
      if (typeof window.congThuongBaiThucHanh === "function") {
        const rw = window.congThuongBaiThucHanh(`sql-${ch.id}`, 25, `Hoàn thành thử thách SQL: ${ch.title}`);
        rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP vào Hồ sơ Học sinh!" : " · (Thử thách này đã nhận thưởng XP trước đó)";
      }
      resultWrap.innerHTML = `<p class="tool-grade-banner is-pass">✅ Chính xác! Kết quả khớp hoàn toàn (${usrRows.length} dòng × ${usrCols} cột)${rewardMsg}</p>`;
      if (status) status.textContent = `✅ Chấm đúng thử thách SQL #${ch.id}!`;
    } else {
      const reasons = [];
      if (!sameCols) reasons.push(`số cột (của em: ${usrCols}, cần: ${expCols})`);
      if (!sameRowCount) reasons.push(`số dòng (của em: ${usrRows.length}, cần: ${expRows.length})`);
      if (sameCols && sameRowCount) {
        reasons.push(ch.checkOrder ? "giá trị hoặc thứ tự sắp xếp chưa khớp" : "giá trị dữ liệu trong bảng chưa khớp");
      }
      resultWrap.innerHTML = `<p class="tool-grade-banner is-fail">❌ Chưa khớp: kiểm tra lại ${reasons.join(" · ")}. Bấm “💡 Gợi ý cú pháp” nếu cần.</p>`;
    }
  } catch (err) {
    resultWrap.innerHTML = `<p class="tool-grade-banner is-fail">❌ ${maHoaHTML(dichLoiSqlSangTiengViet(err && err.message ? err.message : err))}</p>`;
  }
}

async function chayCauLenhSql() {
  const editor = document.getElementById("sqlEditor");
  const status = document.getElementById("sqlStatus");
  const wrap = document.getElementById("sqlResultWrap");
  const sql = editor ? editor.value.trim() : "";
  if (!sql) {
    if (status) status.textContent = "Vui lòng nhập câu lệnh SQL trước khi chạy.";
    return;
  }

  if (status) status.textContent = "Đang nạp bộ máy SQLite và thực thi truy vấn...";
  try {
    const SQL = await taiThuVienSqlJs();
    if (!sqlState.db) khoiTaoDuLieuMauSql(SQL, sqlState.activeDbKey);
    const results = sqlState.db.exec(sql);
    const modified = sqlState.db.getRowsModified();
    hienThiKetQuaSql(results, modified);
  } catch (err) {
    if (wrap) wrap.innerHTML = "";
    if (status) status.textContent = dichLoiSqlSangTiengViet(err && err.message ? err.message : err);
  }
}

async function khoiTaoLaiCsdlSql() {
  const status = document.getElementById("sqlStatus");
  const wrap = document.getElementById("sqlResultWrap");
  const dbCfg = SQL_DATABASES[sqlState.activeDbKey] || SQL_DATABASES.school;
  if (status) status.textContent = `Đang khôi phục dữ liệu gốc (${dbCfg.label})...`;
  try {
    const SQL = await taiThuVienSqlJs();
    khoiTaoDuLieuMauSql(SQL, sqlState.activeDbKey);
    if (wrap) wrap.innerHTML = "";
    if (status) status.textContent = `Đã khôi phục CSDL "${dbCfg.label}" thành công!`;
  } catch (err) {
    if (status) status.textContent = dichLoiSqlSangTiengViet(err && err.message ? err.message : err);
  }
}

function chenTuKhoaSql(keyword) {
  const editor = document.getElementById("sqlEditor");
  if (!editor) return;
  const start = editor.selectionStart ?? editor.value.length;
  const end = editor.selectionEnd ?? editor.value.length;
  const before = editor.value.slice(0, start);
  const after = editor.value.slice(end);
  editor.value = `${before}${keyword}${after}`;
  const nextPos = start + keyword.length;
  editor.selectionStart = nextPos;
  editor.selectionEnd = nextPos;
  editor.focus();
}

function khoiTaoSqlUI() {
  veSoDoBangSql();
  capNhatNhanHoanThanhDropdownSql();
  if (sqlState.uiBound) return;
  sqlState.uiBound = true;

  const dbSelect = document.getElementById("sqlDbSelect");
  const sampleSelect = document.getElementById("sqlSampleSelect");
  const challengeSelect = document.getElementById("sqlChallengeSelect");
  const editor = document.getElementById("sqlEditor");
  const btnRun = document.getElementById("sqlBtnRun");
  const btnResetDb = document.getElementById("sqlBtnResetDb");
  const btnClear = document.getElementById("sqlBtnClear");
  const btnGrade = document.getElementById("sqlBtnGrade");
  const btnHint = document.getElementById("sqlBtnHint");
  const btnCopy = document.getElementById("sqlBtnCopyLink");

  if (editor && !editor.value.trim()) {
    editor.value = SQL_DATABASES.school.samples[0].sql;
  }

  if (dbSelect) {
    dbSelect.addEventListener("change", () => chuyenCsdlSql(dbSelect.value));
  }
  if (sampleSelect) {
    sampleSelect.addEventListener("change", () => {
      const idx = parseInt(sampleSelect.value, 10);
      const dbCfg = SQL_DATABASES[sqlState.activeDbKey] || SQL_DATABASES.school;
      if (editor && Number.isInteger(idx) && dbCfg.samples[idx]) {
        editor.value = dbCfg.samples[idx].sql;
      }
    });
  }
  if (challengeSelect) {
    challengeSelect.addEventListener("change", () => napThuThachSqlById(challengeSelect.value));
  }
  if (btnRun) btnRun.addEventListener("click", chayCauLenhSql);
  if (btnResetDb) btnResetDb.addEventListener("click", khoiTaoLaiCsdlSql);
  if (btnGrade) btnGrade.addEventListener("click", chamTruyVanSql);
  if (btnHint) {
    btnHint.addEventListener("click", () => {
      const hintEl = document.getElementById("sqlChallengeHint");
      if (hintEl) hintEl.hidden = !hintEl.hidden;
    });
  }
  if (btnCopy) {
    btnCopy.addEventListener("click", () => {
      const id = challengeSelect ? challengeSelect.value : "";
      if (id && typeof window.saoChepLinkGiaoBaiCongCu === "function") {
        window.saoChepLinkGiaoBaiCongCu("sql", id);
      }
    });
  }
  if (btnClear) {
    btnClear.addEventListener("click", () => {
      if (editor) editor.value = "";
      const wrap = document.getElementById("sqlResultWrap");
      const status = document.getElementById("sqlStatus");
      if (wrap) wrap.innerHTML = "";
      if (status) status.textContent = "Đã xóa khung soạn thảo SQL.";
    });
  }
  document.querySelectorAll(".sql-kw-chip").forEach((btn) => {
    btn.addEventListener("click", () => chenTuKhoaSql(btn.dataset.kw || ""));
  });

  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get("tab");
  const chParam = params.get("challenge");
  if (tabParam === "sql" && chParam) {
    napThuThachSqlById(chParam.replace(/^sql-/i, ""));
  }
}

window.napThuThachSqlById = napThuThachSqlById;
window.capNhatNhanHoanThanhDropdownSql = capNhatNhanHoanThanhDropdownSql;
window.chamTruyVanSql = chamTruyVanSql;

document.addEventListener("DOMContentLoaded", khoiTaoSqlUI);
