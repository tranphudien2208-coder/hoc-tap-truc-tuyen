let cheDoLamBaiHienTai = "exam";
let dangNopBai = false;
let daNopBai = false;
let ketQuaChoLuu = null;
let cauTrucBaiLamHienTai = null;
let boDemGioBaiLam = null;
let daHetGioBaiLam = false;
let cauHoiCamCo = new Set();
let danhSachCauVuaSai = [];
let dangOLuyenCauVuaSai = false;
let forceReshuffleNextAttempt = false;
let daXuLyAutoRetakeUrl = false;
let choPhepLuyenTapSauHetLuot = false;
let khoaBaiDangMo = "";
const KHOA_THONG_TIN_HS_GAN_NHAT = "hocTapLastStudentInfoV1";
const KHOA_BAI_NOP_CHO_GUI = "hocTapPendingSubmissionsV1";
const KHOA_HONOR_ROLL_PING = "hocTapHonorRollPingV1";
const HONOR_ROLL_CHANNEL_NAME = "tdth_honor_roll";

function hienThiNutGuiBaiHetGio(hien) {
  const btn = document.getElementById("btnTimeoutSubmitNow");
  if (btn) btn.hidden = !hien;
}

function xuLyNutDockPhaiQuiz() {
  if (daNopBai && !ketQuaChoLuu) {
    lamLaiBai(true);
  } else if (cheDoLamBaiHienTai === "practice") {
    lamLaiBai();
  } else {
    nopBai();
  }
}

function capNhatNutLamLaiMobileVaKetQua(bai, cauHoi) {
  const dockSubmit = document.getElementById("quizDockSubmitBtn");
  if (dockSubmit) {
    if (daNopBai && !ketQuaChoLuu) {
      dockSubmit.disabled = false;
      dockSubmit.textContent = "🔄 Làm lại bài";
      dockSubmit.classList.add("is-retake");
    } else if (cheDoLamBaiHienTai === "practice") {
      dockSubmit.disabled = false;
      dockSubmit.textContent = "🔄 Đổi đề mới";
      dockSubmit.classList.add("is-retake");
    } else if (ketQuaChoLuu) {
      dockSubmit.disabled = false;
      dockSubmit.textContent = "💾 Thử lưu lại";
      dockSubmit.classList.remove("is-retake");
    } else {
      dockSubmit.disabled = false;
      dockSubmit.textContent = "📤 Nộp bài";
      dockSubmit.classList.remove("is-retake");
    }
  }
  const nutNopSide = document.querySelector(".quiz-actions .btn-primary");
  if (nutNopSide && !dangNopBai) {
    nutNopSide.disabled = daNopBai && !ketQuaChoLuu;
    nutNopSide.textContent = ketQuaChoLuu
      ? "Thử lưu kết quả lại"
      : daNopBai ? "Đã nộp bài" : "📤 Nộp bài & Xem điểm";
  }

  // Cập nhật nút "🎯 Làm lại các câu vừa sai (X câu)"
  const btnWrong = document.getElementById("btnRetakeWrongOnly");
  const btnFull = document.getElementById("btnChuyenVeLamCaBai");
  if (btnWrong) {
    if (Array.isArray(danhSachCauVuaSai) && danhSachCauVuaSai.length > 0 && !dangOLuyenCauVuaSai) {
      btnWrong.hidden = false;
      btnWrong.textContent = `🎯 Làm lại các câu vừa sai (${danhSachCauVuaSai.length} câu)`;
    } else {
      btnWrong.hidden = true;
    }
  }
  if (btnFull) {
    btnFull.hidden = !dangOLuyenCauVuaSai;
  }
}

function capNhatBannerLamLai(bai) {
  const banner = document.getElementById("retakeBanner");
  if (!banner || !bai || typeof docTienDoOnTap !== "function") return;
  const id = String(bai[0] || bai[1] || "").trim();
  const map = docTienDoOnTap();
  const rec = map[id] || null;
  const gioiHan = Number(bai[18] || 0);
  const soLuotDaLam = rec ? Number(rec.attempts || 0) : 0;

  if (dangOLuyenCauVuaSai) {
    banner.hidden = false;
    banner.className = "retake-banner is-practice";
    banner.innerHTML = `<span>🎯 <strong>Đang luyện tập lại ${danhSachCauVuaSai.length} câu vừa làm sai</strong> (xem đáp án ngay, không tính điểm).</span>
      <button type="button" class="btn-primary btn-sm" onclick="lamLaiBai(true)">🔄 Chuyển sang làm lại cả bài</button>`;
    return;
  }

  if (soLuotDaLam > 0 && gioiHan > 0 && soLuotDaLam >= gioiHan) {
    banner.hidden = false;
    banner.className = "retake-banner is-limit";
    banner.innerHTML = `<span>⚠️ Em đã dùng hết <strong>${soLuotDaLam}/${gioiHan} lượt nộp</strong> bài này (Cao nhất ${Number(rec.bestScore || 0).toFixed(1)}/10đ).</span>
      <button type="button" class="btn-secondary btn-sm" onclick="chuyenSangLuyenTapTuDo()">📖 Luyện tập tự do (không gửi điểm)</button>`;
    return;
  }

  if (soLuotDaLam > 0 && daNopBai && !ketQuaChoLuu) {
    const luotBadge = gioiHan > 0 ? ` · Lượt ${soLuotDaLam}/${gioiHan}` : ` · ${soLuotDaLam} lượt`;
    banner.hidden = false;
    banner.className = "retake-banner";
    banner.innerHTML = `<span>✅ Em đã nộp bài này (${luotBadge.replace(/^\s·\s/, "")} · Cao nhất <strong>${Number(rec.bestScore || 0).toFixed(1)}/10đ</strong>).</span>
      <button type="button" class="btn-primary btn-sm" onclick="lamLaiBai(true)">🔄 Bắt đầu lượt làm mới ngay</button>`;
    return;
  }

  if (soLuotDaLam > 0 && gioiHan > 0) {
    banner.hidden = false;
    banner.className = "retake-banner is-info";
    const histLine = typeof taoChuoiLichSuTienDo === "function" ? taoChuoiLichSuTienDo(rec) : "";
    banner.innerHTML = `<span class="retake-banner-text">🔁 <strong>Lượt ${soLuotDaLam + 1} / ${gioiHan}</strong> · Điểm cao nhất trước đó: <strong>${Number(rec.bestScore || 0).toFixed(1)}/10đ</strong>${histLine ? `<div class="progress-history-line">${maHoaHTML(histLine)}</div>` : ""}</span>`;
    return;
  }

  if (soLuotDaLam > 0) {
    banner.hidden = false;
    banner.className = "retake-banner is-info";
    const histLine = typeof taoChuoiLichSuTienDo === "function" ? taoChuoiLichSuTienDo(rec) : "";
    banner.innerHTML = `<span class="retake-banner-text">🔁 <strong>Lượt làm thứ ${soLuotDaLam + 1}</strong> · Đã hoàn thành ${soLuotDaLam} lượt (Cao nhất: <strong>${Number(rec.bestScore || 0).toFixed(1)}/10đ</strong>)${histLine ? `<div class="progress-history-line">${maHoaHTML(histLine)}</div>` : ""}</span>`;
    return;
  }

  banner.hidden = true;
}

function chuyenSangLuyenTapTuDo() {
  choPhepLuyenTapSauHetLuot = true;
  lamLaiBai(true);
  const select = document.getElementById("cheDoLamBai");
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = idx !== undefined && idx !== "" ? duLieuBaiHoc[idx] : null;
  const cauHoi = bai ? layCauHoi(bai) : null;
  if (select && coDuLieuDapAn(cauHoi)) {
    select.disabled = false;
    const practiceOpt = select.querySelector('option[value="practice"]');
    if (practiceOpt) practiceOpt.disabled = false;
    select.value = "practice";
    cheDoLamBaiHienTai = "practice";
    doiCheDoLamBai();
  }
}

function tinhDanhSachCauVuaSai(cauHoi, dapAnDaChon, questionReview) {
  const wrongSet = new Set();
  if (Array.isArray(questionReview) && questionReview.length) {
    questionReview.forEach((rv, i) => {
      if (!rv) return;
      const qIdx = Number.isInteger(rv.index) ? rv.index : i;
      if (rv.isCorrect === false) wrongSet.add(qIdx);
    });
    return Array.from(wrongSet).sort((a, b) => a - b);
  }
  if (!Array.isArray(cauHoi)) return [];
  cauHoi.forEach((q, idx) => {
    if (!q || q.type === "essay") return;
    const ans = dapAnDaChon ? dapAnDaChon[idx] : null;
    if (q.type === "trueFalse") {
      const ok = Array.isArray(ans) && Array.isArray(q.answers) && q.answers.every((v, i) => ans[i] === v);
      if (!ok) wrongSet.add(idx);
    } else {
      if (ans === null || ans === undefined || Number(ans) !== Number(q.ans)) {
        wrongSet.add(idx);
      }
    }
  });
  return Array.from(wrongSet).sort((a, b) => a - b);
}

function hienThiTienBoTrongKetQua(bai, infoTienDo) {
  const strip = document.getElementById("ketQuaTienBo");
  const recBadge = document.getElementById("ketQuaKyLucBadge");
  if (recBadge) {
    if (infoTienDo && infoTienDo.isNewRecord === true) {
      recBadge.textContent = "🏆 Kỷ lục cá nhân mới! (+20 XP)";
      recBadge.hidden = false;
    } else {
      recBadge.textContent = "";
      recBadge.hidden = true;
    }
  }
  if (!strip || !bai) return;
  const map = typeof docTienDoOnTap === "function" ? docTienDoOnTap() : {};
  const rec = map[String(bai[0] || bai[1] || "").trim()];
  const text = typeof taoChuoiLichSuTienDo === "function" ? taoChuoiLichSuTienDo(rec) : "";
  if (text) {
    strip.textContent = `📈 Lịch sử các lần làm: ${text}`;
    strip.hidden = false;
  } else {
    strip.hidden = true;
  }
}

function lamLaiCacCauVuaSai() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  const khuVuc = document.getElementById("khuVucCauHoi");
  if (!bai || !khuVuc || !Array.isArray(danhSachCauVuaSai) || danhSachCauVuaSai.length === 0) return;

  dangOLuyenCauVuaSai = true;
  daNopBai = false;
  ketQuaChoLuu = null;
  cheDoLamBaiHienTai = "practice";
  hienThiNutGuiBaiHetGio(false);

  const select = document.getElementById("cheDoLamBai");
  if (select) {
    select.disabled = false;
    const practiceOpt = select.querySelector('option[value="practice"]');
    if (practiceOpt) practiceOpt.disabled = false;
    select.value = "practice";
  }

  // Mở khóa và ẩn các câu đã làm đúng, chỉ giữ các câu vừa sai để sửa lỗi ngay
  const wrongSet = new Set(danhSachCauVuaSai.map(Number));
  khuVuc.querySelectorAll(".question-item").forEach((el) => {
    const qIdx = Number(el.dataset.questionIndex);
    const keep = wrongSet.has(qIdx);
    el.hidden = !keep;
    el.classList.remove("is-correct", "is-wrong", "is-unanswered");
    if (keep) {
      el.querySelectorAll("input, textarea").forEach((inp) => {
        inp.disabled = false;
        if (inp.type === "radio") inp.checked = false;
      });
      el.querySelectorAll(".option-label").forEach((lbl) => {
        lbl.classList.remove("answer-correct", "answer-incorrect", "selected");
      });
      el.querySelectorAll(".question-feedback").forEach((fb) => {
        fb.textContent = "";
        fb.classList.remove("incorrect");
      });
      el.querySelectorAll(".btn-ai-explain, .practice-feedback, .ai-explain-box").forEach((node) => {
        node.remove();
      });
      el.querySelectorAll(".question-explanation").forEach((exp) => {
        exp.hidden = true;
      });
    }
  });

  document.querySelectorAll("#thanhDieuHuongCauHoi .q-nav-pill, #quizFloatPills .q-nav-pill").forEach((pill) => {
    const qIdx = Number(pill.dataset.questionIndex);
    pill.hidden = !wrongSet.has(qIdx);
    pill.classList.remove("is-answered");
  });

  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) ketQuaBox.style.display = "none";
  doiCheDoLamBai();
  capNhatThanhStickyQuiz();
  quizSingleIndex = 0;
  apDungCheDoHienThiCauHoi();
  capNhatBannerLamLai(bai);
  capNhatNutLamLaiMobileVaKetQua(bai, []);
  khuVuc.scrollIntoView({ behavior: "smooth", block: "start" });
  thongBaoTienDo(`🎯 Đang luyện lại ${danhSachCauVuaSai.length} câu vừa sai. Chọn đáp án để xem giải thích ngay!`);
}

function tuDienThongTinHocSinh() {
  const oHoTen = document.getElementById("hoTenHS");
  const oLop = document.getElementById("lopHS");
  if (!oHoTen || !oLop) return;
  let savedName = "";
  let savedClass = "";
  try {
    const rawLast = localStorage.getItem(KHOA_THONG_TIN_HS_GAN_NHAT);
    if (rawLast) {
      const parsed = JSON.parse(rawLast);
      if (parsed && typeof parsed === "object") {
        savedName = String(parsed.hoTen || "").trim();
        savedClass = String(parsed.lop || "").trim();
      }
    }
  } catch (_) {}
  if (!savedName || !savedClass) {
    try {
      const rawPassport = localStorage.getItem("hocTapStudentPassportV1");
      if (rawPassport) {
        const pp = JSON.parse(rawPassport);
        if (pp && typeof pp === "object") {
          if (!savedName && pp.displayName) savedName = String(pp.displayName).trim();
          if (!savedClass && pp.className) savedClass = String(pp.className).trim();
        }
      }
    } catch (_) {}
  }
  if (!oHoTen.value.trim() && savedName) oHoTen.value = savedName;
  if (!oLop.value.trim() && savedClass) oLop.value = savedClass;
}

function luuNhanhThongTinHocSinh() {
  const hoTen = (document.getElementById("hoTenHS")?.value || "").trim();
  const lop = (document.getElementById("lopHS")?.value || "").trim();
  try {
    localStorage.setItem(KHOA_THONG_TIN_HS_GAN_NHAT, JSON.stringify({ hoTen, lop }));
  } catch (_) {}
}

function camCoCauHoi(originalIndex) {
  if (cauHoiCamCo.has(originalIndex)) cauHoiCamCo.delete(originalIndex);
  else cauHoiCamCo.add(originalIndex);
  if (cauTrucBaiLamHienTai) {
    cauTrucBaiLamHienTai.flags = Array.from(cauHoiCamCo);
    const idx = document.getElementById("chonBaiHoc")?.value;
    if (idx !== undefined && idx !== "" && duLieuBaiHoc[idx]) {
      luuCauTrucBaiLam(duLieuBaiHoc[idx], cauTrucBaiLamHienTai);
    }
  }
  capNhatGiaoDienCamCo();
}

function capNhatGiaoDienCamCo() {
  const countEl = document.getElementById("quizSideFlagCount");
  if (countEl) countEl.textContent = `🚩 ${cauHoiCamCo.size}`;
  document.querySelectorAll("#khuVucCauHoi .question-item").forEach((el) => {
    const idx = Number(el.dataset.questionIndex);
    const flagged = cauHoiCamCo.has(idx);
    el.classList.toggle("is-flagged", flagged);
    const btn = el.querySelector(".q-flag-btn");
    if (btn) {
      btn.classList.toggle("is-flagged", flagged);
      btn.setAttribute("aria-pressed", String(flagged));
      btn.textContent = flagged ? "🚩 Đã gắn cờ" : "🚩 Xem lại";
    }
  });
  document.querySelectorAll(".q-nav-pill").forEach((pill) => {
    const idx = Number(pill.dataset.questionIndex);
    pill.classList.toggle("is-flagged", cauHoiCamCo.has(idx));
  });
}

