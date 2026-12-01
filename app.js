const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwAYI1IrlNp9L3Qf0Ay1Jjion1UFtbehU9W3_9HIlXCXc4-WkUhKlqMtWL_gcQ8dPf7vA/exec";
const MAT_KHAU_ADMIN = "GiaoVien!2026";
const KHOA_XAC_THUC_ADMIN = "adminAuthenticated";
let danhSachCauHoiTam = [];
let duLieuBaiHoc = [];
let duLieuBaiHocAdmin = [];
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

function thongBaoTienDo(noiDung, laLoi = false) {
  const thongBao = document.getElementById("thongBaoTienDo");
  if (!thongBao) return;
  thongBao.textContent = noiDung;
  thongBao.classList.toggle("error", laLoi);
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
  return `hocTapTienDo:${encodeURIComponent(String(baiHoc[0] || baiHoc[1]))}`;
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
}

function huySuaCauHoi() {
  xoaFormCauHoi();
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

async function luuBaiHoc() {
  const chuDe = document.getElementById("chuDe").value.trim() || "Chủ đề chung";
  const tieuDe = document.getElementById("tieuDe").value.trim();
  const tomTat = document.getElementById("tomTat").innerHTML.trim();
  if (!tieuDe || danhSachCauHoiTam.length === 0) {
    return alert("Thiếu tên bài học hoặc chưa có câu hỏi trắc nghiệm!");
  }

  const nutDangBai = document.querySelector(".card .btn-primary");
  if (nutDangBai) {
    nutDangBai.disabled = true;
    nutDangBai.textContent = "Đang đăng bài...";
  }

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({ action: "addLesson", chuDe, tieuDe, tomTat, cauHoi: danhSachCauHoiTam })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    alert("Đã đăng bài học thành công!");
    location.reload();
  } catch (error) {
    console.error("Không thể đăng bài học:", error);
    alert("Chưa đăng được bài học. Vui lòng kiểm tra kết nối rồi thử lại.");
  } finally {
    if (nutDangBai) {
      nutDangBai.disabled = false;
      nutDangBai.textContent = "Đăng bài học lên hệ thống";
    }
  }
}

// --- QUẢN LÝ & XÓA BÀI HỌC TRÊN ADMIN ---
function taiDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;

  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
      duLieuBaiHocAdmin = data.slice(1);
      locDanhSachBaiHocAdmin();
    })
    .catch((error) => {
      console.error("Không tải được danh sách bài học cho giáo viên:", error);
      vungDS.textContent = "Không tải được danh sách bài học. Vui lòng thử tải lại trang.";
      const trangThai = document.getElementById("trangThaiBaiHocAdmin");
      if (trangThai) {
        trangThai.textContent = "Không tải được danh sách bài học.";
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
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${row[4] || ""}`);
    return thongTin.includes(tuKhoa);
  });
  const trangThai = document.getElementById("trangThaiBaiHocAdmin");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = `Đang hiển thị ${dsBai.length}/${duLieuBaiHocAdmin.length} bài học.`;
  }

  if (dsBai.length === 0) {
    vungDS.innerHTML = duLieuBaiHocAdmin.length === 0
      ? "<p>Chưa có bài học nào được đăng.</p>"
      : "<p>Không tìm thấy bài học phù hợp.</p>";
    return;
  }

  vungDS.innerHTML = dsBai
    .map((row) => {
      const idBai = row[0];
      const tenBai = row[1];
      const chuDeBai = row[4] || "Chủ đề chung";
      let soCau = 0;
      try {
        soCau = JSON.parse(row[3] || "[]").length;
      } catch (err) {
        soCau = 0;
      }

      return `
        <div class="preview-card admin-lesson-row">
          <div class="admin-lesson-details">
            <span class="lesson-tag">${chuDeBai}</span>
            <strong>${tenBai}</strong>
            <div class="admin-question-count">Số câu hỏi trắc nghiệm: ${soCau}</div>
          </div>
          <button type="button" class="btn-delete" onclick="xoaBaiHoc('${idBai}', '${encodeURIComponent(tenBai)}')">Xóa bài</button>
        </div>
      `;
    })
    .join("");
}

function xoaBaiHoc(idBai, tenBaiMaHoa) {
  const tenBai = decodeURIComponent(tenBaiMaHoa);
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn bài học:\n"${tenBai}"?`)) return;

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "deleteLesson", id: String(idBai) })
  })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((kq) => {
      if (kq.includes("Deleted")) {
        alert("Đã xóa bài học thành công!");
        taiDanhSachBaiHocAdmin();
      } else if (kq.includes("NotFound")) {
        alert("Không tìm thấy ID bài học này trong Sheet BaiHoc.");
      } else {
        alert("Phản hồi từ hệ thống: " + kq);
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Lỗi kết nối khi xóa bài học. Kiểm tra F12 > Console.");
    });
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
  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
      duLieuBaiHoc = data.slice(1);

      const selectChuDe = document.getElementById("chonChuDe");
      if (selectChuDe) {
        const danhSachChuDe = [...new Set(duLieuBaiHoc.map((row) => (row[4] || "Chủ đề chung").trim()))];
        selectChuDe.innerHTML = "";
        const tatCaChuDe = document.createElement("option");
        tatCaChuDe.value = "";
        tatCaChuDe.textContent = "-- Tất cả chủ đề --";
        selectChuDe.appendChild(tatCaChuDe);
        danhSachChuDe.forEach((cd) => {
          const option = document.createElement("option");
          option.value = cd;
          option.textContent = cd;
          selectChuDe.appendChild(option);
        });
      }

      locBaiHocTheoChuDe();
    })
    .catch((error) => {
      console.error("Không tải được danh sách bài học:", error);
      const selectChuDe = document.getElementById("chonChuDe");
      const selectBai = document.getElementById("chonBaiHoc");
      const trangThai = document.getElementById("trangThaiBaiHoc");
      if (selectChuDe) selectChuDe.innerHTML = "<option value=\"\">Không tải được chủ đề</option>";
      if (selectBai) selectBai.innerHTML = "<option value=\"\">Không tải được bài học</option>";
      if (trangThai) {
        trangThai.textContent = "Không tải được danh sách bài học. Vui lòng kiểm tra kết nối rồi chọn Làm mới.";
        trangThai.classList.add("error");
      }
    });
}

function locBaiHocTheoChuDe() {
  const chuDeDangChon = document.getElementById("chonChuDe")?.value || "";
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;

  const tuKhoa = chuanHoaTimKiem(document.getElementById("timKiemBaiHoc")?.value);
  const baiDangChon = selectBai.value;
  const baiPhuHop = [];
  duLieuBaiHoc.forEach((row, index) => {
    const chuDeCuaBai = (row[4] || "Chủ đề chung").trim();
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${chuDeCuaBai}`);
    if ((!chuDeDangChon || chuDeCuaBai === chuDeDangChon) && thongTin.includes(tuKhoa)) {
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
      ? "Không tìm thấy bài học phù hợp."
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
  document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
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
  if (kiemTraQuyenAdmin()) taiDanhSachBaiHocAdmin();
}