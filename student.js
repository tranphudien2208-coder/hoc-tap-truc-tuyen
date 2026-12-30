let khoiLopNhanhDangChon = "";
let daKhoiTaoKhoiLopMacDinh = false;

function layGiaTriPillKhoiLopTuGrade(grade) {
  const g = String(grade || "").trim();
  if (!g) return "";
  if (layCapHocTuLop(g) === "primary") return "primary";
  return /^(?:[6-9]|1[0-2])$/.test(g) ? g : "";
}

function capNhatTrangThaiPillKhoiLop() {
  const activeKey = khoiLopNhanhDangChon || "";
  document.querySelectorAll("#nutChonKhoiLopNhanh .grade-chip").forEach((btn) => {
    const isMatch = (btn.dataset.grade || "") === activeKey;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });
}

function dongBoKhoiLopMacDinhVaoBoLoc() {
  if (daKhoiTaoKhoiLopMacDinh) return;
  daKhoiTaoKhoiLopMacDinh = true;
  const savedGrade = typeof docKhoiLopHocSinh === "function" ? docKhoiLopHocSinh() : "";
  khoiLopNhanhDangChon = layGiaTriPillKhoiLopTuGrade(savedGrade);
  const selectLop = document.getElementById("chonLopHoc");
  if (selectLop) {
    if (savedGrade && Array.from(selectLop.options).some((o) => o.value === savedGrade)) {
      selectLop.value = savedGrade;
    } else if (!savedGrade) {
      selectLop.value = "";
    }
  }
  capNhatTrangThaiPillKhoiLop();
}

function chonKhoiLopNhanh(giaTri) {
  const selectLop = document.getElementById("chonLopHoc");
  if (!giaTri) {
    khoiLopNhanhDangChon = "";
    if (typeof luuKhoiLopHocSinh === "function") luuKhoiLopHocSinh("");
    if (selectLop) selectLop.value = "";
  } else if (giaTri === "primary") {
    khoiLopNhanhDangChon = "primary";
    if (typeof luuKhoiLopHocSinh === "function") luuKhoiLopHocSinh("3");
    if (selectLop) selectLop.value = "";
  } else {
    khoiLopNhanhDangChon = String(giaTri);
    if (typeof luuKhoiLopHocSinh === "function") luuKhoiLopHocSinh(khoiLopNhanhDangChon);
    if (selectLop) {
      if (Array.from(selectLop.options).some((o) => o.value === khoiLopNhanhDangChon)) {
        selectLop.value = khoiLopNhanhDangChon;
      } else {
        selectLop.value = "";
      }
    }
  }
  capNhatTrangThaiPillKhoiLop();
  locBaiHocTheoChuDe(true);
}

function khoiTaoSauKhiTaiBaiHoc({ baiHocDiaPhuong, loiKhoDiaPhuong, fromCatch }) {
  capNhatBoLocBaiHoc();
  dongBoKhoiLopMacDinhVaoBoLoc();
  locBaiHocTheoChuDe(true);
  chonBaiHocTuUrl();
  capNhatWidgetHeroTrangChu();
  xuLyHanhDongTuUrlTrangChu();
  khoiTaoBangVangTrangChu();
  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (!trangThai) return;
  if (fromCatch) {
    trangThai.textContent = loiKhoDiaPhuong
      ? "Không tải được bài học chung hoặc kho bài cục bộ."
      : `Không tải được bài học chung; đang hiển thị ${baiHocDiaPhuong.length} bài lưu trên trình duyệt này.`;
    trangThai.classList.add("error");
    return;
  }
  if (loiKhoDiaPhuong) {
    trangThai.textContent = "Kho chung đã tải; kho bài cục bộ trên thiết bị này không đọc được.";
    trangThai.classList.add("error");
  } else if (baiHocDiaPhuong.length > 0 && !new URLSearchParams(window.location.search).has("bai")) {
    trangThai.textContent = `Đang hiển thị dữ liệu chung. Có ${baiHocDiaPhuong.length} bài khác chỉ lưu trên thiết bị này và chưa được chia sẻ.`;
    trangThai.classList.add("error");
  }
}

function chonBaiHocTuUrl() {
  const khoaBai = new URLSearchParams(window.location.search).get("bai");
  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (!khoaBai) return;

  const index = duLieuBaiHoc.findIndex((bai) => String(bai[0] || bai[1]) === khoaBai);
  if (index < 0) {
    if (trangThai) {
      trangThai.textContent = "Không tìm thấy bài học. Hãy quay lại trang ôn tập và chọn lại bài.";
      trangThai.classList.add("error");
    }
    return;
  }

  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;
  selectBai.value = String(index);
  if (selectBai.value !== String(index)) {
    if (trangThai) {
      trangThai.textContent = "Không thể mở bài học đã chọn. Hãy quay lại trang ôn tập và chọn lại bài.";
      trangThai.classList.add("error");
    }
    return;
  }

  hienThiBaiHoc();
}

function hienThiBaiHoc() {
  const idx = document.getElementById("chonBaiHoc")?.value || "";
  const noiDung = document.getElementById("noiDungBaiHoc");
  if (!noiDung) return;
  if (idx === "") {
    dongTomTatBaiHoc();
    return;
  }
  const bai = duLieuBaiHoc[idx];
  if (!bai) {
    dongTomTatBaiHoc();
    return;
  }

  const moLuc = String(bai[16] || "").trim();
  const dongLuc = String(bai[17] || "").trim();
  const nowTime = Date.now();
  const lichMsgEl = document.getElementById("trangThaiLichMo");
  let thongBaoLich = "";
  if (moLuc && Number.isFinite(Date.parse(moLuc)) && nowTime < Date.parse(moLuc)) {
    thongBaoLich = `Bài học/đề kiểm tra sẽ mở vào lúc ${new Date(moLuc).toLocaleString("vi-VN")}.`;
  } else if (dongLuc && Number.isFinite(Date.parse(dongLuc)) && nowTime > Date.parse(dongLuc)) {
    thongBaoLich = `Bài học/đề kiểm tra đã đóng lúc ${new Date(dongLuc).toLocaleString("vi-VN")}.`;
  }
  if (lichMsgEl) {
    lichMsgEl.hidden = !thongBaoLich;
    lichMsgEl.textContent = thongBaoLich;
  }

  noiDung.style.display = "flex";
  document.body.classList.add("lesson-reader-open");
  const bodyScroll = noiDung.querySelector(".lesson-reader-body");
  if (bodyScroll) bodyScroll.scrollTop = 0;
  document.getElementById("hienThiMonHocTag").textContent = bai[5] || "Chưa phân loại";
  if (document.getElementById("hienThiLopHocTag")) {
    document.getElementById("hienThiLopHocTag").textContent = bai[10] ? `Lớp ${bai[10]}` : "Chưa phân lớp";
  }
  document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
  document.getElementById("hienThiTieuDe").innerText = bai[1] || "Bài học";
  document.getElementById("hienThiGiaoVien").textContent = bai[6] ? `Giáo viên: ${bai[6]}` : "";
  document.querySelectorAll(".student-lesson-card").forEach((card) => {
    card.classList.toggle("is-active", card.dataset.lessonIndex === String(idx));
  });
  const thongTinBaiEl = document.getElementById("hienThiThongTinBai");
  if (thongTinBaiEl) {
    const info = layThongTinNganBaiHoc(bai);
    thongTinBaiEl.innerHTML = [
      `<span>📝 ${info.soCau} câu hỏi</span>`,
      `<span>⏱️ ${info.thoiLuong > 0 ? `${info.thoiLuong} phút` : "Không giới hạn thời gian"}</span>`,
      info.coTuLuan ? `<span>🤖 Có phần tự luận chấm AI</span>` : ""
    ].filter(Boolean).join("");
    thongTinBaiEl.hidden = false;
  }
  const summaryEl = document.getElementById("hienThiTomTat");
  summaryEl.innerHTML = lamSachHTML(bai[2] || "");
  renderMathTrong(summaryEl);

  const taiLieu = docTaiLieuBaiHoc(bai);
  const videoSec = document.getElementById("phanMucVideoBaiGiang");
  const videoBox = document.getElementById("noiDungVideoBaiGiang");
  if (videoSec && videoBox) {
    const videoHtml = taiLieu.videoUrl ? taoTrinhPhatVideoBaiGiang(taiLieu.videoUrl) : "";
    videoBox.innerHTML = videoHtml ? lamSachHTML(videoHtml) : "";
    videoSec.hidden = !videoHtml;
  }
  const matSec = document.getElementById("phanMucTaiLieuBaiGiang");
  const matBox = document.getElementById("noiDungTaiLieuBaiGiang");
  if (matSec && matBox) {
    if (taiLieu.materials.length > 0) {
      matBox.innerHTML = taiLieu.materials.map((m) => `
        <div class="material-item-card">
          <div class="material-item-info">
            <span class="material-item-icon">📄</span>
            <strong>${maHoaHTML(m.title)}</strong>
          </div>
          <div class="btn-group">
            <button type="button" class="btn-primary btn-sm" onclick="moModalXemTaiLieu('${encodeURIComponent(m.url)}', '${encodeURIComponent(m.title)}')">👁️ Xem nhanh</button>
            <a class="btn-secondary btn-sm button-link" href="${maHoaHTML(m.url)}" target="_blank" rel="noopener noreferrer">↗️ Mở / Tải về</a>
          </div>
        </div>
      `).join("");
      matSec.hidden = false;
    } else {
      matBox.innerHTML = "";
      matSec.hidden = true;
    }
  }

  document.getElementById("btnLamBai").href = `lam-bai.html?bai=${encodeURIComponent(String(bai[0] || bai[1]))}`;
}

