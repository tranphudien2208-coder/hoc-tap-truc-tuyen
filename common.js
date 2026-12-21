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
  ["thongBaoTienDo", "trangThaiNopBai"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = noiDung;
    el.classList.toggle("error", laLoi);
  });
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
  clone.querySelectorAll(".btn-tts-inline, .katex-mathml, script, style").forEach((node) => node.remove());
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
  if (!id || !Number.isFinite(diem)) return;
  const map = docTienDoOnTap();
  const prev = map[id] || {
    id,
    title: String(bai[1] || ""),
    subject: String(bai[5] || ""),
    grade: String(bai[10] || ""),
    hocKy: String(bai[19] || ""),
    bestScore: 0,
    attempts: 0
  };
  prev.bestScore = Math.max(Number(prev.bestScore || 0), diem);
  prev.lastScore = diem;
  prev.attempts = Number(prev.attempts || 0) + 1;
  prev.updatedAt = new Date().toISOString();
  map[id] = prev;
  try {
    localStorage.setItem(KHOA_TIEN_DO_ON_TAP, JSON.stringify(map));
  } catch (_) {}
}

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
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('wrong')"><span>📝 Sổ tay câu hay sai</span><span>→</span></button>
        </div>
      </div>
      <div class="mobile-drawer-section">
        <h4>Phòng thực hành &amp; Tiện ích</h4>
        <div class="mobile-drawer-links">
          <a class="mobile-drawer-link" href="cong-cu.html"><span>🔧 Công cụ Tin học</span><span>→</span></a>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('outline')"><span>📄 Đề cương ôn tập PDF</span><span>→</span></button>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('report')"><span>📊 Phiếu tổng kết điểm</span><span>→</span></button>
          <button type="button" class="mobile-drawer-link" onclick="moTacVuNhanhTrangChu('progress')"><span>💾 Mã tiến độ phòng máy</span><span>→</span></button>
          <a class="mobile-drawer-link" href="admin.html"><span>👩‍🏫 Trang Giáo viên</span><span>→</span></a>
        </div>
      </div>`;
    navbar.appendChild(drawer);
  }
}

function khoiTaoThanhDieuHuongSaaS() {
  const navbar = document.getElementById("saasNavbar");
  if (!navbar) return;
  damBaoMegaMenuVaDrawerTrongNavbar(navbar);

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

/* --- PWA: Đăng ký Service Worker & Nút "📲 Cài App" --- */
let pwaInstallPromptEvent = null;

function hienNutCaiAppPWA(visible) {
  let btn = document.getElementById("pwaInstallBtn");
  const footerLinks = document.querySelector(".site-footer-links");
  if (!btn && footerLinks && visible) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "pwaInstallBtn";
    btn.className = "btn-secondary btn-sm pwa-install-btn";
    btn.textContent = "📲 Cài App";
    btn.title = "Cài Thầy Điền Tin Học về màn hình chính để mở nhanh & dùng offline";
    btn.addEventListener("click", async () => {
      if (!pwaInstallPromptEvent) return;
      try {
        pwaInstallPromptEvent.prompt();
        await pwaInstallPromptEvent.userChoice;
      } catch (_) {}
      pwaInstallPromptEvent = null;
      btn.hidden = true;
    });
    footerLinks.appendChild(btn);
  }
  if (btn) btn.hidden = !visible;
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
  });
}

apDungGiaoDienDaLuu();
capNhatNutCauLamSai();
khoiTaoPWA();
document.addEventListener("DOMContentLoaded", khoiTaoThanhDieuHuongSaaS);
