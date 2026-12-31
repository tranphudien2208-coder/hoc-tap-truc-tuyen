const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxSJ9aMYrXAobg-PN26Zae4uzIeErNzP7CikVZCiKdnZ7TUMDbMwZ4eJcfstmfbdRbBwg/exec";
const ESSAY_API_URL = "https://script.google.com/macros/s/AKfycbwyuJYw7w-clcvLnwO1fbDARWsvWVY05xgL8LI5jpICqRq_wdahMeYoE7km_RPuS0kTVw/exec";
const LESSON_BACKEND_VERSION = "teacher-auth-v2.8";
const SUPPORTED_BACKEND_VERSIONS = ["teacher-auth-v2.6", "teacher-auth-v2.7", "teacher-auth-v2.8"];
const KHOA_DANH_SACH_GIAO_VIEN = "schoolTeacherProfiles";
const KHOA_PHIEN_GIAO_VIEN = "schoolTeacherSession";
const KHOA_GIAO_DIEN = "hocTapTheme";
const KHOA_CAU_LAM_SAI = "hocTapCauLamSai";
const KHOA_TIEN_DO_ON_TAP = "hocTapTienDoOnTap";
const KHOA_KHOI_LOP_HS = "hocTapStudentGradeV1";
const KHOA_HO_SO_HS = "hocTapStudentPassportV1";
const KHOA_ACADEMY_2D_SHARED = "hocTapAcademy2D";
const KHOA_LAB3D_VISITED_SHARED = "hocTapLab3dVisitedV1";

function docKhoiLopHocSinh() {
  try {
    const raw = String(localStorage.getItem(KHOA_KHOI_LOP_HS) || "").trim();
    if (/^(?:[1-9]|1[0-2])$/.test(raw)) return raw;
  } catch (_) {}
  return "";
}

function luuKhoiLopHocSinh(lop) {
  const cleaned = String(lop || "").trim();
  try {
    if (!cleaned) {
      localStorage.removeItem(KHOA_KHOI_LOP_HS);
      return "";
    }
    if (/^(?:[1-9]|1[0-2])$/.test(cleaned)) {
      localStorage.setItem(KHOA_KHOI_LOP_HS, cleaned);
      return cleaned;
    }
  } catch (_) {}
  return docKhoiLopHocSinh();
}

function layCapHocTuLop(lop) {
  const n = Number(String(lop || "").trim());
  if (!Number.isInteger(n) || n < 1 || n > 12) return "";
  if (n <= 5) return "primary";
  if (n <= 9) return "secondary";
  return "high";
}

const TIEN_TO_KHO_BAI = "schoolTeacherLessons:";
const TIEN_TO_BAN_NHAP = "teacherLessonDraft:";

let duLieuBaiHoc = [];

function moTrangAdmin() {
  window.location.href = "admin.html";
}


function chuanHoaTimKiem(giaTri) {
  return String(giaTri || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .trim();
}

function khoaTheoTenGiaoVien(tenGiaoVien) {
  return encodeURIComponent(String(tenGiaoVien || "").trim().toLowerCase());
}

function diemMacDinhCuaLoaiCauHoi(loai) {
  if (loai === "trueFalse" || loai === "essay") return 1;
  return 0.25;
}

function laDiemCauHoiHopLe(diem, choPhepBanNhap = false) {
  const giaTri = Number(diem);
  return Number.isFinite(giaTri)
    && giaTri <= 100
    && (choPhepBanNhap ? giaTri >= 0 : giaTri > 0);
}

function layDiemToiDaCauHoi(cauHoi) {
  if (cauHoi && cauHoi.points !== undefined) return Number(cauHoi.points);
  return diemMacDinhCuaLoaiCauHoi(cauHoi && cauHoi.type);
}

function layKhoaKhoBai(tenGiaoVien) {
  return `${TIEN_TO_KHO_BAI}${khoaTheoTenGiaoVien(tenGiaoVien)}`;
}

function docDanhSachHoSoGiaoVien() {
  const raw = localStorage.getItem(KHOA_DANH_SACH_GIAO_VIEN);
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (data.version !== 1 || !Array.isArray(data.names) || !data.names.every((name) => typeof name === "string")) {
    throw new Error("Danh sách hồ sơ giáo viên không hợp lệ");
  }
  return data.names;
}

function laCauHoiHopLe(item, choPhepBanNhap = false, anDapAn = false) {
  if (!item || typeof item.q !== "string") return false;
  if (
    item.explanation !== undefined
    && (typeof item.explanation !== "string" || item.explanation.length > 20000)
  ) return false;
  if (item.points !== undefined && !laDiemCauHoiHopLe(item.points, choPhepBanNhap)) return false;
  if (item.type === "essay") {
    return laBaremHopLe(item.rubric, choPhepBanNhap, anDapAn);
  }
  if (item.type === "trueFalse") {
    const coCau = Array.isArray(item.statements)
      && item.statements.length === 4
      && item.statements.every((statement) => typeof statement === "string");
    if (!coCau) return false;
    if (anDapAn && item.answers === undefined) return true;
    return Array.isArray(item.answers)
      && item.answers.length === 4
      && item.answers.every((answer) => typeof answer === "boolean");
  }
  const coLuaChon = (!item.type || item.type === "multiple")
    && Array.isArray(item.opts)
    && item.opts.length === 4
    && item.opts.every((option) => typeof option === "string");
  if (!coLuaChon) return false;
  if (anDapAn && item.ans === undefined) return true;
  return Number.isInteger(Number(item.ans))
    && Number(item.ans) >= 0
    && Number(item.ans) <= 3;
}

function laBaremHopLe(rubric, choPhepDangNhap = false, anMoTa = false) {
  return Array.isArray(rubric)
    && rubric.length > 0
    && rubric.every((criterion) => (
      criterion
      && typeof criterion.criterion === "string"
      && (choPhepDangNhap || criterion.criterion.trim())
      && (anMoTa
        ? (criterion.description === undefined || typeof criterion.description === "string")
        : (typeof criterion.description === "string" && (choPhepDangNhap || criterion.description.trim())))
      && Number.isFinite(Number(criterion.maxPoints))
      && (choPhepDangNhap ? Number(criterion.maxPoints) >= 0 : Number(criterion.maxPoints) > 0)
    ))
    && rubric.reduce((sum, criterion) => sum + Number(criterion.maxPoints), 0) <= 100;
}

function docKhoBaiGiaoVien(tenGiaoVien) {
  const raw = localStorage.getItem(layKhoaKhoBai(tenGiaoVien));
  if (!raw) return [];
  const data = JSON.parse(raw);
  const baiHopLe = (bai) => (
    bai
    && typeof bai.id === "string"
    && typeof bai.tieuDe === "string"
    && typeof bai.monHoc === "string"
    && typeof bai.chuDe === "string"
    && typeof bai.tomTat === "string"
    && typeof bai.giaoVien === "string"
    && (bai.lopHoc === undefined || (typeof bai.lopHoc === "string" && /^(?:[1-9]|1[0-2])?$/.test(bai.lopHoc)))
    && (bai.thoiLuongPhut === undefined
      || (Number.isInteger(Number(bai.thoiLuongPhut)) && Number(bai.thoiLuongPhut) >= 0 && Number(bai.thoiLuongPhut) <= 480))
    && (bai.tronCauHoi === undefined || typeof bai.tronCauHoi === "boolean")
    && (bai.tronDapAn === undefined || typeof bai.tronDapAn === "boolean")
    && Array.isArray(bai.cauHoi)
    && bai.cauHoi.every(laCauHoiHopLe)
  );
  if (data.version !== 1 || !Array.isArray(data.lessons) || !data.lessons.every(baiHopLe)) {
    throw new Error(`Kho bài của ${tenGiaoVien} không hợp lệ`);
  }
  return data.lessons.map((bai) => ({ ...bai, lopHoc: bai.lopHoc || "" }));
}

function luuKhoBaiGiaoVien(tenGiaoVien, danhSachBai) {
  localStorage.setItem(layKhoaKhoBai(tenGiaoVien), JSON.stringify({ version: 1, lessons: danhSachBai }));
}

function layTatCaBaiHocDiaPhuong() {
  const danhSachGiaoVien = docDanhSachHoSoGiaoVien();
  const daCoHoSo = new Set(danhSachGiaoVien.map((name) => khoaTheoTenGiaoVien(name)));
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || !key.startsWith(TIEN_TO_KHO_BAI)) continue;
    try {
      const name = decodeURIComponent(key.slice(TIEN_TO_KHO_BAI.length)).trim();
      const normalizedName = khoaTheoTenGiaoVien(name);
      if (name && !daCoHoSo.has(normalizedName)) {
        daCoHoSo.add(normalizedName);
        danhSachGiaoVien.push(name);
      }
    } catch (error) {
      console.warn("Bỏ qua khóa kho bài cục bộ không hợp lệ:", error);
    }
  }
  return danhSachGiaoVien.flatMap((tenGiaoVien) => (
    docKhoBaiGiaoVien(tenGiaoVien).map((bai) => [
      bai.id,
      bai.tieuDe,
      bai.tomTat,
      JSON.stringify(bai.cauHoi),
      bai.chuDe,
      bai.monHoc,
      bai.giaoVien,
      "",
      "",
      "",
      bai.lopHoc || "",
      Number(bai.thoiLuongPhut || 0),
      bai.tronCauHoi === true,
      bai.tronDapAn === true,
      bai.trangThai || "published",
      bai.maTruyCap || "",
      bai.thoiGianMo || "",
      bai.thoiGianDong || "",
      bai.gioiHanLuotNop || 0,
      bai.hocKy || "",
      bai.chiKiemTra === true,
      "",
      bai.taiLieu ? JSON.stringify(bai.taiLieu) : "",
      bai.ngayTao || ""
    ])
  ));
}

function thongBaoTienDo(noiDung, laLoi = false) {
  const text = String(noiDung || "");
  const laTrangLamBai = document.body && document.body.dataset.page === "quiz";
  const progressEl = document.getElementById("thongBaoTienDo");
  const submitEl = document.getElementById("trangThaiNopBai");
  if (progressEl) {
    progressEl.textContent = text;
    progressEl.classList.toggle("error", Boolean(laLoi));
  }
  if (!submitEl) return;
  if (!laTrangLamBai) {
    submitEl.textContent = text;
    submitEl.classList.toggle("error", Boolean(laLoi));
    return;
  }
  const laThongBaoTuLuu = /tự lưu/i.test(text);
  const lienQuanNopBai = !laThongBaoTuLuu && /(nộp|chấm|lưu lại|đang gửi|đang xử lý|hệ thống|hết giờ|chưa lưu)/i.test(text);
  if (laLoi || lienQuanNopBai) {
    submitEl.textContent = text;
    submitEl.classList.toggle("error", Boolean(laLoi));
  } else {
    submitEl.textContent = "";
    submitEl.classList.remove("error");
  }
}


function laDeKiemTraKhoaCheDo(baiHoc) {
  if (!baiHoc) return false;
  if (baiHoc[20] === true || String(baiHoc[20] || "").trim().toLowerCase() === "true") return true;
  try {
    const meta = baiHoc[21] ? JSON.parse(baiHoc[21]) : null;
    if (meta && meta.examLocked === true) return true;
  } catch (_) {}
  const thoiLuong = Number(baiHoc[11] || 0);
  const coPin = Boolean(String(baiHoc[15] || "").trim());
  const gioiHanLuot = Number(baiHoc[18] || 0);
  return thoiLuong > 0 || coPin || gioiHanLuot > 0;
}