function daoCheDoHienThiMobile() {
  chuyenCheDoHienThiCauHoi(quizDisplayMode === "single" ? "all" : "single");
}

function dongBoCheckDongYAI(checked) {
  const mainChk = document.getElementById("dongYChamAI");
  if (mainChk) mainChk.checked = Boolean(checked);
}

function khoiTaoSauKhiTaiBaiHoc({ baiHocDiaPhuong, loiKhoDiaPhuong, fromCatch }) {
  const selectBai = document.getElementById("chonBaiHoc");
  if (selectBai) {
    selectBai.innerHTML = "";
    const optionMacDinh = document.createElement("option");
    optionMacDinh.value = "";
    optionMacDinh.textContent = "-- Chọn bài học --";
    selectBai.appendChild(optionMacDinh);
    duLieuBaiHoc.forEach((row, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = row[1] || "Bài học chưa có tiêu đề";
      selectBai.appendChild(option);
    });
  }
  chonBaiHocTuUrl();
  if (fromCatch) {
    const trangThai = document.getElementById("trangThaiBaiHoc");
    if (trangThai && !new URLSearchParams(window.location.search).has("bai")) {
      trangThai.textContent = loiKhoDiaPhuong
        ? "Không tải được bài học chung hoặc kho bài cục bộ."
        : `Không tải được bài học chung; đang có ${baiHocDiaPhuong.length} bài lưu trên trình duyệt này.`;
      trangThai.classList.add("error");
    }
  }
}

function hienThiTrangThaiTrongQuiz(hien) {
  const card = document.getElementById("quizEmptyStateCard");
  const listEl = document.getElementById("quizEmptyQuickList");
  const noiDung = document.getElementById("noiDungBaiHoc");
  if (!card) return;
  if (!hien) {
    card.hidden = true;
    return;
  }
  if (noiDung) noiDung.style.display = "none";
  document.body.classList.remove("quiz-focus-active");
  const stickyBar = document.getElementById("quizStickyBar");
  if (stickyBar) stickyBar.hidden = true;
  const dock = document.getElementById("quizMobileFloatActions");
  if (dock) dock.hidden = true;
  hienThiNutGuiBaiHetGio(false);

  if (listEl) {
    const nowTime = Date.now();
    const baiDangMo = (Array.isArray(duLieuBaiHoc) ? duLieuBaiHoc : []).filter((bai) => {
      if (!bai) return false;
      const moLuc = String(bai[16] || "").trim();
      const dongLuc = String(bai[17] || "").trim();
      if (moLuc && Number.isFinite(Date.parse(moLuc)) && nowTime < Date.parse(moLuc)) return false;
      if (dongLuc && Number.isFinite(Date.parse(dongLuc)) && nowTime > Date.parse(dongLuc)) return false;
      return true;
    }).slice(0, 5);
    const danhSach = baiDangMo.length > 0 ? baiDangMo : (Array.isArray(duLieuBaiHoc) ? duLieuBaiHoc.slice(0, 5) : []);
    if (danhSach.length > 0) {
      listEl.innerHTML = `<p class="quiz-empty-quick-label">Mở nhanh bài học đang mở:</p>${danhSach.map((bai) => {
        const key = encodeURIComponent(String(bai[0] || bai[1] || ""));
        const title = maHoaHTML(String(bai[1] || "Bài học"));
        const meta = [bai[10] ? `Lớp ${bai[10]}` : "", bai[5] || ""].filter(Boolean).map((s) => maHoaHTML(String(s))).join(" · ");
        return `<a class="quiz-empty-quick-item" href="lam-bai.html?bai=${key}"><span class="quiz-empty-item-title">${title}</span>${meta ? `<span class="quiz-empty-item-meta">${meta}</span>` : ""}</a>`;
      }).join("")}`;
    } else {
      listEl.innerHTML = "";
    }
  }
  card.hidden = false;
}

function chonBaiHocTuUrl() {
  const khoaBai = new URLSearchParams(window.location.search).get("bai");
  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (!khoaBai) {
    if (trangThai) {
      trangThai.classList.remove("error");
      trangThai.textContent = "Hãy chọn một bài học ở trang ôn tập để bắt đầu làm bài.";
    }
    hienThiTrangThaiTrongQuiz(true);
    return;
  }

  const index = duLieuBaiHoc.findIndex((bai) => String(bai[0] || bai[1]) === khoaBai);
  if (index < 0) {
    if (trangThai) {
      trangThai.textContent = "Không tìm thấy bài học. Hãy quay lại trang ôn tập và chọn lại bài.";
      trangThai.classList.add("error");
    }
    hienThiTrangThaiTrongQuiz(true);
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
    hienThiTrangThaiTrongQuiz(true);
    return;
  }

  hienThiTrangThaiTrongQuiz(false);
  hienThiBaiHoc();
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = `Đang làm bài: ${duLieuBaiHoc[index][1] || "Bài học"}`;
  }
}

function khoaCacDapAnHocSinh() {
  document.querySelectorAll("#khuVucCauHoi input, #khuVucCauHoi textarea").forEach((input) => {
    input.disabled = true;
  });
}

function xuLyHetGioBaiLam() {
  if (daHetGioBaiLam || daNopBai) return;
  daHetGioBaiLam = true;
  if (cauTrucBaiLamHienTai) {
    cauTrucBaiLamHienTai.expired = true;
    const idx = document.getElementById("chonBaiHoc")?.value;
    if (idx !== undefined && duLieuBaiHoc[idx]) {
      luuCauTrucBaiLam(duLieuBaiHoc[idx], cauTrucBaiLamHienTai);
    }
  }
  khoaCacDapAnHocSinh();
  const delayMs = Math.floor(Math.random() * 5000);
  thongBaoTienDo(`Đã hết giờ. Bài làm đã khóa; hệ thống sẽ tự nộp sau ${Math.max(1, Math.ceil(delayMs / 1000))} giây...`);
  setTimeout(() => {
    if (!daNopBai && !dangNopBai) nopBai(true);
  }, delayMs);
}

function capNhatThanhStickyQuiz() {
  const bar = document.getElementById("quizStickyBar");
  if (!bar) return;
  const timer = document.getElementById("quizTimer");
  const stats = document.getElementById("thanhThongKe");
  const timerVisible = Boolean(timer && !timer.hidden);
  const statsVisible = Boolean(stats && stats.style.display !== "none");
  bar.hidden = !(timerVisible || statsVisible);
  const submitBtn = document.getElementById("quizStickySubmitBtn");
  if (submitBtn) {
    submitBtn.hidden = bar.hidden || cheDoLamBaiHienTai === "practice" || daNopBai;
  }
}

function capNhatDongHoBaiLam() {
  const timer = document.getElementById("quizTimer");
  const value = document.getElementById("quizTimerValue");
  if (!timer || !value || !cauTrucBaiLamHienTai || !cauTrucBaiLamHienTai.durationMinutes) {
    if (timer) timer.hidden = true;
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    capNhatThanhStickyQuiz();
    return;
  }
  timer.hidden = false;
  capNhatThanhStickyQuiz();
  const deadline = Number(cauTrucBaiLamHienTai.startedAt)
    + cauTrucBaiLamHienTai.durationMinutes * 60 * 1000;
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  value.textContent = hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  timer.classList.toggle("is-low-time", remaining > 0 && remaining <= 60);
  if (remaining === 0) {
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    xuLyHetGioBaiLam();
  }
}

function batDauDongHoBaiLam() {
  if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
  boDemGioBaiLam = null;
  daHetGioBaiLam = false;
  const timer = document.getElementById("quizTimer");
  if (!timer) return;
  if (!cauTrucBaiLamHienTai || !cauTrucBaiLamHienTai.durationMinutes) {
    timer.hidden = true;
    capNhatThanhStickyQuiz();
    return;
  }
  if (cauTrucBaiLamHienTai.submitted) {
    timer.hidden = true;
    capNhatThanhStickyQuiz();
    return;
  }
  capNhatDongHoBaiLam();
  if (!daHetGioBaiLam) boDemGioBaiLam = setInterval(capNhatDongHoBaiLam, 1000);
}

function layKhoaTienDo(baiHoc) {
  const khoaBai = baiHoc[6]
    ? `${baiHoc[6]}:${baiHoc[5] || ""}:${baiHoc[0] || baiHoc[1]}`
    : String(baiHoc[0] || baiHoc[1]);
  return `hocTapTienDo:${encodeURIComponent(khoaBai)}`;
}

function layKhoaCauTrucBaiLam(baiHoc) {
  return `${layKhoaTienDo(baiHoc)}:attempt`;
}

function taoHoanVi(soLuong) {
  const indices = Array.from({ length: soLuong }, (_, index) => index);
  for (let index = indices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
  }
  return indices;
}

function laHoanVi(values, length) {
  return Array.isArray(values)
    && values.length === length
    && new Set(values).size === length
    && values.every((value) => Number.isInteger(value) && value >= 0 && value < length);
}

function docHoacTaoCauTrucBaiLam(baiHoc, cauHoi, forceShuffle = false) {
  const thoiLuongPhut = Number(baiHoc[11] || 0);
  const tronCauHoi = forceShuffle || baiHoc[12] === true || String(baiHoc[12]).toLowerCase() === "true";
  const tronDapAn = forceShuffle || baiHoc[13] === true || String(baiHoc[13]).toLowerCase() === "true";
  if (!Number.isInteger(thoiLuongPhut) || thoiLuongPhut < 0 || thoiLuongPhut > 480) {
    throw new Error("Cấu hình thời lượng của bài học không hợp lệ.");
  }
  const questionCount = cauHoi.length;
  const revision = String(baiHoc[8] || "");
  const storageKey = layKhoaCauTrucBaiLam(baiHoc);
  let state = null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) state = JSON.parse(raw);
  } catch (error) {
    console.error("Không thể đọc lượt làm bài đã lưu:", error);
    thongBaoTienDo("Không đọc được lượt trước; sẽ tạo lượt mới trên thiết bị này.", true);
  }

  const stateMatches = !forceShuffle && state
    && state.version === 1
    && state.questionCount === questionCount
    && state.revision === revision
    && state.durationMinutes === thoiLuongPhut
    && state.shuffleQuestions === tronCauHoi
    && state.shuffleOptions === tronDapAn
    && Number.isFinite(Number(state.startedAt))
    && laHoanVi(state.questionOrder, questionCount)
    && Array.isArray(state.optionOrders)
    && state.optionOrders.length === questionCount
    && state.optionOrders.every((order, index) => (
      laHoanVi(order, cauHoi[index].type === "essay" || cauHoi[index].type === "trueFalse" ? 0 : 4)
    ));
  if (!stateMatches) {
    state = {
      version: 1,
      questionCount,
      revision,
      durationMinutes: thoiLuongPhut,
      shuffleQuestions: tronCauHoi,
      shuffleOptions: tronDapAn,
      startedAt: Date.now(),
      questionOrder: tronCauHoi ? taoHoanVi(questionCount) : Array.from({ length: questionCount }, (_, index) => index),
      optionOrders: cauHoi.map((item) => (
        tronDapAn && item.type !== "essay" && item.type !== "trueFalse"
          ? taoHoanVi(4)
          : item.type === "essay" || item.type === "trueFalse" ? [] : [0, 1, 2, 3]
      )),
      submitted: false,
      resultToSave: null
    };
    luuCauTrucBaiLam(baiHoc, state);
  }
  return state;
}

function luuCauTrucBaiLam(baiHoc, state) {
  try {
    localStorage.setItem(layKhoaCauTrucBaiLam(baiHoc), JSON.stringify(state));
  } catch (error) {
    console.error("Không thể lưu lượt làm bài:", error);
    thongBaoTienDo("Không thể lưu lượt làm bài trên thiết bị này. Tải lại trang có thể tạo lượt mới.", true);
  }
}

function layDapAnHocSinh(cauHoi, index) {
  if (cauHoi.type === "essay") {
    const essayInput = document.querySelector(`textarea[name="q${index}"]`);
    return essayInput ? essayInput.value : "";
  }
  if (cauHoi.type === "trueFalse") {
    return cauHoi.statements.map((_, statementIndex) => {
      const selected = document.querySelector(`input[name="q${index}_${statementIndex}"]:checked`);
      return selected ? selected.value === "true" : null;
    });
  }
  const selected = document.querySelector(`input[name="q${index}"]:checked`);
  return selected ? Number(selected.value) : null;
}

function daTraLoiCauHoi(cauHoi, dapAn) {
  if (cauHoi.type === "essay") return typeof dapAn === "string" && dapAn.trim().length > 0;
  return cauHoi.type === "trueFalse"
    ? Array.isArray(dapAn) && dapAn.length === 4 && dapAn.every((answer) => answer !== null)
    : dapAn !== null;
}

function dapAnTienDoHopLe(dapAn, cauHoi) {
  if (cauHoi.type === "essay") return typeof dapAn === "string" && dapAn.length <= 10000;
  if (cauHoi.type === "trueFalse") {
    return Array.isArray(dapAn)
      && dapAn.length === 4
      && dapAn.every((answer) => answer === null || typeof answer === "boolean");
  }
  return dapAn === null
    || (Number.isInteger(Number(dapAn)) && Number(dapAn) >= 0 && Number(dapAn) <= 3);
}

let quizDisplayMode = "all";
let quizSingleIndex = 0;

function hienThiSkeletonCauHoi() {
  const khuVuc = document.getElementById("khuVucCauHoi");
  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung) noiDung.style.display = "block";
  if (!khuVuc) return;
  khuVuc.innerHTML = [1, 2, 3].map(() => `
    <div class="lesson-skeleton-card quiz-skeleton-card" aria-hidden="true">
      <div class="skeleton-line is-short"></div>
      <div class="skeleton-line is-title"></div>
      <div class="skeleton-line is-meta"></div>
      <div class="skeleton-line is-meta"></div>
    </div>
  `).join("");
}

function apDungCheDoHienThiCauHoi() {
  const items = Array.from(document.querySelectorAll("#khuVucCauHoi .question-item")).filter((el) => !el.hidden);
  const modeBar = document.getElementById("quizDisplayModeBar");
  const singleNav = document.getElementById("quizSingleNavBar");
  const btnAll = document.getElementById("btnQuizViewAll");
  const btnSingle = document.getElementById("btnQuizViewSingle");
  const posEl = document.getElementById("quizSinglePos");
  const prevBtn = document.getElementById("btnQuizPrevQ");
  const nextBtn = document.getElementById("btnQuizNextQ");

  const hasMultiple = items.length > 1;
  if (modeBar) modeBar.hidden = !hasMultiple;
  const isSingle = hasMultiple && quizDisplayMode === "single";

  if (btnAll) {
    btnAll.classList.toggle("is-active", !isSingle);
    btnAll.setAttribute("aria-pressed", String(!isSingle));
  }
  if (btnSingle) {
    btnSingle.classList.toggle("is-active", isSingle);
    btnSingle.setAttribute("aria-pressed", String(isSingle));
  }

  if (items.length > 0) {
    quizSingleIndex = Math.max(0, Math.min(items.length - 1, quizSingleIndex));
  } else {
    quizSingleIndex = 0;
  }

  items.forEach((el, idx) => {
    el.classList.toggle("is-single-hidden", isSingle && idx !== quizSingleIndex);
  });

  if (singleNav) singleNav.hidden = !isSingle;
  if (isSingle) {
    if (posEl) posEl.textContent = `Câu ${quizSingleIndex + 1} / ${items.length}`;
    if (prevBtn) prevBtn.disabled = quizSingleIndex <= 0;
    if (nextBtn) nextBtn.disabled = quizSingleIndex >= items.length - 1;
  }
  const dockToggle = document.getElementById("quizDockViewToggleBtn");
  if (dockToggle) {
    dockToggle.hidden = !hasMultiple;
    dockToggle.textContent = isSingle ? "📜 Tất cả" : "🎯 Từng câu";
  }
}

