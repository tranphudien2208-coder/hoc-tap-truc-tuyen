const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwAYI1IrlNp9L3Qf0Ay1Jjion1UFtbehU9W3_9HIlXCXc4-WkUhKlqMtWL_gcQ8dPf7vA/exec";
const MAT_KHAU_ADMIN = "GiaoVien!2026";
const KHOA_XAC_THUC_ADMIN = "adminAuthenticated";
let danhSachCauHoiTam = [];
let duLieuBaiHoc = [];
let viTriDangSua = -1;
let oDangChon = "qText";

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

function luuBaiHoc() {
  const chuDe = document.getElementById("chuDe").value.trim() || "Chủ đề chung";
  const tieuDe = document.getElementById("tieuDe").value.trim();
  const tomTat = document.getElementById("tomTat").innerHTML.trim();
  if (!tieuDe || danhSachCauHoiTam.length === 0) {
    return alert("Thiếu tên bài học hoặc chưa có câu hỏi trắc nghiệm!");
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "addLesson", chuDe, tieuDe, tomTat, cauHoi: danhSachCauHoiTam })
  }).then(() => {
    alert("Đã đăng bài học thành công!");
    location.reload();
  });
}

// --- QUẢN LÝ & XÓA BÀI HỌC TRÊN ADMIN ---
function taiDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;

  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => res.json())
    .then((data) => {
      const dsBai = data.slice(1);
      if (dsBai.length === 0) {
        vungDS.innerHTML = "<p>Chưa có bài học nào được đăng.</p>";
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
            <div class="preview-card" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
              <div>
                <span class="lesson-tag" style="margin-bottom:4px;">${chuDeBai}</span><br>
                <strong>${tenBai}</strong>
                <div style="font-size:13px; color:#555;">Số câu hỏi trắc nghiệm: ${soCau}</div>
              </div>
              <button type="button" class="btn-delete" onclick="xoaBaiHoc('${idBai}', '${encodeURIComponent(tenBai)}')">Xóa bài</button>
            </div>
          `;
        })
        .join("");
    })
    .catch(() => {
      vungDS.innerHTML = "<p>Không tải được danh sách bài học.</p>";
    });
}

function xoaBaiHoc(idBai, tenBaiMaHoa) {
  const tenBai = decodeURIComponent(tenBaiMaHoa);
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn bài học:\n"${tenBai}"?`)) return;

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "deleteLesson", id: String(idBai) })
  })
    .then((res) => res.text())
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
    .then((res) => res.json())
    .then((data) => {
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "KetQuaHocSinh");
      XLSX.writeFile(wb, "KetQua_TracNghiem.xlsx");
    });
}

// --- PHẦN HỌC SINH ---
function taiDanhSachBaiHoc() {
  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => res.json())
    .then((data) => {
      duLieuBaiHoc = data.slice(1);

      const selectChuDe = document.getElementById("chonChuDe");
      if (selectChuDe) {
        const danhSachChuDe = [...new Set(duLieuBaiHoc.map((row) => (row[4] || "Chủ đề chung").trim()))];
        selectChuDe.innerHTML = `<option value="">-- Tất cả chủ đề (${duLieuBaiHoc.length} bài) --</option>`;
        danhSachChuDe.forEach((cd) => {
          selectChuDe.innerHTML += `<option value="${cd}">${cd}</option>`;
        });
      }

      locBaiHocTheoChuDe();
    });
}

function locBaiHocTheoChuDe() {
  const chuDeDangChon = document.getElementById("chonChuDe")?.value || "";
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;

  selectBai.innerHTML = `<option value="">-- Chọn bài học --</option>`;
  duLieuBaiHoc.forEach((row, index) => {
    const chuDeCuaBai = (row[4] || "Chủ đề chung").trim();
    if (chuDeDangChon === "" || chuDeCuaBai === chuDeDangChon) {
      selectBai.innerHTML += `<option value="${index}">${row[1]}</option>`;
    }
  });

  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung) noiDung.style.display = "none";
  capNhatTienDo();
}