function docTaiLieuBaiHoc(row) {
  const empty = { videoUrl: "", materials: [] };
  if (!row || !row[22]) return empty;
  try {
    const data = typeof row[22] === "string" ? JSON.parse(row[22]) : row[22];
    if (!data || typeof data !== "object") return empty;
    const videoUrl = typeof data.videoUrl === "string" && /^https:\/\//i.test(data.videoUrl.trim())
      ? data.videoUrl.trim()
      : "";
    const materials = Array.isArray(data.materials)
      ? data.materials
          .filter((m) => m && typeof m.url === "string" && /^https:\/\//i.test(m.url.trim()))
          .map((m) => ({
            title: String(m.title || "Tài liệu đính kèm").trim() || "Tài liệu đính kèm",
            url: m.url.trim()
          }))
      : [];
    return { videoUrl, materials };
  } catch (_) {
    return empty;
  }
}

function chuanHoaLinkEmbedMedia(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!/^https:\/\//i.test(value)) return { kind: "invalid", embedUrl: "" };
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (host === "youtu.be") {
      const id = url.pathname.replace(/^\/+/, "").split("/")[0];
      if (id) return { kind: "iframe", embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (url.pathname.startsWith("/embed/")) return { kind: "iframe", embedUrl: url.href };
      if (url.pathname.startsWith("/shorts/")) {
        const id = url.pathname.slice(8).split("/")[0];
        if (id) return { kind: "iframe", embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
      }
      const v = url.searchParams.get("v");
      if (v) return { kind: "iframe", embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(v)}` };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) return { kind: "iframe", embedUrl: `https://player.vimeo.com/video/${id}` };
    }
    if (host === "drive.google.com") {
      const m = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = (m && m[1]) || url.searchParams.get("id");
      if (id) return { kind: "iframe", embedUrl: `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview` };
    }
    if (/\.(mp4|webm|ogg)(?:$|\?)/i.test(url.pathname)) {
      return { kind: "video", embedUrl: url.href };
    }
    return { kind: "link", embedUrl: url.href };
  } catch (_) {
    return { kind: "invalid", embedUrl: "" };
  }
}

function taoTrinhPhatVideoBaiGiang(rawUrl) {
  const parsed = chuanHoaLinkEmbedMedia(rawUrl);
  if (parsed.kind === "iframe") {
    return `<div class="media-frame lesson-video-frame"><iframe src="${maHoaHTML(parsed.embedUrl)}" title="Video bài giảng" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  }
  if (parsed.kind === "video") {
    return `<video class="lesson-video-player" controls preload="metadata" src="${maHoaHTML(parsed.embedUrl)}">Trình duyệt không hỗ trợ phát video.</video>`;
  }
  if (parsed.kind === "link") {
    return `<p><a class="btn-primary button-link" href="${maHoaHTML(parsed.embedUrl)}" target="_blank" rel="noopener noreferrer">🎬 Mở video bài giảng</a></p>`;
  }
  return "";
}

function chuanHoaLinkXemPDF(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!/^https:\/\//i.test(value)) return "";
  try {
    const url = new URL(value);
    if (url.hostname.toLowerCase() === "drive.google.com") {
      const m = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = (m && m[1]) || url.searchParams.get("id");
      if (id) return `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
    }
    return url.href;
  } catch (_) {
    return "";
  }
}

function layCauHoi(baiHoc) {
  try {
    const cauHoi = JSON.parse(baiHoc[3] || "[]");
    if (!Array.isArray(cauHoi)) throw new Error("Danh sách câu hỏi không hợp lệ");
    const anDapAn = laDeKiemTraKhoaCheDo(baiHoc);
    const duLieuHopLe = cauHoi.every((item) => laCauHoiHopLe(item, false, anDapAn));
    if (!duLieuHopLe) throw new Error("Nội dung câu hỏi không hợp lệ");
    return cauHoi;
  } catch (error) {
    console.error("Không đọc được dữ liệu câu hỏi:", error);
    thongBaoTienDo("Không tải được câu hỏi của bài học này. Vui lòng tải lại trang hoặc báo giáo viên.", true);
    return null;
  }
}

// Kiểm tra vùng soạn thảo có chữ thực sự hay không
function coNoiDung(html) {
  if (!html) return false;
  const temp = document.createElement("div");
  temp.innerHTML = lamSachHTML(html);
  return temp.textContent.trim().length > 0;
}

function maHoaHTML(giaTri) {
  return String(giaTri).replace(/[&<>"']/g, (kyTu) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[kyTu]);
}

let daCauHinhDOMPurify = false;
function laNguonNhungAnToan(src) {
  const s = String(src || "").trim();
  return /^https:\/\/(?:www\.youtube\.com\/embed\/|www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/|drive\.google\.com\/file\/)/i.test(s);
}

function lamSachHTML(html) {
  const raw = String(html || "");
  if (!raw) return "";
  if (window.DOMPurify && typeof window.DOMPurify.sanitize === "function") {
    if (!daCauHinhDOMPurify && typeof window.DOMPurify.addHook === "function") {
      window.DOMPurify.addHook("uponSanitizeElement", (node, data) => {
        if (data.tagName === "iframe") {
          const src = node.getAttribute ? node.getAttribute("src") : "";
          if (!laNguonNhungAnToan(src) && node.parentNode) {
            node.parentNode.removeChild(node);
          }
        }
      });
      daCauHinhDOMPurify = true;
    }
    return window.DOMPurify.sanitize(raw, {
      ADD_TAGS: ["iframe"],
      ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "loading", "referrerpolicy", "scrolling", "target", "rel"],
      FORBID_TAGS: ["script", "style", "object", "embed", "form", "input", "button", "textarea", "select"],
      ALLOW_DATA_ATTR: false
    });
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "text/html");
    doc.querySelectorAll("script, style, object, embed, form, input, button, textarea, select, link, meta").forEach((el) => el.remove());
    doc.querySelectorAll("iframe").forEach((el) => {
      if (!laNguonNhungAnToan(el.getAttribute("src"))) el.remove();
    });
    doc.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = String(attr.value || "").trim();
        if (name.startsWith("on") || name === "srcdoc" || ((name === "href" || name === "src" || name === "xlink:href") && /^(?:javascript|vbscript|data:text\/html)/i.test(val))) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return doc.body.innerHTML;
  } catch (_) {
    return maHoaHTML(raw);
  }
}

function renderMathTrong(vung) {
  if (!vung || typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(vung, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false,
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
    });
  } catch (error) {
    console.error("Không thể hiển thị công thức:", error);
  }
}

function loaiBoBaiHocTrungLap(danhSachBai) {
  const daCo = new Set();
  return danhSachBai.filter((bai) => {
    const khoa = String(bai && (bai[0] || bai[1]) ? (bai[0] || bai[1]) : "").trim();
    if (!khoa) return true;
    if (daCo.has(khoa)) return false;
    daCo.add(khoa);
    return true;
  });
}

function layThongTinNganBaiHoc(row) {
  let soCau = 0;
  let coTuLuan = false;
  let coDuLieuCauHoi = false;
  try {
    if (String(row[3] || "").trim()) {
      const qs = JSON.parse(row[3]);
      if (Array.isArray(qs)) {
        soCau = qs.length;
        coTuLuan = qs.some((q) => q && q.type === "essay");
        coDuLieuCauHoi = true;
      }
    }
  } catch (_) {}
  if (!coDuLieuCauHoi && row[21]) {
    try {
      const meta = typeof row[21] === "string" ? JSON.parse(row[21]) : row[21];
      if (meta && typeof meta === "object") {
        soCau = Number(meta.questionCount || 0);
        coTuLuan = meta.hasEssay === true;
      }
    } catch (_) {}
  }
  return {
    soCau,
    coTuLuan,
    thoiLuong: Number(row[11] || 0),
    coMa: Boolean(String(row[15] || "").trim()),
    moLuc: String(row[16] || "").trim(),
    dongLuc: String(row[17] || "").trim()
  };
}

function dongModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.hidden = true;
}


function apDungGiaoDienDaLuu() {
  let dark = false;
  try {
    dark = localStorage.getItem(KHOA_GIAO_DIEN) === "dark";
  } catch (_) {}
  document.body.classList.toggle("dark-mode", dark);
  document.querySelectorAll(".btn-theme-toggle").forEach((btn) => {
    btn.textContent = btn.dataset.iconOnly === "true"
      ? (dark ? "☀️" : "🌙")
      : (dark ? "☀️ Sáng" : "🌙 Tối");
  });
  const boLocChiTiet = document.getElementById("boLocNangCaoChiTiet");
  if (boLocChiTiet && !boLocChiTiet.dataset.initialized && window.innerWidth <= 650) {
    boLocChiTiet.open = false;
    boLocChiTiet.dataset.initialized = "1";
  }
}

function chuyenDoiGiaoDien() {
  const isDark = !document.body.classList.contains("dark-mode");
  try {
    localStorage.setItem(KHOA_GIAO_DIEN, isDark ? "dark" : "light");
  } catch (_) {}
  apDungGiaoDienDaLuu();
}

let nutDocDangHoatDong = null;
let phienDocVanBanId = 0;
let ttsUtteranceHienTai = null;
let danhSachGiongDoc = [];
let ttsAudioElement = null;
let ttsWatchdogTimer = null;
const ttsAudioCache = new Map();
const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function taiDanhSachGiongDoc() {
  if (!("speechSynthesis" in window) || typeof window.speechSynthesis.getVoices !== "function") return [];
  const voices = window.speechSynthesis.getVoices();
  if (Array.isArray(voices) && voices.length > 0) {
    danhSachGiongDoc = voices;
  }
  return danhSachGiongDoc;
}

if ("speechSynthesis" in window) {
  taiDanhSachGiongDoc();
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", taiDanhSachGiongDoc);
  } else {
    window.speechSynthesis.onvoiceschanged = taiDanhSachGiongDoc;
  }
}

function khoiPhucNutDocVanBan(btn) {
  if (!btn) return;
  btn.dataset.speaking = "0";
  btn.classList.remove("is-speaking");
  if (btn.dataset.originalLabel) {
    btn.textContent = btn.dataset.originalLabel;
  }
  if (btn.dataset.originalTitle !== undefined) {
    btn.title = btn.dataset.originalTitle;
  }
  if (nutDocDangHoatDong === btn) {
    nutDocDangHoatDong = null;
  }
}

function datTrangThaiNutDoc(btn, state) {
  if (!btn) return;
  if (!btn.dataset.originalLabel) btn.dataset.originalLabel = btn.textContent.trim();
  if (btn.dataset.originalTitle === undefined) btn.dataset.originalTitle = btn.title || "";
  const isCompact = btn.dataset.originalLabel === "🔊";
  btn.dataset.speaking = "1";
  btn.classList.add("is-speaking");
  if (state === "loading") {
    btn.textContent = isCompact ? "⏳" : "⏳ Đang tải giọng...";
    btn.title = "Đang tải giọng đọc";
  } else {
    btn.textContent = isCompact ? "⏹️" : "⏹️ Dừng đọc";
    btn.title = "Dừng đọc";
  }
  nutDocDangHoatDong = btn;
}