function chuyenCheDoHienThiCauHoi(mode) {
  quizDisplayMode = mode === "single" ? "single" : "all";
  apDungCheDoHienThiCauHoi();
  if (quizDisplayMode === "single") {
    const activeEl = document.querySelector("#khuVucCauHoi .question-item:not([hidden]):not(.is-single-hidden)");
    if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function chuyenCauHoiDonLe(delta) {
  const items = Array.from(document.querySelectorAll("#khuVucCauHoi .question-item")).filter((el) => !el.hidden);
  if (!items.length) return;
  quizSingleIndex = Math.max(0, Math.min(items.length - 1, quizSingleIndex + delta));
  apDungCheDoHienThiCauHoi();
  const activeEl = items[quizSingleIndex];
  if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function capNhatViTriNutNoiQuizTheoFooter() {
  const pop = document.getElementById("quizFloatPopover");
  if (pop && !pop.hidden) {
    pop.style.bottom = "62px";
  }
}

function docTienDoBaiHoc(baiHoc, cauHoi) {
  try {
    const duLieu = localStorage.getItem(layKhoaTienDo(baiHoc));
    if (!duLieu) return [];
    const tienDo = JSON.parse(duLieu);
    if (!Array.isArray(tienDo)) {
      throw new Error("Tiến độ đã lưu không hợp lệ");
    }
    if (tienDo.length !== cauHoi.length) {
      try {
        localStorage.removeItem(layKhoaTienDo(baiHoc));
        localStorage.removeItem(layKhoaCauTrucBaiLam(baiHoc));
      } catch (_) {}
      thongBaoTienDo("Đề bài đã được cập nhật, đã bắt đầu lượt mới.");
      return [];
    }
    if (tienDo.some((dapAn, index) => !dapAnTienDoHopLe(dapAn, cauHoi[index]))) {
      throw new Error("Tiến độ đã lưu không hợp lệ");
    }
    return tienDo;
  } catch (error) {
    console.error("Không thể khôi phục tiến độ học:", error);
    thongBaoTienDo("Không thể khôi phục tiến độ đã lưu trên thiết bị này.", true);
    return null;
  }
}


function luuTienDoBaiHoc(baiHoc, cauHoi) {
  const dapAn = cauHoi.map((item, index) => layDapAnHocSinh(item, index));

  try {
    localStorage.setItem(layKhoaTienDo(baiHoc), JSON.stringify(dapAn));
    const coDapAn = dapAn.some((dapAnDaChon) => (
      Array.isArray(dapAnDaChon)
        ? dapAnDaChon.some((answer) => answer !== null)
        : typeof dapAnDaChon === "string"
          ? dapAnDaChon.trim().length > 0
        : dapAnDaChon !== null
    ));
    if (coDapAn) {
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
  const thanhTienDoBai = document.getElementById("thanhTienDoBai");
  const vungTienDoBai = document.getElementById("vungTienDoBai");
  const idx = document.getElementById("chonBaiHoc")?.value;

  if (!thanhThongKe || !soCauDaLamEl || !thanhTienDoBai || !vungTienDoBai || idx === "" || !duLieuBaiHoc[idx]) {
    if (thanhThongKe) thanhThongKe.style.display = "none";
    capNhatThanhStickyQuiz();
    return;
  }

  const baiHoc = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(baiHoc);
  if (!cauHoi) {
    thanhThongKe.style.display = "none";
    capNhatThanhStickyQuiz();
    return;
  }

  let daLam = 0;

  cauHoi.forEach((item, i) => {
    const dapAn = layDapAnHocSinh(item, i);
    if (daTraLoiCauHoi(item, dapAn)) daLam++;
    const cauHoiEl = document.querySelector(`.question-item[data-question-index="${i}"]`);
    const daLamCau = daTraLoiCauHoi(item, dapAn);
    if (cauHoiEl) {
      cauHoiEl.querySelectorAll('input[type="radio"]').forEach((radio) => {
        const lbl = radio.closest(".option-label");
        if (lbl) lbl.classList.toggle("selected", radio.checked);
      });
      if (item.type === "essay") {
        const counter = cauHoiEl.querySelector(".essay-char-counter");
        if (counter) {
          const text = typeof dapAn === "string" ? dapAn.trim() : "";
          const words = text ? text.split(/\s+/).length : 0;
          counter.textContent = `${words} từ · ${typeof dapAn === "string" ? dapAn.length : 0}/10.000 ký tự`;
        }
      }
    }
    document.querySelectorAll(`.q-nav-pill[data-question-index="${i}"]`).forEach((navBtn) => {
      navBtn.classList.toggle("is-answered", daLamCau);
      navBtn.classList.toggle("is-flagged", cauHoiCamCo.has(i));
    });
  });

  thanhThongKe.style.display = "flex";
  soCauDaLamEl.innerText = `${daLam}/${cauHoi.length}`;
  thanhTienDoBai.setAttribute("aria-valuemax", String(cauHoi.length));
  thanhTienDoBai.setAttribute("aria-valuenow", String(daLam));
  vungTienDoBai.style.width = `${cauHoi.length ? (daLam / cauHoi.length) * 100 : 0}%`;
  const floatWrap = document.getElementById("quizMobileFloatActions");
  const floatCount = document.getElementById("quizFloatCount");
  const dockSubmit = document.getElementById("quizDockSubmitBtn");
  if (floatCount) floatCount.textContent = `${daLam}/${cauHoi.length}`;
  if (floatWrap) floatWrap.hidden = cauHoi.length === 0;
  if (dockSubmit && !(daNopBai && !ketQuaChoLuu)) {
    dockSubmit.disabled = false;
  }
  capNhatNutLamLaiMobileVaKetQua(baiHoc, cauHoi);
  capNhatThanhStickyQuiz();
  if (luuTienDo) luuTienDoBaiHoc(baiHoc, cauHoi);
}

function layPinDaLuu(baiHoc) {
  if (!baiHoc) return "";
  try {
    return (sessionStorage.getItem(`hocTapPin:${encodeURIComponent(String(baiHoc[0] || baiHoc[1]))}`) || "").trim();
  } catch (_) {
    return "";
  }
}

function coDuLieuDapAn(cauHoi) {
  return Array.isArray(cauHoi) && cauHoi.length > 0 && cauHoi.every((q) => {
    if (!q) return false;
    if (q.type === "essay") return Array.isArray(q.rubric) && q.rubric.every((c) => typeof c.description === "string");
    if (q.type === "trueFalse") return Array.isArray(q.answers);
    return q.ans !== undefined && q.ans !== null;
  });
}

function capNhatNutFlashcard(cauHoi) {
  const btnFlashcard = document.querySelector('button[onclick="moFlashcard()"]');
  if (!btnFlashcard) return;
  const khoaFlashcard = !coDuLieuDapAn(cauHoi) || (cheDoLamBaiHienTai === "exam" && !daNopBai);
  btnFlashcard.hidden = khoaFlashcard;
  btnFlashcard.disabled = khoaFlashcard;
}

function capNhatKhoaCheDoLamBai(bai, cauHoi) {
  const boQuaKhoaCheDo = (choPhepLuyenTapSauHetLuot || dangOLuyenCauVuaSai) && coDuLieuDapAn(cauHoi);
  const khoaCheDo = (!boQuaKhoaCheDo && laDeKiemTraKhoaCheDo(bai) && !daNopBai) || !coDuLieuDapAn(cauHoi);
  const selectCheDo = document.getElementById("cheDoLamBai");
  if (selectCheDo) {
    const practiceOpt = selectCheDo.querySelector('option[value="practice"]');
    const examOpt = selectCheDo.querySelector('option[value="exam"]');
    if (practiceOpt) practiceOpt.disabled = khoaCheDo;
    if (examOpt) {
      examOpt.textContent = khoaCheDo
        ? "🔒 Kiểm tra (đã khóa)"
        : "📝 Kiểm tra (tính điểm)";
    }
    if (khoaCheDo) {
      selectCheDo.value = "exam";
      cheDoLamBaiHienTai = "exam";
      selectCheDo.disabled = true;
      selectCheDo.title = "Bài kiểm tra khóa chế độ Luyện tập cho đến khi nộp bài.";
    } else {
      selectCheDo.disabled = false;
      selectCheDo.title = "";
      cheDoLamBaiHienTai = selectCheDo.value || "exam";
    }
  }
  capNhatNutFlashcard(cauHoi);
  capNhatThanhStickyQuiz();
}

function hienThiHopPinBaiKiemTra(thongBaoLoi = "") {
  const wrap = document.getElementById("noiDungBaiHoc");
  if (wrap) wrap.style.display = "block";
  const hopPin = document.getElementById("hopMaTruyCap");
  const khuVucLamBai = document.getElementById("khuVucNoiDungLamBai");
  if (hopPin && khuVucLamBai) {
    hopPin.hidden = false;
    khuVucLamBai.hidden = true;
    const inp = document.getElementById("nhapMaTruyCap");
    const msg = document.getElementById("trangThaiMaTruyCap");
    if (inp && !thongBaoLoi) inp.value = "";
    if (msg) msg.textContent = thongBaoLoi;
  }
}

function hienThiBaiHoc() {
  if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
  boDemGioBaiLam = null;
  cauTrucBaiLamHienTai = null;
  daHetGioBaiLam = false;
  daNopBai = false;
  ketQuaChoLuu = null;
  cauHoiCamCo = new Set();
  danhSachCauVuaSai = [];
  dangOLuyenCauVuaSai = false;
  hienThiNutGuiBaiHetGio(false);
  const laTrangLamBai = document.body.dataset.page === "quiz";
  const idx = document.getElementById("chonBaiHoc").value;
  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) {
    ketQuaBox.style.display = "none";
    document.getElementById("ketQuaThongTin").textContent = "";
    document.getElementById("ketQuaDiem").textContent = "";
    document.getElementById("ketQuaSoCau").textContent = "";
    const kb = document.getElementById("ketQuaKyLucBadge");
    if (kb) {
      kb.textContent = "";
      kb.hidden = true;
    }
    const tb = document.getElementById("ketQuaTienBo");
    if (tb) tb.hidden = true;
    const sv = document.getElementById("ketQuaSaveStatus");
    if (sv) {
      sv.hidden = true;
      sv.className = "result-save-status";
      sv.innerHTML = "";
    }
    document.getElementById("ketQuaTuLuan").replaceChildren();
  }

  if (idx === "") {
    choPhepLuyenTapSauHetLuot = false;
    khoaBaiDangMo = "";
    document.getElementById("noiDungBaiHoc").style.display = "none";
    document.body.classList.remove("quiz-focus-active");
    const timer = document.getElementById("quizTimer");
    if (timer) timer.hidden = true;
    if (laTrangLamBai) capNhatTienDo();
    return;
  }

  const bai = duLieuBaiHoc[idx];
  if (!bai) {
    choPhepLuyenTapSauHetLuot = false;
    khoaBaiDangMo = "";
    document.getElementById("noiDungBaiHoc").style.display = "none";
    return;
  }
  const khoaBaiMoi = String(bai[0] || bai[1] || "");
  if (khoaBaiMoi !== khoaBaiDangMo) {
    choPhepLuyenTapSauHetLuot = false;
    khoaBaiDangMo = khoaBaiMoi;
  }

  const moLuc = String(bai[16] || "").trim();
  const dongLuc = String(bai[17] || "").trim();
  const nowTime = Date.now();
  const lichMsgEl = document.getElementById(laTrangLamBai ? "trangThaiLichMoQuiz" : "trangThaiLichMo");
  let biKhoaLich = false;
  let thongBaoLich = "";
  if (moLuc && Number.isFinite(Date.parse(moLuc)) && nowTime < Date.parse(moLuc)) {
    biKhoaLich = true;
    thongBaoLich = `Bài học/đề kiểm tra sẽ mở vào lúc ${new Date(moLuc).toLocaleString("vi-VN")}.`;
  } else if (dongLuc && Number.isFinite(Date.parse(dongLuc)) && nowTime > Date.parse(dongLuc)) {
    biKhoaLich = true;
    thongBaoLich = `Bài học/đề kiểm tra đã đóng lúc ${new Date(dongLuc).toLocaleString("vi-VN")}.`;
  }
  if (lichMsgEl) {
    lichMsgEl.hidden = !thongBaoLich;
    lichMsgEl.textContent = thongBaoLich;
  }
  if (laTrangLamBai && biKhoaLich) {
    document.getElementById("noiDungBaiHoc").style.display = "block";
    const hopPinAn = document.getElementById("hopMaTruyCap");
    if (hopPinAn) hopPinAn.hidden = true;
    const khuVucWrap = document.getElementById("khuVucNoiDungLamBai");
    if (khuVucWrap) khuVucWrap.hidden = true;
    return;
  } else if (laTrangLamBai) {
    const khuVucWrap = document.getElementById("khuVucNoiDungLamBai");
    if (khuVucWrap) khuVucWrap.hidden = false;
  }

  const maTruyCap = String(bai[15] || "").trim();
  const pinDaLuu = layPinDaLuu(bai);
  const daNhapPinHopLe = !maTruyCap || (maTruyCap === "1" ? Boolean(pinDaLuu) : pinDaLuu === maTruyCap);
  if (laTrangLamBai && !daNhapPinHopLe) {
    document.getElementById("hienThiMonHocTag").textContent = bai[5] || "Chưa phân loại";
    if (document.getElementById("hienThiLopHocTag")) {
      document.getElementById("hienThiLopHocTag").textContent = bai[10] ? `Lớp ${bai[10]}` : "Chưa phân lớp";
    }
    document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
    document.getElementById("hienThiTieuDe").innerText = bai[1] || "Bài học";
    document.getElementById("hienThiGiaoVien").textContent = bai[6] ? `Giáo viên: ${bai[6]}` : "";
    hienThiHopPinBaiKiemTra("");
    return;
  }

  if (!String(bai[3] || "").trim() && bai[0] && !bai._dangTaiChiTiet) {
    bai._dangTaiChiTiet = true;
    hienThiSkeletonCauHoi();
    const trangThai = document.getElementById("trangThaiBaiHoc");
    if (trangThai) trangThai.textContent = "Đang tải nội dung câu hỏi...";
    const taiChiTiet = async () => {
      try {
        const postRes = await fetch(SCRIPT_URL, {
          method: "POST",
          body: JSON.stringify({
            action: "getStudentLessonDetail",
            id: String(bai[0]),
            pin: pinDaLuu
          })
        });
        const postJson = await postRes.json();
        if (postJson && !/Unknown action/i.test(String(postJson.error || ""))) {
          return { res: postJson, fromV28: true };
        }
      } catch (_) {}
      const getRes = await fetch(`${SCRIPT_URL}?action=getLessonDetail&id=${encodeURIComponent(String(bai[0]))}`, { cache: "no-store" });
      return { res: await getRes.json(), fromV28: false };
    };
    taiChiTiet()
      .then(({ res, fromV28 }) => {
        bai._dangTaiChiTiet = false;
        if (res && res.pinRequired) {
          try {
            sessionStorage.removeItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`);
          } catch (_) {}
          hienThiHopPinBaiKiemTra(res.error || "Vui lòng nhập mã truy cập.");
          return;
        }
        if (res && res.success && Array.isArray(res.lesson)) {
          res.lesson._fromServerV28 = Boolean(bai._fromServerV28 || fromV28);
          if (bai[21] && !res.lesson[21]) res.lesson[21] = bai[21];
          duLieuBaiHoc[idx] = res.lesson;
          hienThiBaiHoc();
          return;
        }
        if (lichMsgEl && res && res.error) {
          lichMsgEl.hidden = false;
          lichMsgEl.textContent = res.error;
        } else if (trangThai && res && res.error) {
          trangThai.textContent = res.error;
          trangThai.classList.add("error");
        }
      })
      .catch((err) => {
        bai._dangTaiChiTiet = false;
        console.error("Không tải được chi tiết bài học:", err);
      });
    return;
  }

  const cauHoi = layCauHoi(bai);
  if (!cauHoi || cauHoi.length === 0) {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    const khuVuc = document.getElementById("khuVucCauHoi");
    if (khuVuc) khuVuc.innerHTML = "";
    return;
  }

  document.getElementById("noiDungBaiHoc").style.display = "block";
  if (laTrangLamBai) document.body.classList.add("quiz-focus-active");
  tuDienThongTinHocSinh();
  const stickyTitle = document.getElementById("quizStickyLessonTitle");
  if (stickyTitle) {
    stickyTitle.textContent = bai[1] || "Bài kiểm tra";
    stickyTitle.hidden = false;
  }
  document.getElementById("hienThiMonHocTag").textContent = bai[5] || "Chưa phân loại";
  if (document.getElementById("hienThiLopHocTag")) {
    document.getElementById("hienThiLopHocTag").textContent = bai[10] ? `Lớp ${bai[10]}` : "Chưa phân lớp";
  }
  document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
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
  if (!laTrangLamBai) {
    document.getElementById("hienThiTomTat").innerHTML = lamSachHTML(bai[2]);
    renderMathTrong(document.getElementById("hienThiTomTat"));
    document.getElementById("btnLamBai").href = `lam-bai.html?bai=${encodeURIComponent(String(bai[0] || bai[1]))}`;
    return;
  }

  const quizMetaBar = document.getElementById("quizMetaBar");
  if (quizMetaBar) {
    const info = layThongTinNganBaiHoc(bai);
    quizMetaBar.innerHTML = [
      `<span>📝 ${cauHoi.length} câu hỏi</span>`,
      `<span>⏱️ ${info.thoiLuong > 0 ? `${info.thoiLuong} phút` : "Không giới hạn"}</span>`,
      info.coTuLuan ? `<span>🤖 Chấm tự luận AI theo barem</span>` : ""
    ].filter(Boolean).join("");
    quizMetaBar.hidden = false;
  }

  const hopPin = document.getElementById("hopMaTruyCap");
  const khuVucLamBai = document.getElementById("khuVucNoiDungLamBai");
  if (hopPin && khuVucLamBai) {
    hopPin.hidden = true;
    khuVucLamBai.hidden = false;
  }

  capNhatKhoaCheDoLamBai(bai, cauHoi);

  try {
    const shouldForceShuffle = forceReshuffleNextAttempt;
    forceReshuffleNextAttempt = false;
    cauTrucBaiLamHienTai = docHoacTaoCauTrucBaiLam(bai, cauHoi, shouldForceShuffle);
    // Hỗ trợ mở thẳng từ nút "🔄 Làm lại bài" (?retake=1) trên Trang chủ
    const urlRetake = new URLSearchParams(window.location.search).get("retake") === "1";
    if (urlRetake && !daXuLyAutoRetakeUrl && cauTrucBaiLamHienTai.submitted && !cauTrucBaiLamHienTai.resultToSave) {
      daXuLyAutoRetakeUrl = true;
      localStorage.removeItem(layKhoaTienDo(bai));
      localStorage.removeItem(layKhoaCauTrucBaiLam(bai));
      cauTrucBaiLamHienTai = docHoacTaoCauTrucBaiLam(bai, cauHoi, true);
    }
    cauHoiCamCo = new Set(
      Array.isArray(cauTrucBaiLamHienTai.flags)
        ? cauTrucBaiLamHienTai.flags.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < cauHoi.length)
        : []
    );
  } catch (error) {
    console.error("Không thể khởi tạo lượt làm bài:", error);
    thongBaoTienDo(error.message, true);
    document.getElementById("noiDungBaiHoc").style.display = "none";
    return;
  }
  const tienDo = docTienDoBaiHoc(bai, cauHoi);
  const dapAnLuu = tienDo || [];
  const khuVuc = document.getElementById("khuVucCauHoi");
  const nhanDapAn = ["A", "B", "C", "D"];
  const nhanY = ["a", "b", "c", "d"];
  khuVuc.innerHTML = "";

  const navStrip = document.getElementById("thanhDieuHuongCauHoi");
  const navHtml = cauTrucBaiLamHienTai.questionOrder.map((originalIndex, displayIndex) => (
    `<button type="button" class="q-nav-pill" data-question-index="${originalIndex}" onclick="cuonDenCauHoi(${originalIndex})">${displayIndex + 1}</button>`
  )).join("");
  if (navStrip) {
    navStrip.innerHTML = navHtml;
    navStrip.hidden = cauTrucBaiLamHienTai.questionOrder.length <= 1;
  }
  const floatPills = document.getElementById("quizFloatPills");
  if (floatPills) floatPills.innerHTML = navHtml;

  cauTrucBaiLamHienTai.questionOrder.forEach((originalIndex, displayIndex) => {
    const item = cauHoi[originalIndex];
    const optionOrder = cauTrucBaiLamHienTai.optionOrders[originalIndex];
    let html = `<div class="question-item" data-question-index="${originalIndex}"><div class="q-title" id="tieuDeCauHoi${originalIndex}"><div class="q-title-main"><span class="q-badge">Câu ${displayIndex + 1}</span> ${lamSachHTML(item.q)}</div><div class="q-title-actions"><button type="button" class="btn-tts-inline" onclick="docVanBanTrong('tieuDeCauHoi${originalIndex}', this)" title="Nghe đọc câu hỏi">🔊</button><button type="button" class="q-flag-btn" onclick="camCoCauHoi(${originalIndex})" aria-pressed="false" title="Đánh dấu câu cần xem lại">🚩 Xem lại</button></div></div>`;
    if (item.type === "essay") {
      const rubricHtml = Array.isArray(item.rubric) && item.rubric.length > 0
        ? `<details class="essay-rubric-preview" ${cheDoLamBaiHienTai === "practice" ? "" : "hidden"}>
            <summary>📋 Xem tiêu chí chấm điểm (${item.rubric.length} tiêu chí · tối đa ${layDiemToiDaCauHoi(item)} điểm)</summary>
            <ul class="essay-rubric-list">${item.rubric.map((c) => `<li><strong>${maHoaHTML(c.criterion)}</strong> (${c.maxPoints} điểm)${c.description ? `: ${maHoaHTML(c.description)}` : ""}</li>`).join("")}</ul>
          </details>`
        : "";
      html += `
        <div class="essay-question">
          ${rubricHtml}
          <label for="essayAnswer${originalIndex}">Câu trả lời của bạn:</label>
          <textarea id="essayAnswer${originalIndex}" name="q${originalIndex}" class="essay-answer" rows="7" maxlength="10000" oninput="capNhatTienDo()" placeholder="Nhập câu trả lời rõ ý theo từng tiêu chí (tối đa 10.000 ký tự)..."></textarea>
          <div class="essay-char-counter">0 từ · 0/10.000 ký tự</div>
        </div>
      `;
    } else if (item.type === "trueFalse") {
      html += '<div class="tf-question">';
      item.statements.forEach((statement, j) => {
        const answerSaved = Array.isArray(dapAnLuu[originalIndex]) ? dapAnLuu[originalIndex][j] : null;
        html += `
          <div class="tf-statement" role="group" aria-label="Ý ${nhanY[j]}">
            <div class="tf-statement-text"><strong>${nhanY[j]}.</strong> ${lamSachHTML(statement)}</div>
            <div class="tf-choice-row">
              <label class="option-label tf-choice">
                <input type="radio" name="q${originalIndex}_${j}" value="true" ${answerSaved === true ? "checked" : ""} onchange="capNhatTienDo()">
                <span>Đúng</span>
              </label>
              <label class="option-label tf-choice">
                <input type="radio" name="q${originalIndex}_${j}" value="false" ${answerSaved === false ? "checked" : ""} onchange="capNhatTienDo()">
                <span>Sai</span>
              </label>
            </div>
            <div class="question-feedback" id="phanHoiCau${originalIndex}_${j}" aria-live="polite"></div>
          </div>
        `;
      });
      html += "</div>";
    } else {
      html += '<div class="question-group" role="group">';
      optionOrder.forEach((originalOptionIndex, displayOptionIndex) => {
        const opt = item.opts[originalOptionIndex];
        html += `
          <label class="option-label">
            <input type="radio" name="q${originalIndex}" value="${originalOptionIndex}" ${dapAnLuu[originalIndex] !== null && Number(dapAnLuu[originalIndex]) === originalOptionIndex ? "checked" : ""} onchange="capNhatTienDo()">
            <span><strong>${nhanDapAn[displayOptionIndex]}.</strong> ${lamSachHTML(opt)}</span>
          </label>
        `;
      });
      html += `
        </div>
        <div class="question-feedback" id="phanHoiCau${originalIndex}" aria-live="polite"></div>
      `;
    }
    html += item.explanation
      ? `<div class="question-explanation" hidden><strong>Lời giải chi tiết:</strong> ${lamSachHTML(item.explanation)}</div>`
      : "";
    html += "</div>";
    khuVuc.innerHTML += html;
  });

  cauHoi.forEach((item, originalIndex) => {
    if (item.type !== "essay") return;
    const essayInput = document.getElementById(`essayAnswer${originalIndex}`);
    essayInput.value = typeof dapAnLuu[originalIndex] === "string" ? dapAnLuu[originalIndex] : "";
  });
  renderMathTrong(khuVuc);
  const coCauTuLuan = cauHoi.some((item) => item.type === "essay");
  const khuVucDongYAI = document.getElementById("aiEssayConsent");
  khuVucDongYAI.hidden = !coCauTuLuan;
  document.getElementById("dongYChamAI").checked = false;
  const maBai = encodeURIComponent(String(bai[0] || bai[1]));
  document.getElementById("linkOnTap").href = `index.html?bai=${maBai}`;
  document.getElementById("trangThaiChamAI").textContent = ESSAY_API_URL
    ? ""
    : "Chưa cấu hình backend chấm AI; bài có câu tự luận chưa thể nộp.";

  if (tienDo) {
    thongBaoTienDo(tienDo.some((dapAn) => (
      Array.isArray(dapAn)
        ? dapAn.some((answer) => answer !== null)
        : typeof dapAn === "string"
          ? dapAn.trim().length > 0
        : dapAn !== null && dapAn !== undefined
    ))
      ? "Đã khôi phục tiến độ trên thiết bị này."
      : "");
  }
  if (cauTrucBaiLamHienTai.submitted) {
    const savedResult = cauTrucBaiLamHienTai.result;
    daNopBai = true;
    ketQuaChoLuu = cauTrucBaiLamHienTai.resultToSave || null;
    if (savedResult && Array.isArray(savedResult.questionReview)) {
      apDungKetQuaChamLenGiaoDien(cauHoi, dapAnLuu, savedResult.questionReview);
      bai[3] = JSON.stringify(cauHoi);
    } else {
      khuVuc.querySelectorAll(".question-explanation, .essay-rubric-preview").forEach((el) => {
        el.hidden = false;
      });
    }
    capNhatKhoaCheDoLamBai(bai, cauHoi);
    khoaCacDapAnHocSinh();
    if (savedResult) {
      document.getElementById("hoTenHS").value = savedResult.hoTen;
      document.getElementById("lopHS").value = savedResult.lop;
      document.getElementById("ketQuaThongTin").textContent =
        `Hoàn thành bài làm cho ${savedResult.hoTen} (Lớp ${savedResult.lop})`;
      document.getElementById("ketQuaDiem").textContent = `Điểm số: ${savedResult.diemSo} / 10`;
      document.getElementById("ketQuaSoCau").textContent = savedResult.tomTatDiem || "";
      if (Array.isArray(savedResult.essayResults) && savedResult.essayResults.length > 0) {
        hienThiKetQuaTuLuan(savedResult.essayResults, cauTrucBaiLamHienTai.questionOrder);
      }
      document.getElementById("ketQuaThi").style.display = "block";
      if (ketQuaChoLuu) {
        hienThiTrangThaiLuuDiemTrongKetQua("pending", "Lượt này chưa lưu xong lên sổ giáo viên.", ketQuaChoLuu.clientSubmissionId);
      } else {
        hienThiTrangThaiLuuDiemTrongKetQua("saved");
      }
      danhSachCauVuaSai = tinhDanhSachCauVuaSai(cauHoi, dapAnLuu, savedResult.questionReview);
      hienThiTienBoTrongKetQua(bai, null);
    }
    capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
    capNhatBannerLamLai(bai);
    thongBaoTienDo(ketQuaChoLuu
      ? "Lượt này đã chấm xong nhưng chưa lưu được kết quả. Hãy thử lưu lại."
      : "Lượt này đã được nộp. Bấm “🔄 Làm lại lượt mới” nếu muốn ôn tập thêm.");
  } else {
    capNhatKhoaCheDoLamBai(bai, cauHoi);
    capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
    capNhatBannerLamLai(bai);
  }
  capNhatTienDo();
  capNhatGiaoDienCamCo();
  quizSingleIndex = 0;
  apDungCheDoHienThiCauHoi();
  capNhatViTriNutNoiQuizTheoFooter();
  batDauDongHoBaiLam();
}

function cuonDenCauHoi(originalIndex) {
  const pop = document.getElementById("quizFloatPopover");
  if (pop) pop.hidden = true;
  const visibleItems = Array.from(document.querySelectorAll("#khuVucCauHoi .question-item")).filter((el) => !el.hidden);
  if (quizDisplayMode === "single" && visibleItems.length > 0) {
    const pos = visibleItems.findIndex((item) => Number(item.dataset.questionIndex) === Number(originalIndex));
    if (pos >= 0) {
      quizSingleIndex = pos;
      apDungCheDoHienThiCauHoi();
    }
  }
  const el = document.querySelector(`.question-item[data-question-index="${originalIndex}"]`);
  if (el && !el.hidden) el.scrollIntoView({ behavior: "smooth", block: "center" });
}

function chuyenDoiBangNhayCauHoiMobile(forceOpen) {
  const pop = document.getElementById("quizFloatPopover");
  if (!pop) return;
  pop.hidden = typeof forceOpen === "boolean" ? !forceOpen : !pop.hidden;
  capNhatViTriNutNoiQuizTheoFooter();
}

function thucHienLamLaiTuModal() {
  const modal = document.getElementById("modalConfirmRetakeQuiz");
  if (modal) modal.hidden = true;
  lamLaiBai(true);
}

function lamLaiBai(boQuaXacNhan = false) {
  if (!document.getElementById("khuVucCauHoi")) return;
  const daNopHoanTat = daNopBai && !ketQuaChoLuu;
  if (!boQuaXacNhan && !daNopHoanTat) {
    const daChonDapAn = Boolean(
      document.querySelector('#khuVucCauHoi input[type="radio"]:checked')
      || Array.from(document.querySelectorAll("#khuVucCauHoi textarea")).some((ta) => ta.value.trim().length > 0)
    );
    if (ketQuaChoLuu || daChonDapAn) {
      const msgEl = document.getElementById("confirmRetakeMessage");
      if (msgEl) {
        msgEl.textContent = ketQuaChoLuu
          ? "Kết quả đã chấm nhưng chưa lưu lên hệ thống. Em có chắc muốn bỏ kết quả này và bắt đầu lượt làm mới không?"
          : "Em có chắc muốn xóa các đáp án đang chọn và bắt đầu lượt làm mới (đảo câu hỏi & đáp án) không?";
      }
      const modal = document.getElementById("modalConfirmRetakeQuiz");
      if (modal) {
        modal.hidden = false;
        return;
      }
    }
  }

  const idx = document.getElementById("chonBaiHoc").value;
  const baiHoc = duLieuBaiHoc[idx];
  try {
    if (baiHoc) {
      localStorage.removeItem(layKhoaTienDo(baiHoc));
      localStorage.removeItem(layKhoaCauTrucBaiLam(baiHoc));
    }
  } catch (error) {
    console.error("Không thể xóa lượt làm bài đã lưu:", error);
    thongBaoTienDo("Không thể xóa tiến độ trên thiết bị này; lượt hiện tại chưa được đặt lại.", true);
    return;
  }
  forceReshuffleNextAttempt = true;
  dangOLuyenCauVuaSai = false;
  danhSachCauVuaSai = [];
  hienThiBaiHoc();
  const topTarget = document.getElementById("khuVucCauHoi") || document.getElementById("noiDungBaiHoc");
  if (topTarget) topTarget.scrollIntoView({ behavior: "smooth", block: "start" });
  thongBaoTienDo("🔄 Đã bắt đầu lượt làm bài mới (đã đảo thứ tự câu hỏi & đáp án).");
}

function taoChiTietChamTuLuan(data, cauHoiTuLuan) {
  if (!data || data.success !== true || !Array.isArray(data.results) || data.results.length !== cauHoiTuLuan.length) {
    throw new Error(data && typeof data.error === "string" ? data.error : "Phản hồi chấm tự luận không hợp lệ");
  }
  return cauHoiTuLuan.map(({ index, question }) => {
    const result = data.results.find((item) => Number(item.questionIndex) === index);
    if (!result || !Array.isArray(result.criteria) || result.criteria.length !== question.rubric.length) {
      throw new Error("Thiếu kết quả chấm cho một tiêu chí trong barem");
    }
    let score = 0;
    const criteria = question.rubric.map((criterion, criterionIndex) => {
      const graded = result.criteria.find((item) => Number(item.criterionIndex) === criterionIndex);
      const maxPoints = Number(criterion.maxPoints);
      const points = graded && Number(graded.score);
      if (
        !graded
        || !Number.isFinite(points)
        || points < -0.001
        || points > maxPoints + 0.001
        || typeof graded.feedback !== "string"
      ) {
        throw new Error("Điểm AI trả về nằm ngoài barem hoặc thiếu nhận xét");
      }
      const normalizedPoints = Math.round(Math.min(maxPoints, Math.max(0, points)) * 100) / 100;
      score = Math.round((score + normalizedPoints) * 100) / 100;
      return {
        criterion: criterion.criterion,
        score: normalizedPoints,
        maxPoints,
        feedback: graded.feedback
      };
    });
    const maxPoints = question.rubric.reduce((sum, criterion) => sum + Number(criterion.maxPoints), 0);
    const questionPoints = layDiemToiDaCauHoi(question);
    if (
      !Number.isFinite(Number(result.score))
      || Math.abs(Number(result.score) - score) > 0.05
      || !Number.isFinite(Number(result.maxPoints))
      || Math.abs(Number(result.maxPoints) - maxPoints) > 0.05
    ) {
      throw new Error("Tổng điểm AI trả về không khớp điểm từng tiêu chí");
    }
    const strengths = Array.isArray(result.strengths)
      ? result.strengths.map((s) => String(s || "").trim()).filter(Boolean)
      : [];
    const improvements = Array.isArray(result.improvements)
      ? result.improvements.map((s) => String(s || "").trim()).filter(Boolean)
      : [];
    return {
      questionIndex: index,
      question: question.q,
      score,
      maxPoints,
      questionPoints,
      weightedScore: maxPoints > 0 ? (score / maxPoints) * questionPoints : 0,
      criteria,
      strengths,
      improvements,
      feedback: typeof result.feedback === "string" ? result.feedback : ""
    };
  });
}

function hienThiKetQuaTuLuan(ketQua, questionOrder) {
  const vungKetQua = document.getElementById("ketQuaTuLuan");
  vungKetQua.replaceChildren();
  const displayIndexByOriginal = new Map(
    questionOrder.map((originalIndex, displayIndex) => [originalIndex, displayIndex])
  );
  ketQua.forEach((item) => {
    const section = document.createElement("section");
    section.className = "essay-result essay-result-card";

    const ratio = item.questionPoints > 0 ? item.weightedScore / item.questionPoints : 0;
    const levelInfo = ratio >= 0.85
      ? { text: "Xuất sắc", cls: "is-excellent" }
      : ratio >= 0.65
        ? { text: "Khá tốt", cls: "is-good" }
        : ratio >= 0.45
          ? { text: "Đạt yêu cầu", cls: "is-average" }
          : { text: "Cần cố gắng", cls: "is-low" };

    const header = document.createElement("div");
    header.className = "essay-result-header";
    const heading = document.createElement("h4");
    const questionPoints = item.questionPoints.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
    const displayIndex = displayIndexByOriginal.get(item.questionIndex);
    heading.textContent = `🤖 Câu ${(displayIndex === undefined ? item.questionIndex : displayIndex) + 1} (Tự luận AI)`;

    const scoreWrap = document.createElement("div");
    scoreWrap.className = "essay-score-badges";
    const scoreBadge = document.createElement("span");
    scoreBadge.className = "essay-score-pill";
    scoreBadge.textContent = `${item.weightedScore.toFixed(2)} / ${questionPoints} điểm`;
    const levelBadge = document.createElement("span");
    levelBadge.className = `essay-level-pill ${levelInfo.cls}`;
    levelBadge.textContent = levelInfo.text;
    scoreWrap.append(scoreBadge, levelBadge);
    header.append(heading, scoreWrap);
    section.appendChild(header);

    const list = document.createElement("div");
    list.className = "essay-criteria-list";
    item.criteria.forEach((criterion) => {
      const pct = criterion.maxPoints > 0 ? Math.min(100, Math.round((criterion.score / criterion.maxPoints) * 100)) : 0;
      const row = document.createElement("div");
      row.className = "essay-criterion-item";
      const top = document.createElement("div");
      top.className = "essay-criterion-top";
      const nameEl = document.createElement("strong");
      nameEl.textContent = criterion.criterion;
      const ptsEl = document.createElement("span");
      ptsEl.className = "essay-criterion-pts";
      ptsEl.textContent = `${criterion.score} / ${criterion.maxPoints} đ`;
      top.append(nameEl, ptsEl);

      const bar = document.createElement("div");
      bar.className = "essay-criterion-bar";
      const fill = document.createElement("span");
      fill.style.width = `${pct}%`;
      bar.appendChild(fill);

      const fb = document.createElement("p");
      fb.className = "essay-criterion-feedback";
      fb.textContent = criterion.feedback;

      row.append(top, bar, fb);
      list.appendChild(row);
    });
    section.appendChild(list);

    if (Array.isArray(item.strengths) && item.strengths.length > 0) {
      const box = document.createElement("div");
      box.className = "essay-insight-box is-strength";
      const title = document.createElement("strong");
      title.textContent = "✅ Điểm làm tốt:";
      const ul = document.createElement("ul");
      item.strengths.forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        ul.appendChild(li);
      });
      box.append(title, ul);
      section.appendChild(box);
    }

    if (Array.isArray(item.improvements) && item.improvements.length > 0) {
      const box = document.createElement("div");
      box.className = "essay-insight-box is-improve";
      const title = document.createElement("strong");
      title.textContent = "💡 Gợi ý cải thiện:";
      const ul = document.createElement("ul");
      item.improvements.forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        ul.appendChild(li);
      });
      box.append(title, ul);
      section.appendChild(box);
    }

    if (item.feedback) {
      const feedback = document.createElement("div");
      feedback.className = "essay-overall-feedback";
      const label = document.createElement("strong");
      label.textContent = "Nhận xét chung của AI: ";
      const text = document.createElement("span");
      text.textContent = item.feedback;
      feedback.append(label, text);
      section.appendChild(feedback);
    }
    vungKetQua.appendChild(section);
  });
}

function apDungKetQuaChamLenGiaoDien(cauHoi, dapAnDaChon, questionReview) {
  let diemDat = 0;
  let soYDung = 0;
  let tongSoY = 0;
  cauHoi.forEach((item, i) => {
    const rev = Array.isArray(questionReview) ? questionReview[i] : null;
    if (rev) {
      if (rev.explanation && !item.explanation) item.explanation = rev.explanation;
      if (item.type === "essay" && Array.isArray(rev.rubric)) {
        item.rubric = rev.rubric;
      } else if (item.type === "trueFalse" && Array.isArray(rev.correct)) {
        item.answers = rev.correct;
      } else if ((item.type === "multiple" || !item.type) && rev.correct !== null && rev.correct !== undefined) {
        item.ans = Number(rev.correct);
      }
    }
    const cauHoiEl = document.querySelector(`.question-item[data-question-index="${i}"]`);
    if (cauHoiEl && item.explanation && !cauHoiEl.querySelector(".question-explanation")) {
      const expEl = document.createElement("div");
      expEl.className = "question-explanation";
      expEl.innerHTML = `<strong>Lời giải chi tiết:</strong> ${lamSachHTML(item.explanation)}`;
      cauHoiEl.appendChild(expEl);
    }
    if (item.type === "essay") {
      if (cauHoiEl) {
        const rubricBox = cauHoiEl.querySelector(".essay-rubric-preview");
        if (rubricBox && Array.isArray(item.rubric)) {
          const listEl = rubricBox.querySelector(".essay-rubric-list");
          if (listEl) {
            listEl.innerHTML = item.rubric.map((c) => (
              `<li><strong>${maHoaHTML(c.criterion)}</strong> (${c.maxPoints} điểm)${c.description ? `: ${maHoaHTML(c.description)}` : ""}</li>`
            )).join("");
          }
          rubricBox.hidden = false;
        }
        const explanation = cauHoiEl.querySelector(".question-explanation");
        if (explanation) explanation.hidden = false;
      }
      return;
    }
    if (item.type === "trueFalse") {
      const diemMoiY = layDiemToiDaCauHoi(item) / item.answers.length;
      item.answers.forEach((dapAnDung, statementIndex) => {
        const dungY = Array.isArray(dapAnDaChon[i]) && dapAnDaChon[i][statementIndex] === dapAnDung;
        if (dungY) {
          diemDat += diemMoiY;
          soYDung++;
        }
        tongSoY++;
        if (cauHoiEl) {
          cauHoiEl.querySelectorAll(`input[name="q${i}_${statementIndex}"]`).forEach((radio) => {
            const label = radio.closest(".option-label");
            if (radio.value === String(dapAnDung)) label.classList.add("answer-correct");
            if (radio.checked && !dungY) label.classList.add("answer-incorrect");
          });
          const phanHoi = cauHoiEl.querySelector(`#phanHoiCau${i}_${statementIndex}`);
          if (phanHoi) {
            phanHoi.textContent = dungY
              ? "Chính xác!"
              : `Chưa chính xác. Đáp án đúng: ${dapAnDung ? "Đúng" : "Sai"}.`;
            phanHoi.classList.toggle("incorrect", !dungY);
          }
        }
      });
      if (cauHoiEl) {
        const explanation = cauHoiEl.querySelector(".question-explanation");
        if (explanation) explanation.hidden = false;
      }
      return;
    }

    const dapAnDung = Number(item.ans);
    const dungCauNay = dapAnDaChon[i] === dapAnDung;
    if (dungCauNay) {
      diemDat += layDiemToiDaCauHoi(item);
      soYDung++;
    }
    tongSoY++;
    if (cauHoiEl) {
      cauHoiEl.querySelectorAll(".option-label").forEach((label) => {
        const luaChon = label.querySelector("input");
        if (Number(luaChon.value) === dapAnDung) label.classList.add("answer-correct");
        if (luaChon.checked && !dungCauNay) label.classList.add("answer-incorrect");
      });
      const phanHoi = cauHoiEl.querySelector(".question-feedback");
      if (phanHoi) {
        const correctDisplayIndex = cauTrucBaiLamHienTai.optionOrders[i].indexOf(dapAnDung);
        phanHoi.textContent = dungCauNay
          ? "Chính xác!"
          : `Chưa chính xác. Đáp án đúng: ${["A", "B", "C", "D"][correctDisplayIndex] || "không xác định"}.`;
        phanHoi.classList.toggle("incorrect", !dungCauNay);
      }
      const explanation = cauHoiEl.querySelector(".question-explanation");
      if (explanation) explanation.hidden = false;
    }
  });
  renderMathTrong(document.getElementById("khuVucCauHoi"));
  return { diemDat, soYDung, tongSoY };
}

const SUBMIT_RETRY_WINDOWS_MS = [
  [1200, 1300], // Lần gửi lại 1/3: 1.2s–2.5s
  [2500, 2000], // Lần gửi lại 2/3: 2.5s–4.5s
  [4500, 2500]  // Lần gửi lại 3/3: 4.5s–7.0s
];

function taoClientSubmissionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sub_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function layThoiGianLamBaiGiay() {
  if (!cauTrucBaiLamHienTai || !Number.isFinite(Number(cauTrucBaiLamHienTai.startedAt))) {
    return 0;
  }
  const sec = Math.round((Date.now() - Number(cauTrucBaiLamHienTai.startedAt)) / 1000);
  return Math.max(0, Math.min(28800, sec));
}

function layHoacTaoPendingSubmissionId(bai) {
  if (cauTrucBaiLamHienTai && typeof cauTrucBaiLamHienTai.pendingSubmissionId === "string" && cauTrucBaiLamHienTai.pendingSubmissionId.trim()) {
    return cauTrucBaiLamHienTai.pendingSubmissionId.trim();
  }
  const newId = taoClientSubmissionId();
  if (cauTrucBaiLamHienTai) {
    cauTrucBaiLamHienTai.pendingSubmissionId = newId;
    if (bai) luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
  }
  return newId;
}

function docDanhSachBaiChoGui() {
  try {
    const raw = localStorage.getItem(KHOA_BAI_NOP_CHO_GUI);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function luuBaiChoGui(payloadObj) {
  if (!payloadObj || !payloadObj.clientSubmissionId) return;
  try {
    const list = docDanhSachBaiChoGui().filter((item) => item && item.clientSubmissionId !== payloadObj.clientSubmissionId);
    list.push({ ...payloadObj, savedAt: Date.now() });
    localStorage.setItem(KHOA_BAI_NOP_CHO_GUI, JSON.stringify(list.slice(-10)));
  } catch (_) {}
}

function xoaBaiChoGui(clientSubmissionId) {
  if (!clientSubmissionId) return;
  try {
    const list = docDanhSachBaiChoGui().filter((item) => item && item.clientSubmissionId !== clientSubmissionId);
    localStorage.setItem(KHOA_BAI_NOP_CHO_GUI, JSON.stringify(list));
  } catch (_) {}
}

function phatTinHieuBangVang(bai, hoTen, lop, diem) {
  const payload = {
    ts: Date.now(),
    maBaiHoc: String((bai && bai[0]) || ""),
    hoTen: String(hoTen || ""),
    lop: String(lop || ""),
    diem: Number(diem)
  };
  try {
    localStorage.setItem(KHOA_HONOR_ROLL_PING, JSON.stringify(payload));
  } catch (_) {}
  try {
    if (typeof BroadcastChannel === "function") {
      const ch = new BroadcastChannel(HONOR_ROLL_CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    }
  } catch (_) {}
}

function hienThiTrangThaiLuuDiemTrongKetQua(mode, detailText = "", clientSubmissionId = "") {
  const box = document.getElementById("ketQuaSaveStatus");
  if (!box) return;
  if (mode === "saved") {
    box.className = "result-save-status is-saved";
    box.innerHTML = `<span>✅ Đã lưu điểm lên hệ thống giáo viên</span>`;
    box.hidden = false;
    return;
  }
  if (mode === "pending") {
    const safeId = maHoaHTML(String(clientSubmissionId || ""));
    const safeDetail = maHoaHTML(String(detailText || "Mạng đang chập chờn, bài đã được giữ tạm trên máy này."));
    box.className = "result-save-status is-pending";
    box.innerHTML = `
      <div class="result-save-status-msg">⚠️ <strong>Chưa gửi được điểm lên sổ giáo viên:</strong> ${safeDetail}</div>
      <button type="button" class="btn-primary btn-sm" onclick="thuGuiLaiBaiCho('${safeId}')">🔄 Gửi lại điểm lên sổ giáo viên</button>
    `;
    box.hidden = false;
    return;
  }
  box.hidden = true;
  box.className = "result-save-status";
  box.innerHTML = "";
}

async function choThuLaiNopBai(retryIndex, prefixText = "Lớp đang nộp bài đông") {
  const maxRetries = SUBMIT_RETRY_WINDOWS_MS.length;
  const [baseMs, jitterMs] = SUBMIT_RETRY_WINDOWS_MS[Math.min(retryIndex, maxRetries - 1)];
  thongBaoTienDo(`${prefixText}, tự động gửi lại lần ${retryIndex + 1}/${maxRetries}...`);
  await choTreNgauNhien(baseMs, jitterMs);
}

async function guiPayloadSubmitQuiz(payloadObj, coTuLuan = false) {
  const bodyStr = JSON.stringify({ action: "submitQuiz", ...payloadObj });
  const maxRetries = SUBMIT_RETRY_WINDOWS_MS.length;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timeoutMs = coTuLuan ? 60000 : 30000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetch(SCRIPT_URL, {
        method: "POST",
        body: bodyStr,
        signal: controller.signal
      });
    } catch (fetchErr) {
      clearTimeout(timeoutId);
      const isTimeout = Boolean(fetchErr && fetchErr.name === "AbortError");
      const isRetryableNetwork = fetchErr instanceof TypeError || isTimeout || laLoiTamThoiMayChu(0, fetchErr && fetchErr.message);
      if (attempt < maxRetries && isRetryableNetwork) {
        await choThuLaiNopBai(
          attempt,
          isTimeout ? "Phản hồi chậm do lớp nộp bài đông" : "Lớp đang nộp bài đông"
        );
        continue;
      }
      if (isTimeout) {
        throw new Error(coTuLuan
          ? "Quá thời gian chờ chấm tự luận. Hãy bấm gửi lại."
          : "Quá thời gian kết nối máy chủ. Hãy bấm gửi lại.");
      }
      throw fetchErr;
    } finally {
      clearTimeout(timeoutId);
    }

    const rawText = await response.text();
    if (!response.ok) {
      if (laLoiTamThoiMayChu(response.status, rawText) && attempt < maxRetries) {
        await choThuLaiNopBai(attempt);
        continue;
      }
      throw new Error(`HTTP ${response.status}`);
    }
    let serverData;
    try {
      serverData = JSON.parse(rawText);
    } catch (_) {
      if (laLoiTamThoiMayChu(0, rawText) && attempt < maxRetries) {
        await choThuLaiNopBai(attempt);
        continue;
      }
      throw new Error(rawText.replace(/^Error:\s*/, "") || "Máy chủ trả về phản hồi không hợp lệ.");
    }
    if (
      serverData
      && serverData.success === false
      && typeof serverData.error === "string"
      && laLoiTamThoiMayChu(0, serverData.error)
      && attempt < maxRetries
    ) {
      await choThuLaiNopBai(attempt);
      continue;
    }
    if (!serverData || serverData.success !== true) {
      throw new Error((serverData && serverData.error) || "Không thể chấm hoặc lưu bài làm.");
    }
    return serverData;
  }
  throw new Error("Không thể gửi bài làm sau nhiều lần thử.");
}

async function luuKetQuaLamBai(ketQua) {
  const clientSubmissionId = ketQua.clientSubmissionId || taoClientSubmissionId();
  ketQua.clientSubmissionId = clientSubmissionId;
  const elapsedSec = ketQua.elapsedSec !== undefined ? Number(ketQua.elapsedSec) : layThoiGianLamBaiGiay();
  const payloadObj = {
    action: "submitQuiz",
    ...ketQua,
    clientSubmissionId,
    elapsedSec
  };
  return guiPayloadSubmitQuiz(payloadObj, false);
}

let dangDongBoBaiCho = false;
async function thuGuiLaiBaiCho(clientSubmissionId = "") {
  if (dangDongBoBaiCho) return false;
  const list = docDanhSachBaiChoGui();
  if (list.length === 0) return false;
  const targets = clientSubmissionId
    ? list.filter((item) => item && item.clientSubmissionId === clientSubmissionId)
    : list;
  if (targets.length === 0) return false;

  dangDongBoBaiCho = true;
  let anySaved = false;
  try {
    for (let i = 0; i < targets.length; i += 1) {
      const item = targets[i];
      if (!item || !item.clientSubmissionId) continue;
      try {
        const res = await guiPayloadSubmitQuiz(item, Boolean(item.consent));
        xoaBaiChoGui(item.clientSubmissionId);
        anySaved = true;
        if (cauTrucBaiLamHienTai && cauTrucBaiLamHienTai.pendingSubmissionId === item.clientSubmissionId) {
          ketQuaChoLuu = null;
          cauTrucBaiLamHienTai.resultToSave = null;
          const idx = document.getElementById("chonBaiHoc")?.value;
          const bai = idx !== undefined && idx !== "" ? duLieuBaiHoc[idx] : null;
          if (bai) luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
        }
        phatTinHieuBangVang(
          [item.maBaiHoc || "", item.baiHoc || ""],
          item.hoTen,
          item.lop,
          res && res.diemSo !== undefined ? res.diemSo : item.diemSo
        );
        if (document.body.dataset.page === "quiz") {
          hienThiTrangThaiLuuDiemTrongKetQua("saved");
          thongBaoTienDo("✅ Đã gửi lại và lưu điểm lên hệ thống giáo viên.");
          const idx = document.getElementById("chonBaiHoc")?.value;
          const bai = idx !== undefined && idx !== "" ? duLieuBaiHoc[idx] : null;
          const cauHoi = bai ? layCauHoi(bai) : null;
          capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
          capNhatBannerLamLai(bai);
        }
      } catch (err) {
        if (clientSubmissionId) {
          hienThiTrangThaiLuuDiemTrongKetQua("pending", err && err.message ? err.message : "Lỗi kết nối", item.clientSubmissionId);
          thongBaoTienDo(`Chưa gửi lại được điểm: ${err && err.message ? err.message : "Lỗi mạng"}`, true);
        }
      }
    }
  } finally {
    dangDongBoBaiCho = false;
  }
  return anySaved;
}

function moModalXacNhanNopBai() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  if (idx === "" || !duLieuBaiHoc[idx]) return;
  const bai = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(bai);
  if (!cauHoi || cauHoi.length === 0) return;

  const modal = document.getElementById("modalConfirmSubmitQuiz");
  if (!modal) {
    nopBai(false, true);
    return;
  }

  const order = (cauTrucBaiLamHienTai && Array.isArray(cauTrucBaiLamHienTai.questionOrder))
    ? cauTrucBaiLamHienTai.questionOrder
    : cauHoi.map((_, i) => i);
  const dapAn = cauHoi.map((item, i) => layDapAnHocSinh(item, i));
  let answered = 0;
  const unanswered = [];
  const flagged = [];
  order.forEach((origIdx, dispIdx) => {
    if (daTraLoiCauHoi(cauHoi[origIdx], dapAn[origIdx])) answered += 1;
    else unanswered.push({ origIdx, num: dispIdx + 1 });
    if (cauHoiCamCo.has(origIdx)) flagged.push({ origIdx, num: dispIdx + 1 });
  });

  const summaryEl = document.getElementById("confirmSubmitSummary");
  if (summaryEl) {
    summaryEl.innerHTML = `<p>Em đã hoàn thành <strong>${answered}/${cauHoi.length}</strong> câu hỏi${flagged.length ? ` · 🚩 <strong>${flagged.length}</strong> câu cắm cờ xem lại` : ""}.</p>`;
  }

  const oHoTen = document.getElementById("hoTenHS");
  const oLop = document.getElementById("lopHS");
  const missingWrap = document.getElementById("confirmSubmitMissingInfo");
  const cTen = document.getElementById("confirmHoTenHS");
  const cLop = document.getElementById("confirmLopHS");
  const missingInfo = !oHoTen?.value.trim() || !oLop?.value.trim();
  if (missingWrap) missingWrap.hidden = !missingInfo;
  if (cTen) cTen.value = oHoTen?.value || "";
  if (cLop) cLop.value = oLop?.value || "";

  const coTuLuan = cauHoi.some((q, i) => q.type === "essay" && typeof dapAn[i] === "string" && dapAn[i].trim().length > 0);
  const essayWarn = document.getElementById("confirmSubmitEssayNotice");
  const mainAiChk = document.getElementById("dongYChamAI");
  const confirmAiChk = document.getElementById("confirmDongYChamAI");
  const needAiCheck = coTuLuan && !(mainAiChk && mainAiChk.checked);
  if (essayWarn) essayWarn.hidden = !needAiCheck;
  if (confirmAiChk) confirmAiChk.checked = Boolean(mainAiChk && mainAiChk.checked);

  const listsEl = document.getElementById("confirmSubmitLists");
  if (listsEl) {
    const parts = [];
    if (unanswered.length) {
      parts.push(`<div><strong>Câu chưa làm (${unanswered.length}):</strong><div class="confirm-pill-row">${unanswered.map((u) => `<button type="button" class="q-nav-pill" onclick="dongModal('modalConfirmSubmitQuiz'); cuonDenCauHoi(${u.origIdx})">${u.num}</button>`).join("")}</div></div>`);
    }
    if (flagged.length) {
      parts.push(`<div><strong>Câu đang cắm cờ 🚩 (${flagged.length}):</strong><div class="confirm-pill-row">${flagged.map((f) => `<button type="button" class="q-nav-pill is-flagged" onclick="dongModal('modalConfirmSubmitQuiz'); cuonDenCauHoi(${f.origIdx})">${f.num}</button>`).join("")}</div></div>`);
    }
    listsEl.innerHTML = parts.join("");
  }

  const errEl = document.getElementById("confirmSubmitError");
  if (errEl) {
    errEl.hidden = true;
    errEl.textContent = "";
  }
  modal.hidden = false;
}

function xacNhanNopBaiTuModal() {
  const missingWrap = document.getElementById("confirmSubmitMissingInfo");
  const errEl = document.getElementById("confirmSubmitError");
  const oHoTen = document.getElementById("hoTenHS");
  const oLop = document.getElementById("lopHS");
  if (missingWrap && !missingWrap.hidden) {
    const cTen = (document.getElementById("confirmHoTenHS")?.value || "").trim();
    const cLop = (document.getElementById("confirmLopHS")?.value || "").trim();
    if (oHoTen && cTen) oHoTen.value = cTen;
    if (oLop && cLop) oLop.value = cLop;
    luuNhanhThongTinHocSinh();
  }
  const hoTen = (oHoTen?.value || "").trim();
  const lop = (oLop?.value || "").trim();
  if (!hoTen || !lop) {
    if (missingWrap) missingWrap.hidden = false;
    if (errEl) {
      errEl.hidden = false;
      errEl.textContent = "Vui lòng nhập đầy đủ Họ tên và Lớp trước khi nộp bài.";
    }
    return;
  }

  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = idx !== undefined && idx !== "" ? duLieuBaiHoc[idx] : null;
  const cauHoi = bai ? layCauHoi(bai) : null;
  if (Array.isArray(cauHoi) && cauHoi.length > 0) {
    const dapAn = cauHoi.map((item, i) => layDapAnHocSinh(item, i));
    const unanswered = dapAn.filter((ans, i) => !daTraLoiCauHoi(cauHoi[i], ans));
    if (unanswered.length > 0) {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = `Em còn ${unanswered.length} câu chưa làm. Hãy bấm vào số câu màu trắng bên trên để làm nốt trước khi nộp.`;
      }
      return;
    }
    const coTuLuan = cauHoi.some((q, i) => q.type === "essay" && typeof dapAn[i] === "string" && dapAn[i].trim().length > 0);
    const mainAiChk = document.getElementById("dongYChamAI");
    if (coTuLuan && !(mainAiChk && mainAiChk.checked)) {
      const essayWarn = document.getElementById("confirmSubmitEssayNotice");
      if (essayWarn) essayWarn.hidden = false;
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = "Vui lòng tích đồng ý chấm điểm tự luận bằng AI.";
      }
      return;
    }
  }

  if (errEl) {
    errEl.hidden = true;
    errEl.textContent = "";
  }
  dongModal("modalConfirmSubmitQuiz");
  nopBai(false, true);
}

async function nopBai(tuDong = daHetGioBaiLam, boQuaModal = false) {
  if (dangNopBai || (daNopBai && !ketQuaChoLuu)) return;
  if (!tuDong && !ketQuaChoLuu && !boQuaModal && document.body.dataset.page === "quiz") {
    moModalXacNhanNopBai();
    return;
  }
  if (ketQuaChoLuu) {
    const nutNopBai = document.querySelector(".quiz-actions .btn-primary");
    dangNopBai = true;
    if (nutNopBai) {
      nutNopBai.disabled = true;
      nutNopBai.textContent = "Đang lưu lại kết quả...";
    }
    thongBaoTienDo("Đang thử lưu lại kết quả đã chấm...");
    try {
      const retryData = await luuKetQuaLamBai(ketQuaChoLuu);
      const savedItem = ketQuaChoLuu;
      xoaBaiChoGui(savedItem.clientSubmissionId);
      ketQuaChoLuu = null;
      const idx = document.getElementById("chonBaiHoc")?.value;
      const bai = idx !== undefined && duLieuBaiHoc[idx] ? duLieuBaiHoc[idx] : null;
      if (cauTrucBaiLamHienTai) {
        cauTrucBaiLamHienTai.resultToSave = null;
        if (bai) luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
      }
      hienThiTrangThaiLuuDiemTrongKetQua("saved");
      phatTinHieuBangVang(
        bai || [savedItem.maBaiHoc || "", savedItem.baiHoc || ""],
        savedItem.hoTen,
        savedItem.lop,
        retryData && retryData.diemSo !== undefined ? retryData.diemSo : savedItem.diemSo
      );
      thongBaoTienDo("Kết quả đã được lưu lên hệ thống.");
    } catch (error) {
      luuBaiChoGui(ketQuaChoLuu);
      hienThiTrangThaiLuuDiemTrongKetQua("pending", error.message, ketQuaChoLuu.clientSubmissionId);
      console.error("Không thể lưu lại kết quả bài làm:", error);
      thongBaoTienDo(`Kết quả đã chấm nhưng chưa lưu được. Hãy thử lại: ${error.message}`, true);
    } finally {
      dangNopBai = false;
      if (nutNopBai) {
        nutNopBai.disabled = !ketQuaChoLuu;
        nutNopBai.textContent = ketQuaChoLuu ? "Thử lưu kết quả lại" : "Đã nộp bài";
      }
      const idxNow = document.getElementById("chonBaiHoc")?.value;
      const baiNow = idxNow !== undefined ? duLieuBaiHoc[idxNow] : null;
      const chNow = baiNow ? layCauHoi(baiNow) : null;
      capNhatNutLamLaiMobileVaKetQua(baiNow, chNow);
      capNhatBannerLamLai(baiNow);
    }
    return;
  }

  const oHoTen = document.getElementById("hoTenHS");
  const oLop = document.getElementById("lopHS");
  const hoTen = oHoTen.value.trim();
  const lop = oLop.value.trim();
  const idx = document.getElementById("chonBaiHoc").value;
  if (!hoTen) {
    if (tuDong) {
      hienThiNutGuiBaiHetGio(true);
      thongBaoTienDo("Đã hết giờ. Hãy nhập họ tên rồi bấm “📤 Gửi bài đã làm ngay”.", true);
      return;
    }
    alert("Vui lòng nhập Họ tên!");
    oHoTen.focus();
    return;
  }
  if (!lop) {
    if (tuDong) {
      hienThiNutGuiBaiHetGio(true);
      thongBaoTienDo("Đã hết giờ. Hãy nhập lớp rồi bấm “📤 Gửi bài đã làm ngay”.", true);
      return;
    }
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

  const dapAnDaChon = cauHoi.map((item, i) => layDapAnHocSinh(item, i));
  const cauChuaTraLoi = dapAnDaChon.findIndex((dapAn, i) => !daTraLoiCauHoi(cauHoi[i], dapAn));
  if (!tuDong && cauChuaTraLoi >= 0) {
    const soCauChuaTraLoi = dapAnDaChon.filter((dapAn, i) => !daTraLoiCauHoi(cauHoi[i], dapAn)).length;
    alert(`Vui lòng trả lời đủ câu hỏi. Bạn còn ${soCauChuaTraLoi} câu chưa hoàn thành.`);
    cuonDenCauHoi(cauChuaTraLoi);
    const cauHoiChuaTraLoi = cauHoi[cauChuaTraLoi];
    const dapAnChuaTraLoi = dapAnDaChon[cauChuaTraLoi];
    const oCanTraLoi = cauHoiChuaTraLoi.type === "trueFalse"
      ? dapAnChuaTraLoi.findIndex((answer) => answer === null)
      : -1;
    const selector = cauHoiChuaTraLoi.type === "trueFalse"
      ? `input[name="q${cauChuaTraLoi}_${oCanTraLoi}"]`
      : cauHoiChuaTraLoi.type === "essay"
        ? `textarea[name="q${cauChuaTraLoi}"]`
        : `input[name="q${cauChuaTraLoi}"]`;
    const targetInput = document.querySelector(selector);
    if (targetInput) targetInput.focus();
    return;
  }

  const cauHoiTuLuan = cauHoi
    .map((question, index) => ({ question, index }))
    .filter(({ question, index }) => (
      question.type === "essay"
      && typeof dapAnDaChon[index] === "string"
      && dapAnDaChon[index].trim().length > 0
    ));
  if (cauHoiTuLuan.length > 0) {
    if (!ESSAY_API_URL) {
      thongBaoTienDo("Backend chấm tự luận chưa được cấu hình.", true);
      return;
    }
    const dongYChamAI = document.getElementById("dongYChamAI");
    if (!dongYChamAI.checked) {
      if (tuDong) {
        hienThiNutGuiBaiHetGio(true);
        thongBaoTienDo("Đã hết giờ. Hãy tích đồng ý chấm AI rồi bấm “📤 Gửi bài đã làm ngay”.", true);
        dongYChamAI.focus();
        return;
      }
      alert("Bạn cần đồng ý gửi bài tự luận đến AI để tiếp tục nộp bài.");
      dongYChamAI.focus();
      return;
    }
  }
  hienThiNutGuiBaiHetGio(false);

  const nutNopBai = document.querySelector(".quiz-actions .btn-primary");
  dangNopBai = true;
  if (nutNopBai) {
    nutNopBai.disabled = true;
    nutNopBai.textContent = cauHoiTuLuan.length ? "Đang chấm bài..." : "Đang nộp & chấm điểm...";
  }
  thongBaoTienDo(cauHoiTuLuan.length ? "AI đang chấm theo barem; vui lòng chờ." : "");

  try {
    const dungServerCham = Boolean(bai[0]) || Boolean(bai._fromServerV28) || !coDuLieuDapAn(cauHoi);
    if (dungServerCham) {
      const clientSubmissionId = layHoacTaoPendingSubmissionId(bai);
      const elapsedSec = layThoiGianLamBaiGiay();
      const serverPayloadObj = {
        action: "submitQuiz",
        clientSubmissionId,
        maBaiHoc: String(bai[0] || ""),
        baiHoc: bai[1],
        pin: layPinDaLuu(bai),
        hoTen,
        lop,
        answers: dapAnDaChon,
        elapsedSec,
        consent: Boolean(document.getElementById("dongYChamAI")?.checked)
      };
      let serverData = null;
      try {
        serverData = await guiPayloadSubmitQuiz(serverPayloadObj, cauHoiTuLuan.length > 0);
      } catch (sendErr) {
        luuBaiChoGui(serverPayloadObj);
        const ketQuaBox = document.getElementById("ketQuaThi");
        if (ketQuaBox) {
          ketQuaBox.style.display = "block";
          hienThiTrangThaiLuuDiemTrongKetQua("pending", sendErr && sendErr.message ? sendErr.message : "Lỗi mạng", clientSubmissionId);
          ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        throw sendErr;
      }

      xoaBaiChoGui(clientSubmissionId);
      const ketQuaTuLuan = Array.isArray(serverData.essayResults) ? serverData.essayResults : [];
      const soYDung = Number(serverData.soYDung || 0);
      const tongSoY = Number(serverData.tongSoY || 0);
      const diem = Number(serverData.diemSo).toFixed(2);
      apDungKetQuaChamLenGiaoDien(cauHoi, dapAnDaChon, serverData.questionReview);
      bai[3] = JSON.stringify(cauHoi);
      if (ketQuaTuLuan.length > 0) {
        hienThiKetQuaTuLuan(ketQuaTuLuan, cauTrucBaiLamHienTai.questionOrder);
      }

      daNopBai = true;
      if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
      boDemGioBaiLam = null;
      const timer = document.getElementById("quizTimer");
      if (timer) timer.hidden = true;
      const ketQuaBox = document.getElementById("ketQuaThi");
      document.getElementById("ketQuaThongTin").textContent = `Hoàn thành bài làm cho ${hoTen} (Lớp ${lop})`;
      document.getElementById("ketQuaDiem").textContent = `Điểm số: ${diem} / 10`;
      const tomTatDiem = [];
      if (tongSoY > 0) tomTatDiem.push(`Số câu/ý trắc nghiệm đúng: ${soYDung}/${tongSoY}`);
      if (ketQuaTuLuan.length > 0) tomTatDiem.push(`Đã chấm ${ketQuaTuLuan.length} câu tự luận`);
      const tomTatDiemText = tomTatDiem.join("; ");
      document.getElementById("ketQuaSoCau").textContent = tomTatDiemText;
      hienThiTrangThaiLuuDiemTrongKetQua("saved");
      ketQuaBox.style.display = "block";
      khoaCacDapAnHocSinh();
      capNhatKhoaCheDoLamBai(bai, cauHoi);
      ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

      luuCauLamSaiVaoSoTay(bai, cauHoi, dapAnDaChon);
      const infoTienDo = luuTienDoOnTap(bai, Number(diem));
      danhSachCauVuaSai = tinhDanhSachCauVuaSai(cauHoi, dapAnDaChon, serverData.questionReview);
      hienThiTienBoTrongKetQua(bai, infoTienDo);
      phatTinHieuBangVang(bai, hoTen, lop, diem);
      if (typeof congThuongHocTap === "function") {
        const diemNum = Number(diem);
        congThuongHocTap({
          xp: diemNum >= 8 ? 50 : 30,
          stars: diemNum >= 9 ? 1 : 0,
          reason: "Hoàn thành bài ôn tập",
          fromQuizScore: diemNum
        });
        if (infoTienDo && infoTienDo.isNewRecord) {
          congThuongHocTap({ xp: 20, reason: "🏆 Phá kỷ lục cá nhân!" });
        }
      }
      ganNutAiGiaiThichCauSai(cauHoi, dapAnDaChon);

      ketQuaChoLuu = null;
      cauTrucBaiLamHienTai.submitted = true;
      cauTrucBaiLamHienTai.result = {
        hoTen,
        lop,
        diemSo: diem,
        tomTatDiem: tomTatDiemText,
        essayResults: ketQuaTuLuan,
        questionReview: Array.isArray(serverData.questionReview) ? serverData.questionReview : null
      };
      cauTrucBaiLamHienTai.resultToSave = null;
      luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
      capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
      capNhatBannerLamLai(bai);
      thongBaoTienDo("Bài làm đã được chấm và lưu kết quả lên hệ thống.");
      return;
    }

    const { diemDat: diemTracNghiem, soYDung, tongSoY } = apDungKetQuaChamLenGiaoDien(cauHoi, dapAnDaChon, null);
    let diemDat = diemTracNghiem;

    let ketQuaTuLuan = [];
    if (cauHoiTuLuan.length > 0) {
      const submissionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const essayPayload = JSON.stringify({
        action: "gradeEssays",
        submissionId,
        studentName: hoTen,
        studentClass: lop,
        lessonTitle: bai[1],
        consent: document.getElementById("dongYChamAI").checked,
        essays: cauHoiTuLuan.map(({ question, index }) => ({
          questionIndex: index,
          question: question.q,
          answer: dapAnDaChon[index],
          guide: question.explanation || "",
          rubric: question.rubric
        }))
      });
      let data = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);
        let response;
        try {
          response = await fetch(ESSAY_API_URL, {
            method: "POST",
            body: essayPayload,
            signal: controller.signal
          });
        } catch (fetchErr) {
          clearTimeout(timeoutId);
          if (fetchErr && fetchErr.name === "AbortError") {
            throw new Error("Quá thời gian chờ chấm tự luận (45 giây). Hãy bấm nộp lại để thử lại.");
          }
          throw fetchErr;
        } finally {
          clearTimeout(timeoutId);
        }
        const rawText = await response.text();
        if (!response.ok) {
          if ((response.status === 503 || response.status === 429) && attempt === 0) {
            thongBaoTienDo("Máy chủ chấm AI đang bận, hệ thống đang tự thử lại...");
            await new Promise((resolve) => setTimeout(resolve, 1500));
            continue;
          }
          throw new Error(`HTTP ${response.status}`);
        }
        try {
          data = JSON.parse(rawText);
        } catch (_) {
          throw new Error("Máy chủ chấm AI trả về phản hồi không hợp lệ; hãy kiểm tra Apps Script và thử lại.");
        }
        if (
          data
          && data.success === false
          && typeof data.error === "string"
          && /(?:503|429|quá tải)/i.test(data.error)
          && attempt === 0
        ) {
          thongBaoTienDo("Dịch vụ AI đang bận, hệ thống đang tự thử lại...");
          await new Promise((resolve) => setTimeout(resolve, 1500));
          continue;
        }
        break;
      }
      ketQuaTuLuan = taoChiTietChamTuLuan(data, cauHoiTuLuan);
      diemDat += ketQuaTuLuan.reduce((sum, result) => sum + result.weightedScore, 0);
      hienThiKetQuaTuLuan(ketQuaTuLuan, cauTrucBaiLamHienTai.questionOrder);
    }

    const tongDiemToiDa = cauHoi.reduce((sum, item) => sum + layDiemToiDaCauHoi(item), 0);
    const diem = ((diemDat / tongDiemToiDa) * 10).toFixed(2);
    daNopBai = true;
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    const timer = document.getElementById("quizTimer");
    if (timer) timer.hidden = true;
    const ketQuaBox = document.getElementById("ketQuaThi");
    document.getElementById("ketQuaThongTin").textContent = `Hoàn thành bài làm cho ${hoTen} (Lớp ${lop})`;
    document.getElementById("ketQuaDiem").textContent = `Điểm số: ${diem} / 10`;
    const tomTatDiem = [];
    if (tongSoY > 0) tomTatDiem.push(`Số câu/ý trắc nghiệm đúng: ${soYDung}/${tongSoY}`);
    if (ketQuaTuLuan.length > 0) tomTatDiem.push(`Đã chấm ${ketQuaTuLuan.length} câu tự luận`);
    const tomTatDiemText = tomTatDiem.join("; ");
    document.getElementById("ketQuaSoCau").textContent = tomTatDiemText;
    ketQuaBox.style.display = "block";
    khoaCacDapAnHocSinh();
    capNhatKhoaCheDoLamBai(bai, cauHoi);
    ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    luuCauLamSaiVaoSoTay(bai, cauHoi, dapAnDaChon);
    const infoTienDoClient = luuTienDoOnTap(bai, Number(diem));
    danhSachCauVuaSai = tinhDanhSachCauVuaSai(cauHoi, dapAnDaChon, null);
    hienThiTienBoTrongKetQua(bai, infoTienDoClient);
    if (typeof congThuongHocTap === "function") {
      const diemNum = Number(diem);
      congThuongHocTap({
        xp: diemNum >= 8 ? 50 : 30,
        stars: diemNum >= 9 ? 1 : 0,
        reason: "Hoàn thành bài ôn tập",
        fromQuizScore: diemNum
      });
      if (infoTienDoClient && infoTienDoClient.isNewRecord) {
        congThuongHocTap({ xp: 20, reason: "🏆 Phá kỷ lục cá nhân!" });
      }
    }
    ganNutAiGiaiThichCauSai(cauHoi, dapAnDaChon);
    const essayResultByIdx = new Map(ketQuaTuLuan.map((r) => [r.questionIndex, r]));
    const chiTietBaiLam = cauHoi.map((q, qIdx) => {
      const essayRes = essayResultByIdx.get(qIdx);
      return {
        q: q.q,
        type: q.type || "multiple",
        answer: dapAnDaChon[qIdx],
        correct: q.type === "multiple" || !q.type ? q.ans : q.type === "trueFalse" ? q.answers : null,
        ...(essayRes ? {
          essayResult: {
            weightedScore: Number(essayRes.weightedScore.toFixed(2)),
            questionPoints: essayRes.questionPoints,
            feedback: essayRes.feedback,
            criteria: essayRes.criteria
          }
        } : {})
      };
    });
    ketQuaChoLuu = {
      clientSubmissionId: layHoacTaoPendingSubmissionId(bai),
      hoTen,
      lop,
      baiHoc: bai[1],
      maBaiHoc: String(bai[0] || ""),
      answers: dapAnDaChon,
      elapsedSec: layThoiGianLamBaiGiay(),
      consent: Boolean(document.getElementById("dongYChamAI")?.checked),
      diemSo: diem,
      chiTietJSON: JSON.stringify(chiTietBaiLam)
    };
    cauTrucBaiLamHienTai.submitted = true;
    cauTrucBaiLamHienTai.result = {
      hoTen,
      lop,
      diemSo: diem,
      tomTatDiem: tomTatDiemText,
      essayResults: ketQuaTuLuan
    };
    cauTrucBaiLamHienTai.resultToSave = ketQuaChoLuu;
    luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
    try {
      await luuKetQuaLamBai(ketQuaChoLuu);
      xoaBaiChoGui(ketQuaChoLuu.clientSubmissionId);
      ketQuaChoLuu = null;
      cauTrucBaiLamHienTai.resultToSave = null;
      luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
      hienThiTrangThaiLuuDiemTrongKetQua("saved");
      phatTinHieuBangVang(bai, hoTen, lop, diem);
      thongBaoTienDo("Kết quả đã được lưu lên hệ thống.");
    } catch (error) {
      luuBaiChoGui(ketQuaChoLuu);
      hienThiTrangThaiLuuDiemTrongKetQua("pending", error.message, ketQuaChoLuu.clientSubmissionId);
      console.error("Không thể lưu tổng điểm bài làm:", error);
      thongBaoTienDo(
        `Bài đã được chấm nhưng chưa lưu được kết quả. Hãy nhấn gửi lại: ${error.message}`,
        true
      );
    }
  } catch (error) {
    console.error("Không thể chấm hoặc lưu kết quả bài làm:", error);
    thongBaoTienDo(
      cauHoiTuLuan.length
        ? `Chưa chấm/lưu được bài tự luận: ${error.message}`
        : `Chưa lưu được kết quả lên hệ thống: ${error.message}`,
      true
    );
  } finally {
    dangNopBai = false;
    capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
    capNhatBannerLamLai(bai);
  }
}

if (document.body.dataset.page === "quiz") {
  document.getElementById("dongYChamAI")?.addEventListener("change", () => {
    if (daHetGioBaiLam && !daNopBai && document.getElementById("dongYChamAI").checked) {
      hienThiNutGuiBaiHetGio(true);
    }
  });
}

async function moKhoaBaiKiemTra() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  if (!bai) return;
  const maDung = String(bai[15] || "").trim();
  const nhap = (document.getElementById("nhapMaTruyCap")?.value || "").trim();
  const msg = document.getElementById("trangThaiMaTruyCap");
  if (!nhap) {
    if (msg) msg.textContent = "Vui lòng nhập mã truy cập.";
    return;
  }
  if (maDung && maDung !== "1") {
    if (nhap !== maDung) {
      if (msg) msg.textContent = "Mã truy cập chưa đúng. Vui lòng kiểm tra lại.";
      return;
    }
    try {
      sessionStorage.setItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`, maDung);
    } catch (_) {}
    hienThiBaiHoc();
    return;
  }
  if (msg) msg.textContent = "Đang kiểm tra mã truy cập...";
  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "getStudentLessonDetail",
        id: String(bai[0] || ""),
        pin: nhap
      })
    });
    const res = await response.json();
    if (!response.ok || !res || res.success !== true || !Array.isArray(res.lesson)) {
      if (msg) msg.textContent = (res && res.error) || "Mã truy cập chưa đúng. Vui lòng kiểm tra lại.";
      return;
    }
    res.lesson._fromServerV28 = true;
    if (bai[21] && !res.lesson[21]) res.lesson[21] = bai[21];
    duLieuBaiHoc[idx] = res.lesson;
    try {
      sessionStorage.setItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`, nhap);
    } catch (_) {}
    hienThiBaiHoc();
  } catch (error) {
    if (msg) msg.textContent = `Không kiểm tra được mã truy cập: ${error.message}`;
  }
}

