"use strict";

/* ==========================================================================
   TRÒ CHƠI 4: THÁM TỬ AN TOÀN MẠNG (CYBER SAFETY DETECTIVE - MỌI LỨA TUỔI)
   ========================================================================== */

const KHOA_TINH_HUONG_CYBER_CUSTOM = "hocTapCustomCyberCases";

const BUILTIN_CYBER_CASES = [
  {
    category: "Email giả mạo (Phishing)",
    title: "Thông báo khóa tài khoản ngân hàng khẩn cấp",
    channel: "Email: support@vietcombank-xacminh-24h.xyz",
    evidence: "Tài khoản của bạn sẽ bị khóa trong 30 phút. Vui lòng bấm https://vietcombank-xacminh-24h.xyz/login nhập mật khẩu và mã OTP ngay!",
    verdict: "danger",
    explanation: "Cảnh giác! Tên miền kết thúc bằng .xyz và yêu cầu nhập mật khẩu/OTP qua link lạ là chiêu lừa đảo Phishing kinh điển."
  },
  {
    category: "Quà tặng trong Game",
    title: "Nhận 10.000 Kim Cương / Robux miễn phí",
    channel: "Bình luận YouTube • @tangqua_game_free",
    evidence: "Tặng miễn phí 10.000 Robux nhân dịp sinh nhật! Chỉ cần bấm bit.ly/nhan-qua-vip và đăng nhập tài khoản Facebook/Roblox để nhận thưởng.",
    verdict: "danger",
    explanation: "Không có phần mềm hay trang web chính thức nào tặng kim cương miễn phí bằng cách bắt đăng nhập mật khẩu tài khoản của bạn."
  },
  {
    category: "Thông báo học tập chính thống",
    title: "Đề ôn tập Tin học từ giáo viên bộ môn",
    channel: "Website: https://thaydientinhoc.id.vn",
    evidence: "Thầy Điền đăng bài ôn tập 'Thuật toán tìm kiếm' trên trang thaydientinhoc.id.vn. Học sinh chỉ cần chọn tên bài và làm bài, không hỏi mật khẩu cá nhân.",
    verdict: "safe",
    explanation: "Hoàn toàn an toàn! Đúng địa chỉ website lớp học (HTTPS), không yêu cầu mật khẩu nhạy cảm hay tải tệp lạ (.exe/.apk)."
  },
  {
    category: "Quyền ứng dụng điện thoại",
    title: "App Đèn Pin xin quyền đọc Danh bạ & Tin nhắn SMS",
    channel: "Ứng dụng tải ngoài cửa hàng • DenPinSieuSang.apk",
    evidence: "Sau khi cài đặt tệp .apk tải từ trình duyệt, ứng dụng Đèn Pin yêu cầu quyền: Đọc SMS, Truy cập Danh bạ và Vị trí chính xác.",
    verdict: "danger",
    explanation: "Ứng dụng đèn pin không bao giờ cần đọc tin nhắn SMS (chứa mã OTP) hay danh bạ. Đừng cấp quyền vô lý hoặc cài tệp APK không rõ nguồn gốc."
  },
  {
    category: "Giả mạo người thân / AI Deepfake",
    title: "Cuộc gọi gấp xin chuyển tiền không rõ số",
    channel: "Zalo người lạ tự xưng bạn học",
    evidence: "Alo mạng yếu quá, điện thoại tớ vừa hỏng nên dùng nick mới. Chuyển giúp tớ 500k vào số tài khoản lạ tên NGUYEN VAN X ngay nhé, chiều tớ gửi lại!",
    verdict: "danger",
    explanation: "Nguyên tắc vàng: Luôn gọi điện trực tiếp vào số điện thoại quen thuộc của bạn/người thân để xác minh trước khi chuyển tiền hoặc gửi mã."
  },
  {
    category: "Bảo mật thông tin cá nhân",
    title: "Đăng ảnh Thẻ học sinh / CCCD lên mạng xã hội",
    channel: "Mạng xã hội • Chế độ Công khai (Public)",
    evidence: "Một bạn chụp ảnh rõ nét thẻ CCCD và thời khóa biểu ghi đầy đủ ngày sinh, địa chỉ nhà, tên trường để khoe lên trang cá nhân công khai.",
    verdict: "danger",
    explanation: "Tuyệt đối không đăng công khai giấy tờ tùy thân, số CCCD, số điện thoại hay lịch trình cá nhân để tránh bị mạo danh hoặc quấy rối."
  },
  {
    category: "Bảo mật tài khoản",
    title: "Bật Xác thực 2 bước (2FA) cho tài khoản học tập",
    channel: "Cài đặt bảo mật Google / Microsoft",
    evidence: "Ngoài mật khẩu mạnh dài 14 ký tự gồm chữ hoa, thường, số và ký hiệu, bạn bật thêm xác thực 2 bước qua ứng dụng Authenticator trên điện thoại của bố mẹ/bản thân.",
    verdict: "safe",
    explanation: "Tuyệt vời! Bật xác thực 2 bước (2FA) kết hợp mật khẩu mạnh giúp ngăn chặn kẻ gian ngay cả khi lỡ lộ mật khẩu."
  },
  {
    category: "Wi-Fi công cộng",
    title: "Dùng Wi-Fi miễn phí không mật khẩu để giao dịch ngân hàng",
    channel: "Mạng Wi-Fi: Free_Cafe_NoPass",
    evidence: "Kết nối mạng Wi-Fi công cộng mở không có mật khẩu tại quán ăn, sau đó mở ứng dụng ngân hàng để nhập mật khẩu và chuyển tiền.",
    verdict: "danger",
    explanation: "Mạng Wi-Fi công cộng không mã hóa dễ bị nghe lén dữ liệu (Man-in-the-Middle). Nên dùng mạng 4G/5G cá nhân cho giao dịch quan trọng."
  },
  {
    category: "Ứng xử văn minh trên mạng",
    title: "Gặp bình luận trêu chọc, bắt nạt bạn cùng lớp",
    channel: "Nhóm chat lớp",
    evidence: "Bạn lưu lại ảnh chụp màn hình làm bằng chứng, không hùa theo hay chửi bới lại, sau đó báo ngay cho thầy cô giáo chủ nhiệm và cha mẹ.",
    verdict: "safe",
    explanation: "Xử lý rất thông minh và văn minh! Khi gặp bắt nạt mạng, hãy giữ bằng chứng, chặn tài khoản xấu và tìm trợ giúp từ người lớn tin cậy."
  },
  {
    category: "Đường link giả mạo mạng xã hội",
    title: "Tin nhắn báo 'Đây có phải bạn trong video không?'",
    channel: "Messenger • https://faceb00k-security-check.top/vid",
    evidence: "Trời ơi, xem gấp video này nè https://faceb00k-security-check.top/vid (chữ 'o' viết thành số '0') yêu cầu đăng nhập lại Facebook để xem.",
    verdict: "danger",
    explanation: "Để ý kỹ tên miền bị đánh tráo ký tự: 'faceb00k' (hai số 0) và đuôi .top! Đây là đường link đánh cắp tài khoản."
  }
];

