const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwAYI1IrlNp9L3Qf0Ay1Jjion1UFtbehU9W3_9HIlXCXc4-WkUhKlqMtWL_gcQ8dPf7vA/exec";
const MAT_KHAU_ADMIN = "GiaoVien!2026";
const KHOA_XAC_THUC_ADMIN = "adminAuthenticated";
const KHOA_DANH_SACH_GIAO_VIEN = "schoolTeacherProfiles";
const TIEN_TO_KHO_BAI = "schoolTeacherLessons:";
const TIEN_TO_BAN_NHAP = "teacherLessonDraft:";
let danhSachCauHoiTam = [];
let duLieuBaiHoc = [];
let duLieuBaiHocAdmin = [];
let tenGiaoVienHienTai = "";
let lanTaiDanhSachBaiHocAdmin = 0;
let viTriDangSua = -1;
let oDangChon = "qText";
let dangNopBai = false;

function xacThucAdmin(luuVeTruyCap = true) {
  const matKhau = window.prompt("Nhập mật khẩu giáo viên:");
  if (matKhau === MAT_KHAU_ADMIN) {
    if (luuVeTruyCap) {
      sessionStorage.setItem(KHOA_XAC_THUC_ADMIN, "true");
    }
    return true;
  }

  if (matKhau !== null) {
    alert("Mật khẩu không đúng.");
  }
  return false;
}

function moTrangAdmin() {
  if (xacThucAdmin()) {
    window.location.href = "admin.html";
  }
}

function kiemTraQuyenAdmin() {
  const daXacThuc = sessionStorage.getItem(KHOA_XAC_THUC_ADMIN) === "true";
  sessionStorage.removeItem(KHOA_XAC_THUC_ADMIN);
  if (daXacThuc || xacThucAdmin(false)) {
    document.body.style.display = "";
    return true;
  }

  window.location.replace("index.html");
  return false;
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

function layKhoaBanNhap() {
  return `${TIEN_TO_BAN_NHAP}${khoaTheoTenGiaoVien(tenGiaoVienHienTai)}`;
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
    && Array.isArray(bai.cauHoi)
    && bai.cauHoi.every((item) => (
      item
      && typeof item.q === "string"
      && Array.isArray(item.opts)
      && item.opts.length === 4
      && item.opts.every((luaChon) => typeof luaChon === "string")
      && Number.isInteger(Number(item.ans))
      && Number(item.ans) >= 0
      && Number(item.ans) <= 3
    ))
  );
  if (data.version !== 1 || !Array.isArray(data.lessons) || !data.lessons.every(baiHopLe)) {
    throw new Error(`Kho bài của ${tenGiaoVien} không hợp lệ`);
  }
  return data.lessons;
}

function luuKhoBaiGiaoVien(tenGiaoVien, danhSachBai) {
  localStorage.setItem(layKhoaKhoBai(tenGiaoVien), JSON.stringify({ version: 1, lessons: danhSachBai }));
}

function layTatCaBaiHocDiaPhuong() {
  const danhSachGiaoVien = docDanhSachHoSoGiaoVien();
  return danhSachGiaoVien.flatMap((tenGiaoVien) => (
    docKhoBaiGiaoVien(tenGiaoVien).map((bai) => [
      bai.id,
      bai.tieuDe,
      bai.tomTat,
      JSON.stringify(bai.cauHoi),
      bai.chuDe,
      bai.monHoc,
      bai.giaoVien
    ])
  ));
}

function thongBaoTienDo(noiDung, laLoi = false) {
  const thongBao = document.getElementById("thongBaoTienDo");
  if (!thongBao) return;
  thongBao.textContent = noiDung;
  thongBao.classList.toggle("error", laLoi);
}

function thongBaoBanNhap(noiDung, laLoi = false) {
  const thongBao = document.getElementById("trangThaiBanNhap");
  if (!thongBao) return;
  thongBao.textContent = noiDung;
  thongBao.classList.toggle("error", laLoi);
}

function capNhatGoiYGiaoVien() {
  const danhSachGoiY = document.getElementById("goiYGiaoVien");
  if (!danhSachGoiY) return;
  const danhSach = docDanhSachHoSoGiaoVien();
  danhSachGoiY.innerHTML = "";
  danhSach.forEach((ten) => {
    const option = document.createElement("option");
    option.value = ten;
    danhSachGoiY.appendChild(option);
  });
}

function datLaiFormBaiHoc() {
  document.getElementById("monHoc").value = "";
  document.getElementById("chuDe").value = "";
  document.getElementById("tieuDe").value = "";
  document.getElementById("tomTat").innerHTML = "";
  danhSachCauHoiTam = [];
  viTriDangSua = -1;
  xoaFormCauHoi();
  hienThiDanhSachCauHoiTam();
}

