"use strict";

/* ==========================================================================
   LÕI DỮ LIỆU TRÒ CHƠI ÔN BÀI (BÀI HỌC ĐÃ ĐĂNG + THÊM CÂU HỎI NHANH)
   ========================================================================== */

const KHOA_CAU_HOI_NHANH_GAME = "hocTapQuickGameQuestions";

const GAME_TABS = [
  { key: "arena", btn: "tabBtnQuizArena", panel: "panelQuizArena" },
  { key: "binary", btn: "tabBtnBinary", panel: "panelBinary" },
  { key: "meteor", btn: "tabBtnMeteor", panel: "panelMeteor" },
  { key: "cyber", btn: "tabBtnCyber", panel: "panelCyber" }
];

const BUILTIN_GAME_QUESTIONS = [
  {
    q: "Đơn vị nhỏ nhất dùng để đo lượng thông tin trong máy tính là gì?",
    opts: ["Bit", "Byte", "Kilobyte", "Megabyte"],
    ans: 0,
    explanation: "Bit (Binary Digit) chỉ nhận giá trị 0 hoặc 1 và là đơn vị cơ bản nhỏ nhất."
  },
  {
    q: "1 Byte tương đương với bao nhiêu Bit?",
    opts: ["4 Bit", "8 Bit", "16 Bit", "1024 Bit"],
    ans: 1,
    explanation: "Theo quy ước chuẩn trong Tin học, 1 Byte = 8 Bit."
  },
  {
    q: "Trong hệ nhị phân, số 5 được biểu diễn thành dãy bit nào sau đây?",
    opts: ["0100", "0101", "0110", "1001"],
    ans: 1,
    explanation: "0101₂ = 0×8 + 1×4 + 0×2 + 1×1 = 5."
  },
  {
    q: "Phím nào sau đây dùng để xóa ký tự nằm ngay BÊN TRÁI con trỏ soạn thảo?",
    opts: ["Delete", "Backspace", "Insert", "Home"],
    ans: 1,
    explanation: "Backspace xóa ký tự bên trái con trỏ; phím Delete xóa ký tự bên phải."
  },
  {
    q: "Thiết bị nào sau đây thuộc nhóm thiết bị RA (Output)?",
    opts: ["Chuột máy tính", "Bàn phím", "Máy in", "Micro"],
    ans: 2,
    explanation: "Máy in xuất thông tin từ máy tính ra giấy nên là thiết bị ra."
  },
  {
    q: "Trong phần mềm Bảng tính, công thức nào dùng để tính trung bình cộng của vùng C2:E2?",
    opts: ["=SUM(C2:E2)", "=COUNT(C2:E2)", "=AVERAGE(C2:E2)", "=MAX(C2:E2)"],
    ans: 2,
    explanation: "Hàm AVERAGE(vùng) tính giá trị trung bình cộng các số trong vùng."
  },
  {
    q: "Trong thuật toán Tìm kiếm nhị phân, điều kiện tiên quyết của danh sách đầu vào là gì?",
    opts: ["Danh sách phải có số lượng chẵn", "Danh sách phải được sắp xếp thứ tự", "Chỉ chứa số âm", "Không được quá 5 phần tử"],
    ans: 1,
    explanation: "Tìm kiếm nhị phân chỉ đúng khi dãy đã được sắp xếp tăng dần hoặc giảm dần."
  },
  {
    q: "Trong mô hình màu RGB, 3 kênh màu cơ bản tạo nên mọi điểm ảnh là gì?",
    opts: ["Đỏ - Vàng - Đen", "Đỏ - Xanh lá - Xanh dương", "Tím - Cam - Trắng", "Lục - Lam - Chàm"],
    ans: 1,
    explanation: "RGB viết tắt của Red (Đỏ), Green (Xanh lá), Blue (Xanh dương)."
  },
  {
    q: "Trong SQL, câu lệnh nào dùng để lấy dữ liệu từ một bảng?",
    opts: ["INSERT", "UPDATE", "SELECT", "DELETE"],
    ans: 2,
    explanation: "SELECT dùng để truy vấn và hiển thị dữ liệu từ bảng trong CSDL."
  },
  {
    q: "Khi nhận được tin nhắn có đường link lạ yêu cầu nhập mật khẩu để nhận quà, bạn nên làm gì?",
    opts: ["Nhập thử xem có trúng không", "Gửi tiếp cho bạn bè", "Không bấm link và xóa/báo cáo tin nhắn", "Nhập mật khẩu giả nhưng giữ OTP"],
    ans: 2,
    explanation: "Đây là dấu hiệu tấn công giả mạo (Phishing) nhằm đánh cắp tài khoản."
  },
  {
    q: "Trong kiểu gõ Telex, để gõ chữ 'đ' và dấu sắc cho nguyên âm, em bấm lần lượt phím nào?",
    opts: ["d9 và phím 1", "dd và phím s", "dd và phím f", "dw và phím r"],
    ans: 1,
    explanation: "Trong Telex: dd → đ, s = dấu sắc, f = huyền, r = hỏi, x = ngã, j = nặng."
  },
  {
    q: "Thẻ HTML nào dùng để tạo một liên kết (hyperlink) sang trang web khác?",
    opts: ["<img>", "<p>", "<a>", "<div>"],
    ans: 2,
    explanation: "Thẻ <a> (Anchor) kết hợp thuộc tính href dùng để gắn liên kết."
  },
  {
    q: "Trong các mật khẩu sau đây, mật khẩu nào đảm bảo độ an toàn cao nhất?",
    opts: ["12345678", "nguyenvanan2010", "Th@yD1en#TinHoc26!", "password"],
    ans: 2,
    explanation: "Mật khẩu mạnh kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt dài từ 12 ký tự trở lên."
  },
  {
    q: "Cấu trúc thư mục trong máy tính được tổ chức theo mô hình nào?",
    opts: ["Hình tròn khép kín", "Hình cây phân cấp", "Mạng lưới ngẫu nhiên", "Bảng một chiều"],
    ans: 1,
    explanation: "Hệ điều hành quản lý ổ đĩa, thư mục và tệp theo cấu trúc cây (Tree)."
  },
  {
    q: "Hàm =COUNTIF(E2:E6, \">=8\") trong bảng tính thực hiện công việc gì?",
    opts: ["Cộng các ô từ E2 đến E6 lớn hơn 8", "Đếm số ô trong E2:E6 có giá trị từ 8 trở lên", "Tìm giá trị lớn nhất trong E2:E6", "Kiểm tra ô E2 có lớn hơn 8 không"],
    ans: 1,
    explanation: "COUNTIF(vùng, điều_kiện) đếm số ô thỏa mãn điều kiện trong vùng."
  }
];