function capNhatTienDo() {
  const thanhThongKe = document.getElementById("thanhThongKe");
  const soCauDaLamEl = document.getElementById("soCauDaLam");
  const idx = document.getElementById("chonBaiHoc")?.value;

  if (!thanhThongKe || !soCauDaLamEl || idx === "" || !duLieuBaiHoc[idx]) {
    if (thanhThongKe) thanhThongKe.style.display = "none";
    return;
  }

  const cauHoi = JSON.parse(duLieuBaiHoc[idx][3] || "[]");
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
}

function hienThiBaiHoc() {
  const idx = document.getElementById("chonBaiHoc").value;
  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) {
    ketQuaBox.style.display = "none";
    ketQuaBox.innerHTML = "";
  }

  if (idx === "") {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    capNhatTienDo();
    return;
  }

  const bai = duLieuBaiHoc[idx];
  document.getElementById("noiDungBaiHoc").style.display = "block";
  document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
  document.getElementById("hienThiTomTat").innerHTML = bai[2];

  const cauHoi = JSON.parse(bai[3] || "[]");
  const khuVuc = document.getElementById("khuVucCauHoi");
  const nhanDapAn = ["A", "B", "C", "D"];
  khuVuc.innerHTML = "";

  cauHoi.forEach((item, i) => {
    let html = `
      <div class="question-item">
        <p class="q-title"><span class="q-badge">Câu ${i + 1}</span> ${item.q}</p>
    `;
    item.opts.forEach((opt, j) => {
      html += `
        <label class="option-label">
          <input type="radio" name="q${i}" value="${j}" onchange="capNhatTienDo()">
          <span><strong>${nhanDapAn[j]}.</strong> ${opt}</span>
        </label>
      `;
    });
    html += `</div>`;
    khuVuc.innerHTML += html;
  });

  capNhatTienDo();
}

function lamLaiBai() {
  const khuVuc = document.getElementById("khuVucCauHoi");
  if (!khuVuc) return;
  khuVuc.querySelectorAll('input[type="radio"]').forEach((r) => {
    r.checked = false;
  });
  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) ketQuaBox.style.display = "none";
  capNhatTienDo();
}

function nopBai() {
  const hoTen = document.getElementById("hoTenHS").value.trim();
  const lop = document.getElementById("lopHS").value.trim();
  const idx = document.getElementById("chonBaiHoc").value;
  if (!hoTen || !lop) return alert("Vui lòng nhập Họ tên và Lớp!");

  const bai = duLieuBaiHoc[idx];
  const cauHoi = JSON.parse(bai[3] || "[]");
  let dung = 0;

  cauHoi.forEach((item, i) => {
    const chon = document.querySelector(`input[name="q${i}"]:checked`);
    if (chon && parseInt(chon.value) === item.ans) dung++;
  });

  const diem = cauHoi.length > 0 ? ((dung / cauHoi.length) * 10).toFixed(2) : "0.00";
  const ketQuaBox = document.getElementById("ketQuaThi");
  ketQuaBox.style.display = "block";
  ketQuaBox.innerHTML = `
    <div>Hoàn thành bài làm cho <strong>${hoTen}</strong> (Lớp ${lop})</div>
    <div class="result-score">Điểm số: ${diem} / 10</div>
    <div>Số câu trả lời đúng: <strong>${dung}/${cauHoi.length}</strong></div>
  `;
  ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "submitQuiz", hoTen, lop, baiHoc: bai[1], diemSo: diem })
  }).then(() => alert("Đã lưu kết quả lên hệ thống!"));
}

if (document.getElementById("danhSachCauHoiDaThem")) {
  hienThiDanhSachCauHoiTam();
}
if (document.getElementById("danhSachBaiHocAdmin")) {
  if (kiemTraQuyenAdmin()) taiDanhSachBaiHocAdmin();
}