function layChuCaiHienThi(qIdx, originalOptIdx) {
  const nhan = ["A", "B", "C", "D"];
  const idxNum = Number(originalOptIdx);
  if (!Number.isInteger(idxNum) || idxNum < 0) return "";
  const optionOrder = cauTrucBaiLamHienTai && cauTrucBaiLamHienTai.optionOrders
    ? cauTrucBaiLamHienTai.optionOrders[qIdx]
    : null;
  const displayIndex = Array.isArray(optionOrder) ? optionOrder.indexOf(idxNum) : idxNum;
  return nhan[displayIndex >= 0 ? displayIndex : idxNum] || "";
}

function doiCheDoLamBai() {
  const select = document.getElementById("cheDoLamBai");
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = idx !== undefined && idx !== "" ? duLieuBaiHoc[idx] : null;
  const cauHoi = bai ? layCauHoi(bai) : null;
  const boQuaKhoaCheDo = (choPhepLuyenTapSauHetLuot || dangOLuyenCauVuaSai) && coDuLieuDapAn(cauHoi);
  if (select && select.value === "practice" && bai && ((!boQuaKhoaCheDo && laDeKiemTraKhoaCheDo(bai) && !daNopBai) || !coDuLieuDapAn(cauHoi))) {
    select.value = "exam";
    cheDoLamBaiHienTai = "exam";
    capNhatNutFlashcard(cauHoi);
    capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
    thongBaoTienDo("Bài kiểm tra chỉ cho phép chế độ Kiểm tra trước khi nộp bài.", true);
    return;
  }
  cheDoLamBaiHienTai = select ? select.value : "exam";
  const nutNop = document.querySelector(".quiz-actions .btn-primary");
  if (nutNop) {
    nutNop.style.display = cheDoLamBaiHienTai === "practice" ? "none" : "inline-block";
  }
  capNhatNutFlashcard(cauHoi);
  capNhatNutLamLaiMobileVaKetQua(bai, cauHoi);
  capNhatThanhStickyQuiz();
  document.querySelectorAll("#khuVucCauHoi .essay-rubric-preview").forEach((el) => {
    el.hidden = !(cheDoLamBaiHienTai === "practice" || daNopBai);
  });
  if (cheDoLamBaiHienTai === "practice") {
    thongBaoTienDo("Đang ở chế độ Luyện tập: chọn đáp án để xem đúng/sai và lời giải ngay.");
  } else if (!daNopBai) {
    document.querySelectorAll("#khuVucCauHoi .practice-feedback").forEach((el) => el.remove());
    document.querySelectorAll("#khuVucCauHoi .tf-statement .question-feedback").forEach((el) => {
      el.textContent = "";
      el.classList.remove("incorrect");
    });
    document.querySelectorAll("#khuVucCauHoi .question-explanation").forEach((el) => {
      el.hidden = true;
    });
    thongBaoTienDo("");
  }
}