const cyberState = {
  initialized: false,
  cases: [],
  index: 0,
  score: 0,
  answered: false,
  solvedSet: new Set()
};

function docTinhHuongCyberTuyChinh() {
  try {
    const raw = localStorage.getItem(KHOA_TINH_HUONG_CYBER_CUSTOM);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((c) => c && c.title && c.evidence && (c.verdict === "danger" || c.verdict === "safe"));
  } catch (_) {
    return [];
  }
}

function napTatCaTinhHuongCyber() {
  const custom = docTinhHuongCyberTuyChinh();
  cyberState.cases = [...custom, ...BUILTIN_CYBER_CASES];
}

function tinhCapBacThamTu(score) {
  if (score >= 800) return "Hiệp sĩ An ninh mạng";
  if (score >= 500) return "Thám tử trưởng";
  if (score >= 200) return "Điều tra viên";
  return "Tân binh";
}

function capNhatChiSoCyber() {
  const rankEl = document.getElementById("cyberRankBadge");
  const scoreEl = document.getElementById("cyberScoreStat");
  const progEl = document.getElementById("cyberProgressStat");

  if (rankEl) rankEl.textContent = `Cấp bậc: ${tinhCapBacThamTu(cyberState.score)}`;
  if (scoreEl) scoreEl.textContent = `Điểm: ${cyberState.score}`;
  if (progEl) {
    const cur = cyberState.cases.length ? Math.min(cyberState.index + 1, cyberState.cases.length) : 0;
    progEl.textContent = `Hồ sơ: ${cur} / ${cyberState.cases.length}`;
  }
}