function layVanBanDeDoc(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll(".btn-tts-inline, .q-title-actions, .q-flag-btn, .katex-mathml, script, style").forEach((node) => node.remove());
  return (clone.innerText || clone.textContent || "")
    .replace(/[🔊⏹️⏳]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tachDoanDocVanBan(text, maxLen = 180) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const parts = clean.match(/[^.!?;:\n]+[.!?;:\n]*/g) || [clean];
  const chunks = [];
  let current = "";
  parts.forEach((part) => {
    const trimmed = part.trim();
    if (!trimmed) return;
    if (trimmed.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const words = trimmed.split(/\s+/);
      words.forEach((w) => {
        if (!current) {
          current = w;
        } else if (current.length + 1 + w.length <= maxLen) {
          current += ` ${w}`;
        } else {
          chunks.push(current);
          current = w;
        }
      });
      return;
    }
    if (!current) {
      current = trimmed;
    } else if (current.length + 1 + trimmed.length <= maxLen) {
      current += ` ${trimmed}`;
    } else {
      chunks.push(current);
      current = trimmed;
    }
  });
  if (current) chunks.push(current);
  return chunks;
}

function chonGiongDocPhuHop(targetLang) {
  const voices = taiDanhSachGiongDoc();
  if (!voices.length) return null;
  const langLower = String(targetLang || "vi-VN").toLowerCase();
  const shortLang = langLower.split("-")[0];
  return voices.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-") === langLower)
    || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(shortLang))
    || null;
}

function thongBaoLoiDocVanBan(noiDung) {
  if (document.body.dataset.page === "quiz") {
    thongBaoTienDo(noiDung, true);
  } else {
    const el = document.getElementById("trangThaiBaiHoc");
    if (el) {
      el.textContent = noiDung;
      el.classList.add("error");
    } else {
      alert(noiDung);
    }
  }
}

function moKhoaAudioTrenDienThoai() {
  if (typeof Audio !== "function") return;
  if (!ttsAudioElement) {
    ttsAudioElement = new Audio();
  }
  try {
    ttsAudioElement.src = SILENT_WAV_DATA_URI;
    const p = ttsAudioElement.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (_) {}
}

function dungAudioTTS() {
  if (ttsWatchdogTimer) {
    clearTimeout(ttsWatchdogTimer);
    ttsWatchdogTimer = null;
  }
  if (ttsAudioElement) {
    try {
      ttsAudioElement.onended = null;
      ttsAudioElement.onerror = null;
      ttsAudioElement.pause();
      ttsAudioElement.removeAttribute("src");
    } catch (_) {}
  }
}

async function phatAudioTTSDuPhong(text, targetLang, btn, sessionId) {
  if (!ESSAY_API_URL) {
    khoiPhucNutDocVanBan(btn);
    thongBaoLoiDocVanBan("Thiết bị chưa có giọng đọc tiếng Việt và chưa cấu hình máy chủ phát âm thanh.");
    return;
  }
  const cacheKey = `${targetLang}:${text.slice(0, 1500)}`;
  let payload = ttsAudioCache.get(cacheKey);
  if (!payload) {
    datTrangThaiNutDoc(btn, "loading");
    try {
      const response = await fetch(ESSAY_API_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "tts",
          text: text.slice(0, 1500),
          lang: targetLang
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data || !data.success || !Array.isArray(data.audioChunks) || data.audioChunks.length === 0) {
        throw new Error((data && data.error) || "Không tạo được âm thanh đọc.");
      }
      payload = { mimeType: data.mimeType || "audio/mpeg", chunks: data.audioChunks };
      ttsAudioCache.set(cacheKey, payload);
    } catch (error) {
      if (sessionId !== phienDocVanBanId) return;
      khoiPhucNutDocVanBan(btn);
      const msg = /Hành động không hợp lệ/i.test(error.message || "")
        ? "Apps Script chấm tự luận chưa cập nhật chức năng đọc giọng nói (tts). Hãy dán essay_backend.gs mới và Deploy New version."
        : `Không phát được giọng nói trên điện thoại: ${error.message}`;
      thongBaoLoiDocVanBan(msg);
      return;
    }
  }

  if (sessionId !== phienDocVanBanId) return;
  datTrangThaiNutDoc(btn, "speaking");
  if (!ttsAudioElement) ttsAudioElement = new Audio();

  const playChunk = (idx) => {
    if (sessionId !== phienDocVanBanId) return;
    if (idx >= payload.chunks.length) {
      khoiPhucNutDocVanBan(btn);
      return;
    }
    ttsAudioElement.onended = () => {
      if (sessionId !== phienDocVanBanId) return;
      playChunk(idx + 1);
    };
    ttsAudioElement.onerror = () => {
      if (sessionId !== phienDocVanBanId) return;
      khoiPhucNutDocVanBan(btn);
      thongBaoLoiDocVanBan("Không thể phát tệp âm thanh trên trình duyệt này (kiểm tra âm lượng / chế độ im lặng).");
    };
    ttsAudioElement.src = `data:${payload.mimeType};base64,${payload.chunks[idx]}`;
    const playPromise = ttsAudioElement.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (sessionId !== phienDocVanBanId) return;
        khoiPhucNutDocVanBan(btn);
        thongBaoLoiDocVanBan("Trình duyệt chặn tự phát âm thanh; hãy bấm lại nút nghe.");
      });
    }
  };
  playChunk(0);
}

function docVanBanTrong(elementId, btn) {
  const dangDocChinhNutNay = Boolean(btn && btn.dataset.speaking === "1");
  const coHoTroSpeech = Boolean("speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function");
  const canHuyTruoc = Boolean(
    (coHoTroSpeech && (window.speechSynthesis.speaking || window.speechSynthesis.pending))
    || ttsAudioElement
    || nutDocDangHoatDong
  );

  phienDocVanBanId += 1;
  const sessionId = phienDocVanBanId;
  ttsUtteranceHienTai = null;
  dungAudioTTS();

  if (canHuyTruoc) {
    if (coHoTroSpeech) window.speechSynthesis.cancel();
    khoiPhucNutDocVanBan(nutDocDangHoatDong);
    if (dangDocChinhNutNay) {
      khoiPhucNutDocVanBan(btn);
      return;
    }
  }

  const el = document.getElementById(elementId);
  if (!el) return;
  const text = layVanBanDeDoc(el);
  if (!text) return;

  const mon = (document.getElementById("hienThiMonHocTag")?.textContent || "").toLowerCase();
  const targetLang = mon.includes("anh") || mon.includes("english") ? "en-US" : "vi-VN";
  const matchedVoice = coHoTroSpeech ? chonGiongDocPhuHop(targetLang) : null;
  const laThietBiDiDong = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

  if (ESSAY_API_URL) {
    moKhoaAudioTrenDienThoai();
  }

  if (!coHoTroSpeech || (laThietBiDiDong && ESSAY_API_URL)) {
    if (ESSAY_API_URL) {
      phatAudioTTSDuPhong(text, targetLang, btn, sessionId);
    } else {
      alert("Trình duyệt trên điện thoại chưa hỗ trợ giọng đọc tiếng Việt.");
    }
    return;
  }

  const chunks = tachDoanDocVanBan(text, 180);
  if (chunks.length === 0) return;

  datTrangThaiNutDoc(btn, "speaking");
  let daBatDauDoc = false;

  const chuyenSangDuPhongNeuThatBai = () => {
    if (sessionId !== phienDocVanBanId) return;
    if (ttsWatchdogTimer) {
      clearTimeout(ttsWatchdogTimer);
      ttsWatchdogTimer = null;
    }
    window.speechSynthesis.cancel();
    ttsUtteranceHienTai = null;
    if (ESSAY_API_URL) {
      phatAudioTTSDuPhong(text, targetLang, btn, sessionId);
    } else {
      khoiPhucNutDocVanBan(btn);
      thongBaoLoiDocVanBan("Điện thoại chưa có gói giọng đọc tiếng Việt hoặc trình duyệt không hỗ trợ phát tiếng.");
    }
  };

  const docDoanTiepTheo = (chunkIndex) => {
    if (sessionId !== phienDocVanBanId) return;
    if (chunkIndex >= chunks.length) {
      if (ttsWatchdogTimer) {
        clearTimeout(ttsWatchdogTimer);
        ttsWatchdogTimer = null;
      }
      ttsUtteranceHienTai = null;
      khoiPhucNutDocVanBan(btn);
      return;
    }

    const utter = new SpeechSynthesisUtterance(chunks[chunkIndex]);
    utter.lang = targetLang;
    if (matchedVoice) utter.voice = matchedVoice;
    utter.rate = 1;
    utter.pitch = 1;
    ttsUtteranceHienTai = utter;

    utter.onstart = () => {
      if (sessionId !== phienDocVanBanId) return;
      daBatDauDoc = true;
      if (ttsWatchdogTimer) {
        clearTimeout(ttsWatchdogTimer);
        ttsWatchdogTimer = null;
      }
    };
    utter.onend = () => {
      if (sessionId !== phienDocVanBanId) return;
      docDoanTiepTheo(chunkIndex + 1);
    };
    utter.onerror = (ev) => {
      if (sessionId !== phienDocVanBanId) return;
      const errCode = ev && ev.error ? String(ev.error) : "";
      if (errCode && ["canceled", "interrupted"].includes(errCode)) {
        return;
      }
      if (!daBatDauDoc && ESSAY_API_URL) {
        chuyenSangDuPhongNeuThatBai();
        return;
      }
      ttsUtteranceHienTai = null;
      khoiPhucNutDocVanBan(btn);
      thongBaoLoiDocVanBan("Không phát được giọng đọc trên trình duyệt này.");
    };

    if (chunkIndex === 0 && !daBatDauDoc) {
      if (ttsWatchdogTimer) clearTimeout(ttsWatchdogTimer);
      ttsWatchdogTimer = setTimeout(() => {
        if (sessionId === phienDocVanBanId && !daBatDauDoc) {
          chuyenSangDuPhongNeuThatBai();
        }
      }, 1400);
    }

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utter);
    } catch (_) {
      chuyenSangDuPhongNeuThatBai();
    }
  };

  if (canHuyTruoc) {
    setTimeout(() => docDoanTiepTheo(0), 60);
  } else {
    docDoanTiepTheo(0);
  }
}