const gameCoreState = {
  quickQuestions: [],
  lessonDetailCache: {},
  fetchingLessonId: "",
  activeLessonLabel: "Bộ câu hỏi Tin học tổng hợp",
  lastLessonError: "",
  currentTab: "arena",
  userSelectedSource: false,
  prioritizedGrade: ""
};

function lamSachHtmlAnToanGame(raw) {
  const str = String(raw || "");
  if (window.DOMPurify && typeof window.DOMPurify.sanitize === "function") {
    return window.DOMPurify.sanitize(str);
  }
  return typeof maHoaHTML === "function" ? maHoaHTML(str) : str;
}

function docCauHoiNhanhTuStorage() {
  try {
    const raw = localStorage.getItem(KHOA_CAU_HOI_NHANH_GAME);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => (
      item
      && typeof item.q === "string"
      && item.q.trim()
      && Array.isArray(item.opts)
      && item.opts.length === 4
      && Number.isInteger(Number(item.ans))
      && Number(item.ans) >= 0
      && Number(item.ans) <= 3
    )).map((item) => ({
      q: item.q.trim(),
      opts: item.opts.map((o) => String(o || "").trim()),
      ans: Number(item.ans),
      explanation: String(item.explanation || "").trim()
    }));
  } catch (_) {
    return [];
  }
}