function veHoSoCyberHienTai() {
  const catEl = document.getElementById("cyberCaseCategory");
  const titleEl = document.getElementById("cyberCaseTitle");
  const boxEl = document.getElementById("cyberEvidenceBox");
  const btnDanger = document.getElementById("cyberBtnDanger");
  const btnSafe = document.getElementById("cyberBtnSafe");
  const nextBtn = document.getElementById("cyberNextBtn");
  const feedback = document.getElementById("cyberFeedbackBox");

  if (!boxEl || !cyberState.cases.length) return;
  cyberState.answered = false;

  const item = cyberState.cases[cyberState.index];
  if (catEl) catEl.textContent = `HỒ SƠ #${cyberState.index + 1} • ${item.category || "Tình huống"}`;
  if (titleEl) titleEl.textContent = item.title;

  boxEl.innerHTML = "";
  const channelBar = document.createElement("div");
  channelBar.className = "cyber-channel-bar";
  const channelSpan = document.createElement("span");
  channelSpan.textContent = item.channel || "Nguồn không xác định";
  channelBar.appendChild(channelSpan);

  const body = document.createElement("div");
  body.className = "cyber-message-body";
  body.textContent = item.evidence;

  boxEl.appendChild(channelBar);
  boxEl.appendChild(body);

  if (btnDanger) btnDanger.disabled = false;
  if (btnSafe) btnSafe.disabled = false;
  if (nextBtn) nextBtn.hidden = true;
  if (feedback) {
    feedback.textContent = "Đọc kỹ tên người gửi, đường link và nội dung yêu cầu rồi đưa ra phán quyết!";
  }
  capNhatChiSoCyber();
}

function chonPhanQuyetCyber(choice) {
  if (cyberState.answered || !cyberState.cases.length) return;
  cyberState.answered = true;
  const item = cyberState.cases[cyberState.index];
  const isCorrect = choice === item.verdict;

  const btnDanger = document.getElementById("cyberBtnDanger");
  const btnSafe = document.getElementById("cyberBtnSafe");
  const nextBtn = document.getElementById("cyberNextBtn");
  const feedback = document.getElementById("cyberFeedbackBox");

  if (btnDanger) btnDanger.disabled = true;
  if (btnSafe) btnSafe.disabled = true;

  if (isCorrect) {
    cyberState.score += 100;
    cyberState.solvedSet.add(cyberState.index);
    if (typeof ghiNhanTienDoTheGioi2D === "function") {
      ghiNhanTienDoTheGioi2D("cyber", 50, 1);
    }
    if (typeof capNhatKhungCyberTrong2D === "function") capNhatKhungCyberTrong2D();
    if (typeof phatAmThanhGame === "function") phatAmThanhGame("win");
    if (feedback) {
      feedback.textContent = `✅ Phán quyết chuẩn xác (+100 điểm)! ${item.explanation}`;
    }
  } else {
    if (typeof phatAmThanhGame === "function") phatAmThanhGame("wrong");
    if (feedback) {
      feedback.textContent = `❌ Cẩn thận nhé! Đáp án đúng là "${item.verdict === "danger" ? "Nguy hiểm / Lừa đảo" : "An toàn / Đáng tin"}". ${item.explanation}`;
    }
  }

  capNhatChiSoCyber();
  if (nextBtn) {
    nextBtn.hidden = false;
    nextBtn.textContent = cyberState.index >= cyberState.cases.length - 1
      ? "🏆 Xem tổng kết nhiệm vụ"
      : "🔎 Hồ sơ tiếp theo";
  }
}