function capNhatBoLocBaiHoc() {
  const selectLop = document.getElementById("chonLopHoc");
  const selectMon = document.getElementById("chonMonHoc");
  const selectChuDe = document.getElementById("chonChuDe");
  const selectHocKy = document.getElementById("chonHocKy");
  const lopDangChon = selectLop ? selectLop.value : "";
  const monDangChon = selectMon ? selectMon.value : "";
  const chuDeDangChon = selectChuDe ? selectChuDe.value : "";
  const hocKyDangChon = selectHocKy ? selectHocKy.value : "";

  const lopHoc = [...new Set(duLieuBaiHoc.map((row) => String(row[10] || "").trim()).filter(Boolean))]
    .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b, "vi", { numeric: true }));
  const monHoc = [...new Set(duLieuBaiHoc.map((row) => (row[5] || "Chưa phân loại").trim()))];
  const chuDe = [...new Set(duLieuBaiHoc.map((row) => (row[4] || "Chủ đề chung").trim()))];
  const thuTuHocKy = ["Giữa kỳ 1", "Cuối kỳ 1", "Giữa kỳ 2", "Cuối kỳ 2"];
  const hocKy = [...new Set(duLieuBaiHoc.map((row) => String(row[19] || "").trim()).filter(Boolean))]
    .sort((a, b) => {
      const ia = thuTuHocKy.indexOf(a);
      const ib = thuTuHocKy.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a.localeCompare(b, "vi");
    });

  [
    {
      select: selectLop,
      placeholder: "-- Tất cả các lớp --",
      values: lopHoc,
      prev: lopDangChon,
      labelFn: (v) => (/^\d+$/.test(v) ? `Lớp ${v}` : v)
    },
    { select: selectMon, placeholder: "-- Tất cả môn học --", values: monHoc, prev: monDangChon },
    { select: selectChuDe, placeholder: "-- Tất cả chủ đề --", values: chuDe, prev: chuDeDangChon },
    { select: selectHocKy, placeholder: "-- Tất cả học kỳ --", values: hocKy, prev: hocKyDangChon }
  ].forEach(({ select, placeholder, values, prev, labelFn }) => {
    if (!select) return;
    select.innerHTML = "";
    const optionTatCa = document.createElement("option");
    optionTatCa.value = "";
    optionTatCa.textContent = placeholder;
    select.appendChild(optionTatCa);
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = labelFn ? labelFn(value) : value;
      select.appendChild(option);
    });
    if (prev && values.includes(prev)) select.value = prev;
  });

  renderBoLocNhanhMonHoc(monHoc);
}

function renderBoLocNhanhMonHoc(monHocList) {
  const container = document.getElementById("boLocNhanhMonHoc");
  if (!container) return;
  if (!Array.isArray(monHocList) || monHocList.length <= 1) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }
  container.hidden = false;
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const counts = new Map();
  duLieuBaiHoc.forEach((row) => {
    const mon = (row[5] || "Chưa phân loại").trim();
    counts.set(mon, (counts.get(mon) || 0) + 1);
  });
  const buttons = [
    `<button type="button" class="filter-chip${!monDangChon ? " is-active" : ""}" onclick="chonMonHocNhanh('')">Tất cả (${duLieuBaiHoc.length})</button>`
  ].concat(
    monHocList.map((mon) => (
      `<button type="button" class="filter-chip${monDangChon === mon ? " is-active" : ""}" onclick="chonMonHocNhanh('${encodeURIComponent(mon)}')">${maHoaHTML(mon)} (${counts.get(mon) || 0})</button>`
    ))
  );
  container.innerHTML = buttons.join("");
}

function chonMonHocNhanh(encodedMon) {
  const mon = encodedMon ? decodeURIComponent(encodedMon) : "";
  const selectMon = document.getElementById("chonMonHoc");
  if (selectMon) selectMon.value = mon;
  locBaiHocTheoChuDe();
}