function luuCauHoiNhanhVaoStorage() {
  try {
    localStorage.setItem(KHOA_CAU_HOI_NHANH_GAME, JSON.stringify(gameCoreState.quickQuestions));
  } catch (_) {}
}

function xaoTronMangGame(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function tachCauHoiTuBaiHoc(bai, includeTrueFalse) {
  if (!bai || !bai[3]) return [];
  let list = [];
  try {
    list = JSON.parse(bai[3]);
  } catch (_) {
    return [];
  }
  if (!Array.isArray(list)) return [];

  const result = [];
  list.forEach((item) => {
    if (!item || typeof item.q !== "string") return;
    if ((!item.type || item.type === "multiple")
      && Array.isArray(item.opts)
      && item.opts.length === 4
      && Number.isInteger(Number(item.ans))
      && Number(item.ans) >= 0
      && Number(item.ans) <= 3) {
      result.push({
        type: "multiple",
        q: item.q,
        opts: item.opts.slice(),
        ans: Number(item.ans),
        explanation: String(item.explanation || "")
      });
    } else if (includeTrueFalse
      && item.type === "trueFalse"
      && Array.isArray(item.statements)
      && Array.isArray(item.answers)) {
      item.statements.forEach((st, idx) => {
        if (typeof st === "string" && st.trim() && typeof item.answers[idx] === "boolean") {
          result.push({
            type: "tf",
            q: `${item.q}<br><em>Ý ${idx + 1}: ${st}</em>`,
            opts: ["Đúng", "Sai"],
            ans: item.answers[idx] ? 0 : 1,
            explanation: String(item.explanation || "")
          });
        }
      });
    }
  });
  return result;
}

function layNganHangCauHoiGame(opts) {
  const onlyMultiple = !(opts && opts.includeTrueFalse);
  const sel = document.getElementById("gameSourceSelect");
  const mode = sel ? sel.value : "sample";

  if (mode === "custom") {
    return gameCoreState.quickQuestions.map((item) => ({ ...item, type: "multiple" }));
  }

  if (mode === "mix") {
    return [
      ...BUILTIN_GAME_QUESTIONS.map((item) => ({ ...item, type: "multiple" })),
      ...gameCoreState.quickQuestions.map((item) => ({ ...item, type: "multiple" }))
    ];
  }

  if (mode.startsWith("lesson:")) {
    const lessonId = mode.slice(7);
    const bai = gameCoreState.lessonDetailCache[lessonId]
      || (Array.isArray(duLieuBaiHoc) ? duLieuBaiHoc.find((row) => String(row[0] || "") === lessonId) : null);
    if (bai) {
      const qs = tachCauHoiTuBaiHoc(bai, !onlyMultiple);
      if (qs.length > 0) return qs;
    }
    return [];
  }

  return BUILTIN_GAME_QUESTIONS.map((item) => ({ ...item, type: "multiple" }));
}

function layTuKhoaOnTapChoThienThach() {
  const pool = layNganHangCauHoiGame({ includeTrueFalse: true });
  const words = [];
  const seen = new Set();

  pool.forEach((item) => {
    const plain = String(item.q || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/[^\p{L}\p{N}\s]/gu, " ");
    const tokens = plain.split(/\s+/).filter((w) => w.length >= 3 && w.length <= 14);
    tokens.forEach((w) => {
      const lower = w.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        words.push(lower);
      }
    });
    if (Array.isArray(item.opts)) {
      item.opts.forEach((opt) => {
        const cleanOpt = String(opt || "").replace(/<[^>]*>/g, " ").trim();
        if (cleanOpt.length >= 2 && cleanOpt.length <= 16) {
          const lower = cleanOpt.toLowerCase();
          if (!seen.has(lower)) {
            seen.add(lower);
            words.push(lower);
          }
        }
      });
    }
  });
  return words.slice(0, 60);
}