function chonHoSoGiaoVien() {
  let tenGiaoVien = document.getElementById("tenGiaoVien").value.trim();
  const thongBao = document.getElementById("trangThaiHoSoGiaoVien");
  if (!tenGiaoVien) {
    if (thongBao) {
      thongBao.textContent = "Vui lòng nhập tên giáo viên.";
      thongBao.classList.add("error");
    }
    document.getElementById("tenGiaoVien").focus();
    return;
  }

  if (tenGiaoVienHienTai) luuBanNhap();
  try {
    const danhSach = docDanhSachHoSoGiaoVien();
    const tenDaCo = danhSach.find((ten) => ten.toLowerCase() === tenGiaoVien.toLowerCase());
    if (tenDaCo) {
      tenGiaoVien = tenDaCo;
    } else {
      danhSach.push(tenGiaoVien);
    }
    localStorage.setItem(KHOA_DANH_SACH_GIAO_VIEN, JSON.stringify({ version: 1, names: danhSach }));
    capNhatGoiYGiaoVien();
  } catch (error) {
    console.error("Không thể mở hồ sơ giáo viên:", error);
    if (thongBao) {
      thongBao.textContent = "Không thể lưu hồ sơ trên trình duyệt này.";
      thongBao.classList.add("error");
    }
    return;
  }

  tenGiaoVienHienTai = tenGiaoVien;
  document.getElementById("tenGiaoVien").value = tenGiaoVien;
  document.getElementById("giaoVienDangChon").textContent = tenGiaoVien;
  document.getElementById("teacherWorkspace").hidden = false;
  document.getElementById("dieuHuongGiaoVien").hidden = false;
  if (thongBao) {
    thongBao.textContent = `Đang dùng kho bài của ${tenGiaoVien}.`;
    thongBao.classList.remove("error");
  }
  document.getElementById("timKiemBaiHocAdmin").value = "";

  datLaiFormBaiHoc();
  khoiPhucBanNhap();
  taiDanhSachBaiHocAdmin();
}

function layDuLieuBanNhap() {
  return {
    version: 1,
    monHoc: document.getElementById("monHoc").value,
    chuDe: document.getElementById("chuDe").value,
    tieuDe: document.getElementById("tieuDe").value,
    tomTat: document.getElementById("tomTat").innerHTML,
    cauHoiDangSoan: {
      q: document.getElementById("qText").innerHTML,
      opts: ["optA", "optB", "optC", "optD"].map((id) => document.getElementById(id).innerHTML),
      ans: Number(document.getElementById("correctOpt").value)
    },
    danhSachCauHoiTam,
    viTriDangSua
  };
}

function luuBanNhap() {
  if (!document.getElementById("danhSachCauHoiDaThem") || !tenGiaoVienHienTai) return;
  try {
    localStorage.setItem(layKhoaBanNhap(), JSON.stringify(layDuLieuBanNhap()));
    thongBaoBanNhap("Bản nháp đã được tự lưu trên trình duyệt này.");
  } catch (error) {
    console.error("Không thể lưu bản nháp bài học:", error);
    thongBaoBanNhap("Không thể tự lưu bản nháp trên trình duyệt này.", true);
  }
}

function khoiPhucBanNhap() {
  if (!tenGiaoVienHienTai) return;
  try {
    const duLieuDaLuu = localStorage.getItem(layKhoaBanNhap());
    if (!duLieuDaLuu) return;

    const banNhap = JSON.parse(duLieuDaLuu);
    const cauHoiDangSoan = banNhap.cauHoiDangSoan;
    const cauHoiTamHopLe = (cauHoi) => (
      cauHoi
      && typeof cauHoi.q === "string"
      && Array.isArray(cauHoi.opts)
      && cauHoi.opts.length === 4
      && cauHoi.opts.every((luaChon) => typeof luaChon === "string")
      && Number.isInteger(Number(cauHoi.ans))
      && Number(cauHoi.ans) >= 0
      && Number(cauHoi.ans) <= 3
    );
    if (
      !banNhap
      || banNhap.version !== 1
      || typeof banNhap.monHoc !== "string"
      || typeof banNhap.chuDe !== "string"
      || typeof banNhap.tieuDe !== "string"
      || typeof banNhap.tomTat !== "string"
      || !Array.isArray(banNhap.danhSachCauHoiTam)
      || !banNhap.danhSachCauHoiTam.every(cauHoiTamHopLe)
      || !cauHoiTamHopLe(cauHoiDangSoan)
    ) {
      throw new Error("Bản nháp không đúng định dạng");
    }

    document.getElementById("monHoc").value = banNhap.monHoc;
    document.getElementById("chuDe").value = banNhap.chuDe;
    document.getElementById("tieuDe").value = banNhap.tieuDe;
    document.getElementById("tomTat").innerHTML = banNhap.tomTat;
    document.getElementById("qText").innerHTML = cauHoiDangSoan.q;
    ["optA", "optB", "optC", "optD"].forEach((id, index) => {
      document.getElementById(id).innerHTML = cauHoiDangSoan.opts[index];
    });
    document.getElementById("correctOpt").value = String(cauHoiDangSoan.ans);
    danhSachCauHoiTam = banNhap.danhSachCauHoiTam;
    viTriDangSua = Number.isInteger(banNhap.viTriDangSua) ? banNhap.viTriDangSua : -1;
    if (viTriDangSua < 0 || viTriDangSua >= danhSachCauHoiTam.length) viTriDangSua = -1;

    if (viTriDangSua >= 0) {
      document.getElementById("tieuDeFormCauHoi").innerText = `Đang chỉnh sửa câu hỏi số ${viTriDangSua + 1}`;
      document.getElementById("btnLuuCauHoi").innerText = "Lưu thay đổi câu hỏi";
      document.getElementById("btnHuySua").style.display = "inline-block";
    }
    hienThiDanhSachCauHoiTam();
    thongBaoBanNhap("Đã khôi phục bản nháp trước đó từ trình duyệt này.");
  } catch (error) {
    console.error("Không thể khôi phục bản nháp bài học:", error);
    thongBaoBanNhap("Không thể khôi phục bản nháp đã lưu.", true);
  }
}