function datLaiBoLocHocSinh() {
  ["chonLopHoc", "chonMonHoc", "chonChuDe", "chonHocKy", "chonTrangThaiOnTap", "timKiemBaiHoc"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  khoiLopNhanhDangChon = "";
  if (typeof luuKhoiLopHocSinh === "function") luuKhoiLopHocSinh("");
  capNhatTrangThaiPillKhoiLop();
  locBaiHocTheoChuDe(true);
}

function locBaiHocTheoChuDe(tuPill = false) {
  const selectLop = document.getElementById("chonLopHoc");
  const lopTuSelect = selectLop?.value || "";
  if (!tuPill && document.activeElement === selectLop) {
    khoiLopNhanhDangChon = layGiaTriPillKhoiLopTuGrade(lopTuSelect);
    if (typeof luuKhoiLopHocSinh === "function") luuKhoiLopHocSinh(lopTuSelect);
    capNhatTrangThaiPillKhoiLop();
  }
  const lopDangChon = lopTuSelect || (khoiLopNhanhDangChon === "primary" ? "primary" : khoiLopNhanhDangChon);
  capNhatTrangThaiPillKhoiLop();
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const chuDeDangChon = document.getElementById("chonChuDe")?.value || "";
  const hocKyDangChon = document.getElementById("chonHocKy")?.value || "";
  const trangThaiOnTap = document.getElementById("chonTrangThaiOnTap")?.value || "";
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;

  const tuKhoa = chuanHoaTimKiem(document.getElementById("timKiemBaiHoc")?.value);
  const progressMap = docTienDoOnTap();
  const baiDangChon = selectBai.value;
  const baiPhuHop = [];
  duLieuBaiHoc.forEach((row, index) => {
    const chuDeCuaBai = (row[4] || "Chủ đề chung").trim();
    const monHocCuaBai = (row[5] || "Chưa phân loại").trim();
    const lopCuaBai = String(row[10] || "").trim();
    const hocKyCuaBai = String(row[19] || "").trim();
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${chuDeCuaBai} ${monHocCuaBai} ${row[6] || ""} ${hocKyCuaBai} ${lopCuaBai ? `Lớp ${lopCuaBai}` : ""}`);
    const idBai = String(row[0] || row[1] || "").trim();
    const rec = progressMap[idBai];
    const khopTrangThai = !trangThaiOnTap
      || (trangThaiOnTap === "unattempted" && !rec)
      || (trangThaiOnTap === "completed" && Boolean(rec))
      || (trangThaiOnTap === "review" && Boolean(rec) && Number(rec.bestScore || 0) < 7);
    const khopLop = !lopDangChon
      || (lopDangChon === "primary" ? layCapHocTuLop(lopCuaBai) === "primary" : lopCuaBai === lopDangChon);
    if (
      khopLop
      && (!monDangChon || monHocCuaBai === monDangChon)
      && (!chuDeDangChon || chuDeCuaBai === chuDeDangChon)
      && (!hocKyDangChon || hocKyCuaBai === hocKyDangChon)
      && khopTrangThai
      && thongTin.includes(tuKhoa)
    ) {
      baiPhuHop.push({ row, index, rec });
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

  const coBoLoc = Boolean(lopDangChon || monDangChon || chuDeDangChon || hocKyDangChon || trangThaiOnTap || tuKhoa);
  const btnXoaLoc = document.getElementById("btnXoaLocHocSinh");
  if (btnXoaLoc) btnXoaLoc.hidden = !coBoLoc;

  const monList = [...new Set(duLieuBaiHoc.map((row) => (row[5] || "Chưa phân loại").trim()))];
  renderBoLocNhanhMonHoc(monList);

  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = baiPhuHop.length === 0
      ? duLieuBaiHoc.length === 0 ? "Kho dùng chung hiện chưa có bài học." : "Không tìm thấy bài học phù hợp."
      : `Tìm thấy ${baiPhuHop.length} bài học${coBoLoc ? ` (trên tổng ${duLieuBaiHoc.length} bài)` : ""}.`;
  }

  renderDanhSachTheBaiHoc(baiPhuHop, giuBaiDangChon ? baiDangChon : "");

  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung && !giuBaiDangChon) noiDung.style.display = "none";
  capNhatTienDoOnTapUI(baiPhuHop.map((item) => item.row));
}

function renderDanhSachTheBaiHoc(baiPhuHop, activeIndex) {
  const grid = document.getElementById("danhSachTheBaiHoc");
  if (!grid) return;

  grid.classList.toggle("is-single", baiPhuHop.length === 1);
  grid.classList.toggle("is-two", baiPhuHop.length === 2);

  if (baiPhuHop.length === 0) {
    const activeLop = document.getElementById("chonLopHoc")?.value || khoiLopNhanhDangChon || "";
    const zoneKey = activeLop === "primary"
      ? "primary"
      : (typeof layCapHocTuLop === "function" ? layCapHocTuLop(activeLop) : "");
    if (zoneKey) {
      const tenLop = activeLop === "primary" ? "Tiểu học (Lớp 3–5)" : `Lớp ${activeLop}`;
      const tenGoc = zoneKey === "primary" ? "Góc Tiểu học" : zoneKey === "secondary" ? "Góc THCS" : "Góc THPT";
      const iconGoc = zoneKey === "primary" ? "🟢" : zoneKey === "secondary" ? "🔵" : "🟣";
      grid.innerHTML = `
        <div class="student-empty-grade-card">
          <div class="student-empty-grade-icon" aria-hidden="true">🎓</div>
          <h4>Bài ôn tập ${maHoaHTML(tenLop)} đang được Thầy Điền cập nhật</h4>
          <p>Trong lúc chờ, em có thể thực hành ngay các công cụ &amp; trò chơi dành riêng cho <strong>${maHoaHTML(tenLop)}</strong>!</p>
          <div class="student-empty-grade-actions">
            <a class="hero-cta-primary" href="cong-cu.html?zone=${encodeURIComponent(zoneKey)}">🧊 Vào Phòng Lab 3D (${iconGoc} ${tenGoc})</a>
            <a class="hero-cta-soft" href="tro-choi.html">🎮 Chơi game ôn tập 2D</a>
          </div>
          <button type="button" class="btn-link-subtle" onclick="chonKhoiLopNhanh('')">Xem tất cả các lớp</button>
        </div>
      `;
      return;
    }
    grid.innerHTML = `<div class="student-empty-state">🔍 Không có bài học nào khớp với điều kiện tìm kiếm. Hãy thử xóa bộ lọc hoặc đổi từ khóa khác.</div>`;
    return;
  }

  const nowTime = Date.now();
  grid.innerHTML = baiPhuHop.map(({ row, index, rec }) => {
    const info = layThongTinNganBaiHoc(row);
    const idBai = encodeURIComponent(String(row[0] || row[1]));
    const isActive = String(index) === String(activeIndex);
    const sapMo = info.moLuc && Number.isFinite(Date.parse(info.moLuc)) && nowTime < Date.parse(info.moLuc);
    const daDong = info.dongLuc && Number.isFinite(Date.parse(info.dongLuc)) && nowTime > Date.parse(info.dongLuc);
    const statusPill = rec && Number(rec.attempts || 0) > 0
      ? `<span class="student-progress-pill is-done">✅ Cao nhất ${Number(rec.bestScore || 0).toFixed(1)}đ · 🔁 ${Number(rec.attempts || 1)} lượt</span>`
      : `<span class="student-progress-pill is-new">🆕 Chưa làm</span>`;
    const ctaHtml = rec && Number(rec.attempts || 0) > 0
      ? `<a class="btn-primary btn-sm button-link" href="lam-bai.html?bai=${idBai}&amp;retake=1">🔄 Làm lại bài</a>`
      : `<a class="btn-primary btn-sm button-link" href="lam-bai.html?bai=${idBai}">✏️ Làm bài ngay</a>`;
    const schedulePill = sapMo
      ? `<span class="student-lock-pill">⏰ Sắp mở</span>`
      : daDong
        ? `<span class="student-lock-pill is-closed">🔒 Đã đóng</span>`
        : info.coMa
          ? `<span class="student-lock-pill">🔑 Có mã</span>`
          : "";
    return `
      <article class="student-lesson-card${isActive ? " is-active" : ""}" data-lesson-index="${index}">
        <div class="student-lesson-card-top">
          <div class="student-lesson-badges">
            <span class="grade-tag">${row[10] ? `Lớp ${maHoaHTML(row[10])}` : "Chưa phân lớp"}</span>
            <span class="subject-tag">${maHoaHTML(row[5] || "Chưa phân loại")}</span>
            ${row[19] ? `<span class="lesson-tag">${maHoaHTML(row[19])}</span>` : ""}
          </div>
          ${statusPill}
        </div>
        <h3 class="student-lesson-title">${maHoaHTML(row[1] || "Bài học chưa có tiêu đề")}</h3>
        <p class="student-lesson-topic">${maHoaHTML(row[4] || "Chủ đề chung")}${row[6] ? ` · GV: ${maHoaHTML(row[6])}` : ""}</p>
        <div class="student-lesson-meta">
          <span>📝 ${info.soCau} câu hỏi</span>
          <span>⏱️ ${info.thoiLuong > 0 ? `${info.thoiLuong} phút` : "Tự do"}</span>
          ${info.coTuLuan ? `<span>🤖 Chấm tự luận AI</span>` : ""}
          ${schedulePill}
        </div>
        <div class="student-lesson-actions">
          <button type="button" class="btn-secondary btn-sm" onclick="chonVaXemBaiHoc(${index})">📖 Xem tóm tắt</button>
          ${ctaHtml}
        </div>
      </article>
    `;
  }).join("");
}

function chonVaXemBaiHoc(index) {
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;
  selectBai.value = String(index);
  hienThiBaiHoc();
}

function dongTomTatBaiHoc() {
  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung) noiDung.style.display = "none";
  document.body.classList.remove("lesson-reader-open");
  try {
    if (typeof phienDocVanBanId !== "undefined") phienDocVanBanId += 1;
    if (typeof dungAudioTTS === "function") dungAudioTTS();
    if ("speechSynthesis" in window && typeof window.speechSynthesis.cancel === "function") {
      window.speechSynthesis.cancel();
    }
    if (typeof khoiPhucNutDocVanBan === "function" && typeof nutDocDangHoatDong !== "undefined" && nutDocDangHoatDong) {
      khoiPhucNutDocVanBan(nutDocDangHoatDong);
    }
  } catch (_) {}
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const noiDung = document.getElementById("noiDungBaiHoc");
    if (noiDung && noiDung.style.display !== "none" && noiDung.classList.contains("lesson-reader-backdrop")) {
      dongTomTatBaiHoc();
    }
  }
});

function taoSoDoTuDuyTuTomTat() {
  const titleEl = document.getElementById("hienThiTieuDe");
  const summaryEl = document.getElementById("hienThiTomTat");
  const title = titleEl ? String(titleEl.textContent || "").trim() : "";
  const rawBody = summaryEl ? String(summaryEl.innerText || summaryEl.textContent || "").replace(/\s+/g, " ").trim() : "";
  if (!title && !rawBody) {
    window.location.href = "so-do-tu-duy.html";
    return;
  }
  const snippet = rawBody.slice(0, 3200);
  const promptText = `Tạo sơ đồ tư duy súc tích cho bài học "${title || "Tin học"}" dựa trên tóm tắt sau:\n${snippet}`;
  try {
    sessionStorage.setItem("hocTapPendingMindmapPrompt", promptText);
  } catch (_) {}
  window.location.href = "so-do-tu-duy.html";
}

window.dongTomTatBaiHoc = dongTomTatBaiHoc;
window.taoSoDoTuDuyTuTomTat = taoSoDoTuDuyTuTomTat;

function moModalCauLamSai() {
  const modal = document.getElementById("modalOnCauSai");
  const container = document.getElementById("noiDungOnCauSai");
  if (!modal || !container) return;
  const list = docDanhSachCauLamSai();
  const nhan = ["A", "B", "C", "D"];
  if (list.length === 0) {
    container.innerHTML = "<p>Bạn chưa có câu làm sai nào được lưu.</p>";
  } else {
    container.innerHTML = `
      <div class="btn-group" style="margin-bottom:12px;">
        <button type="button" class="btn-delete btn-sm" onclick="xoaTatCaCauLamSai()">Xóa toàn bộ sổ tay</button>
      </div>
      ${list.map((item, i) => `
        <div class="preview-card">
          <div class="hint-text">${maHoaHTML(item.bai || "")}</div>
          <div><strong>Câu ${i + 1}:</strong> ${lamSachHTML(item.q)}</div>
          <div><strong>Đáp án đúng:</strong> ${nhan[item.ans]}. ${lamSachHTML(item.opts[item.ans] || "")}</div>
          ${item.explanation ? `<div class="question-explanation"><strong>Giải thích:</strong> ${lamSachHTML(item.explanation)}</div>` : ""}
        </div>
      `).join("")}
    `;
  }
  modal.hidden = false;
  renderMathTrong(container);
}

function xoaTatCaCauLamSai() {
  try { localStorage.removeItem(KHOA_CAU_LAM_SAI); } catch (_) {}
  capNhatNutCauLamSai();
  dongModal("modalOnCauSai");
}


function capNhatTienDoOnTapUI(danhSachLoc) {
  const panel = document.getElementById("khungTienDoOnTap");
  if (!panel) return;
  if (!Array.isArray(danhSachLoc) || danhSachLoc.length === 0) {
    panel.hidden = true;
    return;
  }
  const map = docTienDoOnTap();
  let daLam = 0;
  let tongDiem = 0;
  const canOnLai = [];
  danhSachLoc.forEach((row) => {
    const id = String(row[0] || row[1] || "").trim();
    const rec = map[id];
    if (rec) {
      daLam += 1;
      tongDiem += Number(rec.bestScore || 0);
      if (Number(rec.bestScore || 0) < 7) canOnLai.push(rec.title || row[1]);
    }
  });
  const tb = daLam > 0 ? (tongDiem / daLam).toFixed(2) : "—";
  panel.innerHTML = `
    <div class="checklist-summary">
      <strong>Tiến độ ôn tập:</strong> Đã hoàn thành <strong>${daLam}/${danhSachLoc.length}</strong> bài · Điểm TB cao nhất: <strong>${tb}</strong>
      ${canOnLai.length ? `<div class="hint-text">Gợi ý ôn lại (dưới 7.0 điểm): ${maHoaHTML(canOnLai.slice(0, 4).join(", "))}</div>` : ""}
    </div>
  `;
  panel.hidden = false;
}

function moDeCuongTongHop() {
  const modal = document.getElementById("modalDeCuong");
  const container = document.getElementById("noiDungDeCuong");
  if (!modal || !container) return;

  const lopDangChon = document.getElementById("chonLopHoc")?.value || "";
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const hocKyDangChon = document.getElementById("chonHocKy")?.value || "";
  const matched = duLieuBaiHoc.filter((row) => (
    (!lopDangChon || String(row[10] || "").trim() === lopDangChon)
    && (!monDangChon || (row[5] || "Chưa phân loại").trim() === monDangChon)
    && (!hocKyDangChon || String(row[19] || "").trim() === hocKyDangChon)
  ));

  if (matched.length === 0) {
    container.innerHTML = "<p>Không có bài học nào khớp bộ lọc hiện tại để ghép đề cương.</p>";
  } else {
    container.innerHTML = `
      <div class="study-guide-header">
        <h3>Đề cương ôn tập${hocKyDangChon ? ` — ${maHoaHTML(hocKyDangChon)}` : ""}</h3>
        <p class="hint-text">${monDangChon ? `Môn: ${maHoaHTML(monDangChon)} · ` : ""}${lopDangChon ? `Lớp ${maHoaHTML(lopDangChon)} · ` : ""}Tổng hợp ${matched.length} bài học</p>
      </div>
      ${matched.map((row, i) => `
        <article class="study-guide-item">
          <h4>${i + 1}. ${maHoaHTML(row[1] || "Bài học")}</h4>
          <p class="hint-text">${maHoaHTML(row[4] || "")}</p>
          <div class="summary-content">${row[2] ? lamSachHTML(row[2]) : "<em>Chưa có nội dung tóm tắt.</em>"}</div>
        </article>
      `).join("")}
    `;
  }
  modal.hidden = false;
  renderMathTrong(container);
}

function moPhieuTongKet() {
  const modal = document.getElementById("modalPhieuTongKet");
  const container = document.getElementById("noiDungPhieuTongKet");
  if (!modal || !container) return;
  const map = docTienDoOnTap();
  const list = Object.values(map);
  if (list.length === 0) {
    container.innerHTML = "<p>Bạn chưa hoàn thành bài luyện tập nào trên thiết bị này.</p>";
  } else {
    const tb = (list.reduce((s, r) => s + Number(r.bestScore || 0), 0) / list.length).toFixed(2);
    container.innerHTML = `
      <div class="study-guide-header">
        <h3>Phiếu tổng kết ôn tập cá nhân</h3>
        <p class="hint-text">Ngày xuất: ${new Date().toLocaleString("vi-VN")} · Số bài đã ôn: <strong>${list.length}</strong> · Điểm trung bình: <strong>${tb}</strong></p>
      </div>
      <div class="results-table-wrap">
        <table class="results-table">
          <thead><tr><th>Bài học</th><th>Môn</th><th>Học kỳ</th><th>Số lượt</th><th>Điểm cao nhất</th></tr></thead>
          <tbody>
            ${list.map((r) => {
              const historyText = typeof taoChuoiLichSuTienDo === "function" ? taoChuoiLichSuTienDo(r) : "";
              return `
              <tr>
                <td>
                  ${maHoaHTML(r.title)}
                  ${historyText ? `<div class="progress-history-line">${maHoaHTML(historyText)}</div>` : ""}
                </td>
                <td>${maHoaHTML(r.subject || "")}</td>
                <td>${maHoaHTML(r.hocKy || "—")}</td>
                <td>${r.attempts}</td>
                <td><strong>${Number(r.bestScore || 0).toFixed(2)}</strong></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }
  modal.hidden = false;
}

function moModalXemTaiLieu(encodedUrl, encodedTitle) {
  const modal = document.getElementById("modalXemTaiLieu");
  const frame = document.getElementById("khungXemTaiLieu");
  const titleEl = document.getElementById("tieuDeXemTaiLieu");
  const linkEl = document.getElementById("linkMoTabTaiLieu");
  const rawUrl = decodeURIComponent(encodedUrl || "");
  const title = decodeURIComponent(encodedTitle || "Tài liệu đính kèm");
  const viewerUrl = chuanHoaLinkXemPDF(rawUrl);
  if (!modal || !frame || !viewerUrl) {
    alert("Liên kết tài liệu không hợp lệ (cần dùng HTTPS).");
    return;
  }
  if (titleEl) titleEl.textContent = title;
  if (linkEl) linkEl.href = rawUrl;
  frame.src = viewerUrl;
  modal.hidden = false;
}

function dongModalTaiLieu() {
  const frame = document.getElementById("khungXemTaiLieu");
  if (frame) frame.src = "about:blank";
  dongModal("modalXemTaiLieu");
}

function maHoaBase64UTF8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function giaiMaBase64UTF8(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function taoDuLieuXuatTienDo() {
  const label = (document.getElementById("tenGoiNhoTienDo")?.value || "").trim().slice(0, 60);
  const studentGrade = typeof docKhoiLopHocSinh === "function" ? docKhoiLopHocSinh() : "";
  const passport = typeof docHoSoHocSinh === "function" ? docHoSoHocSinh() : null;
  const academy2D = typeof docAcademy2DAnToan === "function" ? docAcademy2DAnToan() : null;
  const lab3dVisited = typeof docLab3dVisitedAnToan === "function" ? docLab3dVisitedAnToan() : [];
  return {
    v: 2,
    studentLabel: label,
    studentGrade,
    passport,
    academy2D,
    lab3dVisited,
    exportedAt: new Date().toISOString(),
    wrong: docDanhSachCauLamSai(),
    progress: docTienDoOnTap()
  };
}

function moModalChuyenTienDo() {
  const modal = document.getElementById("modalChuyenTienDo");
  if (!modal) return;
  const status = document.getElementById("trangThaiChuyenTienDo");
  if (status) {
    status.textContent = "";
    status.classList.remove("error");
  }
  taoMaTienDoHocTap();
  modal.hidden = false;
}

function taoMaTienDoHocTap() {
  const out = document.getElementById("oXuatMaTienDo");
  if (!out) return;
  const payload = taoDuLieuXuatTienDo();
  out.value = `TDTH1:${maHoaBase64UTF8(JSON.stringify(payload))}`;
}

function saoChepMaTienDo() {
  const out = document.getElementById("oXuatMaTienDo");
  if (!out || !out.value) taoMaTienDoHocTap();
  if (!out || !out.value) return;
  out.select();
  const status = document.getElementById("trangThaiChuyenTienDo");
  navigator.clipboard?.writeText(out.value).then(() => {
    if (status) {
      status.classList.remove("error");
      status.textContent = "Đã sao chép mã tiến độ vào bộ nhớ tạm!";
    }
  }).catch(() => {
    document.execCommand("copy");
    if (status) {
      status.classList.remove("error");
      status.textContent = "Đã sao chép mã tiến độ!";
    }
  });
}

function taiFileTienDoHocTap() {
  const payload = taoDuLieuXuatTienDo();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `tien_do_hoc_tap_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 300);
}

function apDungDuLieuTienDoNhap(rawText) {
  const status = document.getElementById("trangThaiChuyenTienDo");
  const mode = document.getElementById("cheDoNhapTienDo")?.value || "merge";
  const text = String(rawText || "").trim();
  if (!text) {
    if (status) {
      status.textContent = "Vui lòng dán mã tiến độ hoặc chọn file sao lưu.";
      status.classList.add("error");
    }
    return;
  }

  try {
    const jsonStr = text.startsWith("TDTH1:") ? giaiMaBase64UTF8(text.slice(6).trim()) : text;
    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== "object") throw new Error("Dữ liệu không đúng định dạng");
    const wrongIn = Array.isArray(data.wrong) ? data.wrong : [];
    const progressIn = data.progress && typeof data.progress === "object" && !Array.isArray(data.progress)
      ? data.progress
      : {};

    const cleanWrong = wrongIn
      .filter((w) => w && typeof w.q === "string" && Array.isArray(w.opts) && Number.isInteger(Number(w.ans)))
      .map((w) => ({
        bai: String(w.bai || "Bài học").slice(0, 200),
        q: w.q,
        opts: w.opts.slice(0, 4).map((o) => String(o || "")),
        ans: Number(w.ans),
        explanation: typeof w.explanation === "string" ? w.explanation : ""
      }));

    const cleanProgress = {};
    Object.entries(progressIn).forEach(([key, rec]) => {
      if (!rec || typeof rec !== "object") return;
      const best = Number(rec.bestScore);
      const attempts = Number(rec.attempts);
      if (!Number.isFinite(best)) return;
      const cleanHistory = Array.isArray(rec.history)
        ? rec.history
            .filter((h) => h && Number.isFinite(Number(h.score)))
            .map((h, i) => ({
              attempt: Number.isInteger(Number(h.attempt)) && Number(h.attempt) > 0 ? Number(h.attempt) : (i + 1),
              score: Math.max(0, Math.min(10, Number(h.score))),
              at: String(h.at || "")
            }))
            .slice(-15)
        : [];
      cleanProgress[String(key)] = {
        id: String(rec.id || key),
        title: String(rec.title || "Bài học"),
        subject: String(rec.subject || ""),
        grade: String(rec.grade || ""),
        hocKy: String(rec.hocKy || ""),
        bestScore: Math.max(0, Math.min(10, best)),
        lastScore: Number.isFinite(Number(rec.lastScore)) ? Number(rec.lastScore) : Math.max(0, Math.min(10, best)),
        attempts: Number.isInteger(attempts) && attempts > 0 ? attempts : 1,
        history: cleanHistory,
        updatedAt: String(rec.updatedAt || new Date().toISOString())
      };
    });

    const hasPassportBackup = Boolean(data.passport && typeof data.passport === "object")
      || Boolean(data.academy2D && typeof data.academy2D === "object")
      || (Array.isArray(data.lab3dVisited) && data.lab3dVisited.length > 0);
    if (cleanWrong.length === 0 && Object.keys(cleanProgress).length === 0 && !hasPassportBackup) {
      throw new Error("Mã không chứa dữ liệu tiến độ hay câu làm sai hợp lệ");
    }

    let finalWrong = cleanWrong;
    let finalProgress = cleanProgress;
    if (mode === "merge") {
      const curWrong = docDanhSachCauLamSai();
      const seen = new Set(curWrong.map((w) => w.q));
      finalWrong = curWrong.slice();
      cleanWrong.forEach((w) => {
        if (!seen.has(w.q)) {
          seen.add(w.q);
          finalWrong.push(w);
        }
      });

      const curProg = docTienDoOnTap();
      finalProgress = { ...curProg };
      Object.entries(cleanProgress).forEach(([k, r]) => {
        const prev = finalProgress[k];
        if (!prev) {
          finalProgress[k] = r;
        } else {
          const mergedHist = [];
          const seenAt = new Set();
          []
            .concat(Array.isArray(prev.history) ? prev.history : [])
            .concat(Array.isArray(r.history) ? r.history : [])
            .forEach((h) => {
              const keyH = `${h.at || ""}|${h.attempt || ""}|${h.score}`;
              if (!seenAt.has(keyH)) { seenAt.add(keyH); mergedHist.push(h); }
            });
          mergedHist.sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
          finalProgress[k] = {
            ...prev,
            bestScore: Math.max(Number(prev.bestScore || 0), r.bestScore),
            attempts: Math.max(Number(prev.attempts || 0), r.attempts),
            history: mergedHist.slice(-15),
            updatedAt: prev.updatedAt > r.updatedAt ? prev.updatedAt : r.updatedAt
          };
        }
      });
    }

    localStorage.setItem(KHOA_CAU_LAM_SAI, JSON.stringify(finalWrong.slice(-50)));
    localStorage.setItem(KHOA_TIEN_DO_ON_TAP, JSON.stringify(finalProgress));
    if (data.passport && typeof data.passport === "object" && !Array.isArray(data.passport) && typeof docHoSoHocSinh === "function") {
      const incP = data.passport;
      const curP = docHoSoHocSinh();
      const nextP = mode === "merge"
        ? {
          displayName: curP.displayName || String(incP.displayName || "").trim().slice(0, 60),
          className: curP.className || String(incP.className || "").trim().slice(0, 24),
          streakDays: Math.max(curP.streakDays, Math.max(0, Math.floor(Number(incP.streakDays) || 0))),
          bestStreak: Math.max(curP.bestStreak, Math.max(0, Math.floor(Number(incP.bestStreak) || 0))),
          lastActiveDate: (curP.lastActiveDate >= String(incP.lastActiveDate || "")) ? curP.lastActiveDate : (/^\d{4}-\d{2}-\d{2}$/.test(String(incP.lastActiveDate || "")) ? String(incP.lastActiveDate) : curP.lastActiveDate),
          quizCount: Math.max(curP.quizCount, Math.max(0, Math.floor(Number(incP.quizCount) || 0))),
          highScoreCount: Math.max(curP.highScoreCount, Math.max(0, Math.floor(Number(incP.highScoreCount) || 0))),
          wrongReviewCount: Math.max(curP.wrongReviewCount, Math.max(0, Math.floor(Number(incP.wrongReviewCount) || 0)))
        }
        : {
          displayName: String(incP.displayName || "").trim().slice(0, 60),
          className: String(incP.className || "").trim().slice(0, 24),
          streakDays: Math.max(0, Math.floor(Number(incP.streakDays) || 0)),
          bestStreak: Math.max(0, Math.floor(Number(incP.bestStreak) || 0)),
          lastActiveDate: /^\d{4}-\d{2}-\d{2}$/.test(String(incP.lastActiveDate || "")) ? String(incP.lastActiveDate) : "",
          quizCount: Math.max(0, Math.floor(Number(incP.quizCount) || 0)),
          highScoreCount: Math.max(0, Math.floor(Number(incP.highScoreCount) || 0)),
          wrongReviewCount: Math.max(0, Math.floor(Number(incP.wrongReviewCount) || 0))
        };
      localStorage.setItem(KHOA_HO_SO_HS, JSON.stringify(nextP));
    }
    if (data.academy2D && typeof data.academy2D === "object" && !Array.isArray(data.academy2D) && typeof docAcademy2DAnToan === "function") {
      const incA = data.academy2D;
      const curA = docAcademy2DAnToan();
      const incQ = (incA.questsDone && typeof incA.questsDone === "object") ? incA.questsDone : {};
      const nextA = mode === "merge"
        ? {
          ...curA,
          xp: Math.max(curA.xp, Math.max(0, Math.floor(Number(incA.xp) || 0))),
          bestXp: Math.max(curA.bestXp, Math.max(0, Math.floor(Number(incA.bestXp) || 0))),
          stars: Math.max(curA.stars, Math.max(0, Math.floor(Number(incA.stars) || 0))),
          skin: curA.skin || String(incA.skin || "student"),
          dailyDate: curA.dailyDate >= String(incA.dailyDate || "") ? curA.dailyDate : String(incA.dailyDate || ""),
          questsDone: {
            arena: Boolean(curA.questsDone.arena || incQ.arena),
            binary: Boolean(curA.questsDone.binary || incQ.binary),
            meteor: Boolean(curA.questsDone.meteor || incQ.meteor),
            cyber: Boolean(curA.questsDone.cyber || incQ.cyber)
          },
          badgeUnlocked: Boolean(curA.badgeUnlocked || incA.badgeUnlocked)
        }
        : {
          ...curA,
          xp: Math.max(0, Math.floor(Number(incA.xp) || 0)),
          bestXp: Math.max(0, Math.floor(Number(incA.bestXp) || 0)),
          stars: Math.max(0, Math.floor(Number(incA.stars) || 0)),
          skin: typeof incA.skin === "string" && incA.skin ? incA.skin : "student",
          dailyDate: typeof incA.dailyDate === "string" ? incA.dailyDate : "",
          questsDone: {
            arena: Boolean(incQ.arena),
            binary: Boolean(incQ.binary),
            meteor: Boolean(incQ.meteor),
            cyber: Boolean(incQ.cyber)
          },
          badgeUnlocked: Boolean(incA.badgeUnlocked)
        };
      localStorage.setItem(KHOA_ACADEMY_2D_SHARED, JSON.stringify(nextA));
    }
    if (Array.isArray(data.lab3dVisited) && typeof docLab3dVisitedAnToan === "function") {
      const incLab = data.lab3dVisited.filter((k) => typeof k === "string" && k.trim()).map((k) => k.trim());
      const finalLab = mode === "merge"
        ? [...new Set(docLab3dVisitedAnToan().concat(incLab))]
        : [...new Set(incLab)];
      localStorage.setItem(KHOA_LAB3D_VISITED_SHARED, JSON.stringify(finalLab));
    }
    if (data.studentLabel && document.getElementById("tenGoiNhoTienDo")) {
      document.getElementById("tenGoiNhoTienDo").value = String(data.studentLabel).slice(0, 60);
    }
    if (data.studentGrade !== undefined && data.studentGrade !== null && typeof luuKhoiLopHocSinh === "function") {
      const savedGrade = luuKhoiLopHocSinh(String(data.studentGrade));
      khoiLopNhanhDangChon = layGiaTriPillKhoiLopTuGrade(savedGrade);
      const selectLop = document.getElementById("chonLopHoc");
      if (selectLop && savedGrade && Array.from(selectLop.options).some((o) => o.value === savedGrade)) {
        selectLop.value = savedGrade;
      }
      capNhatTrangThaiPillKhoiLop();
    }
    if (typeof capNhatNutPassportTrenNavbar === "function") capNhatNutPassportTrenNavbar();
    capNhatNutCauLamSai();
    locBaiHocTheoChuDe(true);
    taoMaTienDoHocTap();
    if (status) {
      status.classList.remove("error");
      status.textContent = `Đã khôi phục ${Object.keys(cleanProgress).length} bài ôn tập, ${cleanWrong.length} câu hay sai và Hồ sơ học sinh (XP, Streak, Lab 3D)!`;
    }
  } catch (error) {
    if (status) {
      status.classList.add("error");
      status.textContent = `Không thể nhập mã tiến độ: ${error.message}`;
    }
  }
}

function nhapMaTienDoTuO() {
  apDungDuLieuTienDoNhap(document.getElementById("oNhapMaTienDo")?.value || "");
}

function nhapTienDoTuFile(input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    apDungDuLieuTienDoNhap(e.target.result);
    input.value = "";
  };
  reader.readAsText(file, "utf-8");
}

function xuLyHanhDongTuUrlTrangChu() {
  const action = new URLSearchParams(window.location.search).get("action");
  if (!action) return;
  if (action === "outline") moDeCuongTongHop();
  else if (action === "report") moPhieuTongKet();
  else if (action === "progress") moModalChuyenTienDo();
  else if (action === "wrong") moModalCauLamSai();
}

function capNhatWidgetHeroTrangChu() {
  const badgeEl = document.getElementById("heroProgressBadge");
  const fillEl = document.getElementById("heroProgressFill");
  const statsEl = document.getElementById("heroProgressStats");
  const latestBtn = document.getElementById("heroRowLatestLesson");
  const latestTitleEl = document.getElementById("heroLatestLessonTitle");
  const latestPillEl = document.getElementById("heroLatestLessonPill");
  const wrongBadgeEl = document.getElementById("heroWrongBadge");

  const map = typeof docTienDoOnTap === "function" ? docTienDoOnTap() : {};
  const wrongList = typeof docDanhSachCauLamSai === "function" ? docDanhSachCauLamSai() : [];
  const lessons = Array.isArray(duLieuBaiHoc) ? duLieuBaiHoc : [];

  let completedCount = 0;
  let scoreSum = 0;
  if (lessons.length > 0) {
    lessons.forEach((row) => {
      const id = String(row[0] || row[1] || "").trim();
      if (map[id]) {
        completedCount += 1;
        scoreSum += Number(map[id].bestScore || 0);
      }
    });
  } else {
    Object.values(map).forEach((rec) => {
      if (rec) {
        completedCount += 1;
        scoreSum += Number(rec.bestScore || 0);
      }
    });
  }

  const totalLessons = lessons.length;
  const pct = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : (completedCount > 0 ? 100 : 0);
  const avg = completedCount > 0 ? (scoreSum / completedCount).toFixed(1) : "—";

  if (badgeEl) badgeEl.textContent = `Hoàn thành ${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (statsEl) {
    statsEl.textContent = totalLessons > 0
      ? `Đã làm ${completedCount}/${totalLessons} bài · Điểm TB: ${avg}`
      : "Đang sẵn sàng các bài ôn tập Tin học chuẩn GDPT 2018";
  }

  if (wrongBadgeEl) {
    wrongBadgeEl.textContent = `Ôn lại ${wrongList.length} câu sai`;
  }

  if (latestTitleEl && latestPillEl) {
    if (lessons.length > 0) {
      let targetIdx = lessons.length - 1;
      for (let i = lessons.length - 1; i >= 0; i -= 1) {
        const lid = String(lessons[i][0] || lessons[i][1] || "").trim();
        if (!map[lid]) {
          targetIdx = i;
          break;
        }
      }
      const chosen = lessons[targetIdx];
      const chosenId = String(chosen[0] || chosen[1] || "").trim();
      const rec = map[chosenId];
      latestTitleEl.textContent = chosen[1] || "Bài ôn tập Tin học";
      latestPillEl.textContent = rec ? `Cao nhất ${Number(rec.bestScore || 0).toFixed(1)}đ` : "Làm bài ngay";
      if (latestBtn) {
        latestBtn.onclick = () => {
          const selectBai = document.getElementById("chonBaiHoc");
          if (selectBai) {
            selectBai.value = String(targetIdx);
            hienThiBaiHoc();
          }
          document.getElementById("noiDungBaiHoc")?.scrollIntoView({ behavior: "smooth" });
        };
      }
    } else {
      latestTitleEl.textContent = "Khám phá kho bài học Tin học trực tuyến";
      latestPillEl.textContent = "Làm bài ngay";
    }
  }
}

function khoiTaoHieuUngGoChuHero() {
  const el = document.getElementById("heroTypingText");
  if (!el) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const phrases = [
    "ôn tập & thi trực tuyến",
    "chấm tự luận bằng AI",
    "thực hành code trên web"
  ];
  let phraseIdx = 0;
  let charIdx = phrases[0].length;
  let deleting = false;

  const tick = () => {
    const current = phrases[phraseIdx];
    if (!deleting) {
      if (charIdx < current.length) {
        charIdx += 1;
        el.textContent = current.slice(0, charIdx);
        setTimeout(tick, 55);
      } else {
        deleting = true;
        setTimeout(tick, 1800);
      }
    } else if (charIdx > 0) {
      charIdx -= 1;
      el.textContent = current.slice(0, charIdx);
      setTimeout(tick, 32);
    } else {
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      setTimeout(tick, 220);
    }
  };

  setTimeout(() => {
    deleting = true;
    tick();
  }, 1900);
}

document.addEventListener("DOMContentLoaded", () => {
  khoiTaoHieuUngGoChuHero();
  capNhatWidgetHeroTrangChu();
});

/* ==========================================================================
   BẢNG VÀNG THÀNH TÍCH THỜI GIAN THỰC (TRANG CHỦ)
   ========================================================================== */
const KHOA_BANG_VANG_THU_GON = "hocTapHonorRollCollapsedV1";
const KHOA_HONOR_ROLL_PING_HOME = "hocTapHonorRollPingV1";
const HONOR_ROLL_CHANNEL_HOME = "tdth_honor_roll";

let honorRollPeriod = "all";
let honorRollSelectedLessonId = "";
let honorRollCollapsed = false;
let honorRollLastFetchAt = 0;
let honorRollFetching = false;
let honorRollPollTimer = null;
let honorRollTickTimer = null;
let honorRollListenersBound = false;
let honorRollPingTimer = null;
let honorRollDataCache = null;
let honorRollPrevKeys = null;
let honorRollPrevLeader = "";
let honorRollFreshKeys = new Set();
let honorRollPendingCelebrate = false;
let honorRollConfettiTimer = null;

function taoKhoaHocSinhBangVang(entry) {
  if (!entry) return "";
  const name = String(entry.hoTen || "").trim().toLocaleLowerCase("vi");
  const cls = chuanHoaLopBangVang(entry.lop || "").toLocaleLowerCase("vi");
  return `${name}|${cls}`;
}

function taoChuCaiAvatar(hoTen) {
  const parts = String(hoTen || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "HS";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toLocaleUpperCase("vi");
  }
  const secondLast = parts[parts.length - 2].charAt(0);
  const last = parts[parts.length - 1].charAt(0);
  return `${secondLast}${last}`.toLocaleUpperCase("vi");
}

function layDanhHieuBangVang(diem) {
  const score = Number(diem) || 0;
  if (score >= 9.99) {
    return { icon: "💎", text: "Huyền thoại Điểm 10", cls: "is-legend", rainbow: true };
  }
  if (score >= 9.5) {
    return { icon: "👑", text: "Siêu sao Xuất sắc", cls: "is-superstar", rainbow: false };
  }
  if (score >= 9.0) {
    return { icon: "🔥", text: "Học bá Tin học", cls: "is-ace", rainbow: false };
  }
  return { icon: "⭐", text: "Chiến binh Giỏi", cls: "is-warrior", rainbow: false };
}

function banPhaoGiayBangVang() {
  const layer = document.getElementById("honorConfettiLayer");
  if (!layer) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (honorRollConfettiTimer) clearTimeout(honorRollConfettiTimer);

  const colors = ["#ff5f6d", "#ff9f43", "#facc15", "#22c55e", "#38bdf8", "#818cf8", "#e879f9", "#fb7185"];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 24; i += 1) {
    const piece = document.createElement("span");
    piece.className = "honor-confetti-piece";
    const startX = (4 + Math.random() * 92).toFixed(1);
    const driftX = ((Math.random() - 0.5) * 140).toFixed(0);
    const rot = (240 + Math.random() * 480).toFixed(0);
    const delay = (Math.random() * 0.45).toFixed(2);
    const dur = (1.6 + Math.random() * 0.9).toFixed(2);
    const size = (6 + Math.random() * 5).toFixed(0);
    piece.style.left = `${startX}%`;
    piece.style.width = `${size}px`;
    piece.style.height = `${Math.round(Number(size) * 1.5)}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--dx", `${driftX}px`);
    piece.style.setProperty("--rot", `${rot}deg`);
    piece.style.animationDelay = `${delay}s`;
    piece.style.animationDuration = `${dur}s`;
    frag.appendChild(piece);
  }
  layer.replaceChildren(frag);
  honorRollConfettiTimer = setTimeout(() => {
    layer.replaceChildren();
    honorRollConfettiTimer = null;
  }, 2600);
}

function chuanHoaLopBangVang(raw) {
  return String(raw === null || raw === undefined ? "" : raw)
    .trim()
    .replace(/^(?:lớp|lop)\s+/i, "")
    .replace(/\s+/g, "")
    .toUpperCase()
    .slice(0, 30);
}

function docThongTinHocSinhHienTai() {
  let hoTen = "";
  let lop = "";
  try {
    const rawLast = localStorage.getItem("hocTapLastStudentInfoV1");
    if (rawLast) {
      const parsed = JSON.parse(rawLast);
      if (parsed && typeof parsed === "object") {
        hoTen = String(parsed.hoTen || "").trim();
        lop = chuanHoaLopBangVang(parsed.lop || "");
      }
    }
  } catch (_) {}
  if (!hoTen || !lop) {
    try {
      const rawPp = localStorage.getItem("hocTapStudentPassportV1");
      if (rawPp) {
        const pp = JSON.parse(rawPp);
        if (pp && typeof pp === "object") {
          if (!hoTen && pp.displayName) hoTen = String(pp.displayName).trim();
          if (!lop && pp.className) lop = chuanHoaLopBangVang(pp.className);
        }
      }
    } catch (_) {}
  }
  return {
    hoTenKey: hoTen.toLocaleLowerCase("vi"),
    lopKey: lop.toLocaleLowerCase("vi")
  };
}

function laChinhEmTrenBangVang(entry, meInfo) {
  if (!entry || !meInfo || !meInfo.hoTenKey) return false;
  const entryName = String(entry.hoTen || "").trim().toLocaleLowerCase("vi");
  const entryClass = chuanHoaLopBangVang(entry.lop || "").toLocaleLowerCase("vi");
  if (entryName !== meInfo.hoTenKey) return false;
  if (meInfo.lopKey && entryClass && entryClass !== meInfo.lopKey) return false;
  return true;
}

function taoMauBadgeLop(lop) {
  const s = chuanHoaLopBangVang(lop);
  if (!s) return "is-tone-0";
  let hash = 0;
  for (let i = 0; i < s.length; i += 1) {
    hash = ((hash << 5) - hash) + s.charCodeAt(i);
    hash |= 0;
  }
  return `is-tone-${Math.abs(hash) % 6}`;
}

function dinhDangThoiGianTuongDoi(isoStr) {
  if (!isoStr) return "";
  const ts = Date.parse(isoStr);
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return "vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) {
    const nowDay = new Date().toDateString();
    const recDay = new Date(ts).toDateString();
    if (nowDay !== recDay) return "Hôm qua";
    return `${diffHour} giờ trước`;
  }
  const dNow = new Date();
  const yest = new Date(dNow.getFullYear(), dNow.getMonth(), dNow.getDate() - 1);
  const dRec = new Date(ts);
  if (dRec.toDateString() === yest.toDateString()) return "Hôm qua";
  const dd = String(dRec.getDate()).padStart(2, "0");
  const mm = String(dRec.getMonth() + 1).padStart(2, "0");
  const hh = String(dRec.getHours()).padStart(2, "0");
  const mi = String(dRec.getMinutes()).padStart(2, "0");
  return `${dd}/${mm} ${hh}:${mi}`;
}

function dinhDangThoiLuongGiay(sec) {
  const n = Number(sec);
  if (!Number.isFinite(n) || n <= 0) return "";
  const total = Math.round(n);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}g ${String(m).padStart(2, "0")}p`;
  return `${String(m).padStart(2, "0")}p ${String(s).padStart(2, "0")}s`;
}

function dinhDangDiemBangVang(diem) {
  const n = Number(diem);
  if (!Number.isFinite(n)) return "0.00";
  return n.toFixed(2);
}

function capNhatTrangThaiLiveBangVang(customText = "", isError = false) {
  const pill = document.getElementById("honorRollLiveStatus");
  const txt = document.getElementById("honorRollLiveText");
  if (!pill || !txt) return;
  pill.classList.toggle("is-error", Boolean(isError));
  if (customText) {
    txt.textContent = customText;
    return;
  }
  if (!honorRollLastFetchAt) {
    txt.textContent = "Đang đồng bộ...";
    return;
  }
  const sec = Math.max(0, Math.floor((Date.now() - honorRollLastFetchAt) / 1000));
  txt.textContent = sec < 5
    ? "Trực tiếp · Vừa cập nhật"
    : `Trực tiếp · Cập nhật ${sec} giây trước`;
}

function capNhatNhanThoiGianTuongDoiTrenDOM() {
  document.querySelectorAll("#bangVangTrangChu [data-rel-time]").forEach((el) => {
    const iso = el.getAttribute("data-rel-time");
    if (!iso) return;
    const label = dinhDangThoiGianTuongDoi(iso);
    if (label) el.textContent = label;
  });
}

function dongBoDanhSachBaiHocBangVang(serverLessons = [], serverSelectedId = "") {
  const select = document.getElementById("honorRollLessonSelect");
  const cta = document.getElementById("btnHonorRollTakeQuiz");
  if (!select) return;

  const merged = [];
  const seen = new Set();
  const pushOption = (id, title, badgeText) => {
    const cleanId = String(id || "").trim();
    if (!cleanId || seen.has(cleanId)) return;
    seen.add(cleanId);
    merged.push({ id: cleanId, title: String(title || cleanId).trim(), badgeText: badgeText || "" });
  };

  if (Array.isArray(serverLessons)) {
    serverLessons.forEach((l) => {
      if (!l || !l.id) return;
      const hi = Number(l.highScoreCount || 0);
      pushOption(l.id, l.title || l.id, hi > 0 ? ` (${hi} ★)` : "");
    });
  }
  if (Array.isArray(duLieuBaiHoc)) {
    duLieuBaiHoc.forEach((row) => {
      if (!row) return;
      const id = String(row[0] || row[1] || "").trim();
      const title = String(row[1] || "Bài học").trim();
      const lop = row[10] ? ` · Lớp ${row[10]}` : "";
      pushOption(id, `${title}${lop}`, "");
    });
  }

  const prevVal = honorRollSelectedLessonId || select.value;
  select.replaceChildren();
  if (merged.length === 0) {
    select.add(new Option("Chưa có bài học nào", ""));
    select.disabled = true;
  } else {
    select.disabled = false;
    merged.forEach((item) => {
      select.add(new Option(`${item.title}${item.badgeText}`, item.id));
    });
  }

  const candidate = prevVal && seen.has(prevVal)
    ? prevVal
    : (serverSelectedId && seen.has(serverSelectedId) ? serverSelectedId : (merged[0] ? merged[0].id : ""));
  if (candidate) {
    select.value = candidate;
    honorRollSelectedLessonId = candidate;
  }

  if (cta) {
    cta.href = honorRollSelectedLessonId
      ? `lam-bai.html?bai=${encodeURIComponent(honorRollSelectedLessonId)}`
      : "lam-bai.html";
  }
}

function apDungTrangThaiThuGonBangVang(collapsed) {
  honorRollCollapsed = Boolean(collapsed);
  const card = document.getElementById("bangVangTrangChu");
  const body = document.getElementById("honorRollBody");
  const btn = document.getElementById("btnToggleHonorRollCollapse");
  if (card) card.classList.toggle("is-collapsed", honorRollCollapsed);
  if (body) body.hidden = honorRollCollapsed;
  if (btn) {
    btn.setAttribute("aria-expanded", String(!honorRollCollapsed));
    btn.textContent = honorRollCollapsed ? "Mở rộng" : "Thu gọn";
  }
}

function thuGonBangVang() {
  apDungTrangThaiThuGonBangVang(!honorRollCollapsed);
  try {
    sessionStorage.setItem(KHOA_BANG_VANG_THU_GON, honorRollCollapsed ? "1" : "0");
  } catch (_) {}
  if (!honorRollCollapsed && (Date.now() - honorRollLastFetchAt > 15000)) {
    taiBangVangTrangChu(false);
  }
}

function renderBangVangTrangChu(data) {
  const tickerEl = document.getElementById("honorRollTicker");
  const podiumEl = document.getElementById("honorRollPodium");
  const listEl = document.getElementById("honorRollList");
  const metaEl = document.getElementById("honorRollSummaryMeta");
  const myRankEl = document.getElementById("honorRollMyRank");
  if (!podiumEl || !listEl) return;

  const entries = Array.isArray(data && data.entries) ? data.entries : [];
  const highlights = Array.isArray(data && data.recentHighlights) ? data.recentHighlights.slice(0, 3) : [];
  const totalParticipants = Number(data && data.totalParticipants || 0);
  const totalHighScorers = Number(data && data.totalHighScorers || entries.length);
  const meInfo = docThongTinHocSinhHienTai();

  if (metaEl) {
    metaEl.textContent = (totalParticipants > 0 || totalHighScorers > 0)
      ? `${totalHighScorers} học sinh xuất sắc/giỏi · ${totalParticipants} bạn tham gia`
      : "Chưa có lượt đạt từ 8.0 điểm";
  }

  // Highlight thứ hạng của chính em
  if (myRankEl) {
    const myEntry = entries.find((e) => laChinhEmTrenBangVang(e, meInfo));
    if (myEntry) {
      myRankEl.textContent = `🎉 Em đang xếp hạng #${myEntry.rank} trên Bảng Vàng bài này (${dinhDangDiemBangVang(myEntry.diem)}/10đ)!`;
      myRankEl.hidden = false;
    } else {
      myRankEl.hidden = true;
      myRankEl.textContent = "";
    }
  }

  // Dải tin nóng thời gian thực (Marquee nối vòng mượt)
  if (tickerEl) {
    if (highlights.length > 0) {
      const itemsHtml = highlights.map((h) => {
        const cls = chuanHoaLopBangVang(h.lop || "");
        const rel = dinhDangThoiGianTuongDoi(h.submittedAt);
        const relHtml = h.submittedAt
          ? ` · <span data-rel-time="${maHoaHTML(h.submittedAt)}">${maHoaHTML(rel || "mới đây")}</span>`
          : "";
        return `<span class="honor-ticker-item">🔥 <strong>${maHoaHTML(h.hoTen || "Học sinh")}</strong>${cls ? ` (${maHoaHTML(cls)})` : ""} vừa đạt <strong class="honor-rainbow-text">${dinhDangDiemBangVang(h.diem)}đ</strong>${relHtml}</span>`;
      }).join("");
      const isMarquee = highlights.length >= 2;
      tickerEl.innerHTML = `<span class="honor-ticker-badge">🔥 LIVE</span><div class="honor-ticker-viewport"><div class="honor-ticker-track${isMarquee ? " is-marquee" : ""}">${itemsHtml}${isMarquee ? itemsHtml : ""}</div></div>`;
      tickerEl.hidden = false;
    } else {
      tickerEl.innerHTML = "";
      tickerEl.hidden = true;
    }
  }

  if (entries.length === 0) {
    podiumEl.innerHTML = `<div class="honor-empty-box">🌟 Chưa có học sinh nào ghi danh từ 8.0 điểm ở mốc thời gian này. Hãy là người đầu tiên bước lên bục vinh danh nhé!</div>`;
    listEl.innerHTML = "";
    return;
  }

  // Bục vinh danh Top 3 (3 tầng có vương miện, avatar, danh hiệu & chữ 7 màu)
  const top3 = entries.slice(0, 3);
  const medals = { 1: "🥇 Hạng 1", 2: "🥈 Hạng 2", 3: "🥉 Hạng 3" };
  podiumEl.innerHTML = top3.map((e, idx) => {
    const rank = Number(e.rank || (idx + 1));
    const isMe = laChinhEmTrenBangVang(e, meInfo);
    const isFresh = honorRollFreshKeys.has(taoKhoaHocSinhBangVang(e));
    const cls = chuanHoaLopBangVang(e.lop || "");
    const dur = dinhDangThoiLuongGiay(e.elapsedSec);
    const rel = dinhDangThoiGianTuongDoi(e.submittedAt);
    const toneCls = taoMauBadgeLop(cls);
    const tier = layDanhHieuBangVang(e.diem);
    const initials = taoChuCaiAvatar(e.hoTen);
    return `
      <article class="honor-podium-card is-rank-${rank}${isMe ? " is-me" : ""}${isFresh ? " is-fresh-entry" : ""}">
        <div class="honor-podium-inner">
          ${rank === 1 ? `<div class="honor-crown" aria-hidden="true">👑</div>` : ""}
          <div class="honor-podium-medal">${medals[rank] || `Hạng ${rank}`}</div>
          <div class="honor-avatar is-rank-${rank}" aria-hidden="true">${maHoaHTML(initials)}</div>
          <div class="honor-podium-name">
            <span class="honor-spark-glyph" aria-hidden="true">✦</span> <span class="honor-rainbow-text">${maHoaHTML(e.hoTen || "Học sinh")}</span> <span class="honor-spark-glyph" aria-hidden="true">✦</span>${isMe ? ` <span class="honor-me-badge">⭐ Em</span>` : ""}${isFresh ? ` <span class="honor-new-badge">🆕 MỚI</span>` : ""}
          </div>
          <div class="honor-tier-badge ${tier.cls}"><span>${tier.icon}</span> <span${tier.rainbow ? ' class="honor-rainbow-text"' : ""}>${tier.text}</span></div>
          <div class="honor-podium-meta">
            ${cls ? `<span class="honor-class-badge ${toneCls}">${maHoaHTML(cls)}</span>` : ""}
            ${e.attemptCount > 1 ? `<span class="honor-attempt-mini">${e.attemptCount} lượt</span>` : ""}
          </div>
          <div class="honor-podium-score"><span class="honor-rainbow-text">${dinhDangDiemBangVang(e.diem)}</span><span class="honor-score-denom">/10</span></div>
          <div class="honor-podium-sub">
            ${dur ? `<span>⏱️ ${maHoaHTML(dur)}</span>` : ""}
            ${e.submittedAt ? `<span data-rel-time="${maHoaHTML(e.submittedAt)}">${maHoaHTML(rel)}</span>` : ""}
          </div>
        </div>
        <div class="honor-podium-pedestal is-rank-${rank}" aria-hidden="true"><span>${rank}</span></div>
      </article>
    `;
  }).join("");

  // Bảng xếp hạng Top 4–15
  const rest = entries.slice(3);
  if (rest.length === 0) {
    listEl.innerHTML = "";
    return;
  }
  listEl.innerHTML = rest.map((e, idx) => {
    const rank = Number(e.rank || (idx + 4));
    const isMe = laChinhEmTrenBangVang(e, meInfo);
    const isFresh = honorRollFreshKeys.has(taoKhoaHocSinhBangVang(e));
    const cls = chuanHoaLopBangVang(e.lop || "");
    const dur = dinhDangThoiLuongGiay(e.elapsedSec);
    const rel = dinhDangThoiGianTuongDoi(e.submittedAt);
    const toneCls = taoMauBadgeLop(cls);
    const tier = layDanhHieuBangVang(e.diem);
    const initials = taoChuCaiAvatar(e.hoTen);
    const useRainbow = tier.rainbow || Number(e.diem) >= 9.99;
    return `
      <div class="honor-list-row${isMe ? " is-me" : ""}${isFresh ? " is-fresh-entry" : ""}">
        <span class="honor-rank-num">#${rank}</span>
        <div class="honor-avatar is-mini" aria-hidden="true">${maHoaHTML(initials)}</div>
        <div class="honor-list-student">
          <div class="honor-list-name">${useRainbow ? `<span class="honor-rainbow-text">${maHoaHTML(e.hoTen || "Học sinh")}</span>` : maHoaHTML(e.hoTen || "Học sinh")}${useRainbow ? ` <span class="honor-tier-mini">💎 Điểm 10</span>` : ""}${isMe ? ` <span class="honor-me-badge">⭐ Em</span>` : ""}${isFresh ? ` <span class="honor-new-badge">🆕 MỚI</span>` : ""}</div>
          <div class="honor-list-tags">
            ${cls ? `<span class="honor-class-badge ${toneCls}">${maHoaHTML(cls)}</span>` : ""}
            <span>${e.attemptCount || 1} lượt</span>
            ${dur ? `<span>⏱️ ${maHoaHTML(dur)}</span>` : ""}
            ${e.submittedAt ? `<span data-rel-time="${maHoaHTML(e.submittedAt)}">${maHoaHTML(rel)}</span>` : ""}
          </div>
        </div>
        <strong class="honor-list-score${useRainbow ? " honor-rainbow-text" : ""}">${dinhDangDiemBangVang(e.diem)}</strong>
      </div>
    `;
  }).join("");
}