function capNhatTrangThaiNguonCauHoi() {
  const sel = document.getElementById("gameSourceSelect");
  const statusEl = document.getElementById("gamePoolStatus");
  const customOpt = sel ? sel.querySelector('option[value="custom"]') : null;
  if (customOpt) {
    customOpt.textContent = `📝 Bộ câu hỏi nhanh của tôi (${gameCoreState.quickQuestions.length} câu)`;
  }

  if (!statusEl) return;
  const mode = sel ? sel.value : "sample";
  if (mode.startsWith("lesson:") && gameCoreState.fetchingLessonId === mode.slice(7)) {
    statusEl.textContent = "⏳ Đang tải danh sách câu hỏi từ bài học của thầy...";
    return;
  }
  if (mode.startsWith("lesson:") && gameCoreState.lastLessonError) {
    statusEl.textContent = `⚠️ ${gameCoreState.lastLessonError}`;
    return;
  }

  const mcCount = layNganHangCauHoiGame({ includeTrueFalse: false }).length;
  const allCount = layNganHangCauHoiGame({ includeTrueFalse: true }).length;
  const badgeEl = document.getElementById("gameSourceBadge");
  if (badgeEl && sel) {
    const selectedText = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : "Bộ câu hỏi sẵn có";
    badgeEl.textContent = `${selectedText} (${allCount} câu)`;
  }
  if (allCount === 0) {
    statusEl.textContent = mode === "custom"
      ? "Chưa có câu hỏi nhanh nào. Bấm '➕ Thêm câu hỏi nhanh' để tạo câu hỏi ngay!"
      : "Bài học này chưa có câu trắc nghiệm mở (hoặc chỉ có câu tự luận). Hãy chọn bài khác hoặc thêm câu hỏi nhanh!";
  } else {
    const tagUuTien = gameCoreState.prioritizedGrade
      ? ` · Ưu tiên Lớp ${gameCoreState.prioritizedGrade}`
      : "";
    statusEl.textContent = `✅ Đã sẵn sàng ${mcCount} câu trắc nghiệm 4 lựa chọn (${allCount} câu tổng cộng cho Đấu Trường Tốc Độ)${tagUuTien}.`;
  }
}

async function napChiTietBaiHocChoGame(lessonId) {
  if (!lessonId) return;
  if (gameCoreState.lessonDetailCache[lessonId]) {
    capNhatTrangThaiNguonCauHoi();
    return;
  }
  const existing = Array.isArray(duLieuBaiHoc)
    ? duLieuBaiHoc.find((row) => String(row[0] || "") === lessonId)
    : null;
  if (existing && existing[3] && existing[3] !== "[]") {
    const parsed = tachCauHoiTuBaiHoc(existing, true);
    if (parsed.length > 0) {
      gameCoreState.lessonDetailCache[lessonId] = existing;
      capNhatTrangThaiNguonCauHoi();
      return;
    }
  }

  gameCoreState.fetchingLessonId = lessonId;
  gameCoreState.lastLessonError = "";
  capNhatTrangThaiNguonCauHoi();

  try {
    let detailJson = null;
    try {
      const postRes = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "getStudentLessonDetail", id: lessonId, pin: "" })
      });
      detailJson = await postRes.json();
    } catch (_) {}

    if (!detailJson || /Unknown action/i.test(String(detailJson.error || ""))) {
      const getRes = await fetch(`${SCRIPT_URL}?action=getLessonDetail&id=${encodeURIComponent(lessonId)}`, {
        cache: "no-store"
      });
      detailJson = await getRes.json();
    }

    if (detailJson && detailJson.success && Array.isArray(detailJson.lesson)) {
      gameCoreState.lessonDetailCache[lessonId] = detailJson.lesson;
    } else if (detailJson && detailJson.error) {
      gameCoreState.lastLessonError = detailJson.error;
    } else {
      gameCoreState.lastLessonError = "Không tải được chi tiết bài học này.";
    }
  } catch (err) {
    gameCoreState.lastLessonError = "Không kết nối được tới máy chủ bài học.";
  } finally {
    gameCoreState.fetchingLessonId = "";
    capNhatTrangThaiNguonCauHoi();
    if (typeof lamMoiArenaKhiDoiNguon === "function") lamMoiArenaKhiDoiNguon();
  }
}

