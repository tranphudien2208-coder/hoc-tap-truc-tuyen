const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzgsL8kWOEOi92qIRDx4w07YlnprGyrFzGTOswfna2ohrlfHqo9xq-Z0e30F-Xdig37nQ/exec";
let danhSachCauHoiTam = [];
let duLieuBaiHoc = [];
let viTriDangSua = -1; // -1 nghĩa là đang thêm mới, >= 0 là đang sửa câu hỏi tại vị trí đó
let oDangChon = "qText"; // Ghi nhớ ô soạn thảo câu hỏi/đáp án đang được chọn

// Theo dõi ô câu hỏi hoặc đáp án nào đang được focus
document.addEventListener("focusin", (e) => {
  const editor = e.target.closest(".q-editor, .opt-editor");
  if (editor) {
    oDangChon = editor.id;
  }
});

// Kiểm tra nội dung HTML có rỗng thực sự hay không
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

// Áp dụng định dạng cho ô câu hỏi / đáp án đang được chọn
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
  const tieuDe = document.getElementById("tieuDe").value.trim();
  const tomTat = document.getElementById("tomTat").innerHTML.trim();
  if (!tieuDe || danhSachCauHoiTam.length === 0) {
    return alert("Thiếu tên bài học hoặc chưa có câu hỏi trắc nghiệm!");
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "addLesson", tieuDe, tomTat, cauHoi: danhSachCauHoiTam })
  }).then(() => {
    alert("Đã đăng bài học thành công!");
    location.reload();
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
      const select = document.getElementById("chonBaiHoc");
      select.innerHTML = `<option value="">-- Chọn bài học --</option>`;
      duLieuBaiHoc.forEach((row, index) => {
        select.innerHTML += `<option value="${index}">${row[1]}</option>`;
      });
    });
}

function hienThiBaiHoc() {
  const idx = document.getElementById("chonBaiHoc").value;
  if (idx === "") return (document.getElementById("noiDungBaiHoc").style.display = "none");

  const bai = duLieuBaiHoc[idx];
  document.getElementById("noiDungBaiHoc").style.display = "block";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
  // Dùng innerHTML để giữ nguyên định dạng chữ đẹp cho phần tóm tắt
  document.getElementById("hienThiTomTat").innerHTML = bai[2];

  const cauHoi = JSON.parse(bai[3]);
  const khuVuc = document.getElementById("khuVucCauHoi");
  khuVuc.innerHTML = "";

  cauHoi.forEach((item, i) => {
    let html = `<div class="question-item"><p><strong>Câu ${i + 1}:</strong> ${item.q}</p>`;
    item.opts.forEach((opt, j) => {
      html += `<label><input type="radio" name="q${i}" value="${j}"> ${opt}</label>`;
    });
    html += `</div>`;
    khuVuc.innerHTML += html;
  });
}

function nopBai() {
  const hoTen = document.getElementById("hoTenHS").value.trim();
  const lop = document.getElementById("lopHS").value.trim();
  const idx = document.getElementById("chonBaiHoc").value;
  if (!hoTen || !lop) return alert("Vui lòng nhập Họ tên và Lớp!");

  const bai = duLieuBaiHoc[idx];
  const cauHoi = JSON.parse(bai[3]);
  let dung = 0;

  cauHoi.forEach((item, i) => {
    const chon = document.querySelector(`input[name="q${i}"]:checked`);
    if (chon && parseInt(chon.value) === item.ans) dung++;
  });

  const diem = ((dung / cauHoi.length) * 10).toFixed(2);
  document.getElementById("ketQuaThi").innerText = `Bạn làm đúng ${dung}/${cauHoi.length} câu. Điểm: ${diem}`;

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "submitQuiz", hoTen, lop, baiHoc: bai[1], diemSo: diem })
  }).then(() => alert("Đã lưu kết quả lên hệ thống!"));
}

// Khởi tạo danh sách câu hỏi rỗng khi mở admin.html
if (document.getElementById("danhSachCauHoiDaThem")) {
  hienThiDanhSachCauHoiTam();
}

// --- QUẢN LÝ & XÓA BÀI HỌC TRÊN TRANG ADMIN ---
function taiDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;

  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then((res) => res.json())
    .then((data) => {
      const dsBai = data.slice(1); // Bỏ dòng tiêu đề
      if (dsBai.length === 0) {
        vungDS.innerHTML = "<p>Chưa có bài học nào được đăng.</p>";
        return;
      }

      vungDS.innerHTML = dsBai
        .map((row) => {
          const idBai = row[0];
          const tenBai = row[1];
          let soCau = 0;
          try {
            soCau = JSON.parse(row[3] || "[]").length;
          } catch (err) {
            soCau = 0;
          }

          return `
            <div class="preview-card" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
              <div>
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
      vungDS.innerHTML = "<p>Không tải được danh sách bài học. Vui lòng kiểm tra lại kết nối.</p>";
    });
}

function xoaBaiHoc(idBai, tenBaiMaHoa) {
  const tenBai = decodeURIComponent(tenBaiMaHoa);
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn bài học:\n"${tenBai}"?`)) return;

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "deleteLesson", id: idBai })
  })
    .then((res) => res.text())
    .then((kq) => {
      if (kq === "Deleted") {
        alert("Đã xóa bài học thành công!");
        taiDanhSachBaiHocAdmin();
      } else {
        alert("Không tìm thấy bài học cần xóa hoặc chưa cập nhật Apps Script.");
      }
    });
}

if (document.getElementById("danhSachCauHoiDaThem")) {
  hienThiDanhSachCauHoiTam();
}
if (document.getElementById("danhSachBaiHocAdmin")) {
  taiDanhSachBaiHocAdmin();
}