function docDanhSachCauLamSai() {
  try {
    const raw = localStorage.getItem(KHOA_CAU_LAM_SAI);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function capNhatNutCauLamSai() {
  const btn = document.getElementById("btnOnCauSai");
  if (!btn) return;
  const list = docDanhSachCauLamSai();
  btn.hidden = list.length === 0;
  btn.textContent = `Ôn câu hay sai (${list.length})`;
}

function docTienDoOnTap() {
  try {
    const raw = localStorage.getItem(KHOA_TIEN_DO_ON_TAP);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch (_) {
    return {};
  }
}

function luuTienDoOnTap(bai, diem) {
  const id = String(bai[0] || bai[1] || "").trim();
  const scoreNum = Number(diem);
  if (!id || !Number.isFinite(scoreNum)) return null;
  const map = docTienDoOnTap();
  const prev = map[id] || {
    id,
    title: String(bai[1] || ""),
    subject: String(bai[5] || ""),
    grade: String(bai[10] || ""),
    hocKy: String(bai[19] || ""),
    bestScore: 0,
    attempts: 0,
    history: []
  };
  const prevAttempts = Number(prev.attempts || 0);
  const prevBest = Number(prev.bestScore || 0);
  const nextAttempt = prevAttempts + 1;
  const roundedScore = Math.round(Math.max(0, Math.min(10, scoreNum)) * 100) / 100;
  const nowIso = new Date().toISOString();
  const history = Array.isArray(prev.history) ? prev.history.slice() : [];
  history.push({ attempt: nextAttempt, score: roundedScore, at: nowIso });
  prev.title = String(bai[1] || prev.title || "");
  prev.subject = String(bai[5] || prev.subject || "");
  prev.grade = String(bai[10] || prev.grade || "");
  prev.hocKy = String(bai[19] || prev.hocKy || "");
  prev.bestScore = Math.max(prevBest, roundedScore);
  prev.lastScore = roundedScore;
  prev.attempts = nextAttempt;
  prev.history = history.slice(-15);
  prev.updatedAt = nowIso;
  map[id] = prev;
  try {
    localStorage.setItem(KHOA_TIEN_DO_ON_TAP, JSON.stringify(map));
  } catch (_) {}
  return {
    prevAttempts,
    prevBest,
    isNewRecord: prevAttempts >= 1 && roundedScore > prevBest,
    attempts: nextAttempt,
    bestScore: prev.bestScore,
    history: prev.history
  };
}

function taoChuoiLichSuTienDo(rec) {
  if (!rec) return "";
  const list = Array.isArray(rec.history) ? rec.history : [];
  if (!list.length) return "";
  const recent = list.slice(-6);
  const parts = recent.map((h, i) => `Lần ${h.attempt || (i + 1)}: ${Number(h.score || 0).toFixed(1)}đ`);
  if (recent.length >= 2) {
    const diff = Number(recent[recent.length - 1].score || 0) - Number(recent[0].score || 0);
    if (diff > 0.01) parts[parts.length - 1] += ` (+${diff.toFixed(1)}đ 🎉)`;
    else if (diff < -0.01) parts[parts.length - 1] += ` (${diff.toFixed(1)}đ)`;
  }
  return parts.join(" → ");
}

window.taoChuoiLichSuTienDo = taoChuoiLichSuTienDo;

function inVungModal(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  document.body.classList.add("printing-modal");
  el.closest(".app-modal")?.classList.add("print-target");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("printing-modal");
    el.closest(".app-modal")?.classList.remove("print-target");
  }, 300);
}

const KHOA_CACHE_BAI_HOC = "hocTapStudentLessonsCacheV28";
const KHOA_SWR_BAI_HOC = "hocTapStudentLessonsSWR_v1";
const TTL_CACHE_BAI_HOC_MS = 3 * 60 * 1000;

function apDungDanhSachBaiHocTuMang(data, fromV28, baiHocDiaPhuong, loiKhoDiaPhuong, fromCatch, fromSWR) {
  if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
  const dongTuServer = data.slice(1).map((row) => {
    if (fromV28 && Array.isArray(row)) row._fromServerV28 = true;
    return row;
  });
  duLieuBaiHoc = loaiBoBaiHocTrungLap(dongTuServer).filter(
    (row) => String(row[14] || "published").trim().toLowerCase() !== "hidden"
  );
  if (typeof khoiTaoSauKhiTaiBaiHoc === "function") {
    khoiTaoSauKhiTaiBaiHoc({ baiHocDiaPhuong, loiKhoDiaPhuong, fromCatch: Boolean(fromCatch), fromSWR: Boolean(fromSWR) });
  }
}

function luuCacheBaiHocSWR(data, fromV28) {
  const payload = JSON.stringify({ ts: Date.now(), data, fromV28: Boolean(fromV28) });
  try { sessionStorage.setItem(KHOA_CACHE_BAI_HOC, payload); } catch (_) {}
  try { localStorage.setItem(KHOA_SWR_BAI_HOC, payload); } catch (_) {}
}

function docCacheBaiHocSWR() {
  try {
    const raw = localStorage.getItem(KHOA_SWR_BAI_HOC) || sessionStorage.getItem(KHOA_CACHE_BAI_HOC);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.data) && parsed.data.length > 0) {
      return { data: parsed.data, fromV28: parsed.fromV28 === true, ts: Number(parsed.ts || 0) };
    }
  } catch (_) {}
  return null;
}

function laLoiTamThoiMayChu(status, detail) {
  if (status === 429 || status === 503 || status >= 500) return true;
  const msg = String(detail || "");
  return /(?:429|503|quá tải|quá nhiều lệnh gọi đồng thời|too many simultaneous|concurrent|service invoked too many times|<!doctype|<html|lock|timeout|timed out)/i.test(msg);
}

function choTreNgauNhien(baseMs, jitterMaxMs = 1500) {
  const wait = baseMs + Math.floor(Math.random() * jitterMaxMs);
  return new Promise((resolve) => setTimeout(resolve, wait));
}

function taiDanhSachBaiHoc(forceRefresh = false) {
  let baiHocDiaPhuong = [];
  let loiKhoDiaPhuong = null;
  try {
    baiHocDiaPhuong = layTatCaBaiHocDiaPhuong();
  } catch (error) {
    console.error("Không thể đọc bài học lưu trên trình duyệt:", error);
    loiKhoDiaPhuong = error;
  }

  // Stale-While-Revalidate bằng localStorage: hiển thị ngay tức thì (<100ms) nếu có cache
  let daHienThiTuSWR = false;
  let chuKyCu = "";
  const swrCache = docCacheBaiHocSWR();
  if (swrCache && Array.isArray(swrCache.data) && swrCache.data.length > 0) {
    try {
      chuKyCu = JSON.stringify(swrCache.data);
      apDungDanhSachBaiHocTuMang(swrCache.data, swrCache.fromV28, baiHocDiaPhuong, loiKhoDiaPhuong, false, true);
      daHienThiTuSWR = true;
    } catch (_) {
      daHienThiTuSWR = false;
      chuKyCu = "";
    }
  }

  const taiDanhSachCongKhai = async () => {
    // Nếu vừa hiển thị SWR tươi (< TTL) và không bấm Làm mới -> khỏi gọi thừa
    if (!forceRefresh && swrCache && Number.isFinite(swrCache.ts) && (Date.now() - swrCache.ts < TTL_CACHE_BAI_HOC_MS)) {
      return { data: swrCache.data, fromV28: swrCache.fromV28, skippedFetch: true };
    }

    const maxAttempts = 3;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const resV28 = await fetch(`${SCRIPT_URL}?action=getStudentLessons`, { cache: "no-store" });
        const rawText = await resV28.text();
        if (!resV28.ok) {
          if (laLoiTamThoiMayChu(resV28.status, rawText) && attempt + 1 < maxAttempts) {
            await choTreNgauNhien(1000, 2000);
            continue;
          }
          throw new Error(`HTTP ${resV28.status}`);
        }
        let dataV28;
        try {
          dataV28 = JSON.parse(rawText);
        } catch (_) {
          if (attempt + 1 < maxAttempts) {
            await choTreNgauNhien(1000, 2000);
            continue;
          }
          throw new Error("Máy chủ trả về dữ liệu không phải JSON hợp lệ.");
        }
        if (Array.isArray(dataV28)) {
          luuCacheBaiHocSWR(dataV28, true);
          return { data: dataV28, fromV28: true, skippedFetch: false };
        }
        if (dataV28 && typeof dataV28 === "object" && dataV28.success === false) {
          const errMsg = String(dataV28.error || "Không thể tải danh sách bài học");
          if (laLoiTamThoiMayChu(0, errMsg) && attempt + 1 < maxAttempts) {
            await choTreNgauNhien(1000, 2000);
            continue;
          }
          throw new Error(errMsg);
        }

        // Fallback cho backend cũ (v2.7) chưa hỗ trợ action=getStudentLessons
        const resOld = await fetch(`${SCRIPT_URL}?action=getLessons`, { cache: "no-store" });
        if (!resOld.ok) throw new Error(`HTTP ${resOld.status}`);
        const dataOld = await resOld.json();
        if (Array.isArray(dataOld)) {
          luuCacheBaiHocSWR(dataOld, false);
        }
        return { data: dataOld, fromV28: false, skippedFetch: false };
      } catch (err) {
        if (attempt + 1 < maxAttempts && (err instanceof TypeError || laLoiTamThoiMayChu(0, err && err.message))) {
          await choTreNgauNhien(1000, 2000);
          continue;
        }
        throw err;
      }
    }
    throw new Error("Không thể tải danh sách bài học sau nhiều lần thử.");
  };

  taiDanhSachCongKhai()
    .then(({ data, fromV28, skippedFetch }) => {
      if (skippedFetch && daHienThiTuSWR) return;
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
      const chuKyMoi = JSON.stringify(data);
      if (daHienThiTuSWR && chuKyMoi === chuKyCu) return;
      apDungDanhSachBaiHocTuMang(data, fromV28, baiHocDiaPhuong, loiKhoDiaPhuong, false, false);
    })
    .catch((error) => {
      console.error("Không tải được danh sách bài học:", error);
      // Nếu đã hiển thị cache SWR hợp lệ thì giữ nguyên cho học sinh dùng offline
      if (daHienThiTuSWR) return;
      duLieuBaiHoc = baiHocDiaPhuong.filter(
        (row) => String(row[14] || "published").trim().toLowerCase() !== "hidden"
      );
      if (typeof khoiTaoSauKhiTaiBaiHoc === "function") {
        khoiTaoSauKhiTaiBaiHoc({ baiHocDiaPhuong, loiKhoDiaPhuong, fromCatch: true });
      }
    });
}

function moTacVuNhanhTrangChu(action) {
  const mega = document.getElementById("saasMegaMenu");
  const drawer = document.getElementById("mobileNavDrawer");
  if (mega) mega.hidden = true;
  if (drawer) drawer.hidden = true;

  if (action === "wrong" && typeof moModalCauLamSai === "function") {
    moModalCauLamSai();
    return;
  }
  if (action === "outline" && typeof moDeCuongTongHop === "function") {
    moDeCuongTongHop();
    return;
  }
  if (action === "report" && typeof moPhieuTongKet === "function") {
    moPhieuTongKet();
    return;
  }
  if (action === "progress" && typeof moModalChuyenTienDo === "function") {
    moModalChuyenTienDo();
    return;
  }
  window.location.href = `index.html?action=${encodeURIComponent(action)}`;
}