function xoaBanNhap() {
  if (!tenGiaoVienHienTai) return;
  if (!confirm("Xóa bản nháp chưa đăng trên trình duyệt này?")) return;
  try {
    localStorage.removeItem(layKhoaBanNhap());
  } catch (error) {
    console.error("Không thể xóa bản nháp bài học:", error);
    thongBaoBanNhap("Không thể xóa bản nháp trên trình duyệt này.", true);
    return;
  }

  document.getElementById("monHoc").value = "";
  document.getElementById("chuDe").value = "";
  document.getElementById("tieuDe").value = "";
  document.getElementById("tomTat").innerHTML = "";
  danhSachCauHoiTam = [];
  viTriDangSua = -1;
  xoaFormCauHoi();
  hienThiDanhSachCauHoiTam();
  thongBaoBanNhap("Đã xóa bản nháp trên trình duyệt này.");
}

function layCauHoi(baiHoc) {
  try {
    const cauHoi = JSON.parse(baiHoc[3] || "[]");
    if (!Array.isArray(cauHoi)) throw new Error("Danh sách câu hỏi không hợp lệ");
    const duLieuHopLe = cauHoi.every((item) => (
      item
      && typeof item.q === "string"
      && Array.isArray(item.opts)
      && item.opts.length === 4
      && item.opts.every((luaChon) => typeof luaChon === "string")
      && Number.isInteger(Number(item.ans))
      && Number(item.ans) >= 0
      && Number(item.ans) <= 3
    ));
    if (!duLieuHopLe) throw new Error("Nội dung câu hỏi không hợp lệ");
    return cauHoi;
  } catch (error) {
    console.error("Không đọc được dữ liệu câu hỏi:", error);
    thongBaoTienDo("Không tải được câu hỏi của bài học này. Vui lòng tải lại trang hoặc báo giáo viên.", true);
    return null;
  }
}

function layKhoaTienDo(baiHoc) {
  const khoaBai = baiHoc[6]
    ? `${baiHoc[6]}:${baiHoc[5] || ""}:${baiHoc[0] || baiHoc[1]}`
    : String(baiHoc[0] || baiHoc[1]);
  return `hocTapTienDo:${encodeURIComponent(khoaBai)}`;
}

function docTienDoBaiHoc(baiHoc, soCauHoi) {
  try {
    const duLieu = localStorage.getItem(layKhoaTienDo(baiHoc));
    if (!duLieu) return [];
    const tienDo = JSON.parse(duLieu);
    if (
      !Array.isArray(tienDo)
      || tienDo.length !== soCauHoi
      || tienDo.some((dapAn) => dapAn !== null && (!Number.isInteger(Number(dapAn)) || Number(dapAn) < 0 || Number(dapAn) > 3))
    ) {
      throw new Error("Tiến độ đã lưu không hợp lệ");
    }
    return tienDo;
  } catch (error) {
    console.error("Không thể khôi phục tiến độ học:", error);
    thongBaoTienDo("Không thể khôi phục tiến độ đã lưu trên thiết bị này.", true);
    return null;
  }
}

// Theo dõi ô câu hỏi hoặc đáp án đang được chọn
document.addEventListener("focusin", (e) => {
  const editor = e.target.closest(".q-editor, .opt-editor");
  if (editor) {
    oDangChon = editor.id;
  }
});

// Kiểm tra vùng soạn thảo có chữ thực sự hay không
function coNoiDung(html) {
  if (!html) return false;
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return temp.textContent.trim().length > 0;
}

// --- ĐỊNH DẠNG FONT CHỮ ---
function dinhDang(idVung, lenh) {
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand(lenh, false, null);
}

function doiCoChu(idVung, coChu) {
  if (!coChu) return;
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("fontSize", false, coChu);
}

function doiFontChu(idVung, font) {
  if (!font) return;
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("fontName", false, font);
}

function doiMauChu(idVung, mau) {
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("foreColor", false, mau);
}

function xoaDinhDang(idVung) {
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("removeFormat", false, null);
}

function dinhDangTheoFocus(lenh) {
  dinhDang(oDangChon, lenh);
}

function doiCoChuTheoFocus(coChu) {
  doiCoChu(oDangChon, coChu);
}

function doiFontChuTheoFocus(font) {
  doiFontChu(oDangChon, font);
}

function doiMauChuTheoFocus(mau) {
  doiMauChu(oDangChon, mau);
}

function xoaDinhDangTheoFocus() {
  xoaDinhDang(oDangChon);
}

