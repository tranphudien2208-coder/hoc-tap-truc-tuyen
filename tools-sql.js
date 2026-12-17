"use strict";

/* ==========================================================================
   PHÒNG THÍ NGHIỆM SQL TRỰC TUYẾN (SQL.JS / SQLITE WASM - TIN HỌC 11)
   ========================================================================== */

const SQL_WASM_BASE = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3";

const SQL_SCHEMAS = [
  { name: "HocSinh", cols: "MaHS (PK), HoTen, Lop, GioiTinh, NamSinh" },
  { name: "MonHoc", cols: "MaMon (PK), TenMon, SoTiet" },
  { name: "DiemThi", cols: "MaHS (FK), MaMon (FK), DiemGiuaKy, DiemCuoiKy" }
];

const SQL_SAMPLES = [
  "SELECT MaHS, HoTen, Lop, NamSinh\nFROM HocSinh\nWHERE Lop = '11A1'\nORDER BY HoTen ASC;",
  "SELECT hs.HoTen, hs.Lop, mh.TenMon, dt.DiemCuoiKy\nFROM DiemThi dt\nJOIN HocSinh hs ON dt.MaHS = hs.MaHS\nJOIN MonHoc mh ON dt.MaMon = mh.MaMon\nORDER BY dt.DiemCuoiKy DESC\nLIMIT 6;",
  "SELECT hs.MaHS, hs.HoTen, mh.TenMon,\n       ROUND((dt.DiemGiuaKy + dt.DiemCuoiKy * 2) / 3.0, 2) AS DiemTB\nFROM DiemThi dt\nINNER JOIN HocSinh hs ON dt.MaHS = hs.MaHS\nINNER JOIN MonHoc mh ON dt.MaMon = mh.MaMon\nWHERE mh.MaMon = 'TIN'\nORDER BY DiemTB DESC;",
  "SELECT mh.TenMon,\n       COUNT(*) AS SoBaiThi,\n       ROUND(AVG(dt.DiemCuoiKy), 2) AS DiemTBCuoiKy,\n       MAX(dt.DiemCuoiKy) AS DiemCaoNhat\nFROM DiemThi dt\nJOIN MonHoc mh ON dt.MaMon = mh.MaMon\nGROUP BY mh.MaMon, mh.TenMon;",
  "INSERT INTO HocSinh (MaHS, HoTen, Lop, GioiTinh, NamSinh)\nVALUES ('HS08', 'Lê Minh Tuấn', '11A2', 'Nam', 2009);\n\nSELECT * FROM HocSinh ORDER BY MaHS DESC LIMIT 4;",
  "SELECT name AS TenBang, sql AS CauTrucTaoBang\nFROM sqlite_master\nWHERE type = 'table';"
];

const SQL_SEED_SCRIPT = `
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
`;

const sqlState = {
  uiBound: false,
  SQLModule: null,
  db: null,
  loadingPromise: null
};

function veSoDoBangSql() {
  const grid = document.getElementById("sqlSchemaGrid");
  if (!grid || grid.childElementCount > 0) return;
  SQL_SCHEMAS.forEach((tbl) => {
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

function khoiTaoDuLieuMauSql(SQL) {
  if (sqlState.db && typeof sqlState.db.close === "function") {
    sqlState.db.close();
  }
  sqlState.db = new SQL.Database();
  sqlState.db.run(SQL_SEED_SCRIPT);
}

function dichLoiSqlSangTiengViet(msg) {
  const text = String(msg || "");
  if (text.includes("no such table")) return `Lỗi SQL: Bảng không tồn tại (${text}). Hãy kiểm tra tên bảng HocSinh, MonHoc hoặc DiemThi.`;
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
    if (!sqlState.db) khoiTaoDuLieuMauSql(SQL);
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
  if (status) status.textContent = "Đang khôi phục dữ liệu gốc (HocSinh, MonHoc, DiemThi)...";
  try {
    const SQL = await taiThuVienSqlJs();
    khoiTaoDuLieuMauSql(SQL);
    if (wrap) wrap.innerHTML = "";
    if (status) status.textContent = "Đã khôi phục CSDL mẫu ban đầu thành công!";
  } catch (err) {
    if (status) status.textContent = dichLoiSqlSangTiengViet(err && err.message ? err.message : err);
  }
}

function khoiTaoSqlUI() {
  veSoDoBangSql();
  if (sqlState.uiBound) return;
  sqlState.uiBound = true;

  const sampleSelect = document.getElementById("sqlSampleSelect");
  const editor = document.getElementById("sqlEditor");
  const btnRun = document.getElementById("sqlBtnRun");
  const btnResetDb = document.getElementById("sqlBtnResetDb");
  const btnClear = document.getElementById("sqlBtnClear");

  if (editor && !editor.value.trim()) {
    editor.value = SQL_SAMPLES[0];
  }

  if (sampleSelect) {
    sampleSelect.addEventListener("change", () => {
      const idx = parseInt(sampleSelect.value, 10);
      if (editor && Number.isInteger(idx) && SQL_SAMPLES[idx]) {
        editor.value = SQL_SAMPLES[idx];
      }
    });
  }
  if (btnRun) btnRun.addEventListener("click", chayCauLenhSql);
  if (btnResetDb) btnResetDb.addEventListener("click", khoiTaoLaiCsdlSql);
  if (btnClear) {
    btnClear.addEventListener("click", () => {
      if (editor) editor.value = "";
      const wrap = document.getElementById("sqlResultWrap");
      const status = document.getElementById("sqlStatus");
      if (wrap) wrap.innerHTML = "";
      if (status) status.textContent = "Đã xóa khung soạn thảo SQL.";
    });
  }
}

document.addEventListener("DOMContentLoaded", khoiTaoSqlUI);