function damBaoMegaMenuVaDrawerTrongNavbar(navbar) {
  const inner = navbar.querySelector(".saas-navbar-inner");
  if (inner && !document.getElementById("saasMegaMenu")) {
    const mega = document.createElement("div");
    mega.id = "saasMegaMenu";
    mega.className = "mega-menu-panel";
    mega.hidden = true;
    mega.innerHTML = `
      <div class="mega-menu-grid">
        <div class="mega-menu-col" data-mega-col="study">
          <p class="mega-col-title"><span class="mega-dot is-purple"></span> CHO HỌC SINH</p>
          <div class="mega-item-list">
            <a class="mega-link-card" href="index.html#danhSachTheBaiHoc">
              <div class="mega-link-head"><span class="mega-link-title">Ôn tập bài học</span><span class="saas-pill is-purple">Ôn thi</span></div>
              <div class="mega-link-desc">Tóm tắt kiến thức, nghe đọc giọng nói, đề cương PDF.</div>
            </a>
            <a class="mega-link-card" href="lam-bai.html">
              <div class="mega-link-head"><span class="mega-link-title">Làm bài kiểm tra</span><span class="saas-pill is-sky">Chấm AI</span></div>
              <div class="mega-link-desc">Trắc nghiệm, Đúng/Sai 4 ý, Tự luận chấm điểm Gemini AI.</div>
            </a>
            <a class="mega-link-card" href="index.html?action=wrong" onclick="event.preventDefault(); moTacVuNhanhTrangChu('wrong');">
              <div class="mega-link-head"><span class="mega-link-title">Sổ tay câu hay sai</span><span class="saas-pill is-green">Ôn nhanh</span></div>
              <div class="mega-link-desc">Tổng hợp câu từng làm sai để luyện lại.</div>
            </a>
            <a class="mega-link-card" href="tro-choi.html">
              <div class="mega-link-head"><span class="mega-link-title">Trò chơi ôn bài</span><span class="saas-pill is-amber">Vừa học vừa chơi</span></div>
              <div class="mega-link-desc">Ai Là Triệu Phú, Binary Flip, Bắn Thiên Thạch Telex/VNI.</div>
            </a>
            <a class="mega-link-card" href="so-do-tu-duy.html">
              <div class="mega-link-head"><span class="mega-link-title">🧠 Sơ đồ tư duy AI</span><span class="saas-pill is-sky">Mới</span></div>
              <div class="mega-link-desc">Tạo từ prompt, chỉnh sửa SVG, xuất PNG 2× &amp; nộp bài nhóm.</div>
            </a>
          </div>
        </div>
        <div class="mega-menu-col" data-mega-col="tools">
          <p class="mega-col-title"><span class="mega-dot is-teal"></span> PHÒNG THỰC HÀNH</p>
          <div class="mega-item-list">
            <a class="mega-link-card" href="cong-cu.html?tab=converter">
              <div class="mega-link-head"><span class="mega-link-title">Hệ đếm &amp; Đơn vị</span><span class="saas-pill is-green">Tin 6 &amp; 10</span></div>
              <div class="mega-link-desc">Đổi cơ số 2/8/10/16 và Bit/Byte/MB/GB.</div>
            </a>
            <a class="mega-link-card" href="cong-cu.html?tab=playground">
              <div class="mega-link-head"><span class="mega-link-title">Python &amp; HTML/CSS</span><span class="saas-pill is-purple">THCS–THPT</span></div>
              <div class="mega-link-desc">Chạy code trực tiếp trên trình duyệt.</div>
            </a>
            <a class="mega-link-card" href="cong-cu.html?tab=typing">
              <div class="mega-link-head"><span class="mega-link-title">Gõ phím, Chuột, Thư mục &amp; Mê cung</span><span class="saas-pill is-amber">Tiểu học</span></div>
              <div class="mega-link-desc">Luyện kỹ năng Tin học cơ bản.</div>
            </a>
            <a class="mega-link-card" href="cong-cu.html?tab=algo">
              <div class="mega-link-head"><span class="mega-link-title">Thuật toán, SQL, Pixel &amp; Bảng tính</span><span class="saas-pill is-sky">THCS–THPT</span></div>
              <div class="mega-link-desc">Sắp xếp trực quan, SQLite, RGB 24-bit &amp; hàm Excel.</div>
            </a>
            <a class="mega-link-card" href="soan-thao.html">
              <div class="mega-link-head"><span class="mega-link-title">📝 Soạn thảo Word Mini</span><span class="saas-pill is-amber">Mới</span></div>
              <div class="mega-link-desc">Mô phỏng Microsoft Word: định dạng, bảng, ảnh, lề A4 &amp; xuất .doc.</div>
            </a>
          </div>
        </div>
        <div class="mega-menu-col" data-mega-col="resources">
          <p class="mega-col-title"><span class="mega-dot is-purple"></span> TIỆN ÍCH &amp; TRỢ LÝ AI</p>
          <div class="mega-quick-box">
            <span class="mega-quick-label">TÁC VỤ NHANH</span>
            <button type="button" class="mega-quick-row" onclick="moTacVuNhanhTrangChu('progress')"><span>Xuất / Nhập mã tiến độ phòng máy</span><span>→</span></button>
            <button type="button" class="mega-quick-row" onclick="moTacVuNhanhTrangChu('outline')"><span>Tải Đề cương ôn tập PDF</span><span>→</span></button>
            <button type="button" class="mega-quick-row" onclick="moTacVuNhanhTrangChu('report')"><span>Xem Phiếu tổng kết điểm</span><span>→</span></button>
          </div>
        </div>
      </div>
      <div class="mega-menu-footer">
        <strong>Tính năng nổi bật:</strong>
        <span class="mega-feature-chip">GDPT 2018</span>
        <span class="mega-feature-chip">Chấm tự luận AI</span>
        <span class="mega-feature-chip">Thẻ ghi nhớ Flashcard</span>
        <span class="mega-feature-chip">Phòng máy không cần cài đặt</span>
      </div>`;
    inner.appendChild(mega);
  }
  if (!document.getElementById("mobileNavDrawer")) {
    const drawer = document.createElement("div");
    drawer.id = "mobileNavDrawer";
    drawer.className = "mobile-nav-drawer";
    drawer.hidden = true;
    drawer.innerHTML = `
      <div class="mobile-drawer-section">
        <h4>Cho học sinh</h4>
        <div class="mobile-drawer-links">
          <a class="mobile-drawer-link" href="index.html#danhSachTheBaiHoc"><span>📖 Ôn tập bài học</span><span>→</span></a>
          <a class="mobile-drawer-link" href="lam-bai.html"><span>✏️ Làm bài kiểm tra</span><span>→</span></a>
          <a class="mobile-drawer-link" href="tro-choi.html"><span>🎮 Trò chơi ôn bài</span><span>→</span></a>
          <a class="mobile-drawer-link" href="so-do-tu-duy.html"><span>🧠 Sơ đồ tư duy AI</span><span>→</span></a>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('wrong')"><span>📝 Sổ tay câu hay sai</span><span>→</span></button>
        </div>
      </div>
      <div class="mobile-drawer-section">
        <h4>Phòng thực hành &amp; Tiện ích</h4>
        <div class="mobile-drawer-links">
          <a class="mobile-drawer-link" href="cong-cu.html"><span>🔧 Công cụ Tin học</span><span>→</span></a>
          <a class="mobile-drawer-link" href="soan-thao.html"><span>📝 Soạn thảo Word Mini</span><span>→</span></a>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('outline')"><span>📄 Đề cương ôn tập PDF</span><span>→</span></button>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('report')"><span>📊 Phiếu tổng kết điểm</span><span>→</span></button>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('progress')"><span>💾 Mã tiến độ phòng máy</span><span>→</span></button>
          <a class="mobile-drawer-link" href="admin.html"><span>👩‍🏫 Trang Giáo viên</span><span>→</span></a>
        </div>
      </div>`;
    navbar.appendChild(drawer);
  }
}

const PASSPORT_RANKS = [
  { minXp: 0, title: "Tân binh Số", icon: "🌱" },
  { minXp: 150, title: "Học viên Tích cực", icon: "📘" },
  { minXp: 400, title: "Kỹ sư Tập sự", icon: "🛠️" },
  { minXp: 800, title: "Chuyên gia Tin học", icon: "💻" },
  { minXp: 1500, title: "Bậc thầy Công nghệ", icon: "🚀" },
  { minXp: 2500, title: "Huyền thoại Số", icon: "👑" }
];

function layNgayCucBoYYYYMMDD(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function layNgayHomQuaYYYYMMDD(todayStr) {
  const parts = String(todayStr || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    const dt = new Date();
    dt.setDate(dt.getDate() - 1);
    return layNgayCucBoYYYYMMDD(dt);
  }
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() - 1);
  return layNgayCucBoYYYYMMDD(dt);
}

function taoHoSoHocSinhMacDinh() {
  return {
    displayName: "",
    className: "",
    streakDays: 0,
    bestStreak: 0,
    lastActiveDate: "",
    quizCount: 0,
    highScoreCount: 0,
    wrongReviewCount: 0
  };
}

function docHoSoHocSinh() {
  const base = taoHoSoHocSinhMacDinh();
  try {
    const raw = localStorage.getItem(KHOA_HO_SO_HS);
    if (!raw) return base;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return base;
    return {
      displayName: String(data.displayName || "").trim().slice(0, 60),
      className: String(data.className || "").trim().slice(0, 24),
      streakDays: Math.max(0, Math.floor(Number(data.streakDays) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(data.bestStreak) || 0)),
      lastActiveDate: /^\d{4}-\d{2}-\d{2}$/.test(String(data.lastActiveDate || "")) ? String(data.lastActiveDate) : "",
      quizCount: Math.max(0, Math.floor(Number(data.quizCount) || 0)),
      highScoreCount: Math.max(0, Math.floor(Number(data.highScoreCount) || 0)),
      wrongReviewCount: Math.max(0, Math.floor(Number(data.wrongReviewCount) || 0))
    };
  } catch (_) {
    return base;
  }
}

function luuHoSoHocSinh(passport) {
  try {
    localStorage.setItem(KHOA_HO_SO_HS, JSON.stringify(passport));
  } catch (_) {}
  return passport;
}

function docAcademy2DAnToan() {
  const base = {
    xp: 0,
    bestXp: 0,
    stars: 0,
    skin: "student",
    dailyDate: "",
    questsDone: { arena: false, binary: false, meteor: false, cyber: false },
    badgeUnlocked: false
  };
  try {
    const raw = localStorage.getItem(KHOA_ACADEMY_2D_SHARED);
    if (!raw) return base;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return base;
    return {
      ...data,
      xp: Math.max(0, Math.floor(Number(data.xp) || 0)),
      bestXp: Math.max(0, Math.floor(Number(data.bestXp) || 0)),
      stars: Math.max(0, Math.floor(Number(data.stars) || 0)),
      skin: typeof data.skin === "string" && data.skin ? data.skin : "student",
      dailyDate: typeof data.dailyDate === "string" ? data.dailyDate : "",
      questsDone: (data.questsDone && typeof data.questsDone === "object")
        ? {
          arena: Boolean(data.questsDone.arena),
          binary: Boolean(data.questsDone.binary),
          meteor: Boolean(data.questsDone.meteor),
          cyber: Boolean(data.questsDone.cyber)
        }
        : base.questsDone,
      badgeUnlocked: Boolean(data.badgeUnlocked)
    };
  } catch (_) {
    return base;
  }
}

function docLab3dVisitedAnToan() {
  try {
    const raw = localStorage.getItem(KHOA_LAB3D_VISITED_SHARED);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return [...new Set(arr.filter((k) => typeof k === "string" && k.trim()).map((k) => k.trim()))];
  } catch (_) {
    return [];
  }
}

function ghiNhanHoatDongHocTapNgay() {
  const passport = docHoSoHocSinh();
  const today = layNgayCucBoYYYYMMDD();
  const yesterday = layNgayHomQuaYYYYMMDD(today);
  if (passport.lastActiveDate !== today) {
    if (passport.lastActiveDate === yesterday) {
      passport.streakDays = Math.max(1, passport.streakDays + 1);
    } else {
      passport.streakDays = 1;
    }
    passport.bestStreak = Math.max(passport.bestStreak, passport.streakDays);
    passport.lastActiveDate = today;
    luuHoSoHocSinh(passport);
  }
  return passport;
}

let passportToastTimer = null;
function hienToastThuongPassport(message, subtext = "") {
  if (!document.body || !document.body.classList.contains("student-page")) return;
  let toast = document.getElementById("passportRewardToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "passportRewardToast";
    toast.className = "passport-reward-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<strong class="passport-toast-main">${maHoaHTML(message)}</strong>${subtext ? `<span class="passport-toast-sub">${maHoaHTML(subtext)}</span>` : ""}`;
  toast.classList.add("is-visible");
  if (passportToastTimer) clearTimeout(passportToastTimer);
  passportToastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 3800);
}

function congThuongHocTap({ xp = 0, stars = 0, reason = "", fromQuizScore = null } = {}) {
  const addXp = Math.max(0, Math.round(Number(xp) || 0));
  const addStars = Math.max(0, Math.round(Number(stars) || 0));

  const academy = docAcademy2DAnToan();
  academy.xp += addXp;
  academy.bestXp = Math.max(academy.bestXp, academy.xp);
  academy.stars += addStars;
  try {
    localStorage.setItem(KHOA_ACADEMY_2D_SHARED, JSON.stringify(academy));
  } catch (_) {}

  const passport = ghiNhanHoatDongHocTapNgay();
  if (fromQuizScore !== null && Number.isFinite(Number(fromQuizScore))) {
    passport.quizCount += 1;
    if (Number(fromQuizScore) >= 9) {
      passport.highScoreCount += 1;
    }
    luuHoSoHocSinh(passport);
  }

  capNhatNutPassportTrenNavbar();

  const parts = [];
  if (addXp > 0) parts.push(`+${addXp} XP`);
  if (addStars > 0) parts.push(`+${addStars} ⭐`);
  parts.push(`🔥 Chuỗi ${passport.streakDays} ngày`);
  hienToastThuongPassport(parts.join(" · "), reason || "");

  return { passport, academy };
}