function hoSoCyberTiepTheo() {
  if (cyberState.index < cyberState.cases.length - 1) {
    cyberState.index += 1;
    veHoSoCyberHienTai();
    return;
  }
  const feedback = document.getElementById("cyberFeedbackBox");
  const nextBtn = document.getElementById("cyberNextBtn");
  if (nextBtn) nextBtn.hidden = true;
  if (feedback) {
    feedback.textContent = `🎖️ Hoàn thành toàn bộ ${cyberState.cases.length} hồ sơ An toàn mạng! Tổng điểm: ${cyberState.score} — Cấp bậc: ${tinhCapBacThamTu(cyberState.score)}. Bấm '🔄 Chơi lại từ đầu' để luyện lại.`;
  }
}

function luuTinhHuongCyberMoi() {
  const titleEl = document.getElementById("cyberCustomTitle");
  const chEl = document.getElementById("cyberCustomChannel");
  const evEl = document.getElementById("cyberCustomEvidence");
  const verEl = document.getElementById("cyberCustomVerdict");
  const expEl = document.getElementById("cyberCustomExplain");
  const feedback = document.getElementById("cyberFeedbackBox");

  const title = titleEl ? titleEl.value.trim() : "";
  const channel = chEl ? chEl.value.trim() : "";
  const evidence = evEl ? evEl.value.trim() : "";
  const verdict = verEl ? verEl.value : "danger";
  const explanation = expEl ? expEl.value.trim() : "";

  if (!title || !evidence) {
    if (feedback) feedback.textContent = "⚠️ Hãy nhập ít nhất Tên tình huống và Nội dung/Đường link nghi vấn.";
    return;
  }

  const list = docTinhHuongCyberTuyChinh();
  list.unshift({
    category: "Tình huống tự thêm",
    title,
    channel: channel || "Tình huống thực tế",
    evidence,
    verdict,
    explanation: explanation || "Luôn kiểm tra kỹ nguồn gửi trước khi tin tưởng hoặc cung cấp thông tin."
  });
  try {
    localStorage.setItem(KHOA_TINH_HUONG_CYBER_CUSTOM, JSON.stringify(list));
  } catch (_) {}

  [titleEl, chEl, evEl, expEl].forEach((el) => {
    if (el) el.value = "";
  });
  const addBox = document.getElementById("cyberAddBox");
  if (addBox) addBox.hidden = true;

  napTatCaTinhHuongCyber();
  cyberState.index = 0;
  veHoSoCyberHienTai();
  if (feedback) feedback.textContent = "✅ Đã lưu tình huống mới và đưa lên hồ sơ #1!";
}

function khoiTaoCyberUI() {
  if (cyberState.initialized) return;
  cyberState.initialized = true;

  napTatCaTinhHuongCyber();
  document.getElementById("cyberBtnDanger")?.addEventListener("click", () => chonPhanQuyetCyber("danger"));
  document.getElementById("cyberBtnSafe")?.addEventListener("click", () => chonPhanQuyetCyber("safe"));
  document.getElementById("cyberNextBtn")?.addEventListener("click", hoSoCyberTiepTheo);
  document.getElementById("cyberBtnRestart")?.addEventListener("click", () => {
    cyberState.index = 0;
    cyberState.score = 0;
    cyberState.solvedSet.clear();
    veHoSoCyberHienTai();
    if (typeof capNhatKhungCyberTrong2D === "function") capNhatKhungCyberTrong2D();
  });
  document.getElementById("cyberBtnToggleAdd")?.addEventListener("click", () => {
    const box = document.getElementById("cyberAddBox");
    if (box) box.hidden = !box.hidden;
  });
  document.getElementById("cyberBtnSaveCustom")?.addEventListener("click", luuTinhHuongCyberMoi);

  veHoSoCyberHienTai();
}

document.addEventListener("DOMContentLoaded", khoiTaoCyberUI);