function veDanhSachCauHoiNhanh() {
  const wrap = document.getElementById("qqListWrap");
  const countEl = document.getElementById("qqListCount");
  const total = gameCoreState.quickQuestions.length;
  if (countEl) countEl.textContent = `Danh sách câu hỏi nhanh đã lưu (${total} câu)`;
  if (!wrap) return;

  wrap.innerHTML = "";
  if (total === 0) {
    const p = document.createElement("p");
    p.className = "pixel-hint";
    p.textContent = "Chưa có câu hỏi nhanh nào. Thêm câu hỏi mới hoặc dán danh sách bên trên.";
    wrap.appendChild(p);
    capNhatTrangThaiNguonCauHoi();
    return;
  }

  const labels = ["A", "B", "C", "D"];
  gameCoreState.quickQuestions.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "quick-q-item";

    const text = document.createElement("span");
    text.className = "quick-q-item-text";
    text.title = `${item.q} (Đúng: ${labels[item.ans]} - ${item.opts[item.ans]})`;
    text.textContent = `${idx + 1}. ${item.q} [${labels[item.ans]}]`;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-secondary btn-sm";
    delBtn.textContent = "🗑️";
    delBtn.setAttribute("aria-label", `Xóa câu hỏi nhanh ${idx + 1}`);
    delBtn.addEventListener("click", () => {
      gameCoreState.quickQuestions.splice(idx, 1);
      luuCauHoiNhanhVaoStorage();
      veDanhSachCauHoiNhanh();
    });

    card.appendChild(text);
    card.appendChild(delBtn);
    wrap.appendChild(card);
  });

  capNhatTrangThaiNguonCauHoi();
}

function themMotCauHoiNhanh() {
  const qEl = document.getElementById("qqQuestion");
  const oA = document.getElementById("qqOptA");
  const oB = document.getElementById("qqOptB");
  const oC = document.getElementById("qqOptC");
  const oD = document.getElementById("qqOptD");
  const corrEl = document.getElementById("qqCorrect");
  const expEl = document.getElementById("qqExplain");
  const statusEl = document.getElementById("gamePoolStatus");

  const q = qEl ? qEl.value.trim() : "";
  const opts = [oA, oB, oC, oD].map((el) => (el ? el.value.trim() : ""));
  if (!q || opts.some((o) => !o)) {
    if (statusEl) statusEl.textContent = "⚠️ Vui lòng nhập đầy đủ câu hỏi và cả 4 đáp án A, B, C, D.";
    return;
  }

  gameCoreState.quickQuestions.push({
    q,
    opts,
    ans: parseInt(corrEl ? corrEl.value : "0", 10) || 0,
    explanation: expEl ? expEl.value.trim() : ""
  });
  luuCauHoiNhanhVaoStorage();

  [qEl, oA, oB, oC, oD, expEl].forEach((el) => {
    if (el) el.value = "";
  });

  const sel = document.getElementById("gameSourceSelect");
  if (sel && sel.value === "sample") sel.value = "custom";
  veDanhSachCauHoiNhanh();
  if (typeof lamMoiArenaKhiDoiNguon === "function") lamMoiArenaKhiDoiNguon();
}

function nhapHangLoatCauHoiNhanh() {
  const bulkEl = document.getElementById("qqBulkText");
  const statusEl = document.getElementById("gamePoolStatus");
  const raw = bulkEl ? bulkEl.value.trim() : "";
  if (!raw) {
    if (statusEl) statusEl.textContent = "⚠️ Chưa có dữ liệu dòng nào để nhập.";
    return;
  }

  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let added = 0;
  lines.forEach((line) => {
    const parts = line.split("|").map((p) => p.trim());
    if (parts.length < 5) return;
    const [q, a, b, c, d, ansRaw, exp] = parts;
    if (!q || !a || !b || !c || !d) return;

    let ans = 0;
    const token = String(ansRaw || "A").trim().toUpperCase();
    if (token === "B" || token === "2") ans = 1;
    else if (token === "C" || token === "3") ans = 2;
    else if (token === "D" || token === "4") ans = 3;
    else if (token === "A" || token === "1") ans = 0;

    gameCoreState.quickQuestions.push({
      q,
      opts: [a, b, c, d],
      ans,
      explanation: exp || ""
    });
    added += 1;
  });

  if (added === 0) {
    if (statusEl) statusEl.textContent = "⚠️ Không nhận dạng được dòng hợp lệ. Định dạng: Câu hỏi | A | B | C | D | A/B/C/D";
    return;
  }

  luuCauHoiNhanhVaoStorage();
  if (bulkEl) bulkEl.value = "";
  const sel = document.getElementById("gameSourceSelect");
  if (sel && sel.value === "sample") sel.value = "custom";
  veDanhSachCauHoiNhanh();
  if (typeof lamMoiArenaKhiDoiNguon === "function") lamMoiArenaKhiDoiNguon();
  if (statusEl) statusEl.textContent = `✅ Đã nhập thêm ${added} câu hỏi nhanh!`;
}