function tinhTongQuanHoSoHocSinh() {
  const passport = docHoSoHocSinh();
  const academy = docAcademy2DAnToan();
  const progressMap = docTienDoOnTap();
  const progressList = Object.values(progressMap || {});
  const lab3dVisited = docLab3dVisitedAnToan();
  const defaultGrade = docKhoiLopHocSinh();

  const totalQuizzes = Math.max(passport.quizCount, progressList.length);
  const hasHighScore9 = passport.highScoreCount >= 1
    || progressList.some((r) => Number(r && r.bestScore) >= 9);
  const lab3dCount = Math.min(10, lab3dVisited.length);
  const questsDoneCount = Object.values(academy.questsDone || {}).filter(Boolean).length;
  const xp = academy.xp;
  const stars = academy.stars;

  let rankIdx = 0;
  for (let i = 0; i < PASSPORT_RANKS.length; i += 1) {
    if (xp >= PASSPORT_RANKS[i].minXp) rankIdx = i;
  }
  const rank = PASSPORT_RANKS[rankIdx];
  const nextRank = PASSPORT_RANKS[rankIdx + 1] || null;
  let progressPct = 100;
  let xpToNext = 0;
  if (nextRank) {
    const span = Math.max(1, nextRank.minXp - rank.minXp);
    progressPct = Math.max(0, Math.min(100, Math.round(((xp - rank.minXp) / span) * 100)));
    xpToNext = Math.max(0, nextRank.minXp - xp);
  }

  const badges = [
    {
      id: "first_quiz",
      icon: "🚀",
      title: "Khởi hành đầu tiên",
      condition: "Hoàn thành ≥ 1 bài ôn tập",
      unlocked: totalQuizzes >= 1
    },
    {
      id: "high_score",
      icon: "🌟",
      title: "Điểm cao xuất sắc",
      condition: "Đạt ≥ 9.0 điểm ít nhất 1 bài",
      unlocked: hasHighScore9
    },
    {
      id: "streak_3",
      icon: "🔥",
      title: "Chăm chỉ 3 ngày",
      condition: "Chuỗi học liên tiếp ≥ 3 ngày",
      unlocked: passport.bestStreak >= 3
    },
    {
      id: "streak_7",
      icon: "🔥",
      title: "Kỷ luật 7 ngày",
      condition: "Chuỗi học liên tiếp ≥ 7 ngày",
      unlocked: passport.bestStreak >= 7
    },
    {
      id: "lab3d_5",
      icon: "🧊",
      title: "Khám phá Phòng Lab 3D",
      condition: "Mở ≥ 5/10 thiết bị 3D",
      unlocked: lab3dCount >= 5
    },
    {
      id: "lab3d_10",
      icon: "🏆",
      title: "Bậc thầy Phòng Lab 3D",
      condition: "Mở đủ 10/10 thiết bị 3D",
      unlocked: lab3dCount >= 10
    },
    {
      id: "academy_2",
      icon: "🎮",
      title: "Chiến binh Quảng trường 2D",
      condition: "Hoàn thành ≥ 2 khu vực 2D",
      unlocked: questsDoneCount >= 2
    },
    {
      id: "xp_500",
      icon: "⚡",
      title: "Tích lũy 500 XP",
      condition: "Đạt tổng ≥ 500 XP",
      unlocked: xp >= 500
    }
  ];

  return {
    passport,
    academy,
    defaultGrade,
    totalQuizzes,
    lab3dCount,
    questsDoneCount,
    xp,
    stars,
    rank,
    nextRank,
    progressPct,
    xpToNext,
    badges,
    unlockedBadgeCount: badges.filter((b) => b.unlocked).length
  };
}

function damBaoNutPassportTrenNavbar(navbar) {
  if (!navbar || !document.body || !document.body.classList.contains("student-page")) return;
  const actions = navbar.querySelector(".nav-actions");
  if (actions && !document.getElementById("navPassportBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "navPassportBtn";
    btn.className = "nav-passport-btn";
    btn.setAttribute("aria-label", "Mở Hồ sơ học sinh");
    btn.title = "Hồ sơ Học sinh (Student Passport)";
    btn.onclick = () => moModalStudentPassport();
    const themeBtn = actions.querySelector(".btn-theme-toggle");
    if (themeBtn) actions.insertBefore(btn, themeBtn);
    else actions.appendChild(btn);
  }

  const drawer = document.getElementById("mobileNavDrawer");
  if (drawer && !document.getElementById("drawerPassportBtn")) {
    const dBtn = document.createElement("button");
    dBtn.type = "button";
    dBtn.id = "drawerPassportBtn";
    dBtn.className = "drawer-passport-btn";
    dBtn.onclick = () => {
      drawer.hidden = true;
      const ham = document.getElementById("navHamburgerBtn");
      if (ham) ham.setAttribute("aria-expanded", "false");
      moModalStudentPassport();
    };
    const firstChild = drawer.firstElementChild;
    if (firstChild) drawer.insertBefore(dBtn, firstChild);
    else drawer.appendChild(dBtn);
  }
  capNhatNutPassportTrenNavbar();
}

function capNhatNutPassportTrenNavbar() {
  if (!document.body || !document.body.classList.contains("student-page")) return;
  const summary = tinhTongQuanHoSoHocSinh();
  const navBtn = document.getElementById("navPassportBtn");
  if (navBtn) {
    navBtn.innerHTML = `<span class="passport-pill-streak">🔥${summary.passport.streakDays}</span><span class="passport-pill-xp"> · ⚡ ${summary.xp} XP</span>`;
  }
  const drawerBtn = document.getElementById("drawerPassportBtn");
  if (drawerBtn) {
    drawerBtn.textContent = `🪪 Hồ sơ học sinh (🔥 ${summary.passport.streakDays} · ⚡ ${summary.xp} XP)`;
  }
}

function damBaoModalStudentPassport() {
  let modal = document.getElementById("modalStudentPassport");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "modalStudentPassport";
  modal.className = "app-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "tieuDeStudentPassport");
  modal.innerHTML = `
    <div class="app-modal-content card passport-modal-content">
      <div class="app-modal-header">
        <h4 id="tieuDeStudentPassport">🪪 Hồ sơ Học sinh (Student Passport)</h4>
        <button type="button" class="btn-secondary btn-sm" onclick="dongModal('modalStudentPassport')">Đóng</button>
      </div>
      <div id="passportModalBody"></div>
    </div>
  `;
  modal.addEventListener("click", (e) => {
    if (e.target === modal) dongModal("modalStudentPassport");
  });
  document.body.appendChild(modal);
  return modal;
}

function veNoiDungModalStudentPassport() {
  const body = document.getElementById("passportModalBody");
  if (!body) return;
  const s = tinhTongQuanHoSoHocSinh();
  const gradeOptions = [`<option value="">-- Chưa cố định --</option>`]
    .concat(Array.from({ length: 12 }, (_, idx) => {
      const g = String(idx + 1);
      return `<option value="${g}"${s.defaultGrade === g ? " selected" : ""}>Lớp ${g}</option>`;
    }))
    .join("");
  const rankFooter = s.nextRank
    ? `Còn <strong>${s.xpToNext} XP</strong> để lên ${maHoaHTML(s.nextRank.icon)} <strong>${maHoaHTML(s.nextRank.title)}</strong> (${s.nextRank.minXp} XP)`
    : `🎉 Em đã đạt cấp bậc cao nhất!`;

  const badgesHtml = s.badges.map((b) => `
    <div class="passport-badge-card${b.unlocked ? " is-unlocked" : " is-locked"}">
      <div class="passport-badge-icon" aria-hidden="true">${b.icon}</div>
      <div class="passport-badge-info">
        <strong>${maHoaHTML(b.title)}</strong>
        <span>${b.unlocked ? "✅ Đã mở khóa" : maHoaHTML(b.condition)}</span>
      </div>
    </div>
  `).join("");

  body.innerHTML = `
    <div class="passport-rank-card">
      <div class="passport-rank-head">
        <div class="passport-rank-title">
          <span class="passport-rank-emoji" aria-hidden="true">${s.rank.icon}</span>
          <div>
            <small>Cấp bậc hiện tại</small>
            <strong>${maHoaHTML(s.rank.title)}</strong>
          </div>
        </div>
        <span class="passport-rank-badge">${s.unlockedBadgeCount}/${s.badges.length} huy hiệu</span>
      </div>
      <div class="passport-xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.progressPct}">
        <div class="passport-xp-fill" style="width:${s.progressPct}%;"></div>
      </div>
      <p class="passport-xp-meta">${s.xp} XP · ${rankFooter}</p>
    </div>

    <div class="passport-stats-grid">
      <div class="passport-stat-tile">
        <span>🔥 Chuỗi ngày học</span>
        <strong>${s.passport.streakDays} ngày</strong>
        <small>Kỷ lục: ${s.passport.bestStreak} ngày</small>
      </div>
      <div class="passport-stat-tile">
        <span>⚡ Tổng XP</span>
        <strong>${s.xp} XP</strong>
        <small>Từ bài học, 2D &amp; 3D</small>
      </div>
      <div class="passport-stat-tile">
        <span>⭐ Sao tri thức</span>
        <strong>${s.stars} ⭐</strong>
        <small>Thưởng điểm ≥ 9.0 &amp; nhiệm vụ</small>
      </div>
      <div class="passport-stat-tile">
        <span>📚 Bài / Lab 3D</span>
        <strong>${s.totalQuizzes} bài</strong>
        <small>Lab 3D: ${s.lab3dCount}/10 thiết bị</small>
      </div>
    </div>

    <form class="passport-profile-form" onsubmit="event.preventDefault(); luuThongTinHoSoHocSinhTuModal();">
      <div class="passport-form-grid">
        <div class="input-group">
          <label for="ppDisplayName">Tên hiển thị (tùy chọn)</label>
          <input type="text" id="ppDisplayName" maxlength="60" placeholder="VD: Minh Anh" value="${maHoaHTML(s.passport.displayName)}">
        </div>
        <div class="input-group">
          <label for="ppClassName">Lớp của em</label>
          <input type="text" id="ppClassName" maxlength="24" placeholder="VD: 7A1" value="${maHoaHTML(s.passport.className)}">
        </div>
        <div class="input-group">
          <label for="ppGradeSelect">Khối lớp mặc định</label>
          <select id="ppGradeSelect">${gradeOptions}</select>
        </div>
      </div>
      <div class="passport-form-actions">
        <button type="submit" class="btn-primary btn-sm">💾 Lưu hồ sơ</button>
        <button type="button" class="btn-secondary btn-sm" onclick="moSaoLuuTienDoTuPassport()">💾 Sao lưu / Chuyển mã tiến độ</button>
        <span id="ppSaveStatus" class="inline-status" role="status" aria-live="polite"></span>
      </div>
    </form>

    <div class="passport-badges-section">
      <h5>🏅 Bộ sưu tập 8 Huy hiệu học tập</h5>
      <div class="passport-badges-grid">${badgesHtml}</div>
    </div>
  `;
}

function luuThongTinHoSoHocSinhTuModal() {
  const passport = docHoSoHocSinh();
  const nameEl = document.getElementById("ppDisplayName");
  const classEl = document.getElementById("ppClassName");
  const gradeEl = document.getElementById("ppGradeSelect");
  if (nameEl) passport.displayName = nameEl.value.trim().slice(0, 60);
  if (classEl) passport.className = classEl.value.trim().slice(0, 24);
  luuHoSoHocSinh(passport);

  if (gradeEl && typeof luuKhoiLopHocSinh === "function") {
    const savedGrade = luuKhoiLopHocSinh(gradeEl.value);
    if (typeof khoiLopNhanhDangChon !== "undefined" && typeof layGiaTriPillKhoiLopTuGrade === "function") {
      khoiLopNhanhDangChon = layGiaTriPillKhoiLopTuGrade(savedGrade);
      const selectLop = document.getElementById("chonLopHoc");
      if (selectLop) {
        selectLop.value = savedGrade && Array.from(selectLop.options).some((o) => o.value === savedGrade) ? savedGrade : "";
      }
      if (typeof capNhatTrangThaiPillKhoiLop === "function") capNhatTrangThaiPillKhoiLop();
      if (typeof locBaiHocTheoChuDe === "function") locBaiHocTheoChuDe(true);
    }
  }

  capNhatNutPassportTrenNavbar();
  const statusEl = document.getElementById("ppSaveStatus");
  if (statusEl) {
    statusEl.classList.remove("error");
    statusEl.textContent = "✅ Đã lưu hồ sơ học sinh!";
  }
}

function moSaoLuuTienDoTuPassport() {
  dongModal("modalStudentPassport");
  if (typeof moModalChuyenTienDo === "function") {
    moModalChuyenTienDo();
  } else {
    window.location.href = "index.html?action=progress";
  }
}

function moModalStudentPassport() {
  const modal = damBaoModalStudentPassport();
  veNoiDungModalStudentPassport();
  modal.hidden = false;
}

window.ghiNhanHoatDongHocTapNgay = ghiNhanHoatDongHocTapNgay;
window.congThuongHocTap = congThuongHocTap;
window.tinhTongQuanHoSoHocSinh = tinhTongQuanHoSoHocSinh;
window.moModalStudentPassport = moModalStudentPassport;
window.capNhatNutPassportTrenNavbar = capNhatNutPassportTrenNavbar;
window.luuThongTinHoSoHocSinhTuModal = luuThongTinHoSoHocSinhTuModal;
window.moSaoLuuTienDoTuPassport = moSaoLuuTienDoTuPassport;

function khoiTaoThanhDieuHuongSaaS() {
  const navbar = document.getElementById("saasNavbar");
  if (!navbar) return;
  damBaoMegaMenuVaDrawerTrongNavbar(navbar);
  damBaoNutPassportTrenNavbar(navbar);
  damBaoCacNutCaiAppPWA();

  const mega = document.getElementById("saasMegaMenu");
  const triggers = navbar.querySelectorAll("[data-mega-trigger]");
  const hamburger = document.getElementById("navHamburgerBtn");
  const drawer = document.getElementById("mobileNavDrawer");
  let closeTimer = null;
  let lastHoverOpenAt = 0;
  let lastHoverKey = "";

  const datTrangThaiMega = (open, activeBtn) => {
    if (!mega) return;
    mega.hidden = !open;
    const activeKey = activeBtn ? (activeBtn.dataset.megaTrigger || "") : "";
    triggers.forEach((btn) => {
      btn.setAttribute("aria-expanded", String(open && (!activeBtn || btn === activeBtn)));
    });
    mega.querySelectorAll("[data-mega-col]").forEach((col) => {
      col.classList.toggle("is-highlighted", Boolean(open && activeKey && col.dataset.megaCol === activeKey));
    });
  };

  if (mega && triggers.length > 0) {
    triggers.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const key = btn.dataset.megaTrigger || "";
        const isCurrentlyOpen = !mega.hidden && btn.getAttribute("aria-expanded") === "true";
        // Tránh cú click ngay sau hover vô tình đóng sập menu
        if (isCurrentlyOpen && key === lastHoverKey && (Date.now() - lastHoverOpenAt) < 480) {
          lastHoverOpenAt = 0;
          return;
        }
        datTrangThaiMega(!isCurrentlyOpen, btn);
      });

      btn.addEventListener("mouseenter", () => {
        if (window.innerWidth < 900) return;
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        lastHoverOpenAt = Date.now();
        lastHoverKey = btn.dataset.megaTrigger || "";
        datTrangThaiMega(true, btn);
      });
    });

    navbar.addEventListener("mouseleave", () => {
      if (window.innerWidth < 900) return;
      closeTimer = setTimeout(() => datTrangThaiMega(false), 140);
    });

    navbar.addEventListener("mouseenter", () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    });

    window.addEventListener("scroll", () => {
      if (!mega.hidden) datTrangThaiMega(false);
    }, { passive: true });
  }

  if (hamburger && drawer) {
    hamburger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      hamburger.setAttribute("aria-expanded", String(willOpen));
      hamburger.textContent = willOpen ? "✕" : "☰";
      if (willOpen && mega) datTrangThaiMega(false);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.hidden = true;
        hamburger.setAttribute("aria-expanded", "false");
        hamburger.textContent = "☰";
      });
    });
  }

  document.addEventListener("click", (e) => {
    if (!navbar.contains(e.target)) {
      if (mega) datTrangThaiMega(false);
      if (drawer && !drawer.hidden) {
        drawer.hidden = true;
        if (hamburger) {
          hamburger.setAttribute("aria-expanded", "false");
          hamburger.textContent = "☰";
        }
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (mega) datTrangThaiMega(false);
      if (drawer && !drawer.hidden) {
        drawer.hidden = true;
        if (hamburger) {
          hamburger.setAttribute("aria-expanded", "false");
          hamburger.textContent = "☰";
        }
      }
    }
  });
}