// --- PHẦN GIÁO VIÊN: THÊM / SỬA / XÓA CÂU HỎI ---
function xoaFormCauHoi() {
  ["qText", "optA", "optB", "optC", "optD"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
  document.getElementById("correctOpt").value = "0";
  viTriDangSua = -1;
  document.getElementById("tieuDeFormCauHoi").innerText = "Thêm câu hỏi trắc nghiệm";
  document.getElementById("btnLuuCauHoi").innerText = "+ Thêm câu hỏi vào bài";
  document.getElementById("btnHuySua").style.display = "none";
}

function luuCauHoiTam() {
  const q = document.getElementById("qText").innerHTML.trim();
  const opts = [
    document.getElementById("optA").innerHTML.trim(),
    document.getElementById("optB").innerHTML.trim(),
    document.getElementById("optC").innerHTML.trim(),
    document.getElementById("optD").innerHTML.trim()
  ];
  const ans = parseInt(document.getElementById("correctOpt").value);

  if (!coNoiDung(q) || opts.some((o) => !coNoiDung(o))) {
    return alert("Vui lòng nhập đủ nội dung câu hỏi và 4 đáp án!");
  }

  const cauHoiMoi = { q, opts, ans };
  if (viTriDangSua >= 0) {
    danhSachCauHoiTam[viTriDangSua] = cauHoiMoi;
  } else {
    danhSachCauHoiTam.push(cauHoiMoi);
  }

  xoaFormCauHoi();
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
}

function suaCauHoi(index) {
  const item = danhSachCauHoiTam[index];
  if (!item) return;

  viTriDangSua = index;
  document.getElementById("qText").innerHTML = item.q;
  document.getElementById("optA").innerHTML = item.opts[0];
  document.getElementById("optB").innerHTML = item.opts[1];
  document.getElementById("optC").innerHTML = item.opts[2];
  document.getElementById("optD").innerHTML = item.opts[3];
  document.getElementById("correctOpt").value = String(item.ans);

  document.getElementById("tieuDeFormCauHoi").innerText = `Đang chỉnh sửa câu hỏi số ${index + 1}`;
  document.getElementById("btnLuuCauHoi").innerText = "Lưu thay đổi câu hỏi";
  document.getElementById("btnHuySua").style.display = "inline-block";

  document.getElementById("tieuDeFormCauHoi").scrollIntoView({ behavior: "smooth" });
  luuBanNhap();
}

function huySuaCauHoi() {
  xoaFormCauHoi();
  luuBanNhap();
}

function xoaCauHoi(index) {
  if (!confirm(`Bạn có chắc muốn xóa câu hỏi số ${index + 1}?`)) return;
  danhSachCauHoiTam.splice(index, 1);
  if (viTriDangSua === index) {
    xoaFormCauHoi();
  } else if (viTriDangSua > index) {
    viTriDangSua--;
  }
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
}

function hienThiDanhSachCauHoiTam() {
  const vungHienThi = document.getElementById("danhSachCauHoiDaThem");
  if (!vungHienThi) return;

  if (danhSachCauHoiTam.length === 0) {
    vungHienThi.innerHTML = "<p>Chưa có câu hỏi nào được thêm vào bài.</p>";
    return;
  }

  const nhanDapAn = ["A", "B", "C", "D"];
  vungHienThi.innerHTML = danhSachCauHoiTam
    .map(
      (item, idx) => `
      <div class="preview-card">
        <div><strong>Câu ${idx + 1}:</strong> ${item.q}</div>
        <div><strong>Đáp án đúng:</strong> ${nhanDapAn[item.ans]}</div>
        <div class="preview-actions">
          <button type="button" class="btn-edit" onclick="suaCauHoi(${idx})">Chỉnh sửa</button>
          <button type="button" class="btn-delete" onclick="xoaCauHoi(${idx})">Xóa</button>
        </div>
      </div>
    `
    )
    .join("");
}

function luuBaiHoc() {
  if (!tenGiaoVienHienTai) {
    return alert("Vui lòng mở hồ sơ giáo viên trước khi lưu bài.");
  }

  const monHoc = document.getElementById("monHoc").value.trim();
  const chuDe = document.getElementById("chuDe").value.trim() || "Chủ đề chung";
  const tieuDe = document.getElementById("tieuDe").value.trim();
  const tomTat = document.getElementById("tomTat").innerHTML.trim();
  if (!monHoc) {
    alert("Vui lòng chọn hoặc nhập môn học.");
    document.getElementById("monHoc").focus();
    return;
  }
  if (!tieuDe || danhSachCauHoiTam.length === 0) {
    return alert("Thiếu tên bài học hoặc chưa có câu hỏi trắc nghiệm!");
  }

  const baiMoi = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
    giaoVien: tenGiaoVienHienTai,
    monHoc,
    chuDe,
    tieuDe,
    tomTat,
    cauHoi: danhSachCauHoiTam,
    ngayTao: new Date().toISOString()
  };

  try {
    const danhSachBai = docKhoBaiGiaoVien(tenGiaoVienHienTai);
    danhSachBai.push(baiMoi);
    luuKhoBaiGiaoVien(tenGiaoVienHienTai, danhSachBai);
  } catch (error) {
    console.error("Không thể lưu bài học vào kho của giáo viên:", error);
    alert("Không thể lưu bài trên trình duyệt này. Bài chưa được đăng.");
    return;
  }

  try {
    localStorage.removeItem(layKhoaBanNhap());
  } catch (error) {
    console.error("Không thể xóa bản nháp sau khi lưu bài:", error);
    thongBaoBanNhap("Bài đã lưu nhưng không thể xóa bản nháp.");
  }

  datLaiFormBaiHoc();
  taiDanhSachBaiHocAdmin();
  alert(`Đã lưu bài "${tieuDe}" vào kho ${monHoc} của ${tenGiaoVienHienTai} trên trình duyệt này.`);
}