function napDanhSachBaiHocVaoDropdownGame() {
  const group = document.getElementById("gameLessonOptGroup");
  const sel = document.getElementById("gameSourceSelect");
  if (!group || !sel) return;

  const prevVal = sel.value;
  group.innerHTML = "";

  const lessons = Array.isArray(duLieuBaiHoc) ? duLieuBaiHoc : [];
  const unlockedLessons = [];
  lessons.forEach((bai) => {
    const id = String(bai[0] || "").trim();
    const title = String(bai[1] || "Bài học không tên").trim();
    const mon = String(bai[5] || "").trim();
    const lop = String(bai[10] || "").trim();
    if (!id) return;
    if (typeof laDeKiemTraKhoaCheDo === "function" && laDeKiemTraKhoaCheDo(bai)) {
      return;
    }
    unlockedLessons.push({ id, title, mon, lop });
    const opt = document.createElement("option");
    opt.value = `lesson:${id}`;
    const prefix = [lop ? `Lớp ${lop}` : "", mon].filter(Boolean).join(" • ");
    opt.textContent = prefix ? `[${prefix}] ${title}` : title;
    group.appendChild(opt);
  });

  if (unlockedLessons.length === 0) {
    const emptyOpt = document.createElement("option");
    emptyOpt.disabled = true;
    emptyOpt.textContent = "(Chưa có bài ôn tập mở — dùng bộ câu hỏi sẵn có hoặc thêm câu hỏi nhanh)";
    group.appendChild(emptyOpt);
  }

  const urlParams = new URLSearchParams(window.location.search);
  const targetBai = urlParams.get("bai");
  const preferredGrade = typeof docKhoiLopHocSinh === "function" ? docKhoiLopHocSinh() : "";
  const gradeMatches = preferredGrade
    ? unlockedLessons.filter((item) => item.lop === preferredGrade)
    : [];
  const preferredMatch = gradeMatches.length ? gradeMatches[gradeMatches.length - 1] : null;
  gameCoreState.prioritizedGrade = "";

  if (targetBai && Array.from(sel.options).some((o) => o.value === `lesson:${targetBai}`)) {
    sel.value = `lesson:${targetBai}`;
    napChiTietBaiHocChoGame(targetBai);
  } else if (gameCoreState.userSelectedSource && Array.from(sel.options).some((o) => o.value === prevVal)) {
    sel.value = prevVal;
    if (preferredMatch && prevVal === `lesson:${preferredMatch.id}`) {
      gameCoreState.prioritizedGrade = preferredGrade;
    }
  } else if (preferredMatch) {
    sel.value = `lesson:${preferredMatch.id}`;
    gameCoreState.prioritizedGrade = preferredGrade;
    napChiTietBaiHocChoGame(preferredMatch.id);
  } else if (Array.from(sel.options).some((o) => o.value === prevVal)) {
    sel.value = prevVal;
  }

  capNhatTrangThaiNguonCauHoi();
}

function khoiTaoSauKhiTaiBaiHoc() {
  napDanhSachBaiHocVaoDropdownGame();
}