function laThietBiCamUngChuan() {
  if (typeof window === "undefined") return false;
  const coarse = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const touchCapable = ("ontouchstart" in window) && navigator.maxTouchPoints > 0;
  return coarse || touchCapable;
}

function taoBoDieuKhienFullscreen(options) {
  const opts = options || {};
  const stageEl = opts.stageEl;
  const exitSlotEl = opts.exitSlotEl || stageEl;
  const onChange = typeof opts.onChange === "function" ? opts.onChange : () => {};
  const canExitOnEsc = typeof opts.canExitOnEsc === "function" ? opts.canExitOnEsc : () => true;
  const exitLabel = opts.exitLabel || "✕ Thoát";

  if (!stageEl) {
    return {
      enter: () => {},
      exit: () => {},
      toggle: () => {},
      isActive: () => false,
      exitNativeKeepPseudo: () => {},
      refresh: () => {}
    };
  }

  let active = false;
  let rotateDismissed = false;
  let nativeEntered = false;
  let suppressNextFsExit = false;

  const isTouch = laThietBiCamUngChuan();
  stageEl.classList.toggle("is-touch-device", isTouch);

  // Nút nổi "✕ Thoát" đặt bên trong chính phần tử toàn màn hình
  let exitBtn = stageEl.querySelector(".immersive-exit-btn");
  if (!exitBtn) {
    exitBtn = document.createElement("button");
    exitBtn.type = "button";
    exitBtn.className = "immersive-exit-btn";
    exitBtn.textContent = exitLabel;
    exitBtn.setAttribute("aria-label", "Thoát chế độ toàn màn hình");
    exitBtn.hidden = true;
    exitSlotEl.appendChild(exitBtn);
  } else if (exitSlotEl && exitBtn.parentElement !== exitSlotEl) {
    exitSlotEl.appendChild(exitBtn);
  }

  // Thanh gợi ý xoay ngang nhẹ trên điện thoại khi chưa khóa xoay được (iOS Safari)
  let rotateHint = stageEl.querySelector(".immersive-rotate-hint");
  if (!rotateHint) {
    rotateHint = document.createElement("div");
    rotateHint.className = "immersive-rotate-hint";
    rotateHint.hidden = true;
    rotateHint.innerHTML = `
      <span>🔄 Xoay ngang điện thoại để trải nghiệm rộng nhất</span>
      <button type="button" class="immersive-rotate-dismiss" aria-label="Ẩn gợi ý xoay ngang">✕</button>
    `;
    stageEl.appendChild(rotateHint);
  }

  const dismissBtn = rotateHint.querySelector(".immersive-rotate-dismiss");
  if (dismissBtn) {
    dismissBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      rotateDismissed = true;
      rotateHint.hidden = true;
    });
  }

  const updateTouchAndHint = () => {
    const touchNow = laThietBiCamUngChuan();
    stageEl.classList.toggle("is-touch-device", touchNow);
    if (stageEl.classList.contains("is-space-mode")) {
      rotateHint.hidden = true;
      return;
    }
    const isPortrait = window.innerHeight > window.innerWidth;
    if (!isPortrait) {
      rotateHint.hidden = true;
      return;
    }
    rotateHint.hidden = !(active && touchNow && !rotateDismissed);
  };

  const notifyResize = () => {
    try { onChange(active); } catch (_) {}
    requestAnimationFrame(() => {
      try { onChange(active); } catch (_) {}
    });
    setTimeout(() => {
      try { onChange(active); } catch (_) {}
    }, 90);
    setTimeout(() => {
      try { onChange(active); } catch (_) {}
    }, 280);
  };

  const getNativeFsElement = () => (
    document.fullscreenElement
    || document.webkitFullscreenElement
    || document.msFullscreenElement
    || null
  );

  const exitNativeOnly = () => {
    const fsEl = getNativeFsElement();
    if (!fsEl) return;
    try {
      const fn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (typeof fn === "function") {
        const res = fn.call(document);
        if (res && typeof res.catch === "function") res.catch(() => {});
      }
    } catch (_) {}
  };

  const exitNativeKeepPseudo = () => {
    if (getNativeFsElement() === stageEl) {
      suppressNextFsExit = true;
      nativeEntered = false;
      exitNativeOnly();
    }
  };

  const enter = () => {
    active = true;
    rotateDismissed = false;
    stageEl.classList.add("is-immersive-fullscreen");
    document.documentElement.classList.add("is-immersive-locked");
    document.body.classList.add("is-immersive-locked");
    exitBtn.hidden = false;

    const reqFs = stageEl.requestFullscreen || stageEl.webkitRequestFullscreen || stageEl.msRequestFullscreen;
    if (typeof reqFs === "function") {
      try {
        const p = reqFs.call(stageEl);
        if (p && typeof p.then === "function") {
          p.then(() => {
            nativeEntered = true;
            if (laThietBiCamUngChuan() && screen.orientation && typeof screen.orientation.lock === "function") {
              try {
                const lp = screen.orientation.lock("landscape");
                if (lp && typeof lp.catch === "function") lp.catch(() => {});
              } catch (_) {}
            }
            updateTouchAndHint();
            notifyResize();
          }).catch(() => {
            nativeEntered = false;
            updateTouchAndHint();
            notifyResize();
          });
        } else {
          nativeEntered = Boolean(getNativeFsElement());
        }
      } catch (_) {
        nativeEntered = false;
      }
    }

    // Thử khóa ngang ngay cả khi không hỗ trợ Promise requestFullscreen
    if (laThietBiCamUngChuan() && !nativeEntered && screen.orientation && typeof screen.orientation.lock === "function") {
      try {
        const lp = screen.orientation.lock("landscape");
        if (lp && typeof lp.catch === "function") lp.catch(() => {});
      } catch (_) {}
    }

    updateTouchAndHint();
    notifyResize();
  };

  const exit = () => {
    if (!active && !stageEl.classList.contains("is-immersive-fullscreen")) return;
    active = false;
    rotateDismissed = false;
    nativeEntered = false;
    suppressNextFsExit = false;

    if (getNativeFsElement() === stageEl) {
      exitNativeOnly();
    }
    try {
      if (screen.orientation && typeof screen.orientation.unlock === "function") {
        screen.orientation.unlock();
      }
    } catch (_) {}

    stageEl.classList.remove("is-immersive-fullscreen");
    document.documentElement.classList.remove("is-immersive-locked");
    document.body.classList.remove("is-immersive-locked");
    exitBtn.hidden = true;
    rotateHint.hidden = true;
    notifyResize();
  };

  const toggle = () => {
    if (active) exit();
    else enter();
  };

  exitBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    exit();
  });

  const handleFsChange = () => {
    const fsEl = getNativeFsElement();
    if (fsEl === stageEl) {
      nativeEntered = true;
      updateTouchAndHint();
      notifyResize();
      return;
    }
    if (suppressNextFsExit) {
      suppressNextFsExit = false;
      updateTouchAndHint();
      notifyResize();
      return;
    }
    if (active && nativeEntered && !fsEl) {
      exit();
    } else {
      updateTouchAndHint();
      notifyResize();
    }
  };

  document.addEventListener("fullscreenchange", handleFsChange);
  document.addEventListener("webkitfullscreenchange", handleFsChange);

  const handleResize = () => {
    updateTouchAndHint();
    notifyResize();
  };
  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", handleResize);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && active && canExitOnEsc()) {
      e.preventDefault();
      exit();
    }
  });

  return {
    enter,
    exit,
    toggle,
    isActive: () => active,
    exitNativeKeepPseudo,
    refresh: handleResize
  };
}