// --- QUẢN LÝ & XÓA BÀI HỌC TRÊN ADMIN ---
function taiDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;
  if (!tenGiaoVienHienTai) return;
  const tenGiaoVien = tenGiaoVienHienTai;
  const requestId = ++lanTaiDanhSachBaiHocAdmin;

  let baiHocCuaGiaoVien = [];
  let loiKhoCuaGiaoVien = null;
  try {
    baiHocCuaGiaoVien = docKhoBaiGiaoVien(tenGiaoVienHienTai).map((bai) => [
      bai.id,
      bai.tieuDe,
      bai.tomTat,
      JSON.stringify(bai.cauHoi),
      bai.chuDe,
      bai.monHoc,
      bai.giaoVien,
      "local"
    ]);
  } catch (error) {
    console.error("Không thể đọc kho bài của giáo viên:", error);
    loiKhoCuaGiaoVien = error;
  }
  duLieuBaiHocAdmin = baiHocCuaGiaoVien;
  locDanhSachBaiHocAdmin();

  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (requestId !== lanTaiDanhSachBaiHocAdmin || tenGiaoVien !== tenGiaoVienHienTai) return;
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học chung không hợp lệ");
      const baiHocDungChung = data.slice(1).map((row) => {
        const bai = row.slice();
        bai[5] = bai[5] || "Chưa phân loại";
        bai[6] = bai[6] || "Dữ liệu chung";
        bai[7] = "shared";
        return bai;
      });
      duLieuBaiHocAdmin = baiHocCuaGiaoVien.concat(baiHocDungChung);
      locDanhSachBaiHocAdmin();
      if (loiKhoCuaGiaoVien) {
        const trangThai = document.getElementById("trangThaiBaiHocAdmin");
        if (trangThai) {
          trangThai.textContent = "Không đọc được kho riêng; hiện chỉ hiển thị bài dùng chung.";
          trangThai.classList.add("error");
        }
      }
    })
    .catch((error) => {
      if (requestId !== lanTaiDanhSachBaiHocAdmin || tenGiaoVien !== tenGiaoVienHienTai) return;
      console.error("Không tải được bài học dùng chung:", error);
      duLieuBaiHocAdmin = baiHocCuaGiaoVien;
      locDanhSachBaiHocAdmin();
      const trangThai = document.getElementById("trangThaiBaiHocAdmin");
      if (trangThai) {
        trangThai.textContent = loiKhoCuaGiaoVien
          ? "Không thể đọc kho bài riêng hoặc tải bài dùng chung."
          : "Không tải được bài dùng chung; hiện chỉ hiển thị bài trong kho riêng.";
        trangThai.classList.add("error");
      }
    });
}

function locDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;

  const oTimKiem = document.getElementById("timKiemBaiHocAdmin");
  const tuKhoa = chuanHoaTimKiem(oTimKiem ? oTimKiem.value : "");
  const dsBai = duLieuBaiHocAdmin.filter((row) => {
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${row[4] || ""} ${row[5] || ""}`);
    return thongTin.includes(tuKhoa);
  });
  const trangThai = document.getElementById("trangThaiBaiHocAdmin");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = `Đang hiển thị ${dsBai.length}/${duLieuBaiHocAdmin.length} bài học.`;
  }

  if (dsBai.length === 0) {
    const thongBao = document.createElement("p");
    thongBao.textContent = duLieuBaiHocAdmin.length === 0
      ? "Chưa có bài học nào được đăng."
      : "Không tìm thấy bài học phù hợp.";
    vungDS.replaceChildren(thongBao);
    return;
  }

  const cards = dsBai.map((row) => {
    const idBai = row[0];
    const tenBai = String(row[1] || "Bài học chưa có tiêu đề");
    let soCau = "";
    try {
      const cauHoi = JSON.parse(row[3] || "[]");
      if (!Array.isArray(cauHoi)) throw new Error("Danh sách câu hỏi không hợp lệ");
      soCau = `${cauHoi.length} câu hỏi`;
    } catch (error) {
      console.error(`Dữ liệu câu hỏi của bài "${tenBai}" không hợp lệ:`, error);
      soCau = "Dữ liệu câu hỏi bị lỗi";
    }

    const card = document.createElement("div");
    card.className = "preview-card admin-lesson-row";
    const details = document.createElement("div");
    details.className = "admin-lesson-details";

    const subjectTag = document.createElement("span");
    subjectTag.className = "subject-tag";
    subjectTag.textContent = row[5] || "Chưa phân loại";
    const title = document.createElement("strong");
    title.textContent = tenBai;
    const meta = document.createElement("div");
    meta.className = "admin-question-count";
    meta.textContent = [
      row[4] || "Chủ đề chung",
      soCau,
      row[6] || "",
      row[7] === "shared" ? "Bài dùng chung cũ" : ""
    ].filter(Boolean).join(" · ");

    details.append(subjectTag, title, meta);
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn-delete";
    deleteButton.textContent = "Xóa bài";
    deleteButton.addEventListener("click", () => {
      xoaBaiHoc(idBai, encodeURIComponent(tenBai), row[7] || "local");
    });

    card.append(details, deleteButton);
    return card;
  });
  vungDS.replaceChildren(...cards);
}

function xoaBaiHoc(idBai, tenBaiMaHoa, loaiKho = "local") {
  const tenBai = decodeURIComponent(tenBaiMaHoa);
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn bài học:\n"${tenBai}"?`)) return;

  if (loaiKho === "shared") {
    fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({ action: "deleteLesson", id: String(idBai) })
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((result) => {
        if (result.includes("Deleted")) {
          alert("Đã xóa bài dùng chung.");
          taiDanhSachBaiHocAdmin();
        } else {
          alert(`Không thể xóa bài dùng chung: ${result}`);
        }
      })
      .catch((error) => {
        console.error("Không thể xóa bài dùng chung:", error);
        alert("Không thể xóa bài dùng chung. Vui lòng kiểm tra kết nối.");
      });
    return;
  }

  try {
    const danhSachBai = docKhoBaiGiaoVien(tenGiaoVienHienTai);
    const danhSachMoi = danhSachBai.filter((bai) => bai.id !== String(idBai));
    if (danhSachMoi.length === danhSachBai.length) {
      alert("Không tìm thấy bài trong kho của giáo viên hiện tại.");
      return;
    }
    luuKhoBaiGiaoVien(tenGiaoVienHienTai, danhSachMoi);
    taiDanhSachBaiHocAdmin();
  } catch (error) {
    console.error("Không thể xóa bài khỏi kho giáo viên:", error);
    alert("Không thể xóa bài trên trình duyệt này.");
  }
}

