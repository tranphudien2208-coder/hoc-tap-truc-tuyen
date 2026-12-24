"use strict";

/* ==========================================================================
   🧠 CÔNG CỤ TẠO SƠ ĐỒ TƯ DUY BẰNG AI (PROMPT → SVG TƯƠNG TÁC)
   Thầy Điền Tin Học — thaydientinhoc.id.vn
   - Gọi backend action: "generateMindmap" (cache phòng máy 6 giờ)
   - 6 chip prompt gợi ý + 6 mẫu offline 100% không cần mạng
   - 3 kiểu bố cục SVG: Tỏa tròn 2 phía | Cây logic ngang | Phân cấp dọc
   - Kéo Pan / Zoom / Fullscreen / Chế độ Tự ôn / Undo-Redo (Ctrl+Z / Ctrl+Y)
   - Xuất ảnh PNG nét 2× (đóng dấu Họ tên & Lớp), In PDF A4 ngang, Lưu/Mở JSON
   ========================================================================== */

(function () {
  const KHOA_QUOTA_MINDMAP = "hocTapMindmapDailyV1";
  const KHOA_PENDING_PROMPT = "hocTapPendingMindmapPrompt";
  const KHOA_MINDMAP_SAVED = "hocTapMindmapLastTreeV1";
  const KHOA_HO_SO_HS_MM = "hocTapStudentPassportV1";
  const DAILY_AI_LIMIT = 8;
  const BRANCH_COLORS = ["#2563eb", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#db2777"];
  const SVG_NS = "http://www.w3.org/2000/svg";

  const PROMPT_CHIPS = [
    {
      label: "🌐 Mạng & Internet (Lớp 6)",
      prompt: "Tạo sơ đồ tư duy bài Mạng máy tính và Internet lớp 6 gồm 4 nhánh chính: khái niệm, lợi ích, thiết bị kết nối và ví dụ thực tế"
    },
    {
      label: "🛡️ An toàn trên mạng",
      prompt: "Tạo sơ đồ tư duy về An toàn trên không gian mạng cho học sinh gồm 5 nhánh: mật khẩu mạnh, tránh lừa đảo, bảo vệ thông tin cá nhân, ứng xử văn minh và cách xử lý khi gặp nguy hiểm"
    },
    {
      label: "⚙️ Cấu tạo máy tính",
      prompt: "Tạo sơ đồ tư duy về cấu tạo phần cứng máy tính (CPU, RAM, ổ cứng SSD, Mainboard, GPU, nguồn PSU) và chức năng từng linh kiện"
    },
    {
      label: "🐍 Vòng lặp Python (Lớp 10)",
      prompt: "Tạo sơ đồ tư duy về cấu trúc lặp for và while trong Python lớp 10 kèm cú pháp, sự khác nhau và ví dụ ngắn"
    },
    {
      label: "🗄️ Cơ sở dữ liệu SQL (Lớp 11)",
      prompt: "Tạo sơ đồ tư duy về các câu lệnh SQL cơ bản lớp 11: SELECT, WHERE, ORDER BY, INSERT, UPDATE, DELETE kèm ví dụ"
    },
    {
      label: "📊 Thuật toán sắp xếp (Lớp 7)",
      prompt: "Tạo sơ đồ tư duy so sánh các thuật toán tìm kiếm tuần tự, nhị phân và sắp xếp nổi bọt, chọn, chèn cho học sinh lớp 7"
    }
  ];

  const OFFLINE_TEMPLATES = {
    network6: {
      label: "🌐 Mạng máy tính & Internet (Lớp 6)",
      tree: {
        title: "Mạng máy tính & Internet",
        icon: "🌐",
        branches: [
          {
            title: "Khái niệm mạng",
            icon: "🔗",
            color: "#2563eb",
            children: [
              { title: "≥ 2 thiết bị kết nối với nhau" },
              { title: "Chia sẻ dữ liệu & thiết bị dùng chung" },
              { title: "Mạng LAN (nội bộ) & WAN (diện rộng)" }
            ]
          },
          {
            title: "Thành phần chính",
            icon: "🖥️",
            color: "#16a34a",
            children: [
              { title: "Thiết bị đầu cuối: PC, điện thoại, máy in" },
              { title: "Thiết bị kết nối: Switch, Router Wi-Fi" },
              { title: "Môi trường truyền dẫn: cáp mạng, sóng Wi-Fi" }
            ]
          },
          {
            title: "Internet là gì?",
            icon: "🌍",
            color: "#9333ea",
            children: [
              { title: "Mạng liên kết hàng tỉ máy tính toàn cầu" },
              { title: "Không thuộc sở hữu của riêng cá nhân nào" },
              { title: "Học tập, tra cứu, giao tiếp, giải trí" }
            ]
          },
          {
            title: "Ví dụ thực tế",
            icon: "💡",
            color: "#ea580c",
            children: [
              { title: "Phòng máy trường học kết nối máy in chung" },
              { title: "Gọi video học trực tuyến qua Zoom/Meet" },
              { title: "Ôn bài trên thaydientinhoc.id.vn" }
            ]
          }
        ]
      }
    },
    hardware: {
      label: "⚙️ Phần cứng máy tính (Tiểu học – THPT)",
      tree: {
        title: "Phần cứng máy tính",
        icon: "🖥️",
        branches: [
          {
            title: "Khối xử lý & điều khiển",
            icon: "🔲",
            color: "#2563eb",
            children: [
              { title: "CPU: “Bộ não” tính toán & điều phối" },
              { title: "Mainboard: bo mạch kết nối mọi linh kiện" },
              { title: "GPU: xử lý đồ họa 3D, video & AI" }
            ]
          },
          {
            title: "Bộ nhớ & Lưu trữ",
            icon: "💾",
            color: "#16a34a",
            children: [
              { title: "RAM: nhớ tạm thời (mất khi tắt điện)" },
              { title: "SSD/HDD: lưu hệ điều hành & tệp lâu dài" }
            ]
          },
          {
            title: "Thiết bị Vào / Ra",
            icon: "⌨️",
            color: "#9333ea",
            children: [
              { title: "Vào: Bàn phím, chuột, micro, webcam" },
              { title: "Ra: Màn hình, loa, máy in, máy chiếu" }
            ]
          },
          {
            title: "Nguồn & Làm mát",
            icon: "⚡",
            color: "#ea580c",
            children: [
              { title: "PSU: đổi điện 220V → điện 1 chiều an toàn" },
              { title: "Quạt & tản nhiệt: giữ máy không quá nóng" }
            ]
          }
        ]
      }
    },
    safety: {
      label: "🛡️ An toàn trên không gian mạng",
      tree: {
        title: "An toàn trên mạng",
        icon: "🛡️",
        branches: [
          {
            title: "Bảo vệ tài khoản",
            icon: "🔐",
            color: "#2563eb",
            children: [
              { title: "Mật khẩu mạnh ≥ 8 ký tự (chữ, số, ký hiệu)" },
              { title: "Không dùng chung mật khẩu nhiều trang" },
              { title: "Bật xác thực 2 bước (2FA)" }
            ]
          },
          {
            title: "Giữ kín thông tin",
            icon: "🙈",
            color: "#16a34a",
            children: [
              { title: "Không chia sẻ CCCD, địa chỉ, SĐT công khai" },
              { title: "Không gửi mã OTP cho bất kỳ ai" }
            ]
          },
          {
            title: "Phòng tránh lừa đảo",
            icon: "🚨",
            color: "#ea580c",
            children: [
              { title: "Cảnh giác link lạ, trúng thưởng giả" },
              { title: "Kiểm tra tên miền thật trước khi đăng nhập" },
              { title: "Không tải phần mềm crack không rõ nguồn" }
            ]
          },
          {
            title: "Ứng xử văn minh",
            icon: "💬",
            color: "#db2777",
            children: [
              { title: "Tôn trọng người khác khi bình luận" },
              { title: "Báo thầy cô/ba mẹ khi bị bắt nạt mạng" }
            ]
          }
        ]
      }
    },
    binary: {
      label: "🔢 Hệ nhị phân & Biểu diễn dữ liệu",
      tree: {
        title: "Hệ nhị phân & Dữ liệu",
        icon: "🔢",
        branches: [
          {
            title: "Hệ nhị phân (cơ số 2)",
            icon: "💡",
            color: "#2563eb",
            children: [
              { title: "Chỉ dùng 2 chữ số: 0 và 1" },
              { title: "Phù hợp 2 trạng thái điện: Tắt / Bật" },
              { title: "Đổi 10→2: chia liên tiếp cho 2, lấy dư" }
            ]
          },
          {
            title: "Đơn vị đo dung lượng",
            icon: "📏",
            color: "#16a34a",
            children: [
              { title: "Bit (b): đơn vị nhỏ nhất (0 hoặc 1)" },
              { title: "1 Byte (B) = 8 bit" },
              { title: "1 KB = 1024 B → MB → GB → TB" }
            ]
          },
          {
            title: "Biểu diễn thông tin",
            icon: "🎨",
            color: "#9333ea",
            children: [
              { title: "Văn bản: bảng mã ASCII / Unicode" },
              { title: "Hình ảnh: lưới Pixel & màu RGB" },
              { title: "Âm thanh: lấy mẫu theo thời gian" }
            ]
          }
        ]
      }
    },
    python: {
      label: "🐍 Cấu trúc lặp & Hàm trong Python (Lớp 10)",
      tree: {
        title: "Lập trình Python cơ bản",
        icon: "🐍",
        branches: [
          {
            title: "Kiểu dữ liệu & Biến",
            icon: "📦",
            color: "#2563eb",
            children: [
              { title: "int (nguyên), float (thực), str (xâu), bool" },
              { title: "Nhập: input() → ép kiểu int()/float()" },
              { title: "Xuất: print(..., end='')" }
            ]
          },
          {
            title: "Rẽ nhánh if / elif / else",
            icon: "🔀",
            color: "#16a34a",
            children: [
              { title: "Kiểm tra điều kiện đúng/sai" },
              { title: "Thụt lề chuẩn 4 dấu cách" }
            ]
          },
          {
            title: "Vòng lặp for & while",
            icon: "🔁",
            color: "#9333ea",
            children: [
              { title: "for i in range(n): biết trước số lần lặp" },
              { title: "while đk: lặp khi điều kiện còn đúng" },
              { title: "break (dừng) & continue (bỏ qua lượt)" }
            ]
          },
          {
            title: "Danh sách (list) & Hàm",
            icon: "📋",
            color: "#ea580c",
            children: [
              { title: "a = [1, 2, 3], truy cập a[0], len(a)" },
              { title: "def ten_ham(tham_so): tái sử dụng code" }
            ]
          }
        ]
      }
    },
    sql: {
      label: "🗄️ Cơ sở dữ liệu & SQL (Lớp 11)",
      tree: {
        title: "Ngôn ngữ truy vấn SQL",
        icon: "🗄️",
        branches: [
          {
            title: "Định nghĩa bảng (DDL)",
            icon: "🏗️",
            color: "#2563eb",
            children: [
              { title: "CREATE TABLE: tạo bảng & kiểu cột" },
              { title: "PRIMARY KEY: khóa chính duy nhất" },
              { title: "FOREIGN KEY: khóa ngoại liên kết bảng" }
            ]
          },
          {
            title: "Truy vấn dữ liệu (SELECT)",
            icon: "🔍",
            color: "#16a34a",
            children: [
              { title: "SELECT cột FROM bảng" },
              { title: "WHERE: lọc theo điều kiện" },
              { title: "ORDER BY ... ASC/DESC: sắp xếp" },
              { title: "GROUP BY + COUNT/SUM/AVG" }
            ]
          },
          {
            title: "Cập nhật dữ liệu (DML)",
            icon: "✏️",
            color: "#ea580c",
            children: [
              { title: "INSERT INTO: thêm bản ghi mới" },
              { title: "UPDATE ... SET ... WHERE: sửa" },
              { title: "DELETE FROM ... WHERE: xóa" }
            ]
          },
          {
            title: "Liên kết nhiều bảng",
            icon: "🔗",
            color: "#9333ea",
            children: [
              { title: "INNER JOIN: lấy bản ghi khớp cả 2 bảng" },
              { title: "ON bảng1.id = bảng2.id" }
            ]
          }
        ]
      }
    }
  };

  const state = {
    initialized: false,
    tree: null,
    layout: "radial", // radial | horizontal | vertical
    zoom: 1,
    panX: 0,
    panY: 0,
    dragging: false,
    dragStart: { x: 0, y: 0, panX: 0, panY: 0 },
    selectedPath: null, // "" (root) | "0" | "0.1" | "0.1.2"
    studyMode: false,
    revealedSet: new Set(),
    collapsedSet: new Set(),
    undoStack: [],
    redoStack: [],
    loading: false,
    timerId: null,
    elapsedSec: 0,
    viewBox: { x: -460, y: -260, w: 920, h: 520 },
    fsActive: false,
    layoutBoxes: new Map() // path -> { x, y, w, h }
  };

  /* --- Helpers ngày, hạn mức, thông báo --- */
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function readDailyQuota() {
    const today = getTodayKey();
    try {
      const raw = localStorage.getItem(KHOA_QUOTA_MINDMAP);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && obj.date === today) {
          return { date: today, used: Math.max(0, Math.floor(Number(obj.used) || 0)) };
        }
      }
    } catch (_) {}
    return { date: today, used: 0 };
  }

  function writeDailyQuota(used) {
    try {
      localStorage.setItem(KHOA_QUOTA_MINDMAP, JSON.stringify({ date: getTodayKey(), used: Math.max(0, used) }));
    } catch (_) {}
    updateQuotaBadge();
  }

  function updateQuotaBadge() {
    const el = document.getElementById("mindmapQuotaBadge");
    if (!el) return;
    const q = readDailyQuota();
    const left = Math.max(0, DAILY_AI_LIMIT - q.used);
    el.textContent = `✨ Còn ${left}/${DAILY_AI_LIMIT} lượt tạo AI hôm nay`;
    el.classList.toggle("is-low", left <= 2);
  }

  function setStatus(msg, kind) {
    const el = document.getElementById("mindmapStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "mindmap-status" + (kind ? ` is-${kind}` : "");
    el.hidden = !msg;
  }

  function getApiUrl() {
    if (typeof ESSAY_API_URL !== "undefined" && ESSAY_API_URL) return ESSAY_API_URL;
    if (typeof window.ESSAY_API_URL === "string" && window.ESSAY_API_URL) return window.ESSAY_API_URL;
    return "";
  }

  function cloneTree(tree) {
    return JSON.parse(JSON.stringify(tree || OFFLINE_TEMPLATES.network6.tree));
  }

  function pushHistory() {
    if (!state.tree) return;
    state.undoStack.push(cloneTree(state.tree));
    if (state.undoStack.length > 30) state.undoStack.shift();
    state.redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    const uBtn = document.getElementById("mindmapUndoBtn");
    const rBtn = document.getElementById("mindmapRedoBtn");
    if (uBtn) uBtn.disabled = state.undoStack.length === 0;
    if (rBtn) rBtn.disabled = state.redoStack.length === 0;
  }

  function saveLastTree() {
    try {
      if (state.tree) localStorage.setItem(KHOA_MINDMAP_SAVED, JSON.stringify(state.tree));
    } catch (_) {}
  }

  function grantMindmapReward() {
    if (typeof window.congThuongBaiThucHanh === "function") {
      window.congThuongBaiThucHanh("mindmap-first", 25, "Tạo Sơ đồ tư duy AI");
    } else if (typeof window.congThuongHocTap === "function") {
      try {
        const key = "hocTapToolChallengesDoneV1";
        const done = JSON.parse(localStorage.getItem(key) || "{}");
        if (!done["mindmap-first"]) {
          done["mindmap-first"] = true;
          localStorage.setItem(key, JSON.stringify(done));
          window.congThuongHocTap({ xp: 25, reason: "Tạo Sơ đồ tư duy AI" });
        }
      } catch (_) {}
    }
  }

  /* --- Truy cập nút theo đường dẫn ("", "0", "0.2", "0.2.1") --- */
  function parsePath(pathStr) {
    if (!pathStr) return [];
    return String(pathStr).split(".").map((n) => parseInt(n, 10)).filter((n) => Number.isInteger(n) && n >= 0);
  }

  function getNodeByPath(tree, pathStr) {
    if (!tree) return null;
    if (!pathStr) return tree;
    const idx = parsePath(pathStr);
    if (!idx.length) return tree;
    let cur = tree.branches && tree.branches[idx[0]];
    for (let i = 1; i < idx.length; i += 1) {
      if (!cur || !Array.isArray(cur.children)) return null;
      cur = cur.children[idx[i]];
    }
    return cur || null;
  }

  function getBranchColorForPath(tree, pathStr) {
    if (!pathStr) return "#2563eb";
    const first = parsePath(pathStr)[0];
    const br = tree && tree.branches && tree.branches[first];
    return (br && br.color) || BRANCH_COLORS[(first || 0) % BRANCH_COLORS.length];
  }

  /* --- Tách dòng văn bản sắc nét trong SVG --- */
  function wrapTextLines(text, maxChars, maxLines) {
    const clean = String(text || "").trim().replace(/\s+/g, " ");
    if (!clean) return [""];
    const words = clean.split(" ");
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      if (!current) {
        current = w;
      } else if ((current + " " + w).length <= maxChars) {
        current += " " + w;
      } else {
        lines.push(current);
        current = w;
        if (lines.length === maxLines - 1) break;
      }
    }
    if (current) {
      const restIdx = lines.reduce((sum, l) => sum + l.split(" ").length, 0) + current.split(" ").length;
      if (lines.length === maxLines - 1 && restIdx < words.length) {
        lines.push((current + " " + words.slice(restIdx).join(" ")).slice(0, maxChars - 1) + "…");
      } else {
        lines.push(current.length > maxChars + 2 ? current.slice(0, maxChars) + "…" : current);
      }
    }
    return lines.slice(0, maxLines);
  }

  function measureNodeBox(title, note, depth) {
    const isRoot = depth === 0;
    const isBr = depth === 1;
    const maxChars = isRoot ? 18 : (isBr ? 20 : 24);
    const maxLines = isRoot ? 3 : 2;
    const lines = wrapTextLines(title, maxChars, maxLines);
    const longest = Math.max(...lines.map((l) => l.length), 6);
    const fontSize = isRoot ? 16 : (isBr ? 13.5 : 12);
    const charW = isRoot ? 9.2 : (isBr ? 7.6 : 6.9);
    const padX = isRoot ? 26 : (isBr ? 18 : 14);
    const padY = isRoot ? 16 : (isBr ? 11 : 9);
    const lineH = fontSize * 1.28;
    const noteLines = note && depth > 0 && !state.studyMode ? wrapTextLines(note, 28, 2) : [];
    const w = Math.max(isRoot ? 168 : (isBr ? 138 : 118), Math.min(isRoot ? 250 : 240, longest * charW + padX * 2 + (isRoot || isBr ? 20 : 0)));
    const h = lines.length * lineH + padY * 2 + (noteLines.length ? noteLines.length * 12.5 + 4 : 0);
    return { w, h, lines, noteLines, fontSize, lineH };
  }

  /* --- Tính tọa độ cho 3 kiểu bố cục (radial / horizontal / vertical) --- */
  function buildVisibleSubtree(node, path, depth, color) {
    const collapsed = depth >= 1 && state.collapsedSet.has(path);
    const hiddenByStudy = state.studyMode && depth >= 2 && !state.revealedSet.has(path);
    const displayTitle = hiddenByStudy ? "❓ Bấm để xem" : (node.title || "Ý mới");
    const displayIcon = hiddenByStudy ? "" : (node.icon || "");
    const displayNote = hiddenByStudy ? "" : (node.note || "");
    const box = measureNodeBox((displayIcon ? `${displayIcon} ` : "") + displayTitle, displayNote, depth);
    const rawChildren = Array.isArray(node.children) ? node.children : [];
    const children = (!collapsed && depth < 3)
      ? rawChildren.map((ch, idx) => buildVisibleSubtree(ch, path ? `${path}.${idx}` : String(idx), depth + 1, color))
      : [];
    return {
      path,
      depth,
      color,
      node,
      displayTitle,
      displayIcon,
      displayNote,
      hiddenByStudy,
      collapsed,
      hasHiddenChildren: rawChildren.length > 0 && collapsed,
      childCount: rawChildren.length,
      w: box.w,
      h: box.h,
      box,
      children,
      x: 0,
      y: 0,
      subH: box.h,
      subW: box.w
    };
  }

  function calcSubHeight(item, gapY) {
    if (!item.children.length) {
      item.subH = item.h;
      return item.subH;
    }
    let total = 0;
    item.children.forEach((c, idx) => {
      total += calcSubHeight(c, gapY);
      if (idx > 0) total += gapY;
    });
    item.subH = Math.max(item.h, total);
    return item.subH;
  }

  function placeHorizontal(item, x, centerY, dir, gapX, gapY) {
    item.x = x;
    item.y = centerY;
    if (!item.children.length) return;
    let total = 0;
    item.children.forEach((c, idx) => {
      total += c.subH + (idx > 0 ? gapY : 0);
    });
    let cursorY = centerY - total / 2;
    item.children.forEach((c) => {
      const cy = cursorY + c.subH / 2;
      const cx = x + dir * (item.w / 2 + gapX + c.w / 2);
      placeHorizontal(c, cx, cy, dir, gapX, gapY);
      cursorY += c.subH + gapY;
    });
  }

  function calcSubWidth(item, gapX) {
    if (!item.children.length) {
      item.subW = item.w;
      return item.subW;
    }
    let total = 0;
    item.children.forEach((c, idx) => {
      total += calcSubWidth(c, gapX);
      if (idx > 0) total += gapX;
    });
    item.subW = Math.max(item.w, total);
    return item.subW;
  }

  function placeVertical(item, centerX, y, gapX, gapY) {
    item.x = centerX;
    item.y = y;
    if (!item.children.length) return;
    let total = 0;
    item.children.forEach((c, idx) => {
      total += c.subW + (idx > 0 ? gapX : 0);
    });
    let cursorX = centerX - total / 2;
    item.children.forEach((c) => {
      const cx = cursorX + c.subW / 2;
      const cy = y + item.h / 2 + gapY + c.h / 2;
      placeVertical(c, cx, cy, gapX, gapY);
      cursorX += c.subW + gapX;
    });
  }

  function computeLayout(tree, layoutMode) {
    const rootBox = measureNodeBox((tree.icon ? `${tree.icon} ` : "") + (tree.title || "Sơ đồ tư duy"), "", 0);
    const root = {
      path: "",
      depth: 0,
      color: "#2563eb",
      node: tree,
      displayTitle: tree.title || "Sơ đồ tư duy",
      displayIcon: tree.icon || "🧠",
      displayNote: "",
      hiddenByStudy: false,
      collapsed: false,
      hasHiddenChildren: false,
      childCount: (tree.branches || []).length,
      w: rootBox.w,
      h: rootBox.h,
      box: rootBox,
      children: [],
      x: 0,
      y: 0
    };

    const branches = Array.isArray(tree.branches) ? tree.branches : [];
    const branchItems = branches.map((br, idx) => {
      const col = br.color || BRANCH_COLORS[idx % BRANCH_COLORS.length];
      return buildVisibleSubtree(br, String(idx), 1, col);
    });
    root.children = branchItems;

    const edges = [];
    const nodes = [root];
    const collectEdges = (parent, dirHint) => {
      parent.children.forEach((child) => {
        edges.push({ from: parent, to: child, color: child.color, dir: dirHint });
        nodes.push(child);
        collectEdges(child, dirHint);
      });
    };

    if (layoutMode === "vertical") {
      const gapX = 24;
      const gapY = 66;
      calcSubWidth(root, gapX);
      placeVertical(root, 0, 0, gapX, gapY);
      collectEdges(root, "down");
    } else if (layoutMode === "horizontal") {
      const gapX = 58;
      const gapY = 18;
      calcSubHeight(root, gapY);
      placeHorizontal(root, 0, 0, 1, gapX, gapY);
      collectEdges(root, "right");
    } else {
      // Radial 2 phía: chia đều nhánh sang phải và trái cân đối
      const gapX = 56;
      const gapY = 20;
      const rightItems = [];
      const leftItems = [];
      branchItems.forEach((item, idx) => {
        calcSubHeight(item, gapY);
        if (idx % 2 === 0) rightItems.push(item);
        else leftItems.push(item);
      });
      const layoutSide = (list, dir) => {
        if (!list.length) return;
        const totalH = list.reduce((s, it, i) => s + it.subH + (i > 0 ? gapY * 1.4 : 0), 0);
        let curY = -totalH / 2;
        list.forEach((it) => {
          const cy = curY + it.subH / 2;
          const cx = dir * (root.w / 2 + gapX + it.w / 2);
          placeHorizontal(it, cx, cy, dir, gapX - 8, gapY);
          edges.push({ from: root, to: it, color: it.color, dir: dir > 0 ? "right" : "left" });
          nodes.push(it);
          collectEdges(it, dir > 0 ? "right" : "left");
          curY += it.subH + gapY * 1.4;
        });
      };
      layoutSide(rightItems, 1);
      layoutSide(leftItems, -1);
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach((n) => {
      minX = Math.min(minX, n.x - n.w / 2);
      maxX = Math.max(maxX, n.x + n.w / 2);
      minY = Math.min(minY, n.y - n.h / 2);
      maxY = Math.max(maxY, n.y + n.h / 2);
    });
    const pad = 48;
    const bounds = {
      x: minX - pad,
      y: minY - pad,
      w: Math.max(420, maxX - minX + pad * 2),
      h: Math.max(260, maxY - minY + pad * 2)
    };
    return { nodes, edges, bounds };
  }

  /* --- Render SVG thuần sắc nét --- */
  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  function applyTransform() {
    const vp = document.getElementById("mindmapViewport");
    if (!vp) return;
    vp.setAttribute("transform", `translate(${state.panX} ${state.panY}) scale(${state.zoom})`);
    const zLbl = document.getElementById("mindmapZoomLabel");
    if (zLbl) zLbl.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function fitToView() {
    const svg = document.getElementById("mindmapSvg");
    if (!svg || !state.tree) return;
    const { bounds } = computeLayout(state.tree, state.layout);
    const rect = svg.getBoundingClientRect();
    const viewW = rect.width > 50 ? rect.width : 880;
    const viewH = rect.height > 50 ? rect.height : 460;
    const scale = Math.max(0.38, Math.min(1.35, Math.min(viewW / bounds.w, viewH / bounds.h) * 0.94));
    state.zoom = scale;
    const cx = bounds.x + bounds.w / 2;
    const cy = bounds.y + bounds.h / 2;
    state.panX = viewW / 2 - cx * scale;
    state.panY = viewH / 2 - cy * scale;
    applyTransform();
  }

  function renderMindmap(shouldFit) {
    const svg = document.getElementById("mindmapSvg");
    if (!svg || !state.tree) return;
    const isDark = document.body.classList.contains("dark-mode");
    const rect = svg.getBoundingClientRect();
    const viewW = rect.width > 50 ? Math.round(rect.width) : 880;
    const viewH = rect.height > 50 ? Math.round(rect.height) : 460;
    svg.setAttribute("viewBox", `0 0 ${viewW} ${viewH}`);

    const { nodes, edges } = computeLayout(state.tree, state.layout);
    state.layoutBoxes = new Map();

    // Xóa cũ & tạo defs gradient trung tâm
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const defs = svgEl("defs");
    const rootGrad = svgEl("linearGradient", { id: "mmRootGrad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
    rootGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#2563eb" }));
    rootGrad.appendChild(svgEl("stop", { offset: "55%", "stop-color": "#7c3aed" }));
    rootGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#a855f7" }));
    defs.appendChild(rootGrad);
    svg.appendChild(defs);

    const vp = svgEl("g", { id: "mindmapViewport" });
    svg.appendChild(vp);

    // 1. Vẽ các đường nối cong Bézier
    edges.forEach((ed) => {
      let d = "";
      if (ed.dir === "down") {
        const x1 = ed.from.x, y1 = ed.from.y + ed.from.h / 2;
        const x2 = ed.to.x, y2 = ed.to.y - ed.to.h / 2;
        const midY = (y1 + y2) / 2;
        d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
      } else {
        const dirSign = ed.dir === "left" ? -1 : 1;
        const x1 = ed.from.x + dirSign * (ed.from.w / 2);
        const y1 = ed.from.y;
        const x2 = ed.to.x - dirSign * (ed.to.w / 2);
        const y2 = ed.to.y;
        const dx = Math.abs(x2 - x1) * 0.52;
        d = `M ${x1} ${y1} C ${x1 + dirSign * dx} ${y1}, ${x2 - dirSign * dx} ${y2}, ${x2} ${y2}`;
      }
      const strokeW = ed.to.depth === 1 ? 3.4 : (ed.to.depth === 2 ? 2.4 : 1.7);
      vp.appendChild(svgEl("path", {
        d,
        fill: "none",
        stroke: ed.color,
        "stroke-width": strokeW,
        "stroke-linecap": "round",
        "stroke-opacity": isDark ? "0.88" : "0.78"
      }));
    });

    // 2. Vẽ từng nút
    nodes.forEach((n) => {
      state.layoutBoxes.set(n.path, { x: n.x, y: n.y, w: n.w, h: n.h });
      const isSel = state.selectedPath === n.path;
      const g = svgEl("g", {
        class: `mm-node mm-depth-${n.depth}${isSel ? " is-selected" : ""}`,
        "data-path": n.path,
        transform: `translate(${n.x - n.w / 2} ${n.y - n.h / 2})`,
        style: "cursor:pointer"
      });

      const rx = n.depth === 0 ? 18 : (n.depth === 1 ? 13 : 10);
      let fill = isDark ? "#1e293b" : "#ffffff";
      let stroke = n.color;
      let strokeW = n.depth === 1 ? 2.5 : 1.6;
      let textColor = isDark ? "#f1f5f9" : "#0f172a";

      if (n.depth === 0) {
        fill = "url(#mmRootGrad)";
        stroke = isSel ? "#fde047" : "#ffffff";
        strokeW = isSel ? 3.2 : 2;
        textColor = "#ffffff";
      } else if (n.depth === 1) {
        fill = isDark ? "#162033" : "#ffffff";
        strokeW = isSel ? 3.6 : 2.6;
        if (isSel) stroke = "#f59e0b";
      } else {
        if (n.hiddenByStudy) {
          fill = isDark ? "#312e81" : "#eef2ff";
          stroke = "#6366f1";
          textColor = isDark ? "#e0e7ff" : "#3730a3";
        } else if (isSel) {
          stroke = "#f59e0b";
          strokeW = 2.8;
        }
      }

      g.appendChild(svgEl("rect", {
        x: 0,
        y: 0,
        width: n.w,
        height: n.h,
        rx,
        ry: rx,
        fill,
        stroke,
        "stroke-width": strokeW
      }));

      // Thanh màu nhấn trái cho nhánh cấp 2–3
      if (n.depth >= 2 && !n.hiddenByStudy) {
        g.appendChild(svgEl("rect", {
          x: 0,
          y: 6,
          width: 4.5,
          height: Math.max(8, n.h - 12),
          rx: 2,
          fill: n.color
        }));
      }

      // Văn bản chính
      const { lines, noteLines, fontSize, lineH } = n.box;
      const totalTextH = lines.length * lineH + (noteLines.length ? noteLines.length * 12.5 + 4 : 0);
      let startY = (n.h - totalTextH) / 2 + fontSize * 0.85;
      lines.forEach((line) => {
        const txt = svgEl("text", {
          x: n.w / 2,
          y: startY,
          "text-anchor": "middle",
          fill: textColor,
          "font-size": fontSize,
          "font-weight": n.depth <= 1 ? "800" : "600",
          "font-family": "'Be Vietnam Pro', system-ui, sans-serif"
        });
        txt.textContent = line;
        g.appendChild(txt);
        startY += lineH;
      });

      if (noteLines.length) {
        startY += 2;
        noteLines.forEach((nl) => {
          const nt = svgEl("text", {
            x: n.w / 2,
            y: startY,
            "text-anchor": "middle",
            fill: isDark ? "#94a3b8" : "#64748b",
            "font-size": 10.5,
            "font-weight": "500",
            "font-family": "'Be Vietnam Pro', system-ui, sans-serif"
          });
          nt.textContent = nl;
          g.appendChild(nt);
          startY += 12.5;
        });
      }

      // Chấm số nhánh con đang bị ẩn (thu gọn)
      if (n.hasHiddenChildren) {
        const bx = n.w - 10;
        const by = n.h / 2;
        g.appendChild(svgEl("circle", { cx: bx, cy: by, r: 10, fill: n.color, stroke: "#ffffff", "stroke-width": 1.5 }));
        const ct = svgEl("text", {
          x: bx,
          y: by + 3.5,
          "text-anchor": "middle",
          fill: "#ffffff",
          "font-size": 10,
          "font-weight": "800",
          "font-family": "'Be Vietnam Pro', sans-serif"
        });
        ct.textContent = `+${n.childCount}`;
        g.appendChild(ct);
      }

      g.addEventListener("click", (e) => {
        e.stopPropagation();
        if (n.hiddenByStudy) {
          state.revealedSet.add(n.path);
          renderMindmap(false);
          return;
        }
        state.selectedPath = n.path;
        updateNodeActionBar();
        renderMindmap(false);
      });

      g.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        if (n.hiddenByStudy) return;
        state.selectedPath = n.path;
        editSelectedNode();
      });

      vp.appendChild(g);
    });

    if (shouldFit) {
      requestAnimationFrame(() => fitToView());
    } else {
      applyTransform();
    }
    updateNodeActionBar();
  }

  /* --- Thanh thao tác mini khi chọn nút --- */
  function updateNodeActionBar() {
    const bar = document.getElementById("mindmapNodeBar");
    if (!bar) return;
    if (state.selectedPath === null || !state.tree) {
      bar.hidden = true;
      return;
    }
    const node = getNodeByPath(state.tree, state.selectedPath);
    if (!node) {
      state.selectedPath = null;
      bar.hidden = true;
      return;
    }
    const depth = state.selectedPath === "" ? 0 : parsePath(state.selectedPath).length;
    const lbl = document.getElementById("mindmapSelectedLabel");
    if (lbl) lbl.textContent = `${node.icon || (depth === 0 ? "🧠" : "•")} ${String(node.title || "").slice(0, 26)}`;
    const addBtn = document.getElementById("mmBtnAddChild");
    const colorBtn = document.getElementById("mmBtnColor");
    const toggleBtn = document.getElementById("mmBtnToggleFold");
    const delBtn = document.getElementById("mmBtnDelete");
    if (addBtn) addBtn.disabled = depth >= 3;
    if (colorBtn) colorBtn.hidden = depth !== 1;
    if (toggleBtn) {
      const hasKids = Array.isArray(node.children) && node.children.length > 0;
      toggleBtn.hidden = depth === 0 || !hasKids;
      toggleBtn.textContent = state.collapsedSet.has(state.selectedPath) ? "👁️ Hiện con" : "🙈 Ẩn con";
    }
    if (delBtn) delBtn.hidden = depth === 0;
    bar.hidden = false;
  }

  function editSelectedNode() {
    if (state.selectedPath === null || !state.tree) return;
    const node = getNodeByPath(state.tree, state.selectedPath);
    if (!node) return;
    const depth = state.selectedPath === "" ? 0 : parsePath(state.selectedPath).length;
    const newTitle = window.prompt("Nhập nội dung nút mới:", node.title || "");
    if (newTitle === null) return;
    const cleanTitle = newTitle.trim().slice(0, 80);
    if (!cleanTitle) return;
    pushHistory();
    node.title = cleanTitle;
    if (depth >= 1 && depth <= 2) {
      const newNote = window.prompt("Ghi chú / ví dụ ngắn (có thể để trống):", node.note || "");
      if (newNote !== null) node.note = newNote.trim().slice(0, 180);
    }
    saveLastTree();
    grantMindmapReward();
    renderMindmap(false);
  }

  function addChildToSelected() {
    if (state.selectedPath === null || !state.tree) return;
    const node = getNodeByPath(state.tree, state.selectedPath);
    if (!node) return;
    const depth = state.selectedPath === "" ? 0 : parsePath(state.selectedPath).length;
    if (depth >= 3) {
      setStatus("Sơ đồ tư duy tối đa 3 tầng nhánh để giữ gọn dễ nhìn nhé!", "info");
      return;
    }
    const label = depth === 0 ? "Tên nhánh chính mới:" : "Nội dung ý con mới:";
    const text = window.prompt(label, "");
    if (text === null || !text.trim()) return;
    pushHistory();
    if (depth === 0) {
      if (!Array.isArray(node.branches)) node.branches = [];
      const col = BRANCH_COLORS[node.branches.length % BRANCH_COLORS.length];
      node.branches.push({ title: text.trim().slice(0, 50), icon: "✨", color: col, children: [] });
      state.selectedPath = String(node.branches.length - 1);
    } else {
      if (!Array.isArray(node.children)) node.children = [];
      state.collapsedSet.delete(state.selectedPath);
      node.children.push({ title: text.trim().slice(0, 65) });
      state.selectedPath = `${state.selectedPath}.${node.children.length - 1}`;
    }
    saveLastTree();
    grantMindmapReward();
    renderMindmap(true);
  }

  function cycleColorSelected() {
    if (state.selectedPath === null || !state.tree) return;
    const idx = parsePath(state.selectedPath);
    if (idx.length !== 1) return;
    const br = state.tree.branches && state.tree.branches[idx[0]];
    if (!br) return;
    pushHistory();
    const cur = BRANCH_COLORS.indexOf(String(br.color || "").toLowerCase());
    br.color = BRANCH_COLORS[(cur + 1) % BRANCH_COLORS.length];
    saveLastTree();
    renderMindmap(false);
  }

  function toggleFoldSelected() {
    if (!state.selectedPath) return;
    if (state.collapsedSet.has(state.selectedPath)) state.collapsedSet.delete(state.selectedPath);
    else state.collapsedSet.add(state.selectedPath);
    renderMindmap(false);
  }

  function deleteSelectedNode() {
    if (!state.selectedPath || !state.tree) return;
    const idx = parsePath(state.selectedPath);
    if (!idx.length) return;
    if (!window.confirm("Xóa nhánh này cùng các nhánh con bên trong?")) return;
    pushHistory();
    if (idx.length === 1) {
      state.tree.branches.splice(idx[0], 1);
    } else {
      const parentPath = idx.slice(0, -1).join(".");
      const parent = getNodeByPath(state.tree, parentPath);
      if (parent && Array.isArray(parent.children)) {
        parent.children.splice(idx[idx.length - 1], 1);
      }
    }
    state.selectedPath = null;
    saveLastTree();
    renderMindmap(true);
  }

  function undoMindmap() {
    if (!state.undoStack.length) return;
    state.redoStack.push(cloneTree(state.tree));
    state.tree = state.undoStack.pop();
    state.selectedPath = null;
    saveLastTree();
    updateHistoryButtons();
    renderMindmap(true);
  }

  function redoMindmap() {
    if (!state.redoStack.length) return;
    state.undoStack.push(cloneTree(state.tree));
    state.tree = state.redoStack.pop();
    state.selectedPath = null;
    saveLastTree();
    updateHistoryButtons();
    renderMindmap(true);
  }

  /* --- Chuyển đổi bố cục & chế độ Tự ôn --- */
  function setLayout(mode) {
    if (!["radial", "horizontal", "vertical"].includes(mode)) return;
    state.layout = mode;
    document.querySelectorAll("#panelMindmap [data-mm-layout]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-mm-layout") === mode);
    });
    renderMindmap(true);
  }

  function toggleStudyMode() {
    state.studyMode = !state.studyMode;
    state.revealedSet.clear();
    const btn = document.getElementById("mindmapStudyBtn");
    if (btn) {
      btn.classList.toggle("is-active", state.studyMode);
      btn.textContent = state.studyMode ? "👁️ Hiện lại toàn bộ" : "🎯 Tự ôn (Ẩn nhánh con)";
    }
    setStatus(state.studyMode ? "🎯 Đang bật Tự ôn: hãy bấm vào từng ô ❓ để mở kiểm tra trí nhớ!" : "", "info");
    renderMindmap(false);
  }

  function setLoading(isLoading) {
    state.loading = isLoading;
    const genBtn = document.getElementById("mindmapGenerateBtn");
    const editBtn = document.getElementById("mindmapEditAiBtn");
    if (genBtn) genBtn.disabled = isLoading;
    if (editBtn) editBtn.disabled = isLoading;

    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (isLoading) {
      state.elapsedSec = 0;
      setStatus("⏳ AI đang thiết kế sơ đồ tư duy... (0s)", "loading");
      state.timerId = setInterval(() => {
        state.elapsedSec += 1;
        setStatus(`⏳ AI đang thiết kế sơ đồ tư duy... (${state.elapsedSec}s)`, "loading");
      }, 1000);
    }
  }

  /* --- Gọi AI tạo mới / chỉnh sửa Sơ đồ tư duy --- */
  async function callMindmapAI(isEditMode) {
    if (state.loading) return;
    const promptEl = document.getElementById("mindmapPromptInput");
    const promptText = String(promptEl ? promptEl.value : "").trim();
    if (promptText.length < 3) {
      setStatus("⚠️ Em hãy nhập chủ đề hoặc yêu cầu tạo sơ đồ tư duy (ít nhất 3 ký tự).", "error");
      promptEl?.focus();
      return;
    }
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      setStatus("⚠️ Chưa cấu hình địa chỉ máy chủ AI. Em hãy chọn 1 mẫu Offline để dùng ngay nhé!", "error");
      return;
    }

    const q = readDailyQuota();
    if (!isEditMode && q.used >= DAILY_AI_LIMIT) {
      setStatus(`⚠️ Máy này đã dùng hết ${DAILY_AI_LIMIT}/${DAILY_AI_LIMIT} lượt tạo AI mới hôm nay. Em vẫn có thể mở mẫu Offline hoặc chỉnh sửa trực tiếp trên sơ đồ!`, "error");
      return;
    }

    const level = document.getElementById("mindmapLevelSelect")?.value || "general";
    const detail = document.getElementById("mindmapDetailSelect")?.value || "standard";
    const payload = {
      action: "generateMindmap",
      prompt: promptText.slice(0, 4000),
      level,
      detail
    };
    if (isEditMode && state.tree) {
      payload.existingTree = state.tree;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data || !data.success || !data.mindmap) {
        throw new Error((data && data.error) || "Không thể tạo sơ đồ tư duy từ AI");
      }
      pushHistory();
      state.tree = data.mindmap;
      state.selectedPath = null;
      state.collapsedSet.clear();
      state.revealedSet.clear();
      state.studyMode = false;
      const studyBtn = document.getElementById("mindmapStudyBtn");
      if (studyBtn) {
        studyBtn.classList.remove("is-active");
        studyBtn.textContent = "🎯 Tự ôn (Ẩn nhánh con)";
      }

      if (!data.cached) {
        writeDailyQuota(q.used + 1);
      }
      saveLastTree();
      grantMindmapReward();
      renderMindmap(true);

      if (data.cached) {
        setStatus("⚡ Đã nhận sơ đồ từ cache phòng máy — không tốn lượt AI hôm nay!", "ok");
      } else {
        setStatus(isEditMode ? "✅ AI đã chỉnh sửa sơ đồ theo yêu cầu của em!" : "✅ Đã tạo xong Sơ đồ tư duy! Bấm vào từng nút để chỉnh sửa hoặc xuất PNG nộp bài.", "ok");
      }
    } catch (err) {
      setStatus(`❌ ${err && err.message ? err.message : "Kết nối AI gián đoạn — em có thể thử lại hoặc chọn mẫu Offline nhé!"}`, "error");
    } finally {
      setLoading(false);
    }
  }

  /* --- Xuất PNG nét 2×, In PDF A4 ngang, Lưu/Mở JSON --- */
  function getStampInfo() {
    const name = String(document.getElementById("mindmapStudentName")?.value || "").trim();
    const cls = String(document.getElementById("mindmapStudentClass")?.value || "").trim();
    return { name, cls, text: [name, cls ? `Lớp ${cls}` : ""].filter(Boolean).join(" · ") };
  }

  function exportPng() {
    if (!state.tree) return;
    const isDark = document.body.classList.contains("dark-mode");
    const { bounds } = computeLayout(state.tree, state.layout);
    const scale = 2;
    const padFooter = 54;
    const exportW = Math.ceil(bounds.w + 40);
    const exportH = Math.ceil(bounds.h + 40 + padFooter);

    // Clone SVG chuẩn viewBox theo toàn bộ bounds sơ đồ
    const clone = document.createElementNS(SVG_NS, "svg");
    clone.setAttribute("xmlns", SVG_NS);
    clone.setAttribute("width", String(exportW));
    clone.setAttribute("height", String(exportH));
    clone.setAttribute("viewBox", `${bounds.x - 20} ${bounds.y - 20} ${exportW} ${exportH}`);

    const origSvg = document.getElementById("mindmapSvg");
    const origDefs = origSvg && origSvg.querySelector("defs");
    const origVp = origSvg && origSvg.querySelector("#mindmapViewport");
    if (!origVp) return;

    const bgRect = svgEl("rect", {
      x: bounds.x - 20,
      y: bounds.y - 20,
      width: exportW,
      height: exportH,
      fill: isDark ? "#0b1120" : "#f8fafc"
    });
    clone.appendChild(bgRect);
    if (origDefs) clone.appendChild(origDefs.cloneNode(true));
    const vpClone = origVp.cloneNode(true);
    vpClone.setAttribute("transform", "translate(0 0) scale(1)");
    clone.appendChild(vpClone);

    const xml = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = exportW * scale;
      canvas.height = exportH * scale;
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.fillStyle = isDark ? "#0b1120" : "#f8fafc";
      ctx.fillRect(0, 0, exportW, exportH);
      ctx.drawImage(img, 0, 0, exportW, exportH);
      URL.revokeObjectURL(url);

      // Đóng dấu tên học sinh, lớp & thương hiệu ở góc dưới ảnh
      const stamp = getStampInfo();
      ctx.fillStyle = isDark ? "rgba(15,23,42,0.88)" : "rgba(255,255,255,0.94)";
      ctx.fillRect(0, exportH - padFooter, exportW, padFooter);
      ctx.strokeStyle = isDark ? "#334155" : "#e2e8f0";
      ctx.beginPath(); ctx.moveTo(0, exportH - padFooter); ctx.lineTo(exportW, exportH - padFooter); ctx.stroke();

      ctx.fillStyle = isDark ? "#e2e8f0" : "#0f172a";
      ctx.font = "700 15px 'Be Vietnam Pro', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`🧠 ${state.tree.title || "Sơ đồ tư duy"}${stamp.text ? " — " + stamp.text : ""}`, 20, exportH - 22);
      ctx.fillStyle = isDark ? "#38bdf8" : "#2563eb";
      ctx.textAlign = "right";
      ctx.fillText("thaydientinhoc.id.vn", exportW - 20, exportH - 22);

      const a = document.createElement("a");
      const safeName = String(state.tree.title || "so-do-tu-duy").replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "so-do-tu-duy";
      a.download = `${safeName}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      setStatus("⬇️ Đã tải ảnh PNG sắc nét (2×) kèm thông tin nộp bài!", "ok");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus("⚠️ Không xuất được ảnh PNG trên trình duyệt này. Em hãy thử nút In / Lưu PDF nhé!", "error");
    };
    img.src = url;
  }

  function printPdf() {
    if (!state.tree) return;
    const origSvg = document.getElementById("mindmapSvg");
    const origDefs = origSvg && origSvg.querySelector("defs");
    const origVp = origSvg && origSvg.querySelector("#mindmapViewport");
    if (!origVp) return;
    const { bounds } = computeLayout(state.tree, state.layout);
    const stamp = getStampInfo();
    const win = window.open("", "_blank", "width=1100,height=750");
    if (!win) {
      setStatus("⚠️ Trình duyệt đang chặn cửa sổ in. Em hãy cho phép pop-up rồi bấm lại nhé!", "error");
      return;
    }
    const svgHtml = `<svg xmlns="${SVG_NS}" viewBox="${bounds.x - 16} ${bounds.y - 16} ${bounds.w + 32} ${bounds.h + 32}" style="width:100%;height:auto;max-height:175mm;">${origDefs ? origDefs.outerHTML : ""}${origVp.outerHTML.replace(/transform="[^"]*"/, 'transform="translate(0 0) scale(1)"')}</svg>`;
    win.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${state.tree.title}</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:'Be Vietnam Pro',system-ui,sans-serif;margin:0;color:#0f172a}.head{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #2563eb;padding-bottom:6px;margin-bottom:10px}h1{font-size:18px;margin:0}small{color:#475569}</style></head><body><div class="head"><h1>🧠 ${state.tree.title}</h1><small>${stamp.text || "Học sinh: ................ · Lớp: ......"} · thaydientinhoc.id.vn</small></div>${svgHtml}<script>setTimeout(()=>window.print(),300);<\/script></body></html>`);
    win.document.close();
  }

  function saveJsonFile() {
    if (!state.tree) return;
    const blob = new Blob([JSON.stringify(state.tree, null, 2)], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "so-do-tu-duy.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setStatus("💾 Đã lưu file sơ đồ (.json) để mở lại hoặc gửi thầy!", "ok");
  }

  function openJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || !Array.isArray(parsed.branches)) throw new Error("Cấu trúc file không hợp lệ");
        pushHistory();
        state.tree = parsed;
        state.selectedPath = null;
        state.collapsedSet.clear();
        state.revealedSet.clear();
        saveLastTree();
        renderMindmap(true);
        setStatus("📂 Đã mở file sơ đồ tư duy thành công!", "ok");
      } catch (err) {
        setStatus(`❌ File JSON không hợp lệ: ${err.message}`, "error");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function toggleFullscreen() {
    const wrap = document.getElementById("mindmapStageWrap");
    if (!wrap) return;
    state.fsActive = !state.fsActive;
    wrap.classList.toggle("is-immersive-fullscreen", state.fsActive);
    document.body.style.overflow = state.fsActive ? "hidden" : "";
    const btn = document.getElementById("mindmapFsBtn");
    if (btn) btn.textContent = state.fsActive ? "✕ Thoát" : "⛶ Toàn màn hình";
    requestAnimationFrame(() => renderMindmap(true));
  }

  /* --- Khởi tạo UI --- */
  function loadInitialProfileAndGrade() {
    const levelSel = document.getElementById("mindmapLevelSelect");
    if (levelSel && typeof window.docKhoiLopHocSinh === "function" && typeof window.layCapHocTuLop === "function") {
      const cap = window.layCapHocTuLop(window.docKhoiLopHocSinh());
      if (["primary", "secondary", "high"].includes(cap)) levelSel.value = cap;
    }
    try {
      const passport = JSON.parse(localStorage.getItem(KHOA_HO_SO_HS_MM) || "{}");
      const nameEl = document.getElementById("mindmapStudentName");
      const clsEl = document.getElementById("mindmapStudentClass");
      if (nameEl && !nameEl.value && passport.displayName) nameEl.value = passport.displayName;
      if (clsEl && !clsEl.value && passport.className) clsEl.value = passport.className;
    } catch (_) {}
  }

  function consumePendingPromptFromSummary() {
    try {
      const raw = sessionStorage.getItem(KHOA_PENDING_PROMPT);
      if (!raw) return false;
      sessionStorage.removeItem(KHOA_PENDING_PROMPT);
      const input = document.getElementById("mindmapPromptInput");
      if (input) {
        input.value = raw;
        setStatus("📖 Đã điền sẵn tóm tắt bài học! Em chỉ cần bấm “✨ Tạo sơ đồ bằng AI” để vẽ ngay.", "info");
        input.focus();
        return true;
      }
    } catch (_) {}
    return false;
  }

  function initEvents() {
    const svg = document.getElementById("mindmapSvg");
    if (svg) {
      svg.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".mm-node")) return;
        state.dragging = true;
        state.dragStart = { x: e.clientX, y: e.clientY, panX: state.panX, panY: state.panY };
        svg.style.cursor = "grabbing";
        try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      });
      svg.addEventListener("pointermove", (e) => {
        if (!state.dragging) return;
        state.panX = state.dragStart.panX + (e.clientX - state.dragStart.x);
        state.panY = state.dragStart.panY + (e.clientY - state.dragStart.y);
        applyTransform();
      });
      const stopDrag = () => {
        state.dragging = false;
        if (svg) svg.style.cursor = "grab";
      };
      svg.addEventListener("pointerup", stopDrag);
      svg.addEventListener("pointercancel", stopDrag);
      svg.addEventListener("click", (e) => {
        if (!e.target.closest(".mm-node")) {
          state.selectedPath = null;
          updateNodeActionBar();
          renderMindmap(false);
        }
      });
      svg.addEventListener("wheel", (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        state.zoom = Math.max(0.35, Math.min(2.8, state.zoom * factor));
        applyTransform();
      }, { passive: false });
    }

    document.addEventListener("keydown", (e) => {
      const panel = document.getElementById("panelMindmap");
      if (!panel || panel.hidden) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undoMindmap();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redoMindmap();
      } else if (e.key === "Escape" && state.fsActive) {
        toggleFullscreen();
      }
    });

    window.addEventListener("resize", () => {
      const panel = document.getElementById("panelMindmap");
      if (panel && !panel.hidden) renderMindmap(false);
    });

    // Đồng bộ Light/Dark mode tức thì cho SVG
    const obs = new MutationObserver(() => {
      const panel = document.getElementById("panelMindmap");
      if (panel && !panel.hidden && state.tree) renderMindmap(false);
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    document.getElementById("mindmapGenerateBtn")?.addEventListener("click", () => callMindmapAI(false));
    document.getElementById("mindmapEditAiBtn")?.addEventListener("click", () => callMindmapAI(true));
    document.getElementById("mindmapZoomInBtn")?.addEventListener("click", () => { state.zoom = Math.min(2.8, state.zoom * 1.18); applyTransform(); });
    document.getElementById("mindmapZoomOutBtn")?.addEventListener("click", () => { state.zoom = Math.max(0.35, state.zoom * 0.85); applyTransform(); });
    document.getElementById("mindmapFitBtn")?.addEventListener("click", fitToView);
    document.getElementById("mindmapFsBtn")?.addEventListener("click", toggleFullscreen);
    document.getElementById("mindmapStudyBtn")?.addEventListener("click", toggleStudyMode);
    document.getElementById("mindmapUndoBtn")?.addEventListener("click", undoMindmap);
    document.getElementById("mindmapRedoBtn")?.addEventListener("click", redoMindmap);
    document.getElementById("mindmapExportPngBtn")?.addEventListener("click", exportPng);
    document.getElementById("mindmapPrintPdfBtn")?.addEventListener("click", printPdf);
    document.getElementById("mindmapSaveJsonBtn")?.addEventListener("click", saveJsonFile);
    document.getElementById("mindmapOpenJsonInput")?.addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) openJsonFile(f);
      e.target.value = "";
    });
    document.getElementById("mmBtnEdit")?.addEventListener("click", editSelectedNode);
    document.getElementById("mmBtnAddChild")?.addEventListener("click", addChildToSelected);
    document.getElementById("mmBtnColor")?.addEventListener("click", cycleColorSelected);
    document.getElementById("mmBtnToggleFold")?.addEventListener("click", toggleFoldSelected);
    document.getElementById("mmBtnDelete")?.addEventListener("click", deleteSelectedNode);

    document.getElementById("mindmapTemplateSelect")?.addEventListener("change", (e) => {
      const key = e.target.value;
      const tpl = OFFLINE_TEMPLATES[key];
      if (!tpl) return;
      pushHistory();
      state.tree = cloneTree(tpl.tree);
      state.selectedPath = null;
      state.collapsedSet.clear();
      state.revealedSet.clear();
      saveLastTree();
      renderMindmap(true);
      setStatus(`📚 Đã nạp mẫu Offline “${tpl.label}” — không tốn lượt AI!`, "info");
      e.target.value = "";
    });
  }

  function buildPromptChipsAndTemplates() {
    const chipsWrap = document.getElementById("mindmapPromptChips");
    if (chipsWrap && !chipsWrap.childElementCount) {
      PROMPT_CHIPS.forEach((chip) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mindmap-prompt-chip";
        b.textContent = chip.label;
        b.addEventListener("click", () => {
          const inp = document.getElementById("mindmapPromptInput");
          if (inp) {
            inp.value = chip.prompt;
            inp.focus();
          }
        });
        chipsWrap.appendChild(b);
      });
    }
    const sel = document.getElementById("mindmapTemplateSelect");
    if (sel && sel.options.length <= 1) {
      Object.keys(OFFLINE_TEMPLATES).forEach((k) => {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = OFFLINE_TEMPLATES[k].label;
        sel.appendChild(opt);
      });
    }
  }

  function khoiTaoMindmapUI() {
    if (!document.getElementById("panelMindmap")) return;
    if (!state.initialized) {
      state.initialized = true;
      buildPromptChipsAndTemplates();
      loadInitialProfileAndGrade();
      initEvents();
      try {
        const saved = localStorage.getItem(KHOA_MINDMAP_SAVED);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.branches) && parsed.branches.length) {
            state.tree = parsed;
          }
        }
      } catch (_) {}
      if (!state.tree) state.tree = cloneTree(OFFLINE_TEMPLATES.network6.tree);
    }
    updateQuotaBadge();
    updateHistoryButtons();
    consumePendingPromptFromSummary();
    requestAnimationFrame(() => renderMindmap(true));
  }

  window.khoiTaoMindmapUI = khoiTaoMindmapUI;
  window.chonBoCucMindmap = setLayout;
  window.taiMauMindmapOffline = (key) => {
    const tpl = OFFLINE_TEMPLATES[key];
    if (!tpl) return;
    pushHistory();
    state.tree = cloneTree(tpl.tree);
    state.selectedPath = null;
    saveLastTree();
    renderMindmap(true);
  };
})();