function chuyenTabTroChoi(tab) {
  gameCoreState.currentTab = tab;
  if (tab !== "arena" && typeof tamDungArenaKhiChuyenTab === "function") tamDungArenaKhiChuyenTab();
  if (tab !== "binary" && typeof tamDungBinaryKhiChuyenTab === "function") tamDungBinaryKhiChuyenTab();
  if (tab !== "meteor" && typeof tamDungMeteorKhiChuyenTab === "function") tamDungMeteorKhiChuyenTab();

  GAME_TABS.forEach(({ key, btn, panel }) => {
    const active = key === tab;
    const panelEl = document.getElementById(panel);
    const btnEl = document.getElementById(btn);
    if (panelEl) panelEl.hidden = !active;
    if (btnEl) {
      btnEl.classList.toggle("is-active", active);
      btnEl.setAttribute("aria-selected", String(active));
    }
  });
}

function khoiTaoGameCoreUI() {
  gameCoreState.quickQuestions = docCauHoiNhanhTuStorage();
  veDanhSachCauHoiNhanh();
  napDanhSachBaiHocVaoDropdownGame();

  const toggleBtn = document.getElementById("btnToggleQuickQ");
  const toggleSourceBtn = document.getElementById("btnToggleSourceConfig");
  const sourceExpanded = document.getElementById("gameSourceExpanded");
  const drawer = document.getElementById("quickQDrawer");
  const refreshBtn = document.getElementById("btnRefreshGameLessons");
  const addBtn = document.getElementById("btnAddQuickQ");
  const bulkBtn = document.getElementById("btnImportBulkQ");
  const clearBtn = document.getElementById("btnClearQuickQ");
  const sourceSel = document.getElementById("gameSourceSelect");

  if (toggleSourceBtn && sourceExpanded) {
    toggleSourceBtn.addEventListener("click", () => {
      const willOpen = sourceExpanded.hidden;
      sourceExpanded.hidden = !willOpen;
      toggleSourceBtn.setAttribute("aria-expanded", String(willOpen));
    });
  }

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", () => {
      if (sourceExpanded && sourceExpanded.hidden) {
        sourceExpanded.hidden = false;
        if (toggleSourceBtn) toggleSourceBtn.setAttribute("aria-expanded", "true");
        drawer.hidden = false;
        return;
      }
      drawer.hidden = !drawer.hidden;
    });
  }
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      if (typeof taiDanhSachBaiHoc === "function") taiDanhSachBaiHoc(true);
    });
  }
  if (addBtn) addBtn.addEventListener("click", themMotCauHoiNhanh);
  if (bulkBtn) bulkBtn.addEventListener("click", nhapHangLoatCauHoiNhanh);
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      gameCoreState.quickQuestions = [];
      luuCauHoiNhanhVaoStorage();
      veDanhSachCauHoiNhanh();
      if (typeof lamMoiArenaKhiDoiNguon === "function") lamMoiArenaKhiDoiNguon();
    });
  }
  if (sourceSel) {
    sourceSel.addEventListener("change", () => {
      gameCoreState.userSelectedSource = true;
      gameCoreState.lastLessonError = "";
      const val = sourceSel.value;
      const preferredGrade = typeof docKhoiLopHocSinh === "function" ? docKhoiLopHocSinh() : "";
      const selectedMatch = preferredGrade && val.startsWith("lesson:")
        ? (Array.isArray(duLieuBaiHoc) ? duLieuBaiHoc.find((r) => String(r[0] || "").trim() === val.slice(7)) : null)
        : null;
      gameCoreState.prioritizedGrade = selectedMatch && String(selectedMatch[10] || "").trim() === preferredGrade
        ? preferredGrade
        : "";
      if (val.startsWith("lesson:")) {
        napChiTietBaiHocChoGame(val.slice(7));
      } else {
        capNhatTrangThaiNguonCauHoi();
        if (typeof lamMoiArenaKhiDoiNguon === "function") lamMoiArenaKhiDoiNguon();
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get("game");
  if (tabParam && GAME_TABS.some((t) => t.key === tabParam)) {
    chuyenTabTroChoi(tabParam);
  }
}

document.addEventListener("DOMContentLoaded", khoiTaoGameCoreUI);