function xuatExcel() {
  fetch(`${SCRIPT_URL}?action=getResults`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Dữ liệu kết quả không hợp lệ");
      if (typeof XLSX === "undefined") throw new Error("Thư viện xuất Excel chưa tải");
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "KetQuaHocSinh");
      XLSX.writeFile(wb, "KetQua_TracNghiem.xlsx");
    })
    .catch((error) => {
      console.error("Không thể xuất kết quả:", error);
      alert("Không thể tải kết quả. Vui lòng kiểm tra kết nối rồi thử lại.");
    });
}

// --- PHẦN HỌC SINH ---
function taiDanhSachBaiHoc() {
  let baiHocDiaPhuong = [];
  let loiKhoDiaPhuong = null;
  try {
    baiHocDiaPhuong = layTatCaBaiHocDiaPhuong();
  } catch (error) {
    console.error("Không thể đọc bài học lưu trên trình duyệt:", error);
    loiKhoDiaPhuong = error;
  }

  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
      duLieuBaiHoc = data.slice(1).concat(baiHocDiaPhuong);
      capNhatBoLocBaiHoc();
      locBaiHocTheoChuDe();
      if (loiKhoDiaPhuong) {
        const trangThai = document.getElementById("trangThaiBaiHoc");
        if (trangThai) {
          trangThai.textContent = "Không đọc được kho bài lưu trên trình duyệt này; chỉ hiển thị bài học chung.";
          trangThai.classList.add("error");
        }
      }
    })
    .catch((error) => {
      console.error("Không tải được danh sách bài học:", error);
      duLieuBaiHoc = baiHocDiaPhuong;
      capNhatBoLocBaiHoc();
      locBaiHocTheoChuDe();
      const trangThai = document.getElementById("trangThaiBaiHoc");
      if (trangThai) {
        trangThai.textContent = loiKhoDiaPhuong
          ? "Không tải được bài học chung hoặc kho bài cục bộ."
          : `Không tải được bài học chung; đang hiển thị ${baiHocDiaPhuong.length} bài lưu trên trình duyệt này.`;
        trangThai.classList.add("error");
      }
    });
}

function capNhatBoLocBaiHoc() {
  const selectMon = document.getElementById("chonMonHoc");
  const selectChuDe = document.getElementById("chonChuDe");
  const monHoc = [...new Set(duLieuBaiHoc.map((row) => (row[5] || "Chưa phân loại").trim()))];
  const chuDe = [...new Set(duLieuBaiHoc.map((row) => (row[4] || "Chủ đề chung").trim()))];

  [
    { select: selectMon, placeholder: "-- Tất cả môn học --", values: monHoc },
    { select: selectChuDe, placeholder: "-- Tất cả chủ đề --", values: chuDe }
  ].forEach(({ select, placeholder, values }) => {
    if (!select) return;
    select.innerHTML = "";
    const optionTatCa = document.createElement("option");
    optionTatCa.value = "";
    optionTatCa.textContent = placeholder;
    select.appendChild(optionTatCa);
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  });
}