document.addEventListener("change", (event) => {
  if (cheDoLamBaiHienTai !== "practice") return;
  const input = event.target;
  if (!input || input.tagName !== "INPUT" || input.type !== "radio") return;
  const qItem = input.closest(".question-item");
  if (!qItem) return;
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  const cauHoi = bai ? layCauHoi(bai) : null;
  const qIdx = Number(qItem.dataset.questionIndex);
  if (!cauHoi || !cauHoi[qIdx]) return;
  const q = cauHoi[qIdx];
  if (q.type === "trueFalse") {
    const match = String(input.name || "").match(/^q\d+_(\d+)$/);
    if (!match) return;
    const stmtIdx = Number(match[1]);
    if (!Array.isArray(q.answers) || stmtIdx < 0 || stmtIdx >= q.answers.length) return;
    const chosenBool = input.value === "true";
    const correctBool = q.answers[stmtIdx] === true;
    const dungY = chosenBool === correctBool;
    const phanHoi = qItem.querySelector(`#phanHoiCau${qIdx}_${stmtIdx}`);
    if (phanHoi) {
      phanHoi.textContent = dungY
        ? "Chính xác!"
        : `Chưa chính xác. Đáp án đúng: ${correctBool ? "Đúng" : "Sai"}.`;
      phanHoi.classList.toggle("incorrect", !dungY);
    }
    const daChonDu4Y = q.answers.every((_, j) => (
      Boolean(qItem.querySelector(`input[name="q${qIdx}_${j}"]:checked`))
    ));
    const explanation = qItem.querySelector(".question-explanation");
    if (explanation && daChonDu4Y) {
      explanation.hidden = false;
      renderMathTrong(explanation);
    }
    return;
  }
  if (q.type === "multiple" || !q.type) {
    const chosen = Number(input.value);
    const dung = chosen === Number(q.ans);
    let fb = qItem.querySelector(".practice-feedback");
    if (!fb) {
      fb = document.createElement("div");
      fb.className = "practice-feedback";
      qItem.appendChild(fb);
    }
    const chuCaiDung = layChuCaiHienThi(qIdx, q.ans);
    fb.className = `practice-feedback ${dung ? "correct" : "wrong"}`;
    fb.innerHTML = `${dung ? "Chính xác!" : `Chưa đúng. Đáp án đúng là ${chuCaiDung}.`}${q.explanation ? `<div class="question-explanation"><strong>Lời giải:</strong> ${lamSachHTML(q.explanation)}</div>` : ""}`;
    renderMathTrong(fb);
  }
});

