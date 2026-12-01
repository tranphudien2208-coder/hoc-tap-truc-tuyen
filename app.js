const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzgsL8kWOEOi92qIRDx4w07YlnprGyrFzGTOswfna2ohrlfHqo9xq-Z0e30F-Xdig37nQ/exec";
let danhSachCauHoiTam = [];
let duLieuBaiHoc = [];

// --- PHẦN GIÁO VIÊN ---
function themCauHoiTam() {
  const q = document.getElementById("qText").value;
  const opts = [
    document.getElementById("optA").value,
    document.getElementById("optB").value,
    document.getElementById("optC").value,
    document.getElementById("optD").value
  ];
  const ans = parseInt(document.getElementById("correctOpt").value);
  
  if (!q || opts.includes("")) return alert("Vui lòng nhập đủ câu hỏi và 4 đáp án!");
  
  danhSachCauHoiTam.push({ q, opts, ans });
  document.getElementById("soCauHoi").innerText = `Số câu hỏi đã thêm: ${danhSachCauHoiTam.length}`;
  
  // Xóa trắng ô nhập
  document.getElementById("qText").value = "";
  ["optA", "optB", "optC", "optD"].forEach(id => document.getElementById(id).value = "");
}

function luuBaiHoc() {
  const tieuDe = document.getElementById("tieuDe").value;
  const tomTat = document.getElementById("tomTat").value;
  if (!tieuDe || danhSachCauHoiTam.length === 0) return alert("Thiếu tiêu đề hoặc câu hỏi!");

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
    .then(res => res.json())
    .then(data => {
      // Dùng thư viện SheetJS tạo file Excel từ mảng dữ liệu
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "KetQuaHocSinh");
      XLSX.writeFile(wb, "KetQua_TracNghiem.xlsx");
    });
}

// --- PHẦN HỌC SINH ---
function taiDanhSachBaiHoc() {
  fetch(`${SCRIPT_URL}?action=getLessons`)
    .then(res => res.json())
    .then(data => {
      duLieuBaiHoc = data.slice(1); // Bỏ dòng tiêu đề
      const select = document.getElementById("chonBaiHoc");
      select.innerHTML = `<option value="">-- Chọn bài học --</option>`;
      duLieuBaiHoc.forEach((row, index) => {
        select.innerHTML += `<option value="${index}">${row[1]}</option>`;
      });
    });
}

function hienThiBaiHoc() {
  const idx = document.getElementById("chonBaiHoc").value;
  if (idx === "") return document.getElementById("noiDungBaiHoc").style.display = "none";
  
  const bai = duLieuBaiHoc[idx];
  document.getElementById("noiDungBaiHoc").style.display = "block";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
  document.getElementById("hienThiTomTat").innerText = bai[2];
  
  const cauHoi = JSON.parse(bai[3]);
  const khuVuc = document.getElementById("khuVucCauHoi");
  khuVuc.innerHTML = "";
  
  cauHoi.forEach((item, i) => {
    let html = `<div class="question-item"><p><strong>Câu ${i+1}: ${item.q}</strong></p>`;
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