function locBaiHocTheoChuDe() {
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const chuDeDangChon = document.getElementById("chonChuDe")?.value || "";
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;

  const tuKhoa = chuanHoaTimKiem(document.getElementById("timKiemBaiHoc")?.value);
  const baiDangChon = selectBai.value;
  const baiPhuHop = [];
  duLieuBaiHoc.forEach((row, index) => {
    const chuDeCuaBai = (row[4] || "Chủ đề chung").trim();
    const monHocCuaBai = (row[5] || "Chưa phân loại").trim();
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${chuDeCuaBai} ${monHocCuaBai} ${row[6] || ""}`);
    if (
      (!monDangChon || monHocCuaBai === monDangChon)
      && (!chuDeDangChon || chuDeCuaBai === chuDeDangChon)
      && thongTin.includes(tuKhoa)
    ) {
      baiPhuHop.push({ row, index });
    }
  });

  selectBai.innerHTML = "";
  const chonBai = document.createElement("option");
  chonBai.value = "";
  chonBai.textContent = "-- Chọn bài học --";
  selectBai.appendChild(chonBai);
  baiPhuHop.forEach(({ row, index }) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = row[1] || "Bài học chưa có tiêu đề";
    selectBai.appendChild(option);
  });

  const giuBaiDangChon = baiPhuHop.some(({ index }) => String(index) === baiDangChon);
  if (giuBaiDangChon) selectBai.value = baiDangChon;

  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = baiPhuHop.length === 0
      ? duLieuBaiHoc.length === 0 ? "Chưa có bài học nào trong nguồn dữ liệu này." : "Không tìm thấy bài học phù hợp."
      : `Tìm thấy ${baiPhuHop.length} bài học.`;
  }

  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung && !giuBaiDangChon) noiDung.style.display = "none";
  capNhatTienDo();
}

function luuTienDoBaiHoc(baiHoc, cauHoi) {
  const dapAn = cauHoi.map((_, index) => {
    const daChon = document.querySelector(`input[name="q${index}"]:checked`);
    return daChon ? Number(daChon.value) : null;
  });

  try {
    localStorage.setItem(layKhoaTienDo(baiHoc), JSON.stringify(dapAn));
    if (dapAn.some((dapAnDaChon) => dapAnDaChon !== null)) {
      thongBaoTienDo("Đáp án được tự lưu trên thiết bị này.");
    }
  } catch (error) {
    console.error("Không thể lưu tiến độ học:", error);
    thongBaoTienDo("Không thể lưu tiến độ trên thiết bị này.", true);
  }
}

function capNhatTienDo(luuTienDo = true) {
  const thanhThongKe = document.getElementById("thanhThongKe");
  const soCauDaLamEl = document.getElementById("soCauDaLam");
  const idx = document.getElementById("chonBaiHoc")?.value;

  if (!thanhThongKe || !soCauDaLamEl || idx === "" || !duLieuBaiHoc[idx]) {
    if (thanhThongKe) thanhThongKe.style.display = "none";
    return;
  }

  const baiHoc = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(baiHoc);
  if (!cauHoi) {
    thanhThongKe.style.display = "none";
    return;
  }

  let daLam = 0;

  cauHoi.forEach((_, i) => {
    const chon = document.querySelector(`input[name="q${i}"]:checked`);
    if (chon) daLam++;
    document.querySelectorAll(`input[name="q${i}"]`).forEach((radio) => {
      const lbl = radio.closest(".option-label");
      if (lbl) lbl.classList.toggle("selected", radio.checked);
    });
  });

  thanhThongKe.style.display = "flex";
  soCauDaLamEl.innerText = `${daLam}/${cauHoi.length}`;
  if (luuTienDo) luuTienDoBaiHoc(baiHoc, cauHoi);
}

function hienThiBaiHoc() {
  const idx = document.getElementById("chonBaiHoc").value;
  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) {
    ketQuaBox.style.display = "none";
    document.getElementById("ketQuaThongTin").textContent = "";
    document.getElementById("ketQuaDiem").textContent = "";
    document.getElementById("ketQuaSoCau").textContent = "";
  }

  if (idx === "") {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    capNhatTienDo();
    return;
  }

  const bai = duLieuBaiHoc[idx];
  if (!bai) {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    return;
  }

  const cauHoi = layCauHoi(bai);
  if (!cauHoi) {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    document.getElementById("khuVucCauHoi").innerHTML = "";
    return;
  }

  const tienDo = docTienDoBaiHoc(bai, cauHoi.length);
  const dapAnLuu = tienDo || [];
  document.getElementById("noiDungBaiHoc").style.display = "block";
  document.getElementById("hienThiMonHocTag").textContent = bai[5] || "Chưa phân loại";
  document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
  document.getElementById("hienThiGiaoVien").textContent = bai[6] ? `Giáo viên: ${bai[6]}` : "";
  document.getElementById("hienThiTomTat").innerHTML = bai[2];

  const khuVuc = document.getElementById("khuVucCauHoi");
  const nhanDapAn = ["A", "B", "C", "D"];
  khuVuc.innerHTML = "";

  cauHoi.forEach((item, i) => {
    let html = `
      <div class="question-item">
        <div class="question-group" role="group" aria-labelledby="tieuDeCauHoi${i}">
          <div class="q-title" id="tieuDeCauHoi${i}"><span class="q-badge">Câu ${i + 1}</span> ${item.q}</div>
    `;
    item.opts.forEach((opt, j) => {
      html += `
        <label class="option-label">
          <input type="radio" name="q${i}" value="${j}" ${dapAnLuu[i] !== null && Number(dapAnLuu[i]) === j ? "checked" : ""} onchange="capNhatTienDo()">
          <span><strong>${nhanDapAn[j]}.</strong> ${opt}</span>
        </label>
      `;
    });
    html += `
        </div>
        <div class="question-feedback" id="phanHoiCau${i}" aria-live="polite"></div>
      </div>
    `;
    khuVuc.innerHTML += html;
  });

  if (tienDo) {
    thongBaoTienDo(tienDo.some((dapAn) => dapAn !== null && dapAn !== undefined)
      ? "Đã khôi phục tiến độ trên thiết bị này."
      : "");
  }
  capNhatTienDo();
}

function lamLaiBai() {
  const khuVuc = document.getElementById("khuVucCauHoi");
  if (!khuVuc) return;
  const idx = document.getElementById("chonBaiHoc").value;
  const baiHoc = duLieuBaiHoc[idx];
  let daXoaTienDo = true;
  if (baiHoc) {
    try {
      localStorage.removeItem(layKhoaTienDo(baiHoc));
    } catch (error) {
      console.error("Không thể xóa tiến độ học đã lưu:", error);
      daXoaTienDo = false;
    }
  }

  khuVuc.querySelectorAll('input[type="radio"]').forEach((r) => {
    r.checked = false;
    r.disabled = false;
  });
  khuVuc.querySelectorAll(".option-label").forEach((label) => {
    label.classList.remove("answer-correct", "answer-incorrect");
  });
  khuVuc.querySelectorAll(".question-feedback").forEach((feedback) => {
    feedback.textContent = "";
    feedback.classList.remove("incorrect");
  });
  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) ketQuaBox.style.display = "none";
  capNhatTienDo(false);
  thongBaoTienDo(
    daXoaTienDo
      ? "Đã xóa các đáp án và tiến độ của bài này."
      : "Đáp án đã được xóa trên màn hình nhưng tiến độ không thể xóa khỏi thiết bị.",
    !daXoaTienDo
  );
}

async function nopBai() {
  if (dangNopBai) return;

  const oHoTen = document.getElementById("hoTenHS");
  const oLop = document.getElementById("lopHS");
  const hoTen = oHoTen.value.trim();
  const lop = oLop.value.trim();
  const idx = document.getElementById("chonBaiHoc").value;
  if (!hoTen) {
    alert("Vui lòng nhập Họ tên!");
    oHoTen.focus();
    return;
  }
  if (!lop) {
    alert("Vui lòng nhập Lớp!");
    oLop.focus();
    return;
  }
  if (idx === "" || !duLieuBaiHoc[idx]) {
    alert("Vui lòng chọn bài học trước khi nộp bài.");
    document.getElementById("chonBaiHoc").focus();
    return;
  }

  const bai = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(bai);
  if (!cauHoi || cauHoi.length === 0) {
    alert("Bài học chưa có câu hỏi để nộp.");
    return;
  }

  const dapAnDaChon = cauHoi.map((_, i) => document.querySelector(`input[name="q${i}"]:checked`));
  const cauChuaTraLoi = dapAnDaChon.findIndex((chon) => !chon);
  if (cauChuaTraLoi >= 0) {
    alert(`Vui lòng trả lời đủ câu hỏi. Bạn còn ${dapAnDaChon.filter((chon) => !chon).length} câu chưa trả lời.`);
    document.querySelector(`input[name="q${cauChuaTraLoi}"]`).focus();
    return;
  }

  let dung = 0;

  cauHoi.forEach((item, i) => {
    const chon = dapAnDaChon[i];
    const dapAnDung = Number.parseInt(item.ans, 10);
    const dungCauNay = Number(chon.value) === dapAnDung;
    if (dungCauNay) dung++;

    const cauHoiEl = document.querySelectorAll(".question-item")[i];
    const nhanDapAn = cauHoiEl.querySelectorAll(".option-label");
    nhanDapAn.forEach((label) => {
      const luaChon = label.querySelector("input");
      if (Number(luaChon.value) === dapAnDung) label.classList.add("answer-correct");
      if (luaChon.checked && !dungCauNay) label.classList.add("answer-incorrect");
    });

    const phanHoi = cauHoiEl.querySelector(".question-feedback");
    phanHoi.textContent = dungCauNay
      ? "Chính xác!"
      : `Chưa chính xác. Đáp án đúng: ${["A", "B", "C", "D"][dapAnDung] || "không xác định"}.`;
    phanHoi.classList.toggle("incorrect", !dungCauNay);
  });

  const diem = ((dung / cauHoi.length) * 10).toFixed(2);
  const ketQuaBox = document.getElementById("ketQuaThi");
  document.getElementById("ketQuaThongTin").textContent = `Hoàn thành bài làm cho ${hoTen} (Lớp ${lop})`;
  document.getElementById("ketQuaDiem").textContent = `Điểm số: ${diem} / 10`;
  document.getElementById("ketQuaSoCau").textContent = `Số câu trả lời đúng: ${dung}/${cauHoi.length}`;
  ketQuaBox.style.display = "block";
  document.querySelectorAll('#khuVucCauHoi input[type="radio"]').forEach((radio) => {
    radio.disabled = true;
  });
  ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

  const nutNopBai = document.querySelector(".quiz-actions .btn-primary");
  dangNopBai = true;
  if (nutNopBai) {
    nutNopBai.disabled = true;
    nutNopBai.textContent = "Đang lưu kết quả...";
  }

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({ action: "submitQuiz", hoTen, lop, baiHoc: bai[1], diemSo: diem })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    thongBaoTienDo("Kết quả đã được lưu lên hệ thống.");
  } catch (error) {
    console.error("Không thể lưu kết quả bài làm:", error);
    thongBaoTienDo("Chưa lưu được kết quả lên hệ thống. Vui lòng kiểm tra kết nối và thử nộp lại.", true);
  } finally {
    dangNopBai = false;
    if (nutNopBai) {
      nutNopBai.disabled = false;
      nutNopBai.textContent = "Nộp bài & Xem điểm";
    }
  }
}

if (document.getElementById("danhSachCauHoiDaThem")) {
  hienThiDanhSachCauHoiTam();
}
if (document.getElementById("danhSachBaiHocAdmin")) {
  if (kiemTraQuyenAdmin()) {
    try {
      capNhatGoiYGiaoVien();
    } catch (error) {
      console.error("Không thể đọc danh sách hồ sơ giáo viên:", error);
      const thongBao = document.getElementById("trangThaiHoSoGiaoVien");
      if (thongBao) {
        thongBao.textContent = "Không đọc được danh sách hồ sơ đã lưu.";
        thongBao.classList.add("error");
      }
    }
    const formBaiHoc = document.getElementById("soanBai");
    formBaiHoc.addEventListener("input", luuBanNhap);
    formBaiHoc.addEventListener("change", luuBanNhap);
  }
}