async function taiBangVangTrangChu(manual = false) {
  const section = document.getElementById("bangVangTrangChu");
  const podiumEl = document.getElementById("honorRollPodium");
  const listEl = document.getElementById("honorRollList");
  const refreshBtn = document.getElementById("btnRefreshHonorRoll");
  if (!section || !podiumEl || honorRollFetching) return;

  honorRollFetching = true;
  if (refreshBtn) refreshBtn.disabled = true;
  if (manual || !honorRollDataCache) {
    capNhatTrangThaiLiveBangVang("Đang đồng bộ...");
  }
  if (!honorRollDataCache) {
    podiumEl.innerHTML = `<div class="honor-empty-box">⏳ Đang tải Bảng Vàng thành tích...</div>`;
  }

  try {
    const lessonId = honorRollSelectedLessonId || "";
    const url = `${SCRIPT_URL}?action=getHonorRoll&lessonId=${encodeURIComponent(lessonId)}&period=${encodeURIComponent(honorRollPeriod)}&minScore=8&limit=15`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || data.success === false) {
      const errMsg = String((data && data.error) || "Chưa tải được Bảng Vàng");
      if (/Hành động không hợp lệ|Unknown action/i.test(errMsg)) {
        podiumEl.innerHTML = `<div class="honor-empty-box">ℹ️ Máy chủ chưa cập nhật API <code>getHonorRoll</code>. Thầy vui lòng cập nhật lại <code>lesson_backend.gs</code> trên Google Apps Script để kích hoạt Bảng Vàng thời gian thực.</div>`;
        if (listEl) listEl.innerHTML = "";
        capNhatTrangThaiLiveBangVang("Chờ cập nhật backend", true);
        return;
      }
      throw new Error(errMsg);
    }

    const nextEntries = Array.isArray(data.entries) ? data.entries : [];
    const curKeys = new Set(nextEntries.map(taoKhoaHocSinhBangVang).filter(Boolean));
    const curLeader = nextEntries[0] ? taoKhoaHocSinhBangVang(nextEntries[0]) : "";
    let shouldCelebrate = false;
    const freshSet = new Set();

    if (honorRollPrevKeys !== null) {
      curKeys.forEach((k) => {
        if (!honorRollPrevKeys.has(k)) freshSet.add(k);
      });
      const leaderChanged = Boolean(curLeader && honorRollPrevLeader && curLeader !== honorRollPrevLeader);
      if (freshSet.size > 0 || leaderChanged || honorRollPendingCelebrate) {
        shouldCelebrate = true;
      }
      honorRollFreshKeys = freshSet;
    } else {
      if (honorRollPendingCelebrate && curKeys.size > 0) shouldCelebrate = true;
      honorRollFreshKeys = new Set();
    }
    honorRollPrevKeys = curKeys;
    honorRollPrevLeader = curLeader;
    honorRollPendingCelebrate = false;

    honorRollDataCache = data;
    honorRollLastFetchAt = Date.now();
    dongBoDanhSachBaiHocBangVang(data.lessons || [], data.selectedLessonId || "");
    renderBangVangTrangChu(data);
    capNhatTrangThaiLiveBangVang();
    if (shouldCelebrate) banPhaoGiayBangVang();
  } catch (err) {
    console.warn("Không tải được Bảng Vàng:", err);
    if (!honorRollDataCache) {
      podiumEl.innerHTML = `<div class="honor-empty-box">⚠️ Chưa thể kết nối Bảng Vàng lúc này. Bấm 🔄 để thử lại sau.</div>`;
      if (listEl) listEl.innerHTML = "";
    }
    capNhatTrangThaiLiveBangVang("Tạm mất kết nối", true);
  } finally {
    honorRollFetching = false;
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function doiBaiHocBangVang() {
  const select = document.getElementById("honorRollLessonSelect");
  const cta = document.getElementById("btnHonorRollTakeQuiz");
  honorRollSelectedLessonId = select ? String(select.value || "").trim() : "";
  if (cta) {
    cta.href = honorRollSelectedLessonId
      ? `lam-bai.html?bai=${encodeURIComponent(honorRollSelectedLessonId)}`
      : "lam-bai.html";
  }
  honorRollDataCache = null;
  honorRollPrevKeys = null;
  honorRollPrevLeader = "";
  honorRollFreshKeys = new Set();
  taiBangVangTrangChu(true);
}

function chonKyBangVang(period) {
  honorRollPeriod = (period === "today" || period === "week") ? period : "all";
  document.querySelectorAll(".honor-period-btn").forEach((btn) => {
    const active = btn.dataset.period === honorRollPeriod;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  honorRollPrevKeys = null;
  honorRollPrevLeader = "";
  honorRollFreshKeys = new Set();
  taiBangVangTrangChu(true);
}

function capNhatGiaoDienNutChieuBangVang(active) {
  const btn = document.getElementById("btnProjectorHonorRoll");
  if (btn) {
    btn.textContent = active ? "✕ Thoát chiếu" : "📺 Chiếu lớp";
    btn.setAttribute("aria-pressed", String(active));
  }
}

function batTatChieuBangVang(forceState) {
  const section = document.getElementById("bangVangTrangChu");
  if (!section) return;
  const shouldOpen = typeof forceState === "boolean"
    ? forceState
    : !section.classList.contains("is-projector-mode");

  if (shouldOpen && honorRollCollapsed) {
    apDungTrangThaiThuGonBangVang(false);
  }
  section.classList.toggle("is-projector-mode", shouldOpen);
  document.body.classList.toggle("honor-roll-projector-open", shouldOpen);
  capNhatGiaoDienNutChieuBangVang(shouldOpen);

  if (shouldOpen) {
    try {
      if (section.requestFullscreen && !document.fullscreenElement) {
        const p = section.requestFullscreen();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    } catch (_) {}
  } else {
    try {
      if (document.fullscreenElement === section && document.exitFullscreen) {
        const p = document.exitFullscreen();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    } catch (_) {}
  }
}

function lenLichTaiLaiBangVangNhanh() {
  honorRollPendingCelebrate = true;
  if (honorRollPingTimer) clearTimeout(honorRollPingTimer);
  honorRollPingTimer = setTimeout(() => {
    honorRollPingTimer = null;
    if (!honorRollCollapsed) taiBangVangTrangChu(false);
  }, 800);
}

function khoiTaoBangVangTrangChu() {
  const section = document.getElementById("bangVangTrangChu");
  if (!section) return;

  try {
    const savedCollapsed = sessionStorage.getItem(KHOA_BANG_VANG_THU_GON) === "1";
    apDungTrangThaiThuGonBangVang(savedCollapsed);
  } catch (_) {}

  dongBoDanhSachBaiHocBangVang(
    honorRollDataCache && Array.isArray(honorRollDataCache.lessons) ? honorRollDataCache.lessons : [],
    honorRollDataCache ? honorRollDataCache.selectedLessonId : ""
  );

  if (!honorRollListenersBound) {
    honorRollListenersBound = true;

    honorRollPollTimer = setInterval(() => {
      if (document.visibilityState === "visible" && !honorRollCollapsed) {
        taiBangVangTrangChu(false);
      }
    }, 25000);

    honorRollTickTimer = setInterval(() => {
      if (honorRollLastFetchAt) capNhatTrangThaiLiveBangVang();
      capNhatNhanThoiGianTuongDoiTrenDOM();
    }, 10000);

    document.addEventListener("visibilitychange", () => {
      if (
        document.visibilityState === "visible"
        && !honorRollCollapsed
        && (Date.now() - honorRollLastFetchAt > 15000)
      ) {
        taiBangVangTrangChu(false);
      }
    });

    window.addEventListener("storage", (ev) => {
      if (ev && ev.key === KHOA_HONOR_ROLL_PING_HOME) {
        lenLichTaiLaiBangVangNhanh();
      }
    });

    try {
      if (typeof BroadcastChannel === "function") {
        const ch = new BroadcastChannel(HONOR_ROLL_CHANNEL_HOME);
        ch.addEventListener("message", () => {
          lenLichTaiLaiBangVangNhanh();
        });
      }
    } catch (_) {}

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && section.classList.contains("is-projector-mode")) {
        batTatChieuBangVang(false);
      }
    });

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && section.classList.contains("is-projector-mode")) {
        section.classList.remove("is-projector-mode");
        document.body.classList.remove("honor-roll-projector-open");
        capNhatGiaoDienNutChieuBangVang(false);
      }
    });
  }

  if (!honorRollCollapsed) {
    taiBangVangTrangChu(false);
  }
}

window.taiBangVangTrangChu = taiBangVangTrangChu;
window.doiBaiHocBangVang = doiBaiHocBangVang;
window.chonKyBangVang = chonKyBangVang;
window.batTatChieuBangVang = batTatChieuBangVang;
window.thuGonBangVang = thuGonBangVang;
