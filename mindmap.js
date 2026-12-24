"use strict";

/* ==========================================================================
   🧠 TRANG ĐỘC LẬP: TẠO SƠ ĐỒ TƯ DUY BẰNG AI (so-do-tu-duy.html)
   Thầy Điền Tin Học — thaydientinhoc.id.vn
   - Xuất window.veSoDoTuDuyLenSvg(svgEl, tree, layout, options) để admin.js tái sử dụng
   - Tạo mới & chỉnh sửa bằng Prompt (ESSAY_API_URL → action: "generateMindmap")
   - 6 chip gợi ý + 6 mẫu Offline 100% + hạn mức 8 lượt/ngày (cache không trừ lượt)
   - 3 kiểu bố cục: radial | right | topdown
   - Pan / Zoom / Fullscreen / Undo-Redo / Tự ôn / PNG 2× (đóng dấu đủ tên nhóm!)
   - Nộp bài nhóm 1–8 học sinh (SCRIPT_URL → action: "submitMindmap", mã MM-...)
   ========================================================================== */

(function () {
  const KHOA_QUOTA_MINDMAP = "hocTapMindmapDailyV1";
  const KHOA_PENDING_PROMPT = "hocTapPendingMindmapPrompt";
  const KHOA_MINDMAP_SAVED = "hocTapMindmapLastTreeV1";
  const KHOA_HO_SO_HS_MM = "hocTapStudentPassportV1";
  const DAILY_AI_LIMIT = 8;
  const MAX_MEMBERS = 8;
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
              { title: "Không thuộc sở hữu riêng của cá nhân nào" },
              { title: "Học tập, tra cứu, giao tiếp, giải trí" }
            ]
          },
          {
            title: "Ví dụ thực tế",
            icon: "💡",
            color: "#ea580c",
            children: [
              { title: "Phòng máy trường học dùng chung máy in" },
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
              { title: "Mainboard: bo mạch kết nối linh kiện" },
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
              { title: "PSU: đổi điện 220V → điện 1 chiều" },
              { title: "Quạt & tản nhiệt: giữ máy không nóng" }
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
              { title: "Không công khai CCCD, địa chỉ, SĐT" },
              { title: "Không gửi mã OTP cho bất kỳ ai" }
            ]
          },
          {
            title: "Phòng tránh lừa đảo",
            icon: "🚨",
            color: "#ea580c",
            children: [
              { title: "Cảnh giác link lạ, trúng thưởng giả" },
              { title: "Kiểm tra tên miền thật trước khi login" },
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
              { title: "int, float, str, bool" },
              { title: "Nhập: input() → int() / float()" },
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
              { title: "break & continue điều khiển vòng lặp" }
            ]
          },
          {
            title: "List & Hàm",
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
            title: "Truy vấn (SELECT)",
            icon: "🔍",
            color: "#16a34a",
            children: [
              { title: "SELECT cột FROM bảng" },
              { title: "WHERE: lọc theo điều kiện" },
              { title: "ORDER BY ... ASC/DESC" },
              { title: "GROUP BY + COUNT/SUM/AVG" }
            ]
          },
          {
            title: "Cập nhật (DML)",
            icon: "✏️",
            color: "#ea580c",
            children: [
              { title: "INSERT INTO: thêm bản ghi mới" },
              { title: "UPDATE ... SET ... WHERE: sửa" },
              { title: "DELETE FROM ... WHERE: xóa" }
            ]
          },
          {
            title: "Liên kết bảng",
            icon: "🔗",
            color: "#9333ea",
            children: [
              { title: "INNER JOIN khớp dữ liệu 2 bảng" },
              { title: "ON bảng1.id = bảng2.id" }
            ]
          }
        ]
      }
    }
  };

  /* =====================================================================
     PHẦN 1: ENGINE VẼ SƠ ĐỒ TƯ DUY SVG THUẦN (TÁI SỬ DỤNG ĐƯỢC CHO ADMIN.JS)
     ===================================================================== */
  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  function normalizeLayout(raw) {
    const v = String(raw || "radial").trim().toLowerCase();
    if (v === "right" || v === "horizontal") return "right";
    if (v === "topdown" || v === "vertical") return "topdown";
    return "radial";
  }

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
      const usedWords = lines.reduce((sum, l) => sum + l.split(" ").length, 0) + current.split(" ").length;
      if (lines.length === maxLines - 1 && usedWords < words.length) {
        lines.push((current + " " + words.slice(usedWords).join(" ")).slice(0, maxChars - 1) + "…");
      } else {
        lines.push(current.length > maxChars + 2 ? current.slice(0, maxChars) + "…" : current);
      }
    }
    return lines.slice(0, maxLines);
  }

  function measureNodeBox(title, note, depth, studyMode) {
    const isRoot = depth === 0;
    const isBr = depth === 1;
    const maxChars = isRoot ? 18 : (isBr ? 20 : 25);
    const maxLines = isRoot ? 3 : 2;
    const lines = wrapTextLines(title, maxChars, maxLines);
    const longest = Math.max(...lines.map((l) => l.length), 6);
    const fontSize = isRoot ? 16 : (isBr ? 13.5 : 12);
    const charW = isRoot ? 9.2 : (isBr ? 7.6 : 6.9);
    const padX = isRoot ? 26 : (isBr ? 18 : 14);
    const padY = isRoot ? 16 : (isBr ? 11 : 9);
    const lineH = fontSize * 1.28;
    const noteLines = note && depth > 0 && !studyMode ? wrapTextLines(note, 28, 2) : [];
    const w = Math.max(isRoot ? 168 : (isBr ? 138 : 120), Math.min(252, longest * charW + padX * 2 + (isRoot || isBr ? 18 : 0)));
    const h = lines.length * lineH + padY * 2 + (noteLines.length ? noteLines.length * 12.5 + 4 : 0);
    return { w, h, lines, noteLines, fontSize, lineH };
  }

  function buildVisibleSubtree(node, path, depth, color, opts) {
    const collapsedSet = opts.collapsedSet;
    const revealedSet = opts.revealedSet;
    const studyMode = Boolean(opts.studyMode);
    const collapsed = depth >= 1 && collapsedSet && collapsedSet.has(path);
    const hiddenByStudy = studyMode && depth >= 2 && (!revealedSet || !revealedSet.has(path));
    const displayTitle = hiddenByStudy ? "❓ Bấm để xem" : (node.title || "Ý mới");
    const displayIcon = hiddenByStudy ? "" : (node.icon || "");
    const displayNote = hiddenByStudy ? "" : (node.note || "");
    const box = measureNodeBox((displayIcon ? `${displayIcon} ` : "") + displayTitle, displayNote, depth, studyMode);
    const rawChildren = Array.isArray(node.children) ? node.children : [];
    const children = (!collapsed && depth < 3)
      ? rawChildren.map((ch, idx) => buildVisibleSubtree(ch, path ? `${path}.${idx}` : String(idx), depth + 1, color, opts))
      : [];
    return {
      path,
      depth,
      color,
      node,
      hiddenByStudy,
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
      total += calcSubHeight(c, gapY) + (idx > 0 ? gapY : 0);
    });
    item.subH = Math.max(item.h, total);
    return item.subH;
  }

  function placeHorizontal(item, x, centerY, dir, gapX, gapY) {
    item.x = x;
    item.y = centerY;
    if (!item.children.length) return;
    let total = 0;
    item.children.forEach((c, idx) => { total += c.subH + (idx > 0 ? gapY : 0); });
    let cursorY = centerY - total / 2;
    item.children.forEach((c) => {
      placeHorizontal(c, x + dir * (item.w / 2 + gapX + c.w / 2), cursorY + c.subH / 2, dir, gapX, gapY);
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
      total += calcSubWidth(c, gapX) + (idx > 0 ? gapX : 0);
    });
    item.subW = Math.max(item.w, total);
    return item.subW;
  }

  function placeVertical(item, centerX, y, gapX, gapY) {
    item.x = centerX;
    item.y = y;
    if (!item.children.length) return;
    let total = 0;
    item.children.forEach((c, idx) => { total += c.subW + (idx > 0 ? gapX : 0); });
    let cursorX = centerX - total / 2;
    item.children.forEach((c) => {
      placeVertical(c, cursorX + c.subW / 2, y + item.h / 2 + gapY + c.h / 2, gapX, gapY);
      cursorX += c.subW + gapX;
    });
  }

  function computeMindmapLayout(tree, layoutMode, opts) {
    const mode = normalizeLayout(layoutMode);
    const rootBox = measureNodeBox((tree.icon ? `${tree.icon} ` : "") + (tree.title || "Sơ đồ tư duy"), "", 0, false);
    const root = {
      path: "",
      depth: 0,
      color: "#2563eb",
      node: tree,
      hiddenByStudy: false,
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
      return buildVisibleSubtree(br, String(idx), 1, col, opts || {});
    });
    root.children = branchItems;

    const edges = [];
    const nodes = [root];
    const collect = (parent, dirHint) => {
      parent.children.forEach((child) => {
        edges.push({ from: parent, to: child, color: child.color, dir: dirHint });
        nodes.push(child);
        collect(child, dirHint);
      });
    };

    if (mode === "topdown") {
      calcSubWidth(root, 24);
      placeVertical(root, 0, 0, 24, 68);
      collect(root, "down");
    } else if (mode === "right") {
      calcSubHeight(root, 18);
      placeHorizontal(root, 0, 0, 1, 60, 18);
      collect(root, "right");
    } else {
      const gapX = 58;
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
          placeHorizontal(it, dir * (root.w / 2 + gapX + it.w / 2), curY + it.subH / 2, dir, gapX - 8, gapY);
          edges.push({ from: root, to: it, color: it.color, dir: dir > 0 ? "right" : "left" });
          nodes.push(it);
          collect(it, dir > 0 ? "right" : "left");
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

  /**
   * Hàm công khai dùng chung để vẽ Sơ đồ tư duy lên bất kỳ thẻ <svg> nào.
   * Dùng trực tiếp ở so-do-tu-duy.html và tái sử dụng ở admin.js khi chấm bài.
   */
  function veSoDoTuDuyLenSvg(targetSvg, tree, layout, options) {
    if (!targetSvg || !tree || typeof tree !== "object") return null;
    const opts = options || {};
    const isDark = opts.isDark !== undefined ? Boolean(opts.isDark) : document.body.classList.contains("dark-mode");
    const layoutInfo = computeMindmapLayout(tree, layout, opts);
    const { nodes, edges, bounds } = layoutInfo;

    const gradId = opts.gradientId || "mmRootGrad";
    while (targetSvg.firstChild) targetSvg.removeChild(targetSvg.firstChild);

    if (opts.autoFitViewBox) {
      targetSvg.setAttribute("viewBox", `${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`);
    } else if (opts.width && opts.height) {
      targetSvg.setAttribute("viewBox", `0 0 ${opts.width} ${opts.height}`);
    }

    const defs = svgEl("defs");
    const rootGrad = svgEl("linearGradient", { id: gradId, x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
    rootGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#2563eb" }));
    rootGrad.appendChild(svgEl("stop", { offset: "55%", "stop-color": "#7c3aed" }));
    rootGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#a855f7" }));
    defs.appendChild(rootGrad);
    targetSvg.appendChild(defs);

    const vp = svgEl("g", { class: "mm-viewport" });
    if (opts.viewportId) vp.setAttribute("id", opts.viewportId);
    targetSvg.appendChild(vp);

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
        "stroke-opacity": isDark ? "0.9" : "0.8"
      }));
    });

    nodes.forEach((n) => {
      const isSel = opts.selectedPath === n.path;
      const g = svgEl("g", {
        class: `mm-node mm-depth-${n.depth}${isSel ? " is-selected" : ""}`,
        "data-path": n.path,
        transform: `translate(${n.x - n.w / 2} ${n.y - n.h / 2})`,
        style: opts.interactive === false ? "cursor:default" : "cursor:pointer"
      });

      const rx = n.depth === 0 ? 18 : (n.depth === 1 ? 13 : 10);
      let fill = isDark ? "#1e293b" : "#ffffff";
      let stroke = n.color;
      let strokeW = n.depth === 1 ? 2.5 : 1.6;
      let textColor = isDark ? "#f1f5f9" : "#0f172a";

      if (n.depth === 0) {
        fill = `url(#${gradId})`;
        stroke = isSel ? "#fde047" : "#ffffff";
        strokeW = isSel ? 3.2 : 2;
        textColor = "#ffffff";
      } else if (n.depth === 1) {
        fill = isDark ? "#162033" : "#ffffff";
        strokeW = isSel ? 3.6 : 2.6;
        if (isSel) stroke = "#f59e0b";
      } else if (n.hiddenByStudy) {
        fill = isDark ? "#312e81" : "#eef2ff";
        stroke = "#6366f1";
        textColor = isDark ? "#e0e7ff" : "#3730a3";
      } else if (isSel) {
        stroke = "#f59e0b";
        strokeW = 2.8;
      }

      g.appendChild(svgEl("rect", { x: 0, y: 0, width: n.w, height: n.h, rx, ry: rx, fill, stroke, "stroke-width": strokeW }));

      if (n.depth >= 2 && !n.hiddenByStudy) {
        g.appendChild(svgEl("rect", { x: 0, y: 6, width: 4.5, height: Math.max(8, n.h - 12), rx: 2, fill: n.color }));
      }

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

      if (n.hasHiddenChildren) {
        const bx = n.w - 10;
        const by = n.h / 2;
        g.appendChild(svgEl("circle", { cx: bx, cy: by, r: 10, fill: n.color, stroke: "#ffffff", "stroke-width": 1.5 }));
        const ct = svgEl("text", {
          x: bx, y: by + 3.5, "text-anchor": "middle", fill: "#ffffff",
          "font-size": 10, "font-weight": "800", "font-family": "'Be Vietnam Pro', sans-serif"
        });
        ct.textContent = `+${n.childCount}`;
        g.appendChild(ct);
      }

      if (opts.interactive !== false) {
        if (typeof opts.onNodeClick === "function") {
          g.addEventListener("click", (e) => { e.stopPropagation(); opts.onNodeClick(n); });
        }
        if (typeof opts.onNodeDblClick === "function") {
          g.addEventListener("dblclick", (e) => { e.stopPropagation(); opts.onNodeDblClick(n); });
        }
      }
      vp.appendChild(g);
    });

    return layoutInfo;
  }

  window.veSoDoTuDuyLenSvg = veSoDoTuDuyLenSvg;

  /* =====================================================================
     PHẦN 2: LOGIC TRANG ĐỘC LẬP so-do-tu-duy.html
     ===================================================================== */
  const state = {
    tree: null,
    layout: "radial", // radial | right | topdown
    zoom: 1,
    panX: 0,
    panY: 0,
    dragging: false,
    dragStart: { x: 0, y: 0, panX: 0, panY: 0 },
    selectedPath: null,
    studyMode: false,
    revealedSet: new Set(),
    collapsedSet: new Set(),
    undoStack: [],
    redoStack: [],
    loading: false,
    timerId: null,
    elapsedSec: 0,
    fsActive: false,
    lastPromptUsed: "",
    members: [{ hoTen: "", vaiTro: "" }],
    submitting: false
  };

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function readDailyQuota() {
    const today = getTodayKey();
    try {
      const obj = JSON.parse(localStorage.getItem(KHOA_QUOTA_MINDMAP) || "{}");
      if (obj && obj.date === today) return { date: today, used: Math.max(0, Math.floor(Number(obj.used) || 0)) };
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
    const left = Math.max(0, DAILY_AI_LIMIT - readDailyQuota().used);
    el.textContent = `✨ Còn ${left}/${DAILY_AI_LIMIT} lượt tạo AI hôm nay`;
    el.classList.toggle("is-low", left <= 2);
  }

  function setStatus(msg, kind) {
    const el = document.getElementById("mindmapStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "mm-status" + (kind ? ` is-${kind}` : "");
    el.hidden = !msg;
  }

  function setSubmitStatus(msg, kind) {
    const el = document.getElementById("mmSubmitStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "mm-status" + (kind ? ` is-${kind}` : "");
    el.hidden = !msg;
  }

  function getEssayApiUrl() {
    if (typeof ESSAY_API_URL !== "undefined" && ESSAY_API_URL) return ESSAY_API_URL;
    return "";
  }

  function getScriptApiUrl() {
    if (typeof SCRIPT_URL !== "undefined" && SCRIPT_URL) return SCRIPT_URL;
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
    const u = document.getElementById("mmUndoBtn");
    const r = document.getElementById("mmRedoBtn");
    if (u) u.disabled = state.undoStack.length === 0;
    if (r) r.disabled = state.redoStack.length === 0;
  }

  function saveLastTree() {
    try {
      if (state.tree) localStorage.setItem(KHOA_MINDMAP_SAVED, JSON.stringify(state.tree));
    } catch (_) {}
  }

  function syncTopicFromTree(force) {
    const topicEl = document.getElementById("mmSubmitTopic");
    if (!topicEl || !state.tree) return;
    if (force || !topicEl.value.trim()) {
      topicEl.value = String(state.tree.title || "").slice(0, 200);
    }
  }

  function parsePath(pathStr) {
    if (!pathStr) return [];
    return String(pathStr).split(".").map((n) => parseInt(n, 10)).filter((n) => Number.isInteger(n) && n >= 0);
  }

  function getNodeByPath(tree, pathStr) {
    if (!tree) return null;
    if (!pathStr) return tree;
    const idx = parsePath(pathStr);
    let cur = tree.branches && tree.branches[idx[0]];
    for (let i = 1; i < idx.length; i += 1) {
      if (!cur || !Array.isArray(cur.children)) return null;
      cur = cur.children[idx[i]];
    }
    return cur || null;
  }

  function applyTransform() {
    const vp = document.getElementById("mindmapViewport");
    if (vp) vp.setAttribute("transform", `translate(${state.panX} ${state.panY}) scale(${state.zoom})`);
    const zLbl = document.getElementById("mmZoomLabel");
    if (zLbl) zLbl.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function fitToView() {
    const svg = document.getElementById("mindmapSvg");
    if (!svg || !state.tree) return;
    const { bounds } = computeMindmapLayout(state.tree, state.layout, {
      collapsedSet: state.collapsedSet,
      revealedSet: state.revealedSet,
      studyMode: state.studyMode
    });
    const rect = svg.getBoundingClientRect();
    const viewW = rect.width > 50 ? rect.width : 920;
    const viewH = rect.height > 50 ? rect.height : 500;
    const scale = Math.max(0.36, Math.min(1.38, Math.min(viewW / bounds.w, viewH / bounds.h) * 0.92));
    state.zoom = scale;
    state.panX = viewW / 2 - (bounds.x + bounds.w / 2) * scale;
    state.panY = viewH / 2 - (bounds.y + bounds.h / 2) * scale;
    applyTransform();
  }

  function updateNodeActionBar() {
    const bar = document.getElementById("mmNodeBar");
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
    const lbl = document.getElementById("mmSelectedLabel");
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
      toggleBtn.textContent = state.collapsedSet.has(state.selectedPath) ? "👁️ Hiện nhánh con" : "🙈 Ẩn nhánh con";
    }
    if (delBtn) delBtn.hidden = depth === 0;
    bar.hidden = false;
  }

  function renderMainSvg(shouldFit) {
    const svg = document.getElementById("mindmapSvg");
    if (!svg || !state.tree) return;
    const rect = svg.getBoundingClientRect();
    const w = rect.width > 50 ? Math.round(rect.width) : 920;
    const h = rect.height > 50 ? Math.round(rect.height) : 500;
    veSoDoTuDuyLenSvg(svg, state.tree, state.layout, {
      isDark: document.body.classList.contains("dark-mode"),
      selectedPath: state.selectedPath,
      studyMode: state.studyMode,
      revealedSet: state.revealedSet,
      collapsedSet: state.collapsedSet,
      viewportId: "mindmapViewport",
      gradientId: "mmRootGradMain",
      width: w,
      height: h,
      interactive: true,
      onNodeClick(n) {
        if (n.hiddenByStudy) {
          state.revealedSet.add(n.path);
          renderMainSvg(false);
          return;
        }
        state.selectedPath = n.path;
        renderMainSvg(false);
      },
      onNodeDblClick(n) {
        if (n.hiddenByStudy) return;
        state.selectedPath = n.path;
        editSelectedNode();
      }
    });
    if (shouldFit) requestAnimationFrame(() => fitToView());
    else applyTransform();
    updateNodeActionBar();
  }

  /* --- Sửa trực tiếp các nút trên sơ đồ --- */
  function editSelectedNode() {
    if (state.selectedPath === null || !state.tree) return;
    const node = getNodeByPath(state.tree, state.selectedPath);
    if (!node) return;
    const depth = state.selectedPath === "" ? 0 : parsePath(state.selectedPath).length;
    const newTitle = window.prompt("Nhập nội dung nút mới:", node.title || "");
    if (newTitle === null || !newTitle.trim()) return;
    pushHistory();
    node.title = newTitle.trim().slice(0, 80);
    if (depth >= 1 && depth <= 2) {
      const newNote = window.prompt("Ghi chú / ví dụ ngắn (tùy chọn):", node.note || "");
      if (newNote !== null) node.note = newNote.trim().slice(0, 180);
    }
    saveLastTree();
    if (depth === 0) syncTopicFromTree(true);
    renderMainSvg(false);
  }

  function addChildToSelected() {
    if (state.selectedPath === null || !state.tree) return;
    const node = getNodeByPath(state.tree, state.selectedPath);
    if (!node) return;
    const depth = state.selectedPath === "" ? 0 : parsePath(state.selectedPath).length;
    if (depth >= 3) {
      setStatus("Sơ đồ tư duy tối đa 3 tầng để dễ đọc khi in & nộp bài.", "info");
      return;
    }
    const text = window.prompt(depth === 0 ? "Tên nhánh chính mới:" : "Nội dung ý con mới:", "");
    if (text === null || !text.trim()) return;
    pushHistory();
    if (depth === 0) {
      if (!Array.isArray(node.branches)) node.branches = [];
      node.branches.push({
        title: text.trim().slice(0, 50),
        icon: "✨",
        color: BRANCH_COLORS[node.branches.length % BRANCH_COLORS.length],
        children: []
      });
      state.selectedPath = String(node.branches.length - 1);
    } else {
      if (!Array.isArray(node.children)) node.children = [];
      state.collapsedSet.delete(state.selectedPath);
      node.children.push({ title: text.trim().slice(0, 65) });
      state.selectedPath = `${state.selectedPath}.${node.children.length - 1}`;
    }
    saveLastTree();
    renderMainSvg(true);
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
    renderMainSvg(false);
  }

  function toggleFoldSelected() {
    if (!state.selectedPath) return;
    if (state.collapsedSet.has(state.selectedPath)) state.collapsedSet.delete(state.selectedPath);
    else state.collapsedSet.add(state.selectedPath);
    renderMainSvg(false);
  }

  function deleteSelectedNode() {
    if (!state.selectedPath || !state.tree) return;
    const idx = parsePath(state.selectedPath);
    if (!idx.length) return;
    if (!window.confirm("Xóa nhánh này cùng các nhánh con bên trong?")) return;
    pushHistory();
    if (idx.length === 1) state.tree.branches.splice(idx[0], 1);
    else {
      const parent = getNodeByPath(state.tree, idx.slice(0, -1).join("."));
      if (parent && Array.isArray(parent.children)) parent.children.splice(idx[idx.length - 1], 1);
    }
    state.selectedPath = null;
    saveLastTree();
    renderMainSvg(true);
  }

  function undoMindmap() {
    if (!state.undoStack.length) return;
    state.redoStack.push(cloneTree(state.tree));
    state.tree = state.undoStack.pop();
    state.selectedPath = null;
    saveLastTree();
    updateHistoryButtons();
    renderMainSvg(true);
  }

  function redoMindmap() {
    if (!state.redoStack.length) return;
    state.undoStack.push(cloneTree(state.tree));
    state.tree = state.redoStack.pop();
    state.selectedPath = null;
    saveLastTree();
    updateHistoryButtons();
    renderMainSvg(true);
  }

  function setLayout(mode) {
    state.layout = normalizeLayout(mode);
    document.querySelectorAll("[data-mm-layout]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-mm-layout") === state.layout);
    });
    renderMainSvg(true);
  }

  function toggleStudyMode() {
    state.studyMode = !state.studyMode;
    state.revealedSet.clear();
    const btn = document.getElementById("mmStudyBtn");
    if (btn) {
      btn.classList.toggle("is-active", state.studyMode);
      btn.textContent = state.studyMode ? "👁️ Hiện lại toàn bộ" : "🎯 Tự ôn (Ẩn nhánh con)";
    }
    setStatus(state.studyMode ? "🎯 Đang bật Tự ôn: bấm từng ô ❓ để mở kiểm tra trí nhớ!" : "", "info");
    renderMainSvg(false);
  }

  /* --- Gọi AI tạo mới / chỉnh sửa sơ đồ --- */
  function setLoading(isLoading) {
    state.loading = isLoading;
    const gBtn = document.getElementById("mmGenerateBtn");
    const eBtn = document.getElementById("mmEditAiBtn");
    if (gBtn) gBtn.disabled = isLoading;
    if (eBtn) eBtn.disabled = isLoading;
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

  async function callMindmapAI(isEditMode) {
    if (state.loading) return;
    const promptEl = document.getElementById("mindmapPromptInput");
    const promptText = String(promptEl ? promptEl.value : "").trim();
    if (promptText.length < 3) {
      setStatus("⚠️ Em hãy nhập chủ đề hoặc yêu cầu tạo sơ đồ (ít nhất 3 ký tự).", "error");
      promptEl?.focus();
      return;
    }
    const apiUrl = getEssayApiUrl();
    if (!apiUrl) {
      setStatus("⚠️ Chưa cấu hình ESSAY_API_URL. Em có thể chọn mẫu Offline để dùng ngay!", "error");
      return;
    }
    const q = readDailyQuota();
    if (!isEditMode && q.used >= DAILY_AI_LIMIT) {
      setStatus(`⚠️ Máy này đã dùng hết ${DAILY_AI_LIMIT}/${DAILY_AI_LIMIT} lượt tạo AI mới hôm nay. Em hãy dùng mẫu Offline hoặc chỉnh sửa trực tiếp nhé!`, "error");
      return;
    }
    const level = document.getElementById("mmLevelSelect")?.value || "general";
    const detail = document.getElementById("mmDetailSelect")?.value || "standard";
    const payload = { action: "generateMindmap", prompt: promptText.slice(0, 4000), level, detail };
    if (isEditMode && state.tree) payload.existingTree = state.tree;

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
      state.lastPromptUsed = promptText.slice(0, 4000);
      state.selectedPath = null;
      state.collapsedSet.clear();
      state.revealedSet.clear();
      state.studyMode = false;
      const sBtn = document.getElementById("mmStudyBtn");
      if (sBtn) {
        sBtn.classList.remove("is-active");
        sBtn.textContent = "🎯 Tự ôn (Ẩn nhánh con)";
      }
      if (!data.cached) writeDailyQuota(q.used + 1);
      saveLastTree();
      syncTopicFromTree(true);
      renderMainSvg(true);
      if (data.cached) {
        setStatus("⚡ Đã nhận sơ đồ từ cache phòng máy — không tốn lượt AI hôm nay!", "ok");
      } else {
        setStatus(isEditMode ? "✅ AI đã chỉnh sửa sơ đồ theo Prompt của em!" : "✅ Đã tạo xong Sơ đồ tư duy! Chỉnh sửa trực tiếp, tải PNG hoặc nộp bài bên dưới.", "ok");
      }
    } catch (err) {
      setStatus(`❌ ${err && err.message ? err.message : "Kết nối AI gián đoạn — em thử lại hoặc dùng mẫu Offline nhé!"}`, "error");
    } finally {
      setLoading(false);
    }
  }

  /* --- Quản lý danh sách thành viên (1–8 học sinh) & Nộp bài nhóm --- */
  function readMembersFromStateOrDom() {
    const clean = state.members.map((m) => ({
      hoTen: String(m.hoTen || "").trim().slice(0, 80),
      vaiTro: String(m.vaiTro || "").trim().slice(0, 40)
    }));
    return clean;
  }

  function getFullStampLines() {
    const lop = String(document.getElementById("mmSubmitClass")?.value || "").trim();
    const tenNhom = String(document.getElementById("mmSubmitGroup")?.value || "").trim();
    const names = readMembersFromStateOrDom().filter((m) => m.hoTen).map((m) => (m.vaiTro ? `${m.hoTen} (${m.vaiTro})` : m.hoTen));
    const head = [lop ? `Lớp ${lop}` : "", tenNhom].filter(Boolean).join(" · ");
    const memberLine = names.length ? `Thành viên: ${names.join(", ")}` : "";
    return { head, memberLine };
  }

  function renderMemberRows() {
    const list = document.getElementById("mmMembersList");
    const countEl = document.getElementById("mmMemberCount");
    const addBtn = document.getElementById("mmAddMemberBtn");
    if (!list) return;
    if (countEl) countEl.textContent = `${state.members.length}/${MAX_MEMBERS} học sinh`;
    if (addBtn) addBtn.disabled = state.members.length >= MAX_MEMBERS;

    list.innerHTML = "";
    state.members.forEach((m, idx) => {
      const row = document.createElement("div");
      row.className = "mm-member-row";

      const badge = document.createElement("span");
      badge.className = "mm-member-idx";
      badge.textContent = String(idx + 1);

      const nameInp = document.createElement("input");
      nameInp.type = "text";
      nameInp.className = "form-control form-control-sm mm-member-name";
      nameInp.placeholder = `Họ và tên học sinh ${idx + 1} *`;
      nameInp.maxLength = 80;
      nameInp.value = m.hoTen || "";
      nameInp.addEventListener("input", () => { state.members[idx].hoTen = nameInp.value; });

      const roleInp = document.createElement("input");
      roleInp.type = "text";
      roleInp.className = "form-control form-control-sm mm-member-role";
      roleInp.placeholder = "Vai trò (VD: Nhóm trưởng)";
      roleInp.maxLength = 40;
      roleInp.value = m.vaiTro || "";
      roleInp.addEventListener("input", () => { state.members[idx].vaiTro = roleInp.value; });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "mm-member-del";
      delBtn.title = "Xóa dòng học sinh này";
      delBtn.textContent = "✕";
      delBtn.disabled = state.members.length <= 1;
      delBtn.addEventListener("click", () => {
        if (state.members.length <= 1) return;
        state.members.splice(idx, 1);
        renderMemberRows();
      });

      row.appendChild(badge);
      row.appendChild(nameInp);
      row.appendChild(roleInp);
      row.appendChild(delBtn);
      list.appendChild(row);
    });
  }

  function applyQuickPasteNames() {
    const box = document.getElementById("mmQuickPasteInput");
    const raw = String(box ? box.value : "").trim();
    if (!raw) return;
    const names = raw
      .split(/[\n,;]+/)
      .map((s) => s.replace(/^\d+[.)\-]\s*/, "").trim().slice(0, 80))
      .filter(Boolean);
    if (!names.length) return;
    state.members = names.slice(0, MAX_MEMBERS).map((hoTen) => ({ hoTen, vaiTro: "" }));
    renderMemberRows();
    if (box) box.value = "";
    const wrap = document.getElementById("mmQuickPasteWrap");
    if (wrap) wrap.hidden = true;
    const extra = names.length > MAX_MEMBERS ? ` (giới hạn tối đa ${MAX_MEMBERS} bạn/nhóm)` : "";
    setSubmitStatus(`✅ Đã tách ${state.members.length} thành viên vào danh sách nộp bài${extra}.`, "ok");
  }

  async function submitMindmapGroup() {
    if (state.submitting) return;
    const receiptEl = document.getElementById("mmReceiptBox");
    if (receiptEl) receiptEl.hidden = true;

    const lop = String(document.getElementById("mmSubmitClass")?.value || "").trim();
    const tenNhom = String(document.getElementById("mmSubmitGroup")?.value || "").trim();
    const chuDe = String(document.getElementById("mmSubmitTopic")?.value || "").trim();
    const validMembers = readMembersFromStateOrDom().filter((m) => m.hoTen.length > 0);

    if (!lop) {
      setSubmitStatus("⚠️ Em hãy nhập tên Lớp trước khi nộp bài nhé!", "error");
      document.getElementById("mmSubmitClass")?.focus();
      return;
    }
    if (!chuDe) {
      setSubmitStatus("⚠️ Em hãy nhập Tên bài / Chủ đề nộp!", "error");
      document.getElementById("mmSubmitTopic")?.focus();
      return;
    }
    if (validMembers.length < 1) {
      setSubmitStatus("⚠️ Cần nhập ít nhất 1 họ tên học sinh trong bài nộp!", "error");
      return;
    }
    if (!state.tree) {
      setSubmitStatus("⚠️ Chưa có sơ đồ tư duy để nộp!", "error");
      return;
    }
    const apiUrl = getScriptApiUrl();
    if (!apiUrl) {
      setSubmitStatus("⚠️ Chưa cấu hình địa chỉ máy chủ lưu bài (SCRIPT_URL).", "error");
      return;
    }

    const clientSubmissionId = `mm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const payload = {
      action: "submitMindmap",
      lop,
      tenNhom,
      chuDe,
      members: validMembers,
      prompt: state.lastPromptUsed || String(document.getElementById("mindmapPromptInput")?.value || "").trim().slice(0, 4000),
      layout: state.layout,
      mindmapJson: JSON.stringify(state.tree),
      clientSubmissionId
    };

    const btn = document.getElementById("mmSubmitBtn");
    state.submitting = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ Đang nộp bài...";
    }
    setSubmitStatus("⏳ Đang gửi sơ đồ tư duy lên hệ thống của Thầy Điền...", "loading");

    try {
      let lastErr = null;
      let data = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const res = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
          });
          const rawText = await res.text();
          if (res.status === 429 || res.status === 503 || /^</.test(rawText.trim())) {
            throw new Error("Hệ thống đang đông lượt nộp, đang thử gửi lại...");
          }
          data = JSON.parse(rawText);
          if (!data || !data.success) {
            throw new Error((data && data.error) || "Không thể lưu bài nộp");
          }
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, (attempt + 1) * 1600 + Math.random() * 800));
          }
        }
      }
      if (lastErr) throw lastErr;

      setSubmitStatus("", "");
      if (receiptEl) {
        const codeEl = document.getElementById("mmReceiptCode");
        const metaEl = document.getElementById("mmReceiptMeta");
        const listEl = document.getElementById("mmReceiptMembers");
        if (codeEl) codeEl.textContent = data.submissionCode || "MM-OK";
        if (metaEl) metaEl.textContent = `Lớp ${lop}${tenNhom ? " · " + tenNhom : ""} · Chủ đề: ${chuDe} (${data.memberCount || validMembers.length} học sinh)`;
        if (listEl) {
          listEl.innerHTML = validMembers.map((m) => `<li>${m.hoTen}${m.vaiTro ? ` — <em>${m.vaiTro}</em>` : ""}</li>`).join("");
        }
        receiptEl.hidden = false;
      }
      if (typeof window.congThuongHocTap === "function") {
        window.congThuongHocTap({ xp: 25, reason: "Nộp Sơ đồ tư duy AI" });
      }
    } catch (err) {
      setSubmitStatus(`❌ ${err && err.message ? err.message : "Nộp bài chưa thành công, em hãy thử bấm lại nhé!"}`, "error");
    } finally {
      state.submitting = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = "📤 Nộp bài lên hệ thống";
      }
    }
  }

  /* --- Xuất ảnh PNG 2× (đóng dấu Lớp + Nhóm + Đầy đủ tên học sinh), PDF A4 ngang, JSON --- */
  function exportPng() {
    if (!state.tree) return;
    const isDark = document.body.classList.contains("dark-mode");
    const stamp = getFullStampLines();
    const { bounds } = computeMindmapLayout(state.tree, state.layout, {
      collapsedSet: state.collapsedSet,
      revealedSet: state.revealedSet,
      studyMode: false
    });
    const footerH = stamp.memberLine ? 74 : 52;
    const exportW = Math.ceil(bounds.w + 48);
    const exportH = Math.ceil(bounds.h + 48 + footerH);
    const scale = 2;

    const clone = svgEl("svg", {
      xmlns: SVG_NS,
      width: String(exportW),
      height: String(exportH),
      viewBox: `${bounds.x - 24} ${bounds.y - 24} ${exportW} ${exportH}`
    });
    clone.appendChild(svgEl("rect", {
      x: bounds.x - 24, y: bounds.y - 24, width: exportW, height: exportH,
      fill: isDark ? "#0b1120" : "#f8fafc"
    }));
    const temp = svgEl("svg");
    veSoDoTuDuyLenSvg(temp, state.tree, state.layout, {
      isDark,
      collapsedSet: state.collapsedSet,
      studyMode: false,
      gradientId: "mmExportGrad",
      interactive: false
    });
    Array.from(temp.childNodes).forEach((child) => clone.appendChild(child));

    const xml = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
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

      // Thanh chân ảnh đóng dấu Lớp + Tên nhóm + Đầy đủ tên học sinh
      ctx.fillStyle = isDark ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.96)";
      ctx.fillRect(0, exportH - footerH, exportW, footerH);
      ctx.strokeStyle = isDark ? "#334155" : "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(0, exportH - footerH); ctx.lineTo(exportW, exportH - footerH); ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = isDark ? "#f1f5f9" : "#0f172a";
      ctx.font = "800 15px 'Be Vietnam Pro', system-ui, sans-serif";
      ctx.fillText(`🧠 ${state.tree.title || "Sơ đồ tư duy"}${stamp.head ? " — " + stamp.head : ""}`, 22, exportH - footerH + 24);
      if (stamp.memberLine) {
        ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
        ctx.font = "600 13px 'Be Vietnam Pro', system-ui, sans-serif";
        const maxW = exportW - 220;
        let line = stamp.memberLine;
        while (ctx.measureText(line).width > maxW && line.length > 20) line = line.slice(0, -4) + "…";
        ctx.fillText(line, 22, exportH - 18);
      }
      ctx.textAlign = "right";
      ctx.fillStyle = isDark ? "#38bdf8" : "#2563eb";
      ctx.font = "700 14px 'Be Vietnam Pro', system-ui, sans-serif";
      ctx.fillText("thaydientinhoc.id.vn", exportW - 22, exportH - footerH + 24);

      const a = document.createElement("a");
      const slug = String(state.tree.title || "so-do-tu-duy").replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "so-do-tu-duy";
      a.download = `${slug}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      setStatus("⬇️ Đã tải ảnh PNG nét (2×) kèm đầy đủ Lớp, nhóm và danh sách thành viên!", "ok");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus("⚠️ Trình duyệt không hỗ trợ xuất PNG trực tiếp — em hãy dùng nút In / Lưu PDF nhé!", "error");
    };
    img.src = url;
  }

  function printPdf() {
    if (!state.tree) return;
    const stamp = getFullStampLines();
    const temp = svgEl("svg", { xmlns: SVG_NS });
    const info = veSoDoTuDuyLenSvg(temp, state.tree, state.layout, {
      isDark: false,
      collapsedSet: state.collapsedSet,
      studyMode: false,
      autoFitViewBox: true,
      gradientId: "mmPrintGrad",
      interactive: false
    });
    if (!info) return;
    const win = window.open("", "_blank", "width=1120,height=760");
    if (!win) {
      setStatus("⚠️ Trình duyệt đang chặn cửa sổ in — vui lòng cho phép pop-up rồi bấm lại!", "error");
      return;
    }
    temp.setAttribute("style", "width:100%;height:auto;max-height:170mm;display:block;");
    win.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${state.tree.title}</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:'Be Vietnam Pro',system-ui,sans-serif;margin:0;color:#0f172a}.head{border-bottom:2px solid #2563eb;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:baseline;gap:12px}h1{font-size:18px;margin:0}.meta{font-size:12px;color:#334155;text-align:right}</style></head><body><div class="head"><h1>🧠 ${state.tree.title}</h1><div class="meta">${stamp.head || "Lớp: ........"}<br>${stamp.memberLine || "Thành viên: ................"}</div></div>${temp.outerHTML}<script>setTimeout(()=>window.print(),300);<\/script></body></html>`);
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
    setStatus("💾 Đã lưu file sơ đồ (.json)!", "ok");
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
        syncTopicFromTree(true);
        renderMainSvg(true);
        setStatus("📂 Đã mở file sơ đồ tư duy thành công!", "ok");
      } catch (err) {
        setStatus(`❌ File JSON không hợp lệ: ${err.message}`, "error");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function toggleFullscreen() {
    const wrap = document.getElementById("mmStageWrap");
    if (!wrap) return;
    state.fsActive = !state.fsActive;
    wrap.classList.toggle("is-immersive-fullscreen", state.fsActive);
    document.body.style.overflow = state.fsActive ? "hidden" : "";
    const btn = document.getElementById("mmFsBtn");
    if (btn) btn.textContent = state.fsActive ? "✕ Thoát" : "⛶ Toàn màn hình";
    requestAnimationFrame(() => renderMainSvg(true));
  }

  function initProfileAndPendingPrompt() {
    const levelSel = document.getElementById("mmLevelSelect");
    if (levelSel && typeof window.docKhoiLopHocSinh === "function" && typeof window.layCapHocTuLop === "function") {
      const cap = window.layCapHocTuLop(window.docKhoiLopHocSinh());
      if (["primary", "secondary", "high"].includes(cap)) levelSel.value = cap;
    }
    try {
      const passport = JSON.parse(localStorage.getItem(KHOA_HO_SO_HS_MM) || "{}");
      const clsEl = document.getElementById("mmSubmitClass");
      if (clsEl && !clsEl.value && passport.className) clsEl.value = passport.className;
      if (clsEl && !clsEl.value && typeof window.docKhoiLopHocSinh === "function") {
        const g = window.docKhoiLopHocSinh();
        if (g) clsEl.value = `Lớp ${g}`;
      }
      if (passport.displayName) {
        state.members = [{ hoTen: passport.displayName, vaiTro: "" }];
      }
    } catch (_) {}

    try {
      const pending = sessionStorage.getItem(KHOA_PENDING_PROMPT);
      if (pending) {
        sessionStorage.removeItem(KHOA_PENDING_PROMPT);
        const inp = document.getElementById("mindmapPromptInput");
        if (inp) {
          inp.value = pending;
          setStatus("📖 Đã điền sẵn nội dung tóm tắt bài học! Bấm “✨ Tạo sơ đồ bằng AI” để vẽ ngay.", "info");
        }
      }
    } catch (_) {}
  }

  function init() {
    if (!document.getElementById("mindmapSvg")) return;

    // Prompt chips & offline template dropdown
    const chipsWrap = document.getElementById("mmPromptChips");
    if (chipsWrap) {
      PROMPT_CHIPS.forEach((chip) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mm-prompt-chip";
        b.textContent = chip.label;
        b.addEventListener("click", () => {
          const inp = document.getElementById("mindmapPromptInput");
          if (inp) { inp.value = chip.prompt; inp.focus(); }
        });
        chipsWrap.appendChild(b);
      });
    }
    const sel = document.getElementById("mmTemplateSelect");
    if (sel) {
      Object.keys(OFFLINE_TEMPLATES).forEach((k) => {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = OFFLINE_TEMPLATES[k].label;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", (e) => {
        const tpl = OFFLINE_TEMPLATES[e.target.value];
        if (!tpl) return;
        pushHistory();
        state.tree = cloneTree(tpl.tree);
        state.selectedPath = null;
        state.collapsedSet.clear();
        state.revealedSet.clear();
        saveLastTree();
        syncTopicFromTree(true);
        renderMainSvg(true);
        setStatus(`📚 Đã nạp mẫu Offline “${tpl.label}” — không tốn lượt AI!`, "info");
        e.target.value = "";
      });
    }

    initProfileAndPendingPrompt();
    try {
      const saved = localStorage.getItem(KHOA_MINDMAP_SAVED);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.branches) && parsed.branches.length) state.tree = parsed;
      }
    } catch (_) {}
    if (!state.tree) state.tree = cloneTree(OFFLINE_TEMPLATES.network6.tree);

    renderMemberRows();
    syncTopicFromTree(false);
    updateQuotaBadge();
    updateHistoryButtons();
    renderMainSvg(true);

    // SVG pan & zoom
    const svg = document.getElementById("mindmapSvg");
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
    const endDrag = () => { state.dragging = false; svg.style.cursor = "grab"; };
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);
    svg.addEventListener("click", (e) => {
      if (!e.target.closest(".mm-node")) {
        state.selectedPath = null;
        renderMainSvg(false);
      }
    });
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      state.zoom = Math.max(0.35, Math.min(2.8, state.zoom * (e.deltaY < 0 ? 1.12 : 0.89)));
      applyTransform();
    }, { passive: false });

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undoMindmap(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redoMindmap(); }
      else if (e.key === "Escape" && state.fsActive) toggleFullscreen();
    });
    window.addEventListener("resize", () => renderMainSvg(false));
    new MutationObserver(() => renderMainSvg(false)).observe(document.body, { attributes: true, attributeFilter: ["class"] });

    // Bind buttons
    document.getElementById("mmGenerateBtn")?.addEventListener("click", () => callMindmapAI(false));
    document.getElementById("mmEditAiBtn")?.addEventListener("click", () => callMindmapAI(true));
    document.getElementById("mmZoomInBtn")?.addEventListener("click", () => { state.zoom = Math.min(2.8, state.zoom * 1.18); applyTransform(); });
    document.getElementById("mmZoomOutBtn")?.addEventListener("click", () => { state.zoom = Math.max(0.35, state.zoom * 0.85); applyTransform(); });
    document.getElementById("mmFitBtn")?.addEventListener("click", fitToView);
    document.getElementById("mmFsBtn")?.addEventListener("click", toggleFullscreen);
    document.getElementById("mmStudyBtn")?.addEventListener("click", toggleStudyMode);
    document.getElementById("mmUndoBtn")?.addEventListener("click", undoMindmap);
    document.getElementById("mmRedoBtn")?.addEventListener("click", redoMindmap);
    document.getElementById("mmExportPngBtn")?.addEventListener("click", exportPng);
    document.getElementById("mmPrintPdfBtn")?.addEventListener("click", printPdf);
    document.getElementById("mmSaveJsonBtn")?.addEventListener("click", saveJsonFile);
    document.getElementById("mmOpenJsonInput")?.addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) openJsonFile(f);
      e.target.value = "";
    });
    document.getElementById("mmBtnEdit")?.addEventListener("click", editSelectedNode);
    document.getElementById("mmBtnAddChild")?.addEventListener("click", addChildToSelected);
    document.getElementById("mmBtnColor")?.addEventListener("click", cycleColorSelected);
    document.getElementById("mmBtnToggleFold")?.addEventListener("click", toggleFoldSelected);
    document.getElementById("mmBtnDelete")?.addEventListener("click", deleteSelectedNode);

    document.getElementById("mmAddMemberBtn")?.addEventListener("click", () => {
      if (state.members.length >= MAX_MEMBERS) return;
      state.members.push({ hoTen: "", vaiTro: "" });
      renderMemberRows();
    });
    document.getElementById("mmToggleQuickPasteBtn")?.addEventListener("click", () => {
      const w = document.getElementById("mmQuickPasteWrap");
      if (w) {
        w.hidden = !w.hidden;
        if (!w.hidden) document.getElementById("mmQuickPasteInput")?.focus();
      }
    });
    document.getElementById("mmApplyQuickPasteBtn")?.addEventListener("click", applyQuickPasteNames);
    document.getElementById("mmSubmitBtn")?.addEventListener("click", submitMindmapGroup);
  }

  window.chonBoCucMindmap = setLayout;
  window.mindmapApp = {
    getTree: () => state.tree,
    setTree(t) { pushHistory(); state.tree = cloneTree(t); syncTopicFromTree(true); renderMainSvg(true); },
    getMembers: () => readMembersFromStateOrDom(),
    applyQuickPasteNames,
    exportPng
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