window.laThietBiCamUngChuan = laThietBiCamUngChuan;
window.taoBoDieuKhienFullscreen = taoBoDieuKhienFullscreen;

/* --- PWA: Đăng ký Service Worker, Nút "📲 Cài App" (3 vị trí) & Hướng dẫn iOS --- */
let pwaInstallPromptEvent = null;

function laCheDoStandalonePWA() {
  try {
    return Boolean(
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      || window.navigator.standalone === true
    );
  } catch (_) {
    return false;
  }
}

function laThietBiIOS() {
  const ua = navigator.userAgent || "";
  const isIosUA = /iPad|iPhone|iPod/i.test(ua);
  const isIpadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isIosUA || isIpadOS;
}

function hienToastCaiAppPWA(message) {
  let toast = document.getElementById("pwaInstallToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "pwaInstallToast";
    toast.className = "passport-reward-toast pwa-install-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<strong class="passport-toast-main">${maHoaHTML(message)}</strong>`;
  toast.classList.add("is-visible");
  setTimeout(() => toast.classList.remove("is-visible"), 4500);
}

function damBaoModalHuongDanCaiApp() {
  let modal = document.getElementById("modalInstallAppGuide");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "modalInstallAppGuide";
  modal.className = "app-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "tieuDeInstallAppGuide");
  modal.innerHTML = `
    <div class="app-modal-content card pwa-guide-modal-content">
      <div class="app-modal-header">
        <h4 id="tieuDeInstallAppGuide">📲 Cài ứng dụng Thầy Điền Tin Học</h4>
        <button type="button" class="btn-secondary btn-sm" onclick="dongModal('modalInstallAppGuide')">Đóng</button>
      </div>
      <div id="pwaGuideModalBody"></div>
    </div>
  `;
  modal.addEventListener("click", (e) => {
    if (e.target === modal) dongModal("modalInstallAppGuide");
  });
  document.body.appendChild(modal);
  return modal;
}

function moModalHuongDanCaiApp() {
  const modal = damBaoModalHuongDanCaiApp();
  const body = document.getElementById("pwaGuideModalBody");
  if (body) {
    const isIOS = laThietBiIOS();
    body.innerHTML = `
      <div class="pwa-guide-hero">
        <img src="icons/icon-180.png" alt="Biểu tượng ứng dụng Thầy Điền Tin Học" width="60" height="60" class="pwa-guide-icon">
        <div>
          <strong>Thầy Điền TH</strong>
          <span>Mở nhanh từ màn hình chính &amp; dùng được cả khi mất mạng ở phòng máy!</span>
        </div>
      </div>
      ${isIOS ? `
        <div class="pwa-guide-section">
          <p class="pwa-guide-badge">Hướng dẫn cho iPhone / iPad (Safari)</p>
          <ol class="pwa-guide-steps">
            <li><span class="pwa-step-icon" aria-hidden="true">⎋</span><div><strong>Bước 1:</strong> Bấm nút <strong>Chia sẻ (⎋)</strong> ở thanh dưới cùng (trên iPad ở góc trên phải).</div></li>
            <li><span class="pwa-step-icon" aria-hidden="true">⊞</span><div><strong>Bước 2:</strong> Cuộn xuống chọn <strong>“Thêm vào MH chính”</strong> (<em>Add to Home Screen</em>).</div></li>
            <li><span class="pwa-step-icon" aria-hidden="true">✅</span><div><strong>Bước 3:</strong> Bấm <strong>“Thêm”</strong> ở góc trên phải để hoàn tất.</div></li>
          </ol>
        </div>
      ` : `
        <div class="pwa-guide-section">
          <p class="pwa-guide-badge">Hướng dẫn cho Android / Máy tính (Chrome, Edge, Cốc Cốc)</p>
          <ol class="pwa-guide-steps">
            <li><span class="pwa-step-icon" aria-hidden="true">💻</span><div><strong>Trên máy tính:</strong> Bấm biểu tượng <strong>Cài đặt (⊕ / 🖥️)</strong> ở góc phải thanh địa chỉ trình duyệt.</div></li>
            <li><span class="pwa-step-icon" aria-hidden="true">⋮</span><div><strong>Trên điện thoại Android:</strong> Bấm <strong>Menu (⋮)</strong> → chọn <strong>“Cài đặt ứng dụng”</strong> hoặc <strong>“Thêm vào màn hình chính”</strong>.</div></li>
          </ol>
          <details class="pwa-ios-fallback">
            <summary>🍎 Nếu em dùng iPhone / iPad (Safari)</summary>
            <ol class="pwa-guide-steps is-compact">
              <li><span class="pwa-step-icon" aria-hidden="true">⎋</span><div>Bấm nút <strong>Chia sẻ (⎋)</strong> ở thanh dưới cùng.</div></li>
              <li><span class="pwa-step-icon" aria-hidden="true">⊞</span><div>Cuộn chọn <strong>“Thêm vào MH chính”</strong>.</div></li>
              <li><span class="pwa-step-icon" aria-hidden="true">✅</span><div>Bấm <strong>“Thêm”</strong> ở góc trên phải.</div></li>
            </ol>
          </details>
        </div>
      `}
      <div class="pwa-guide-footer">
        <button type="button" class="btn-primary btn-sm" onclick="dongModal('modalInstallAppGuide')">Đã hiểu</button>
      </div>
    `;
  }
  modal.hidden = false;
}

async function xuLyBamCaiAppPWA() {
  // Đóng mega-menu / mobile drawer nếu đang mở
  const mega = document.getElementById("saasMegaMenu");
  if (mega) mega.hidden = true;
  const drawer = document.getElementById("mobileNavDrawer");
  if (drawer) drawer.hidden = true;
  const ham = document.getElementById("navHamburgerBtn");
  if (ham) ham.setAttribute("aria-expanded", "false");

  if (pwaInstallPromptEvent) {
    try {
      pwaInstallPromptEvent.prompt();
      const choice = await pwaInstallPromptEvent.userChoice;
      if (choice && choice.outcome === "accepted") {
        pwaInstallPromptEvent = null;
        hienNutCaiAppPWA(false);
        return;
      }
      pwaInstallPromptEvent = null;
      return;
    } catch (_) {
      pwaInstallPromptEvent = null;
    }
  }
  moModalHuongDanCaiApp();
}

function damBaoCacNutCaiAppPWA() {
  const isStandalone = laCheDoStandalonePWA();

  // 1. Trong mục Tác vụ nhanh của #saasMegaMenu (Desktop)
  const quickBox = document.querySelector("#saasMegaMenu .mega-quick-box");
  if (quickBox && !document.getElementById("megaInstallAppBtn")) {
    const mBtn = document.createElement("button");
    mBtn.type = "button";
    mBtn.id = "megaInstallAppBtn";
    mBtn.className = "mega-quick-row pwa-install-trigger is-mega";
    mBtn.innerHTML = "<span>📲 Cài App về máy / điện thoại</span><span>→</span>";
    mBtn.addEventListener("click", xuLyBamCaiAppPWA);
    quickBox.appendChild(mBtn);
  }

  // 2. Trong #mobileNavDrawer (Menu Mobile)
  const drawerLists = document.querySelectorAll("#mobileNavDrawer .mobile-drawer-links");
  const targetDrawerList = drawerLists.length ? drawerLists[drawerLists.length - 1] : null;
  if (targetDrawerList && !document.getElementById("drawerInstallAppBtn")) {
    const dBtn = document.createElement("button");
    dBtn.type = "button";
    dBtn.id = "drawerInstallAppBtn";
    dBtn.className = "mobile-drawer-link pwa-install-trigger is-drawer";
    dBtn.innerHTML = "<span>📲 Cài App về màn hình chính</span><span>→</span>";
    dBtn.addEventListener("click", xuLyBamCaiAppPWA);
    targetDrawerList.appendChild(dBtn);
  }

  // 3. Trong .site-footer-links (Footer)
  const footerLinks = document.querySelector(".site-footer-links");
  if (footerLinks && !document.getElementById("pwaInstallBtn")) {
    const fBtn = document.createElement("button");
    fBtn.type = "button";
    fBtn.id = "pwaInstallBtn";
    fBtn.className = "btn-secondary btn-sm pwa-install-btn pwa-install-trigger";
    fBtn.textContent = "📲 Cài App";
    fBtn.title = "Cài Thầy Điền Tin Học về màn hình chính để mở nhanh & dùng offline";
    fBtn.addEventListener("click", xuLyBamCaiAppPWA);
    footerLinks.appendChild(fBtn);
  }

  hienNutCaiAppPWA(!isStandalone);
}

function hienNutCaiAppPWA(visible) {
  const show = Boolean(visible) && !laCheDoStandalonePWA();
  ["pwaInstallBtn", "megaInstallAppBtn", "drawerInstallAppBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = !show;
  });
}

function khoiTaoPWA() {
  if ("serviceWorker" in navigator) {
    const okHost = location.protocol === "https:"
      || location.hostname === "localhost"
      || location.hostname === "127.0.0.1";
    if (okHost) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js")
          .then((reg) => {
            if (reg && typeof reg.update === "function") {
              reg.update().catch(() => {});
            }
          })
          .catch(() => {});
      });
    }
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    pwaInstallPromptEvent = e;
    hienNutCaiAppPWA(true);
  });

  window.addEventListener("appinstalled", () => {
    pwaInstallPromptEvent = null;
    hienNutCaiAppPWA(false);
    hienToastCaiAppPWA("🎉 Đã cài đặt ứng dụng Thầy Điền Tin Học thành công!");
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", damBaoCacNutCaiAppPWA);
  } else {
    damBaoCacNutCaiAppPWA();
  }
}

window.moModalHuongDanCaiApp = moModalHuongDanCaiApp;
window.xuLyBamCaiAppPWA = xuLyBamCaiAppPWA;

apDungGiaoDienDaLuu();
capNhatNutCauLamSai();
khoiTaoPWA();
window.addEventListener("storage", (e) => {
  if ([KHOA_HO_SO_HS, KHOA_ACADEMY_2D_SHARED, KHOA_LAB3D_VISITED_SHARED, KHOA_TIEN_DO_ON_TAP, KHOA_KHOI_LOP_HS].includes(e.key)) {
    capNhatNutPassportTrenNavbar();
  }
});
document.addEventListener("DOMContentLoaded", khoiTaoThanhDieuHuongSaaS);