function moFlashcard() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  const cauHoi = bai ? layCauHoi(bai) : null;
  if (!cauHoi || cauHoi.length === 0) return;
  const boQuaKhoaCheDo = (choPhepLuyenTapSauHetLuot || dangOLuyenCauVuaSai) && coDuLieuDapAn(cauHoi);
  if (!coDuLieuDapAn(cauHoi) || (cheDoLamBaiHienTai === "exam" && !daNopBai) || (!boQuaKhoaCheDo && laDeKiemTraKhoaCheDo(bai) && !daNopBai)) {
    thongBaoTienDo("Chuyển sang chế độ Luyện tập hoặc nộp bài để xem Thẻ ghi nhớ.", true);
    return;
  }
  window._flashcards = cauHoi;
  window._flashcardIdx = 0;
  window._flashcardFlipped = false;
  hienThiFlashcard();
  document.getElementById("modalFlashcard").hidden = false;
}

function hienThiFlashcard() {
  const container = document.getElementById("noiDungFlashcard");
  const list = window._flashcards || [];
  const i = window._flashcardIdx || 0;
  const q = list[i];
  if (!container || !q) return;
  const nhan = ["A", "B", "C", "D"];
  let backHtml = "";
  if (q.type === "essay") {
    backHtml = q.rubric.map((r) => `<p><strong>${maHoaHTML(r.criterion)}:</strong> ${maHoaHTML(r.description || "")}</p>`).join("");
  } else if (q.type === "trueFalse") {
    backHtml = `<ol type="a">${q.statements.map((s, idx) => `<li>${lamSachHTML(s)} — <strong>${q.answers[idx] ? "Đúng" : "Sai"}</strong></li>`).join("")}</ol>`;
  } else {
    backHtml = `<p><strong>Đáp án đúng (${nhan[q.ans]}):</strong> ${lamSachHTML(q.opts[q.ans])}</p>`;
  }
  if (q.explanation) backHtml += `<div class="question-explanation"><strong>Giải thích:</strong> ${lamSachHTML(q.explanation)}</div>`;

  container.innerHTML = `
    <p class="hint-text">Thẻ ${i + 1} / ${list.length} (bấm vào thẻ để lật xem đáp án)</p>
    <div class="flashcard-box" onclick="window._flashcardFlipped=!window._flashcardFlipped; hienThiFlashcard()">
      ${window._flashcardFlipped ? backHtml : `<div><strong>Câu hỏi:</strong> ${lamSachHTML(q.q)}</div>`}
    </div>
    <div class="btn-group">
      <button type="button" class="btn-secondary" onclick="window._flashcardIdx=Math.max(0,window._flashcardIdx-1); window._flashcardFlipped=false; hienThiFlashcard()">← Trước</button>
      <button type="button" class="btn-primary" onclick="window._flashcardFlipped=!window._flashcardFlipped; hienThiFlashcard()">Lật thẻ</button>
      <button type="button" class="btn-secondary" onclick="window._flashcardIdx=Math.min(window._flashcards.length-1,window._flashcardIdx+1); window._flashcardFlipped=false; hienThiFlashcard()">Sau →</button>
    </div>
  `;
  renderMathTrong(container);
}

function luuCauLamSaiVaoSoTay(bai, cauHoi, dapAnDaChon) {
  const wrong = docDanhSachCauLamSai();
  const seen = new Set(wrong.map((w) => w.q));
  cauHoi.forEach((q, idx) => {
    if ((q.type === "multiple" || !q.type) && Number(dapAnDaChon[idx]) !== Number(q.ans)) {
      if (!seen.has(q.q)) {
        seen.add(q.q);
        wrong.push({ bai: bai[1] || "Bài học", q: q.q, opts: q.opts, ans: q.ans, explanation: q.explanation || "" });
      }
    }
  });
  try {
    localStorage.setItem(KHOA_CAU_LAM_SAI, JSON.stringify(wrong.slice(-50)));
  } catch (_) {}
  capNhatNutCauLamSai();
}

function ganNutAiGiaiThichCauSai(cauHoi, dapAnDaChon) {
  if (!ESSAY_API_URL) return;
  cauHoi.forEach((q, idx) => {
    if ((q.type === "multiple" || !q.type) && Number(dapAnDaChon[idx]) !== Number(q.ans)) {
      const qEl = document.querySelector(`.question-item[data-question-index="${idx}"]`);
      if (!qEl || qEl.querySelector(".btn-ai-explain")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary btn-sm btn-ai-explain";
      btn.textContent = "🤖 Nhờ AI giải thích câu sai";
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Đang hỏi AI...";
        try {
          const chuCaiDung = layChuCaiHienThi(idx, q.ans);
          const chuCaiChon = Number.isInteger(dapAnDaChon[idx]) ? layChuCaiHienThi(idx, dapAnDaChon[idx]) : "";
          const res = await fetch(ESSAY_API_URL, {
            method: "POST",
            body: JSON.stringify({
              action: "explainQuestion",
              question: q.q,
              correctAnswer: `${chuCaiDung ? `${chuCaiDung}. ` : ""}${q.opts[q.ans] || ""}`,
              studentAnswer: Number.isInteger(dapAnDaChon[idx])
                ? `${chuCaiChon ? `${chuCaiChon}. ` : ""}${q.opts[dapAnDaChon[idx]] || ""}`
                : ""
            })
          });
          const data = await res.json();
          if (!data.success) throw new Error(data.error || "Không thể giải thích");
          const box = document.createElement("div");
          box.className = "question-explanation";
          box.innerHTML = `<strong>AI giải thích:</strong> ${maHoaHTML(data.explanation)}`;
          renderMathTrong(box);
          qEl.appendChild(box);
          btn.remove();
        } catch (err) {
          alert(`Không thể gọi AI giải thích: ${err.message}`);
          btn.disabled = false;
          btn.textContent = "🤖 Nhờ AI giải thích câu sai";
        }
      });
      qEl.appendChild(btn);
    }
  });
}

window.addEventListener("scroll", capNhatViTriNutNoiQuizTheoFooter, { passive: true });
window.addEventListener("resize", capNhatViTriNutNoiQuizTheoFooter, { passive: true });
window.addEventListener("online", () => {
  thuGuiLaiBaiCho();
});
window.thuGuiLaiBaiCho = thuGuiLaiBaiCho;
window.chuyenCheDoHienThiCauHoi = chuyenCheDoHienThiCauHoi;
window.chuyenCauHoiDonLe = chuyenCauHoiDonLe;
window.camCoCauHoi = camCoCauHoi;
window.daoCheDoHienThiMobile = daoCheDoHienThiMobile;
window.luuNhanhThongTinHocSinh = luuNhanhThongTinHocSinh;
window.dongBoCheckDongYAI = dongBoCheckDongYAI;
window.xacNhanNopBaiTuModal = xacNhanNopBaiTuModal;
