/* === WORD MINI — CÔNG CỤ SOẠN THẢO VĂN BẢN (THẦY ĐIỀN TIN HỌC) === */
(function () {
  "use strict";

  const STORAGE_KEY = "tdth_word_mini_doc_v1";
  const SUBMITTED_STORAGE_KEY = "tdth_word_submitted_v1";
  const SESSION_ID_KEY = "tdth_word_session_id";
  const SESSION_CLASS_KEY = "tdth_word_cur_class";
  const SESSION_MEMBERS_KEY = "tdth_word_cur_members";
  const SESSION_GROUP_KEY = "tdth_word_cur_group";
  const SESSION_DEDUP_KEY = "tdth_word_dedup_sig_v1";
  const DRAFT_STALE_MS = 35 * 60 * 1000;
  const MAX_SUBMIT_HTML_CHARS = 42000;
  const WELCOME_HTML = `<p>Xin chào! Hãy bắt đầu soạn thảo văn bản hoặc chọn một <strong>Bài mẫu thực hành</strong> ở góc trên bên phải để luyện tập nhé.</p>`;
  const FONT_SIZES = [10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 36];
  const CM_TO_PX = 37.79527559;

  const PAPER_MM = {
    A4: { w: 21, h: 29.7 },
    A5: { w: 14.8, h: 21 }
  };

  const FONT_COLORS = [
    "#111827", "#334155", "#64748b", "#dc2626", "#ea580c", "#ca8a04",
    "#16a34a", "#0d9488", "#0284c7", "#2563eb", "#7c3aed", "#db2777"
  ];
  const HIGHLIGHT_COLORS = [
    "transparent", "#fef08a", "#bbf7d0", "#bae6fd", "#fbcfe8", "#fed7aa"
  ];

  // 6 ảnh SVG mẫu nhúng offline (chạy 100% không cần Internet)
  function svgUri(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
  }

  const SAMPLE_IMAGES = [
    {
      key: "computer",
      label: "Máy tính",
      src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#eff6ff"/><rect x="34" y="28" width="172" height="106" rx="10" fill="#1e3a8a"/><rect x="44" y="38" width="152" height="86" rx="6" fill="#38bdf8"/><path d="M58 62h54M58 76h88M58 90h68" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="102" y="134" width="36" height="16" fill="#64748b"/><rect x="76" y="148" width="88" height="10" rx="5" fill="#334155"/></svg>`)
    },
    {
      key: "internet",
      label: "Internet",
      src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#f5f3ff"/><circle cx="120" cy="90" r="56" fill="#ddd6fe" stroke="#6d28d9" stroke-width="6"/><ellipse cx="120" cy="90" rx="28" ry="56" fill="none" stroke="#6d28d9" stroke-width="4"/><line x1="64" y1="90" x2="176" y2="90" stroke="#6d28d9" stroke-width="4"/><path d="M74 62h92M74 118h92" stroke="#6d28d9" stroke-width="3.5"/><circle cx="164" cy="48" r="12" fill="#22c55e"/><circle cx="72" cy="130" r="10" fill="#f59e0b"/></svg>`)
    },
    {
      key: "book",
      label: "Sách vở",
      src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#fefce8"/><path d="M44 44c26 0 56 4 76 18 20-14 50-18 76-18v92c-26 0-56 4-76 18-20-14-50-18-76-18V44z" fill="#fff" stroke="#ca8a04" stroke-width="6" stroke-linejoin="round"/><line x1="120" y1="62" x2="120" y2="154" stroke="#ca8a04" stroke-width="5"/><path d="M62 74h38M62 92h38M62 110h30M140 74h38M140 92h38M140 110h30" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/></svg>`)
    },
    {
      key: "env",
      label: "Môi trường",
      src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#f0fdf4"/><circle cx="182" cy="42" r="18" fill="#fde047"/><path d="M20 144Q72 108 120 132T220 128V168H20z" fill="#4ade80"/><rect x="86" y="96" width="14" height="44" rx="4" fill="#92400e"/><circle cx="93" cy="76" r="28" fill="#16a34a"/><rect x="150" y="106" width="12" height="34" rx="3" fill="#78350f"/><circle cx="156" cy="88" r="22" fill="#22c55e"/></svg>`)
    },
    {
      key: "science",
      label: "Khoa học",
      src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#ecfeff"/><path d="M98 30h44v14h-8v34l38 62a10 10 0 01-8 15H76a10 10 0 01-8-15l38-62V44h-8V30z" fill="#fff" stroke="#0e7490" stroke-width="5" stroke-linejoin="round"/><path d="M88 118h64l18 28H70l18-28z" fill="#38bdf8"/><circle cx="108" cy="132" r="5" fill="#fff"/><circle cx="134" cy="126" r="4" fill="#fff"/><circle cx="118" cy="98" r="5" fill="#22d3ee"/></svg>`)
    },
    {
      key: "calendar",
      label: "Lịch học",
      src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#fff7ed"/><rect x="48" y="36" width="144" height="118" rx="12" fill="#fff" stroke="#ea580c" stroke-width="5"/><rect x="48" y="36" width="144" height="32" rx="10" fill="#ea580c"/><circle cx="84" cy="36" r="6" fill="#fff"/><circle cx="156" cy="36" r="6" fill="#fff"/><g fill="#fdba74"><rect x="68" y="84" width="22" height="18" rx="4"/><rect x="98" y="84" width="22" height="18" rx="4"/><rect x="128" y="84" width="22" height="18" rx="4"/><rect x="158" y="84" width="18" height="18" rx="4"/><rect x="68" y="112" width="22" height="18" rx="4"/><rect x="98" y="112" width="22" height="18" rx="4" fill="#fb923c"/><rect x="128" y="112" width="22" height="18" rx="4"/></g></svg>`)
    }
  ];

  const SAMPLE_IMG_BY_KEY = Object.fromEntries(SAMPLE_IMAGES.map((it) => [it.key, it]));
  const SAMPLE_IMG_KEY_BY_SRC = Object.fromEntries(SAMPLE_IMAGES.map((it) => [it.src, it.key]));

  const COVER_TEMPLATES = [
    {
      id: "lab",
      name: "1. Báo cáo thực hành",
      html: `<div class="we-cover we-cover-lab">
        <div>
          <p class="we-cv-kicker" contenteditable="true">TRƯỜNG THCS BÌNH THẠNH ĐÔNG</p>
          <p class="we-cv-sub" contenteditable="true">BỘ MÔN TIN HỌC — CHUẨN GDPT 2018</p>
        </div>
        <div>
          <h1 class="we-cv-title" contenteditable="true">BÁO CÁO THỰC HÀNH</h1>
          <p class="we-cv-sub" contenteditable="true">Chủ đề: Kỹ năng soạn thảo văn bản cơ bản</p>
        </div>
        <div class="we-cv-meta" contenteditable="true">
          Họ và tên: Nguyễn Văn An<br>
          Lớp: 6A1 · Nhóm: 01<br>
          Giáo viên hướng dẫn: Thầy Điền Tin Học
        </div>
        <p class="we-cv-foot" contenteditable="true">Năm học: 2026 – 2027</p>
      </div>`
    },
    {
      id: "magazine",
      name: "2. Tập san / Bài thu hoạch",
      html: `<div class="we-cover we-cover-magazine">
        <div>
          <p class="we-cv-kicker" style="color:#ea580c;" contenteditable="true">TẬP SAN HỌC ĐƯỜNG · SỐ 01</p>
        </div>
        <div>
          <h1 class="we-cv-title" contenteditable="true">HÀNH TRÌNH<br>SÁNG TẠO SỐ</h1>
          <p class="we-cv-sub" contenteditable="true">Bài thu hoạch môn Tin học &amp; Ứng dụng thực tế</p>
        </div>
        <div class="we-cv-meta" contenteditable="true">
          Thực hiện: Trần Thị Bình<br>
          Lớp: 6A2 · Trường THCS Bình Thạnh Đông<br>
          Năm học: 2026 – 2027
        </div>
      </div>`
    },
    {
      id: "yearbook",
      name: "3. Kỷ yếu / Sổ tay sáng tạo",
      html: `<div class="we-cover we-cover-yearbook">
        <div>
          <p class="we-cv-kicker" style="color:#7c3aed;" contenteditable="true">✦ SỔ TAY GHI CHÉP &amp; KỶ YẾU LỚP ✦</p>
        </div>
        <div>
          <h1 class="we-cv-title" contenteditable="true">KỶ YẾU HỌC TẬP</h1>
          <p class="we-cv-sub" contenteditable="true">Những khoảnh khắc đẹp và kiến thức đáng nhớ</p>
        </div>
        <div class="we-cv-meta" contenteditable="true">
          Tác giả: Lê Minh Châu<br>
          Lớp: 7A1<br>
          Trường: THCS Bình Thạnh Đông
        </div>
        <p class="we-cv-foot" style="color:#6d28d9;" contenteditable="true">Năm học 2026 – 2027</p>
      </div>`
    },
    {
      id: "minimal",
      name: "4. Bìa tối giản hiện đại",
      html: `<div class="we-cover we-cover-minimal">
        <div>
          <p class="we-cv-kicker" contenteditable="true">TÀI LIỆU HỌC TẬP</p>
        </div>
        <div>
          <h1 class="we-cv-title" contenteditable="true">Tiêu đề báo cáo</h1>
          <p class="we-cv-sub" style="color:#475569;" contenteditable="true">Phụ đề ngắn gọn mô tả nội dung chính của văn bản</p>
        </div>
        <div class="we-cv-meta" contenteditable="true">
          <strong>Họ và tên:</strong> Phạm Hoàng Nam<br>
          <strong>Lớp:</strong> 8A1<br>
          <strong>Trường:</strong> THCS Bình Thạnh Đông<br>
          <strong>Năm học:</strong> 2026 – 2027
        </div>
      </div>`
    }
  ];

  const DOC_TEMPLATES = {
    blank: {
      title: "Tai_Lieu_Moi",
      body: `<p><br></p>`
    },
    "raw-text": {
      title: "Luyen_Dinh_Dang_Va_Tim_Thay",
      body: `<p>bai thuc hanh soan thao van ban</p>
<p>Ngay nay, may tinh va mang internet tro thanh cong cu quen thuoc trong hoc tap. Em su dung may tinh de tra cuu tai lieu, viet bao cao va trao doi bai hoc cung thay co. Khi go tieng viet tren may tinh, em can chon phong chu phu hop va trinh bay ro rang.</p>
<p>Nhiem vu goi y: Dung nut Tim kiem & Thay the de doi chu "may tinh" thanh "máy tính", sau do boi den tieu de de in dam, phong to 18pt, can giua va doi mau chu xanh duong.</p>
<p>Em cung co the thu chen mot hinh anh mau ve may tinh va tao bang tom tat thong tin hoc sinh ben duoi.</p>`
    },
    schedule: {
      title: "Thoi_Khoa_Bieu_Lop",
      body: `<h1 style="text-align:center;">THỜI KHÓA BIỂU HỌC KỲ I</h1>
<p style="text-align:center;"><strong>Họ và tên:</strong> Nguyễn Văn An &nbsp;|&nbsp; <strong>Lớp:</strong> 6A1 &nbsp;|&nbsp; <strong>Năm học:</strong> 2026 – 2027</p>
<table class="we-tbl-word-blue">
  <tbody>
    <tr><th style="text-align:center;">Tiết</th><th style="text-align:center;">Thứ 2</th><th style="text-align:center;">Thứ 3</th><th style="text-align:center;">Thứ 4</th><th style="text-align:center;">Thứ 5</th><th style="text-align:center;">Thứ 6</th></tr>
    <tr><td style="text-align:center;">1</td><td>Chào cờ</td><td>Toán</td><td>Ngữ văn</td><td>Tiếng Anh</td><td>Tin học</td></tr>
    <tr><td style="text-align:center;">2</td><td>Ngữ văn</td><td>Toán</td><td>Ngữ văn</td><td>Tiếng Anh</td><td>Tin học</td></tr>
    <tr><td style="text-align:center;">3</td><td>KHTN</td><td>Lịch sử</td><td>GDCD</td><td>KHTN</td><td>Công nghệ</td></tr>
    <tr><td style="text-align:center;">4</td><td>Tiếng Anh</td><td>Địa lí</td><td>Âm nhạc</td><td>Toán</td><td>Mĩ thuật</td></tr>
  </tbody>
</table>
<p><em>Gợi ý: Bấm vào bất kỳ ô nào trong bảng để mở thẻ ngữ cảnh <strong>Table Tools</strong> và thử đổi màu, thêm dòng hoặc gộp ô!</em></p>`
    }
  };

  // Trạng thái ứng dụng
  const state = {
    title: "Bai_Thuc_Hanh_Tin_Hoc",
    coverHtml: "",
    paperSize: "A4",
    orientation: "portrait",
    margins: { top: 2.54, right: 2.54, bottom: 2.54, left: 2.54 },
    border: "none",
    zoom: 100,
    fontColor: "#dc2626",
    highlightColor: "#fef08a",
    tasks: {
      format: false,
      align: false,
      pageSetup: false,
      picture: false,
      table: false,
      findReplace: false,
      cover: false
    }
  };

  let savedRange = null;
  let activeTableCell = null;
  let selectedCells = [];
  let isDraggingCells = false;
  let dragStartCell = null;
  let selectedImg = null;
  let activeTab = "home";
  let activePopoverKey = "";
  let saveTimer = null;
  let hasDirtyChanges = false;
  let isDraftSubmitted = false;
  let submittedCodeInSession = "";
  let pendingLegacyDraft = null;
  let currentSessionId = "";
  let toastTimer = null;
  let undoStack = [];
  let redoStack = [];
  let lastSnapshot = "";
  let findMatches = [];
  let findIndex = -1;

  // Tham chiếu DOM
  const $ = (id) => document.getElementById(id);
  let editor, coverHost, paper, ruler, zoomStage, zoomOuter, picOverlay, picOverlayInfo, popoverEl, toastEl;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function markTask(taskKey) {
    if (!taskKey || !Object.prototype.hasOwnProperty.call(state.tasks, taskKey)) return;
    if (state.tasks[taskKey]) return;
    state.tasks[taskKey] = true;
    renderTaskChips();
    scheduleSave();
  }

  function renderTaskChips() {
    const keys = Object.keys(state.tasks);
    let done = 0;
    keys.forEach((k) => {
      const chip = document.querySelector(`.we-task-chip[data-task="${k}"]`);
      if (chip) chip.classList.toggle("is-done", Boolean(state.tasks[k]));
      if (state.tasks[k]) done += 1;
    });
    const countEl = $("weTaskCount");
    if (countEl) countEl.textContent = `${done}/${keys.length}`;
  }

  // --- Undo/Redo snapshot cho các thao tác DOM phức tạp ---
  function pushSnapshot() {
    const cur = editor.innerHTML;
    if (cur === lastSnapshot) return;
    undoStack.push(lastSnapshot);
    if (undoStack.length > 40) undoStack.shift();
    lastSnapshot = cur;
    redoStack = [];
  }

  function doUndo() {
    if (undoStack.length > 0) {
      redoStack.push(editor.innerHTML);
      const prev = undoStack.pop();
      editor.innerHTML = prev;
      lastSnapshot = prev;
      clearSelectedImg();
      updateStats();
      scheduleSave();
    } else {
      document.execCommand("undo");
    }
  }

  function doRedo() {
    if (redoStack.length > 0) {
      undoStack.push(editor.innerHTML);
      const next = redoStack.pop();
      editor.innerHTML = next;
      lastSnapshot = next;
      clearSelectedImg();
      updateStats();
      scheduleSave();
    } else {
      document.execCommand("redo");
    }
  }

  // --- Bảo toàn Selection/Range ---
  function saveSelection() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer) || (coverHost && coverHost.contains(range.commonAncestorContainer))) {
      savedRange = range.cloneRange();
    }
  }

  function restoreSelection() {
    if (!savedRange) {
      editor.focus();
      return;
    }
    try {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange);
    } catch (_) {
      editor.focus();
    }
  }

  function getActiveEditableRoot() {
    if (savedRange && coverHost && !coverHost.hidden && coverHost.contains(savedRange.commonAncestorContainer)) {
      return coverHost;
    }
    return editor;
  }

  // --- Chuyển Tab Ribbon ---
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".we-tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".we-ribbon-panel").forEach((panel) => {
      const idMap = {
        home: "wePanelHome",
        insert: "wePanelInsert",
        layout: "wePanelLayout",
        table: "wePanelTable",
        picture: "wePanelPicture"
      };
      panel.hidden = panel.id !== idMap[tabName];
    });
    closePopover();
  }

  function updateContextualTabs() {
    const tableTab = $("weTabTable");
    const picTab = $("weTabPicture");
    const inTable = Boolean(activeTableCell && editor.contains(activeTableCell));
    const hasPic = Boolean(selectedImg && editor.contains(selectedImg));
    if (tableTab) tableTab.hidden = !inTable;
    if (picTab) picTab.hidden = !hasPic;
    if (activeTab === "table" && !inTable) switchTab("home");
    if (activeTab === "picture" && !hasPic) switchTab("home");
  }

  // --- Định dạng Font Family & Font Size chính xác (giữ nguyên style chéo, không sinh span rỗng) ---
  function getFirstFontToken(familyStr) {
    return String(familyStr || "")
      .split(",")[0]
      .replace(/["']/g, "")
      .trim()
      .toLowerCase();
  }

  function convertFontTagsToSpans(root) {
    if (!root) return;
    Array.from(root.querySelectorAll("font")).forEach((fontEl) => {
      const span = document.createElement("span");
      const face = fontEl.getAttribute("face");
      const color = fontEl.getAttribute("color");
      if (fontEl.getAttribute("style")) span.setAttribute("style", fontEl.getAttribute("style"));
      if (face && !span.style.fontFamily) span.style.fontFamily = face;
      if (color && !span.style.color) span.style.color = color;
      while (fontEl.firstChild) span.appendChild(fontEl.firstChild);
      fontEl.replaceWith(span);
    });
  }

  function getSelectionFontElement(range) {
    if (!range) return editor;
    let node = range.startContainer;
    if (range.startContainer.nodeType === 1 && range.startContainer.childNodes[range.startOffset]) {
      node = range.startContainer.childNodes[range.startOffset];
    }
    while (node && node !== editor) {
      if (node.nodeType === 1) return node;
      node = node.parentNode;
    }
    return editor;
  }

  function parseInlineFontSizePt(el) {
    let cur = el;
    while (cur && cur !== editor) {
      if (cur.nodeType === 1 && cur.style && cur.style.fontSize) {
        const fs = String(cur.style.fontSize).trim().toLowerCase();
        if (fs.endsWith("pt")) {
          const v = parseFloat(fs);
          if (Number.isFinite(v) && v > 0) return Math.round(v * 2) / 2;
        }
        if (fs.endsWith("px")) {
          const v = parseFloat(fs);
          if (Number.isFinite(v) && v > 0) return Math.round(((v * 72) / 96) * 2) / 2;
        }
      }
      cur = cur.parentNode;
    }
    return null;
  }

  function getComputedFontSizePtAtRange(range) {
    const el = getSelectionFontElement(range);
    const inlinePt = parseInlineFontSizePt(el);
    if (inlinePt !== null) return inlinePt;
    const px = parseFloat(window.getComputedStyle(el).fontSize);
    if (!Number.isFinite(px) || px <= 0) return 13;
    return Math.round(((px * 72) / 96) * 2) / 2;
  }

  function setFontSizeDropdownValue(pt) {
    const sizeSel = $("weFontSize");
    if (!sizeSel) return;
    const target = Math.round(Number(pt) || 13);
    let bestIdx = -1;
    let bestDiff = Infinity;
    Array.from(sizeSel.options).forEach((o, idx) => {
      const diff = Math.abs(Number(o.value) - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0 && bestDiff <= 1) {
      sizeSel.selectedIndex = bestIdx;
      sizeSel.value = sizeSel.options[bestIdx].value;
    }
  }

  function collectTextNodesInRange(range, root) {
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.length) return NodeFilter.FILTER_REJECT;
        try {
          return range.intersectsNode(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        } catch (_) {
          return NodeFilter.FILTER_REJECT;
        }
      }
    });
    let n = walker.nextNode();
    while (n) {
      nodes.push(n);
      n = walker.nextNode();
    }
    return nodes;
  }

  function applyInlineStyleToSelection(styleProp, styleVal) {
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const range = sel.getRangeAt(0);
    const root = getActiveEditableRoot();
    if (!root || !root.contains(range.commonAncestorContainer)) return null;

    if (range.collapsed) {
      // Đang ở con trỏ nhấp nháy: tạo span giữ định dạng khi gõ tiếp (sẽ tự dọn nếu bỏ trống)
      const parentEl = getSelectionFontElement(range);
      const curSpan = (parentEl.tagName === "SPAN" && parentEl.textContent === "\u200B") ? parentEl : null;
      if (curSpan) {
        curSpan.style[styleProp] = styleVal;
        range.setStart(curSpan.firstChild, 1);
        range.collapse(true);
      } else {
        const span = document.createElement("span");
        const cs = window.getComputedStyle(parentEl);
        if (styleProp === "fontSize" && cs.fontFamily) span.style.fontFamily = cs.fontFamily;
        if (styleProp === "fontFamily" && cs.fontSize) span.style.fontSize = `${getComputedFontSizePtAtRange(range)}pt`;
        span.style[styleProp] = styleVal;
        span.appendChild(document.createTextNode("\u200B"));
        range.insertNode(span);
        range.setStart(span.firstChild, 1);
        range.collapse(true);
      }
      sel.removeAllRanges();
      sel.addRange(range);
      savedRange = range.cloneRange();
      return range;
    }

    // Chuyển mọi thẻ <font> cũ trong root sang <span> giữ nguyên face/color/style
    convertFontTagsToSpans(root);

    // Tách biên textNode nếu vùng chọn cắt giữa từ
    const startNode = range.startContainer;
    const startOffset = range.startOffset;
    const endNode = range.endContainer;
    const endOffset = range.endOffset;
    let targetEndNode = endNode;
    let targetEndOffset = endOffset;
    let targetStartNode = startNode;
    let targetStartOffset = startOffset;

    if (endNode.nodeType === 3 && endOffset > 0 && endOffset < endNode.nodeValue.length) {
      endNode.splitText(endOffset);
    }
    if (startNode.nodeType === 3 && startOffset > 0 && startOffset < startNode.nodeValue.length) {
      const rightPart = startNode.splitText(startOffset);
      if (targetEndNode === startNode) {
        targetEndNode = rightPart;
        targetEndOffset = endOffset - startOffset;
      }
      targetStartNode = rightPart;
      targetStartOffset = 0;
    }

    const workRange = document.createRange();
    try {
      workRange.setStart(targetStartNode, targetStartOffset);
      workRange.setEnd(targetEndNode, targetEndOffset);
    } catch (_) {
      return null;
    }

    const textNodes = collectTextNodesInRange(workRange, root).filter((tn) => tn.nodeValue.replace(/\u200B/g, "").length > 0);
    if (!textNodes.length) return null;

    textNodes.forEach((tn) => {
      const p = tn.parentElement;
      if (p && p.tagName === "SPAN" && p !== root && p.childNodes.length === 1) {
        p.style[styleProp] = styleVal;
      } else {
        const span = document.createElement("span");
        span.style[styleProp] = styleVal;
        tn.parentNode.insertBefore(span, tn);
        span.appendChild(tn);
      }
    });

    // Giữ chính xác vùng bôi đen để người dùng có thể bấm A▲/A▼ liên tiếp hoặc đổi Font/Size kế tiếp
    const newRange = document.createRange();
    const firstTn = textNodes[0];
    const lastTn = textNodes[textNodes.length - 1];
    newRange.setStart(firstTn, 0);
    newRange.setEnd(lastTn, lastTn.nodeValue.length);
    sel.removeAllRanges();
    sel.addRange(newRange);
    savedRange = newRange.cloneRange();
    return newRange;
  }

  function applyFontFamily(family) {
    if (!family) return;
    const range = applyInlineStyleToSelection("fontFamily", family);
    if (!range) return;
    void editor.offsetHeight;
    markTask("format");
    pushSnapshot();
    syncToolbarState({ fontFamily: family });
    scheduleSave();
  }

  function applyFontSizePt(pt) {
    const size = Math.max(8, Math.min(72, Math.round(Number(pt) || 13)));
    const range = applyInlineStyleToSelection("fontSize", `${size}pt`);
    if (!range) return;
    void editor.offsetHeight;
    setFontSizeDropdownValue(size);
    markTask("format");
    pushSnapshot();
    syncToolbarState({ fontSizePt: size });
    scheduleSave();
  }

  function stepFontSize(dir) {
    restoreSelection();
    const sel = window.getSelection();
    const range = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0) : savedRange;
    const computedPt = range ? getComputedFontSizePtAtRange(range) : Number($("weFontSize")?.value || 13);
    const cur = Math.round(computedPt);
    let nextSize = cur;
    if (dir > 0) {
      const higher = FONT_SIZES.find((s) => s > cur);
      nextSize = higher !== undefined ? higher : FONT_SIZES[FONT_SIZES.length - 1];
    } else {
      const lowers = FONT_SIZES.filter((s) => s < cur);
      nextSize = lowers.length ? lowers[lowers.length - 1] : FONT_SIZES[0];
    }
    applyFontSizePt(nextSize);
  }

  function cleanEmptySpansAndZwsp(rootEl) {
    if (!rootEl) return;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const texts = [];
    let t = walker.nextNode();
    while (t) {
      texts.push(t);
      t = walker.nextNode();
    }
    texts.forEach((tn) => {
      if (tn.nodeValue.includes("\u200B")) {
        tn.nodeValue = tn.nodeValue.replace(/\u200B/g, "");
      }
      if (!tn.nodeValue.length && tn.parentNode) {
        tn.parentNode.removeChild(tn);
      }
    });
    let removed = true;
    while (removed) {
      removed = false;
      rootEl.querySelectorAll("span, font").forEach((el) => {
        if (!el.hasChildNodes() && !el.querySelector("img, br, table")) {
          el.remove();
          removed = true;
        }
      });
    }
  }

  function getSelectedBlockElements() {
    const blocks = new Set();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return [];
    const range = sel.getRangeAt(0);
    const closestBlock = (node) => {
      let el = node && node.nodeType === 1 ? node : node && node.parentElement;
      while (el && el !== editor) {
        if (/^(P|DIV|H1|H2|H3|H4|H5|H6|LI|TD|TH)$/.test(el.tagName)) return el;
        el = el.parentElement;
      }
      return null;
    };
    const startBlock = closestBlock(range.startContainer);
    const endBlock = closestBlock(range.endContainer);
    if (startBlock) blocks.add(startBlock);
    if (endBlock) blocks.add(endBlock);
    editor.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, td, th").forEach((el) => {
      try {
        if (range.intersectsNode(el)) blocks.add(el);
      } catch (_) {}
    });
    return Array.from(blocks);
  }

  function applyLineSpacing(val) {
    restoreSelection();
    const blocks = getSelectedBlockElements();
    if (blocks.length > 0) {
      blocks.forEach((b) => { b.style.lineHeight = val; });
    } else {
      editor.style.lineHeight = val;
    }
    markTask("align");
    pushSnapshot();
    scheduleSave();
  }

  function clearFormatting() {
    restoreSelection();
    document.execCommand("removeFormat", false, null);
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed) {
      const range = sel.getRangeAt(0);
      editor.querySelectorAll("span").forEach((sp) => {
        try {
          if (range.intersectsNode(sp)) {
            sp.removeAttribute("style");
          }
        } catch (_) {}
      });
    }
    pushSnapshot();
    scheduleSave();
    showToast("Đã xóa định dạng chữ");
  }

  function execRibbonCmd(cmd) {
    if (cmd === "undo") return doUndo();
    if (cmd === "redo") return doRedo();
    if (cmd === "clearFormat") return clearFormatting();

    if (cmd === "paste") {
      restoreSelection();
      if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
        navigator.clipboard.readText().then((txt) => {
          if (txt) {
            document.execCommand("insertText", false, txt);
            pushSnapshot();
            updateStats();
            scheduleSave();
          }
        }).catch(() => {
          showToast("Hãy nhấn Ctrl+V để dán văn bản!");
        });
      } else {
        showToast("Hãy nhấn Ctrl+V để dán văn bản!");
      }
      return;
    }

    restoreSelection();
    try {
      document.execCommand(cmd, false, null);
    } catch (_) {
      showToast("Trình duyệt hạn chế thao tác này, hãy dùng phím tắt Ctrl+C / X / V");
    }
    if (["bold", "italic", "underline", "strikeThrough"].includes(cmd)) markTask("format");
    if (["justifyLeft", "justifyCenter", "justifyRight", "justifyFull", "indent", "outdent", "insertUnorderedList", "insertOrderedList"].includes(cmd)) {
      markTask("align");
    }
    pushSnapshot();
    syncToolbarState();
    updateStats();
    scheduleSave();
  }

  function syncToolbarState(override) {
    const opts = override && typeof override === "object" ? override : null;
    const map = [
      ["weBtnBold", "bold"],
      ["weBtnItalic", "italic"],
      ["weBtnUnderline", "underline"],
      ["weBtnStrike", "strikeThrough"],
      ["weBtnAlignLeft", "justifyLeft"],
      ["weBtnAlignCenter", "justifyCenter"],
      ["weBtnAlignRight", "justifyRight"],
      ["weBtnAlignJustify", "justifyFull"],
      ["weBtnBullets", "insertUnorderedList"],
      ["weBtnNumbering", "insertOrderedList"]
    ];
    map.forEach(([id, cmd]) => {
      const btn = $(id);
      if (!btn) return;
      let active = false;
      try { active = document.queryCommandState(cmd); } catch (_) {}
      btn.classList.toggle("is-active", Boolean(active));
    });

    // Đồng bộ dropdown Phông chữ & Cỡ chữ theo style nội tuyến / getComputedStyle tại con trỏ
    const famSel = $("weFontFamily");
    if (opts && opts.fontFamily && famSel) {
      famSel.value = opts.fontFamily;
    }
    if (opts && opts.fontSizePt !== undefined) {
      setFontSizeDropdownValue(opts.fontSizePt);
    }

    const sel = window.getSelection();
    const range = (sel && sel.rangeCount > 0 && getActiveEditableRoot().contains(sel.getRangeAt(0).commonAncestorContainer))
      ? sel.getRangeAt(0)
      : savedRange;
    if (range) {
      const el = getSelectionFontElement(range);
      const cs = window.getComputedStyle(el);
      if (famSel && !(opts && opts.fontFamily)) {
        const inlineFam = (el.style && el.style.fontFamily) ? el.style.fontFamily : cs.fontFamily;
        const activeToken = getFirstFontToken(inlineFam);
        const matched = Array.from(famSel.options).find((o) => getFirstFontToken(o.value) === activeToken);
        if (matched) famSel.value = matched.value;
      }
      if (!(opts && opts.fontSizePt !== undefined)) {
        setFontSizeDropdownValue(getComputedFontSizePtAtRange(range));
      }
    }
  }

  // --- Layout, Lề trang, Hướng giấy, Ruler & Dynamic @page CSS ---
  function applyPaperLayout() {
    const size = PAPER_MM[state.paperSize] ? state.paperSize : "A4";
    const orient = state.orientation === "landscape" ? "landscape" : "portrait";
    const dims = PAPER_MM[size];
    const widthCm = orient === "landscape" ? dims.h : dims.w;
    const heightCm = orient === "landscape" ? dims.w : dims.h;

    paper.classList.remove("is-A4", "is-A5", "is-portrait", "is-landscape", "is-border-none", "is-border-single", "is-border-double", "is-border-art-blue");
    paper.classList.add(`is-${size}`, `is-${orient}`, `is-border-${state.border || "none"}`);

    const m = state.margins;
    paper.style.setProperty("--we-pad-t", `${m.top}cm`);
    paper.style.setProperty("--we-pad-r", `${m.right}cm`);
    paper.style.setProperty("--we-pad-b", `${m.bottom}cm`);
    paper.style.setProperty("--we-pad-l", `${m.left}cm`);

    const pBtn = $("weOrientPortrait");
    const lBtn = $("weOrientLandscape");
    if (pBtn) pBtn.classList.toggle("is-active", orient === "portrait");
    if (lBtn) lBtn.classList.toggle("is-active", orient === "landscape");
    const sizeSel = $("wePaperSize");
    if (sizeSel) sizeSel.value = size;

    renderRuler(widthCm, m.left, m.right);
    updateDynamicPrintStyle(size, orient, m);
    if (window.innerWidth < 768) {
      autoFitZoomForMobile();
    } else {
      applyZoom();
    }
    updateStats();
    updatePicOverlay();
    requestAnimationFrame(updatePicOverlay);
  }

  function renderRuler(widthCm, marginLeftCm, marginRightCm) {
    if (!ruler) return;
    ruler.style.width = `${widthCm}cm`;
    const parts = [];
    parts.push(`<div class="we-ruler-margin" style="left:0;width:${marginLeftCm}cm;"></div>`);
    parts.push(`<div class="we-ruler-margin" style="right:0;width:${marginRightCm}cm;"></div>`);
    const maxCm = Math.floor(widthCm * 2) / 2;
    for (let cm = 0.5; cm <= maxCm; cm += 0.5) {
      const isMajor = Math.abs(cm - Math.round(cm)) < 0.01;
      parts.push(`<span class="we-ruler-tick ${isMajor ? "is-major" : "is-half"}" style="left:${cm}cm;"></span>`);
      if (isMajor && cm < widthCm - 0.3) {
        parts.push(`<span class="we-ruler-num" style="left:${cm}cm;">${Math.round(cm)}</span>`);
      }
    }
    ruler.innerHTML = parts.join("");
  }

  function updateDynamicPrintStyle(size, orient, m) {
    const styleEl = $("weDynamicPrintStyle");
    if (!styleEl) return;
    styleEl.textContent = `@page { size: ${size} ${orient}; margin: ${m.top}cm ${m.right}cm ${m.bottom}cm ${m.left}cm; }`;
  }

  function syncNavbarHeightVar() {
    const nav = document.getElementById("saasNavbar");
    const h = nav ? Math.ceil(nav.getBoundingClientRect().height) : 68;
    document.documentElement.style.setProperty("--we-navbar-h", `${h}px`);
  }

  function applyZoom() {
    const z = Math.max(30, Math.min(140, Number(state.zoom) || 100));
    state.zoom = z;
    const scale = z / 100;
    zoomStage.style.transform = scale === 1 ? "" : `scale(${scale})`;

    const dims = PAPER_MM[state.paperSize] || PAPER_MM.A4;
    const widthCm = state.orientation === "landscape" ? dims.h : dims.w;
    const rawW = widthCm * CM_TO_PX;
    const rawH = Math.max(paper.offsetHeight + (ruler ? ruler.offsetHeight : 24) + 12, 600);
    zoomOuter.style.width = `${Math.ceil(rawW * scale)}px`;
    zoomOuter.style.height = scale === 1 ? "auto" : `${Math.ceil(rawH * scale)}px`;

    const slider = $("weZoomSlider");
    const valEl = $("weZoomVal");
    if (slider) slider.value = String(z);
    if (valEl) valEl.textContent = `${z}%`;
    updatePicOverlay();
  }

  function autoFitZoomForMobile() {
    if (window.innerWidth < 768) {
      const dims = PAPER_MM[state.paperSize] || PAPER_MM.A4;
      const widthPx = (state.orientation === "landscape" ? dims.h : dims.w) * CM_TO_PX;
      const desk = $("weDeskScroll");
      const availW = (desk && desk.clientWidth > 120) ? (desk.clientWidth - 14) : (window.innerWidth - 18);
      const fit = Math.floor((availW / widthPx) * 100);
      state.zoom = Math.max(30, Math.min(100, fit));
      applyZoom();
    }
  }

  // --- Popover nổi ---
  function closePopover() {
    if (popoverEl) {
      popoverEl.hidden = true;
      popoverEl.innerHTML = "";
    }
    activePopoverKey = "";
  }

  function positionPopover(anchorBtn) {
    if (!anchorBtn || !popoverEl) return;
    popoverEl.hidden = false;
    const rect = anchorBtn.getBoundingClientRect();
    const popW = Math.min(340, popoverEl.offsetWidth || 240);
    let left = rect.left;
    if (left + popW > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - popW - 8);
    }
    const top = Math.min(window.innerHeight - 160, rect.bottom + 6);
    popoverEl.style.left = `${left}px`;
    popoverEl.style.top = `${Math.max(8, top)}px`;
  }

  function openPopover(key, anchorBtn) {
    if (activePopoverKey === key && !popoverEl.hidden) {
      closePopover();
      return;
    }
    activePopoverKey = key;
    if (key === "fontColor") {
      popoverEl.innerHTML = `
        <p class="we-pop-title">Màu chữ (Font Color)</p>
        <div class="we-swatch-grid">${FONT_COLORS.map((c) => `<button type="button" class="we-swatch" data-pick-fc="${c}" style="background:${c};" title="${c}"></button>`).join("")}</div>
        <label class="we-mini-inline">Màu tự do <input type="color" id="weCustomFontColor" value="${state.fontColor}"></label>
      `;
      popoverEl.querySelectorAll("[data-pick-fc]").forEach((sw) => {
        sw.addEventListener("mousedown", (e) => e.preventDefault());
        sw.addEventListener("click", () => {
          state.fontColor = sw.dataset.pickFc;
          $("weFontColorBar").style.background = state.fontColor;
          restoreSelection();
          document.execCommand("foreColor", false, state.fontColor);
          markTask("format");
          pushSnapshot();
          scheduleSave();
          closePopover();
        });
      });
      const customInp = $("weCustomFontColor");
      customInp.addEventListener("input", () => {
        state.fontColor = customInp.value;
        $("weFontColorBar").style.background = state.fontColor;
        restoreSelection();
        document.execCommand("foreColor", false, state.fontColor);
        markTask("format");
        pushSnapshot();
        scheduleSave();
      });
    } else if (key === "highlight") {
      popoverEl.innerHTML = `
        <p class="we-pop-title">Màu tô sáng chữ</p>
        <div class="we-swatch-grid">${HIGHLIGHT_COLORS.map((c) => `<button type="button" class="we-swatch" data-pick-hl="${c}" style="background:${c === "transparent" ? "#ffffff" : c};" title="${c === "transparent" ? "Không màu" : c}">${c === "transparent" ? "✕" : ""}</button>`).join("")}</div>
      `;
      popoverEl.querySelectorAll("[data-pick-hl]").forEach((sw) => {
        sw.addEventListener("mousedown", (e) => e.preventDefault());
        sw.addEventListener("click", () => {
          const c = sw.dataset.pickHl;
          state.highlightColor = c;
          $("weHighlightBar").style.background = c === "transparent" ? "#e2e8f0" : c;
          restoreSelection();
          document.execCommand("hiliteColor", false, c);
          markTask("format");
          pushSnapshot();
          scheduleSave();
          closePopover();
        });
      });
    } else if (key === "tablePicker") {
      let cells = "";
      for (let r = 1; r <= 8; r += 1) {
        for (let c = 1; c <= 8; c += 1) {
          cells += `<button type="button" class="we-tbl-grid-cell" data-r="${r}" data-c="${c}" aria-label="Bảng ${r} nhân ${c}"></button>`;
        }
      }
      popoverEl.innerHTML = `
        <p class="we-pop-title" id="weTblPickerTitle">Chèn bảng (Chọn ô)</p>
        <div class="we-tbl-grid" id="weTblGrid">${cells}</div>
        <div class="we-tbl-manual">
          <span>Dòng</span><input type="number" id="weTblRows" min="1" max="20" value="3">
          <span>Cột</span><input type="number" id="weTblCols" min="1" max="12" value="4">
          <button type="button" class="btn-primary btn-sm" id="weTblInsertManualBtn">Chèn</button>
        </div>
      `;
      const grid = $("weTblGrid");
      const title = $("weTblPickerTitle");
      grid.querySelectorAll(".we-tbl-grid-cell").forEach((cell) => {
        cell.addEventListener("mouseenter", () => {
          const tr = Number(cell.dataset.r);
          const tc = Number(cell.dataset.c);
          title.textContent = `Bảng ${tr} × ${tc}`;
          grid.querySelectorAll(".we-tbl-grid-cell").forEach((c2) => {
            c2.classList.toggle("is-hi", Number(c2.dataset.r) <= tr && Number(c2.dataset.c) <= tc);
          });
        });
        cell.addEventListener("mousedown", (e) => e.preventDefault());
        cell.addEventListener("click", () => {
          insertTable(Number(cell.dataset.r), Number(cell.dataset.c));
          closePopover();
        });
      });
      $("weTblInsertManualBtn").addEventListener("click", () => {
        const r = Math.max(1, Math.min(20, Number($("weTblRows").value) || 3));
        const c = Math.max(1, Math.min(12, Number($("weTblCols").value) || 4));
        insertTable(r, c);
        closePopover();
      });
    } else if (key === "coverPage") {
      popoverEl.innerHTML = `
        <p class="we-pop-title">Chọn mẫu trang bìa</p>
        ${COVER_TEMPLATES.map((t) => `<button type="button" class="we-pop-item" data-cover="${t.id}"><span>📕 ${t.name}</span><span>→</span></button>`).join("")}
        <button type="button" class="we-pop-item we-danger-soft" data-cover="remove"><span>🗑️ Xóa trang bìa</span></button>
      `;
      popoverEl.querySelectorAll("[data-cover]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.cover;
          if (id === "remove") {
            state.coverHtml = "";
            coverHost.innerHTML = "";
            coverHost.hidden = true;
            showToast("Đã xóa trang bìa");
          } else {
            const tpl = COVER_TEMPLATES.find((t) => t.id === id);
            if (tpl) {
              state.coverHtml = tpl.html;
              coverHost.innerHTML = tpl.html;
              coverHost.hidden = false;
              markTask("cover");
              showToast(`Đã chèn trang bìa: ${tpl.name}`);
              const desk = $("weDeskScroll");
              if (desk) {
                desk.scrollTop = 0;
                desk.scrollLeft = 0;
              }
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }
          updateStats();
          applyZoom();
          scheduleSave();
          closePopover();
        });
      });
    } else if (key === "pictures") {
      popoverEl.innerHTML = `
        <p class="we-pop-title">Chèn hình ảnh</p>
        <button type="button" class="we-pop-item" id="weUploadLocalPicBtn"><span>💻 Chọn ảnh từ máy tính (.png/.jpg/.webp)</span><span>↑</span></button>
        <p class="we-pop-title" style="margin-top:8px;">Ảnh minh họa mẫu (Offline)</p>
        <div class="we-sample-pic-grid">
          ${SAMPLE_IMAGES.map((img, i) => `<button type="button" class="we-sample-pic-btn" data-sample-pic="${i}"><img src="${img.src}" alt="${img.label}"><span>${img.label}</span></button>`).join("")}
        </div>
      `;
      $("weUploadLocalPicBtn").addEventListener("click", () => {
        closePopover();
        $("weImageFileInput").click();
      });
      popoverEl.querySelectorAll("[data-sample-pic]").forEach((btn) => {
        btn.addEventListener("mousedown", (e) => e.preventDefault());
        btn.addEventListener("click", () => {
          const img = SAMPLE_IMAGES[Number(btn.dataset.samplePic)];
          if (img) insertImage(img.src, img.label, img.key);
          closePopover();
        });
      });
    } else if (key === "margins") {
      const m = state.margins;
      popoverEl.innerHTML = `
        <p class="we-pop-title">Thiết lập lề trang (cm)</p>
        <button type="button" class="we-pop-item" data-margin-preset="normal"><span>Bình thường</span><span>2.54 cm</span></button>
        <button type="button" class="we-pop-item" data-margin-preset="narrow"><span>Hẹp</span><span>1.27 cm</span></button>
        <button type="button" class="we-pop-item" data-margin-preset="wide"><span>Rộng</span><span>3.5 cm</span></button>
        <div class="we-margin-custom-grid">
          <label>Trên <input type="number" step="0.1" min="0.5" max="6" id="weMgTop" value="${m.top}"></label>
          <label>Dưới <input type="number" step="0.1" min="0.5" max="6" id="weMgBottom" value="${m.bottom}"></label>
          <label>Trái <input type="number" step="0.1" min="0.5" max="6" id="weMgLeft" value="${m.left}"></label>
          <label>Phải <input type="number" step="0.1" min="0.5" max="6" id="weMgRight" value="${m.right}"></label>
        </div>
        <button type="button" class="btn-primary btn-sm" style="width:100%;" id="weApplyMarginBtn">Áp dụng lề tùy chỉnh</button>
      `;
      popoverEl.querySelectorAll("[data-margin-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.marginPreset;
          const v = p === "narrow" ? 1.27 : (p === "wide" ? 3.5 : 2.54);
          state.margins = { top: v, right: v, bottom: v, left: v };
          applyPaperLayout();
          markTask("pageSetup");
          scheduleSave();
          closePopover();
          showToast(`Đã áp dụng lề trang ${v} cm`);
        });
      });
      $("weApplyMarginBtn").addEventListener("click", () => {
        const clamp = (val) => Math.max(0.5, Math.min(6, Math.round((Number(val) || 2.54) * 100) / 100));
        state.margins = {
          top: clamp($("weMgTop").value),
          bottom: clamp($("weMgBottom").value),
          left: clamp($("weMgLeft").value),
          right: clamp($("weMgRight").value)
        };
        applyPaperLayout();
        markTask("pageSetup");
        scheduleSave();
        closePopover();
        showToast("Đã cập nhật lề trang tùy chỉnh");
      });
    } else if (key === "pageBorders") {
      popoverEl.innerHTML = `
        <p class="we-pop-title">Viền trang giấy</p>
        <button type="button" class="we-pop-item" data-pb="none"><span>Không viền</span><span>${state.border === "none" ? "✓" : ""}</span></button>
        <button type="button" class="we-pop-item" data-pb="single"><span>Viền đơn</span><span>${state.border === "single" ? "✓" : ""}</span></button>
        <button type="button" class="we-pop-item" data-pb="double"><span>Viền đôi cổ điển</span><span>${state.border === "double" ? "✓" : ""}</span></button>
        <button type="button" class="we-pop-item" data-pb="art-blue"><span>Viền nghệ thuật xanh dương</span><span>${state.border === "art-blue" ? "✓" : ""}</span></button>
      `;
      popoverEl.querySelectorAll("[data-pb]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.border = btn.dataset.pb;
          applyPaperLayout();
          markTask("pageSetup");
          scheduleSave();
          closePopover();
        });
      });
    }
    positionPopover(anchorBtn);
  }

  // --- Chèn Ngắt trang, Bảng & Hình ảnh ---
  function insertPageBreak() {
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const brDiv = document.createElement("div");
    brDiv.className = "we-page-break";
    brDiv.contentEditable = "false";
    brDiv.textContent = "Ngắt trang";
    const afterP = document.createElement("p");
    afterP.innerHTML = "<br>";

    const range = sel.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) {
      editor.appendChild(brDiv);
      editor.appendChild(afterP);
    } else {
      range.deleteContents();
      range.insertNode(afterP);
      range.insertNode(brDiv);
    }
    const newRange = document.createRange();
    newRange.setStart(afterP, 0);
    newRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(newRange);
    savedRange = newRange.cloneRange();
    pushSnapshot();
    updateStats();
    applyZoom();
    scheduleSave();
    showToast("Đã chèn ngắt trang");
  }

  function insertTable(rows, cols) {
    restoreSelection();
    const tbl = document.createElement("table");
    tbl.className = "we-tbl-word-blue";
    const tbody = document.createElement("tbody");
    for (let r = 0; r < rows; r += 1) {
      const tr = document.createElement("tr");
      for (let c = 0; c < cols; c += 1) {
        const cell = document.createElement(r === 0 ? "th" : "td");
        cell.innerHTML = r === 0 ? `Cột ${c + 1}` : "<br>";
        tr.appendChild(cell);
      }
      tbody.appendChild(tr);
    }
    tbl.appendChild(tbody);
    const afterP = document.createElement("p");
    afterP.innerHTML = "<br>";

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(afterP);
      range.insertNode(tbl);
    } else {
      editor.appendChild(tbl);
      editor.appendChild(afterP);
    }

    const firstCell = tbl.querySelector("th, td");
    if (firstCell) {
      activeTableCell = firstCell;
      updateContextualTabs();
      switchTab("table");
    }
    markTask("table");
    pushSnapshot();
    updateStats();
    applyZoom();
    scheduleSave();
    showToast(`Đã chèn bảng ${rows} × ${cols}`);
  }

  function insertImage(src, altText = "Hình ảnh", sampleKey = "") {
    restoreSelection();
    const img = document.createElement("img");
    img.src = src;
    img.alt = altText;
    if (sampleKey) img.setAttribute("data-sample-img", sampleKey);
    img.style.width = "55%";
    img.className = "we-pic-rounded";

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(img);
    } else {
      const p = document.createElement("p");
      p.appendChild(img);
      editor.appendChild(p);
    }
    selectImage(img);
    markTask("picture");
    pushSnapshot();
    updateStats();
    applyZoom();
    scheduleSave();
  }

  function compressImageFile(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 800;
        let w = img.naturalWidth || img.width || 1;
        let h = img.naturalHeight || img.height || 1;
        const ratio = Math.min(1, maxSide / Math.max(w, h));
        w = Math.max(1, Math.round(w * ratio));
        h = Math.max(1, Math.round(h * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        insertImage(dataUrl, file.name || "Ảnh tải lên");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // --- Picture Format & Kéo góc ---
  function selectImage(img) {
    clearSelectedImg();
    selectedImg = img;
    selectedImg.classList.add("we-pic-selected");
    const pct = parseImgWidthPct(img);
    const slider = $("wePicSizeSlider");
    const val = $("wePicSizeVal");
    if (slider) slider.value = String(pct);
    if (val) val.textContent = `${pct}%`;
    updateContextualTabs();
    switchTab("picture");
    updatePicOverlay();
  }

  function clearSelectedImg() {
    if (selectedImg) selectedImg.classList.remove("we-pic-selected");
    selectedImg = null;
    if (picOverlay) picOverlay.hidden = true;
    updateContextualTabs();
  }

  function parseImgWidthPct(img) {
    const w = String(img.style.width || "");
    if (w.endsWith("%")) return Math.max(15, Math.min(100, Math.round(parseFloat(w))));
    const parentW = editor.clientWidth || 600;
    return Math.max(15, Math.min(100, Math.round((img.offsetWidth / parentW) * 100) || 55));
  }

  function setPicWidthPct(pct) {
    if (!selectedImg) return;
    const clamped = Math.max(15, Math.min(100, Math.round(pct)));
    selectedImg.style.width = `${clamped}%`;
    selectedImg.style.height = "auto";
    void selectedImg.offsetWidth;
    const slider = $("wePicSizeSlider");
    const val = $("wePicSizeVal");
    if (slider) slider.value = String(clamped);
    if (val) val.textContent = `${clamped}%`;
    if (picOverlayInfo) picOverlayInfo.textContent = `${clamped}%`;
    markTask("picture");
    updatePicOverlay();
    applyZoom();
    requestAnimationFrame(updatePicOverlay);
    setTimeout(updatePicOverlay, 60);
    scheduleSave();
  }

  function updatePicOverlay() {
    if (!picOverlay || !selectedImg || !editor.contains(selectedImg)) {
      if (picOverlay) picOverlay.hidden = true;
      return;
    }
    void selectedImg.offsetWidth;
    let x = 0;
    let y = 0;
    let cur = selectedImg;
    let reachedPaper = false;
    while (cur && cur !== paper) {
      x += cur.offsetLeft || 0;
      y += cur.offsetTop || 0;
      cur = cur.offsetParent;
      if (cur === paper) {
        reachedPaper = true;
        break;
      }
    }
    if (reachedPaper) {
      picOverlay.style.left = `${x}px`;
      picOverlay.style.top = `${y}px`;
      picOverlay.style.width = `${selectedImg.offsetWidth}px`;
      picOverlay.style.height = `${selectedImg.offsetHeight}px`;
    } else {
      const scale = (state.zoom || 100) / 100;
      const paperRect = paper.getBoundingClientRect();
      const imgRect = selectedImg.getBoundingClientRect();
      picOverlay.style.left = `${(imgRect.left - paperRect.left) / scale}px`;
      picOverlay.style.top = `${(imgRect.top - paperRect.top) / scale}px`;
      picOverlay.style.width = `${imgRect.width / scale}px`;
      picOverlay.style.height = `${imgRect.height / scale}px`;
    }
    picOverlay.hidden = false;
    if (picOverlayInfo) picOverlayInfo.textContent = `${parseImgWidthPct(selectedImg)}%`;
  }

  function initPicResizeDrag() {
    if (!picOverlay) return;
    picOverlay.querySelectorAll(".we-pic-handle").forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        if (!selectedImg) return;
        e.preventDefault();
        e.stopPropagation();
        const isLeft = handle.dataset.handle.includes("w");
        const startX = e.clientX;
        const startW = selectedImg.getBoundingClientRect().width;
        const parentW = editor.getBoundingClientRect().width || 600;
        const onMove = (ev) => {
          const dx = (ev.clientX - startX) * (isLeft ? -1 : 1);
          const nextPct = ((startW + dx) / parentW) * 100;
          setPicWidthPct(nextPct);
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          pushSnapshot();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });
  }

  // --- Table Tools (Ma trận ô chuẩn để Gộp / Tách / Thêm / Xóa) ---
  function buildTableMatrix(table) {
    const matrix = [];
    const rows = Array.from(table.rows);
    for (let r = 0; r < rows.length; r += 1) {
      if (!matrix[r]) matrix[r] = [];
      let c = 0;
      const cells = Array.from(rows[r].cells);
      for (let i = 0; i < cells.length; i += 1) {
        while (matrix[r][c]) c += 1;
        const cell = cells[i];
        const rs = cell.rowSpan || 1;
        const cs = cell.colSpan || 1;
        for (let rr = r; rr < r + rs; rr += 1) {
          if (!matrix[rr]) matrix[rr] = [];
          for (let cc = c; cc < c + cs; cc += 1) {
            matrix[rr][cc] = { cell, originR: r, originC: c, rowSpan: rs, colSpan: cs };
          }
        }
        c += cs;
      }
    }
    return matrix;
  }

  function findCellCoords(matrix, targetCell) {
    for (let r = 0; r < matrix.length; r += 1) {
      for (let c = 0; c < (matrix[r] || []).length; c += 1) {
        if (matrix[r][c] && matrix[r][c].cell === targetCell) {
          return matrix[r][c];
        }
      }
    }
    return null;
  }

  function clearSelectedCells() {
    editor.querySelectorAll(".we-cell-selected").forEach((c) => c.classList.remove("we-cell-selected"));
    selectedCells = [];
  }

  function selectCellRect(cellA, cellB) {
    const tbl = cellA.closest("table");
    if (!tbl || cellB.closest("table") !== tbl) return;
    clearSelectedCells();
    const matrix = buildTableMatrix(tbl);
    const a = findCellCoords(matrix, cellA);
    const b = findCellCoords(matrix, cellB);
    if (!a || !b) return;
    const minR = Math.min(a.originR, b.originR);
    const maxR = Math.max(a.originR + a.rowSpan - 1, b.originR + b.rowSpan - 1);
    const minC = Math.min(a.originC, b.originC);
    const maxC = Math.max(a.originC + a.colSpan - 1, b.originC + b.colSpan - 1);
    const set = new Set();
    for (let r = minR; r <= maxR; r += 1) {
      for (let c = minC; c <= maxC; c += 1) {
        if (matrix[r] && matrix[r][c]) set.add(matrix[r][c].cell);
      }
    }
    selectedCells = Array.from(set);
    if (selectedCells.length > 1) {
      selectedCells.forEach((cell) => cell.classList.add("we-cell-selected"));
    }
  }

  function mergeTableCells() {
    if (!activeTableCell) return;
    const tbl = activeTableCell.closest("table");
    if (!tbl) return;
    const matrix = buildTableMatrix(tbl);
    let targets = selectedCells.filter((c) => tbl.contains(c));
    if (targets.length < 2) {
      const info = findCellCoords(matrix, activeTableCell);
      if (!info) return;
      const rightEntry = matrix[info.originR][info.originC + info.colSpan];
      const downEntry = matrix[info.originR + info.rowSpan] && matrix[info.originR + info.rowSpan][info.originC];
      if (rightEntry && rightEntry.cell !== activeTableCell) {
        targets = [activeTableCell, rightEntry.cell];
      } else if (downEntry && downEntry.cell !== activeTableCell) {
        targets = [activeTableCell, downEntry.cell];
      } else {
        showToast("Hãy kéo bôi đen nhiều ô hoặc chọn ô có ô kế bên để gộp!");
        return;
      }
    }

    let minR = Infinity, maxR = -1, minC = Infinity, maxC = -1;
    targets.forEach((cell) => {
      const info = findCellCoords(matrix, cell);
      if (!info) return;
      minR = Math.min(minR, info.originR);
      maxR = Math.max(maxR, info.originR + info.rowSpan - 1);
      minC = Math.min(minC, info.originC);
      maxC = Math.max(maxC, info.originC + info.colSpan - 1);
    });
    const uniqueInRect = new Set();
    for (let r = minR; r <= maxR; r += 1) {
      for (let c = minC; c <= maxC; c += 1) {
        if (matrix[r] && matrix[r][c]) uniqueInRect.add(matrix[r][c].cell);
      }
    }
    const anchor = matrix[minR][minC].cell;
    const contents = [anchor.innerHTML.trim()];
    uniqueInRect.forEach((cell) => {
      if (cell === anchor) return;
      const html = cell.innerHTML.trim();
      if (html && html !== "<br>") contents.push(html);
      cell.remove();
    });
    anchor.rowSpan = maxR - minR + 1;
    anchor.colSpan = maxC - minC + 1;
    anchor.innerHTML = contents.filter((x) => x && x !== "<br>").join(" ") || "<br>";
    clearSelectedCells();
    activeTableCell = anchor;
    markTask("table");
    pushSnapshot();
    scheduleSave();
    showToast("Đã gộp ô thành công!");
  }

  function splitTableCell() {
    if (!activeTableCell) return;
    const rs = activeTableCell.rowSpan || 1;
    const cs = activeTableCell.colSpan || 1;
    if (rs === 1 && cs === 1) {
      showToast("Ô này chưa được gộp!");
      return;
    }
    const tbl = activeTableCell.closest("table");
    if (!tbl) return;
    const matrix = buildTableMatrix(tbl);
    const info = findCellCoords(matrix, activeTableCell);
    if (!info) return;
    activeTableCell.rowSpan = 1;
    activeTableCell.colSpan = 1;
    for (let r = info.originR; r < info.originR + rs; r += 1) {
      const row = tbl.rows[r];
      if (!row) continue;
      for (let c = info.originC; c < info.originC + cs; c += 1) {
        if (r === info.originR && c === info.originC) continue;
        const newCell = document.createElement(activeTableCell.tagName);
        newCell.innerHTML = "<br>";
        let insertBeforeCell = null;
        for (let cc = c + 1; cc < (matrix[r] || []).length; cc += 1) {
          const entry = matrix[r][cc];
          if (entry && entry.originR === r && entry.cell.parentElement === row) {
            insertBeforeCell = entry.cell;
            break;
          }
        }
        row.insertBefore(newCell, insertBeforeCell);
      }
    }
    markTask("table");
    pushSnapshot();
    scheduleSave();
    showToast("Đã tách ô!");
  }

  function handleTableAction(act) {
    if (!activeTableCell) return;
    const tbl = activeTableCell.closest("table");
    if (!tbl) return;
    const row = activeTableCell.parentElement;
    const rIdx = row.rowIndex;
    const matrix = buildTableMatrix(tbl);
    const info = findCellCoords(matrix, activeTableCell);
    const cIdx = info ? info.originC : 0;
    const colCount = matrix[0] ? matrix[0].length : row.cells.length;

    if (act === "addRowAbove" || act === "addRowBelow") {
      const insertAt = act === "addRowAbove" ? rIdx : rIdx + (activeTableCell.rowSpan || 1);
      const newRow = tbl.insertRow(insertAt);
      for (let i = 0; i < colCount; i += 1) {
        const td = newRow.insertCell(i);
        td.innerHTML = "<br>";
      }
    } else if (act === "delRow") {
      if (tbl.rows.length <= 1) {
        tbl.remove();
        activeTableCell = null;
      } else {
        tbl.deleteRow(rIdx);
        activeTableCell = tbl.rows[Math.min(rIdx, tbl.rows.length - 1)].cells[0] || null;
      }
    } else if (act === "addColLeft" || act === "addColRight") {
      const insertAt = act === "addColLeft" ? cIdx : cIdx + (activeTableCell.colSpan || 1);
      Array.from(tbl.rows).forEach((tr, ri) => {
        const cell = document.createElement(ri === 0 && tr.cells[0] && tr.cells[0].tagName === "TH" ? "th" : "td");
        cell.innerHTML = "<br>";
        const ref = tr.cells[insertAt] || null;
        tr.insertBefore(cell, ref);
      });
    } else if (act === "delCol") {
      if (colCount <= 1) {
        tbl.remove();
        activeTableCell = null;
      } else {
        Array.from(tbl.rows).forEach((tr) => {
          if (tr.cells[cIdx]) tr.deleteCell(cIdx);
        });
        activeTableCell = tbl.rows[rIdx] ? (tbl.rows[rIdx].cells[Math.max(0, cIdx - 1)] || null) : null;
      }
    } else if (act === "delTable") {
      tbl.remove();
      activeTableCell = null;
    } else if (act === "mergeCells") {
      return mergeTableCells();
    } else if (act === "splitCell") {
      return splitTableCell();
    }

    clearSelectedCells();
    updateContextualTabs();
    markTask("table");
    pushSnapshot();
    updateStats();
    applyZoom();
    scheduleSave();
  }

  // --- Tìm kiếm & Thay thế an toàn trên TextNode ---
  function clearFindMarks() {
    editor.querySelectorAll("mark.word-find-hit").forEach((m) => {
      const parent = m.parentNode;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
    });
    editor.normalize();
    findMatches = [];
    findIndex = -1;
  }

  function runFind(keepIdx = false) {
    const query = ($("weFindInput")?.value || "");
    const matchCase = Boolean($("weFindCase")?.checked);
    const prevIdx = findIndex;
    clearFindMarks();
    const countEl = $("weFindCount");
    const statusEl = $("weFindStatus");
    if (!query) {
      if (countEl) countEl.textContent = "0 / 0";
      if (statusEl) statusEl.textContent = "";
      return;
    }

    const needle = matchCase ? query : query.toLocaleLowerCase("vi");
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || p.closest(".we-page-break, script, style")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);

    textNodes.forEach((tNode) => {
      const text = tNode.nodeValue;
      const hay = matchCase ? text : text.toLocaleLowerCase("vi");
      let pos = 0;
      let hit = hay.indexOf(needle, pos);
      if (hit < 0) return;

      const frag = document.createDocumentFragment();
      while (hit >= 0) {
        if (hit > pos) frag.appendChild(document.createTextNode(text.slice(pos, hit)));
        const mark = document.createElement("mark");
        mark.className = "word-find-hit";
        mark.textContent = text.slice(hit, hit + query.length);
        frag.appendChild(mark);
        findMatches.push(mark);
        pos = hit + query.length;
        hit = hay.indexOf(needle, pos);
      }
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      tNode.parentNode.replaceChild(frag, tNode);
    });

    if (findMatches.length === 0) {
      if (countEl) countEl.textContent = "0 / 0";
      if (statusEl) statusEl.textContent = "Không tìm thấy kết quả nào.";
      return;
    }
    findIndex = keepIdx && prevIdx >= 0 ? Math.min(prevIdx, findMatches.length - 1) : 0;
    highlightCurrentMatch();
    if (statusEl) statusEl.textContent = "";
    markTask("findReplace");
  }

  function highlightCurrentMatch() {
    findMatches.forEach((m, i) => m.classList.toggle("is-current", i === findIndex));
    const countEl = $("weFindCount");
    if (countEl) countEl.textContent = findMatches.length ? `${findIndex + 1} / ${findMatches.length}` : "0 / 0";
    const cur = findMatches[findIndex];
    if (cur) cur.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function openFindDialog(focusReplace = false) {
    const dlg = $("weFindDialog");
    if (!dlg) return;
    dlg.hidden = false;
    const fInp = $("weFindInput");
    const rInp = $("weReplaceInput");
    if (focusReplace && rInp && fInp.value) rInp.focus();
    else if (fInp) fInp.focus();
    if (fInp && fInp.value) runFind(true);
  }

  function closeFindDialog() {
    const dlg = $("weFindDialog");
    if (dlg) dlg.hidden = true;
    clearFindMarks();
  }

  function replaceCurrentMatch() {
    if (findMatches.length === 0) {
      runFind();
      if (findMatches.length === 0) return;
    }
    const replacement = $("weReplaceInput")?.value || "";
    const cur = findMatches[findIndex];
    if (!cur || !cur.parentNode) return;
    cur.parentNode.replaceChild(document.createTextNode(replacement), cur);
    editor.normalize();
    markTask("findReplace");
    pushSnapshot();
    scheduleSave();
    runFind(true);
    $("weFindStatus").textContent = "Đã thay thế 1 vị trí.";
  }

  function replaceAllMatches() {
    runFind();
    const count = findMatches.length;
    if (count === 0) {
      $("weFindStatus").textContent = "Không có vị trí nào để thay thế.";
      return;
    }
    const replacement = $("weReplaceInput")?.value || "";
    findMatches.forEach((m) => {
      if (m.parentNode) m.parentNode.replaceChild(document.createTextNode(replacement), m);
    });
    clearFindMarks();
    $("weFindCount").textContent = "0 / 0";
    $("weFindStatus").textContent = `Đã thay thế tất cả ${count} vị trí!`;
    markTask("findReplace");
    pushSnapshot();
    updateStats();
    scheduleSave();
  }

  // --- Thống kê & Tự lưu ---
  function updateStats() {
    const tmp = document.createElement("div");
    tmp.innerHTML = editor.innerHTML;
    tmp.querySelectorAll(".we-page-break").forEach((n) => n.remove());
    const text = (tmp.textContent || "").replace(/\u200B/g, "");
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.replace(/\s/g, "").length;
    const manualBreaks = editor.querySelectorAll(".we-page-break").length;
    const hasCover = Boolean(coverHost && !coverHost.hidden && state.coverHtml);
    const dims = PAPER_MM[state.paperSize] || PAPER_MM.A4;
    const pageHpx = (state.orientation === "landscape" ? dims.w : dims.h) * CM_TO_PX;
    const bodyPages = Math.max(1, Math.ceil((editor.scrollHeight + (state.margins.top + state.margins.bottom) * CM_TO_PX) / pageHpx));
    const totalPages = Math.max(bodyPages, manualBreaks + 1) + (hasCover ? 1 : 0);

    if ($("weStatPages")) $("weStatPages").textContent = `Trang: ${totalPages}`;
    if ($("weStatWords")) $("weStatWords").textContent = `Từ: ${words}`;
    if ($("weStatChars")) $("weStatChars").textContent = `Ký tự: ${chars}`;
    if ($("weStatLayout")) {
      $("weStatLayout").textContent = `${state.orientation === "landscape" ? "Ngang" : "Dọc"} · ${state.paperSize}`;
    }
    applyZoom();
  }

  function getCleanBodyHtml() {
    const clone = editor.cloneNode(true);
    clone.querySelectorAll("mark.word-find-hit").forEach((m) => {
      const parent = m.parentNode;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
    });
    clone.querySelectorAll(".we-cell-selected, .we-pic-selected").forEach((el) => {
      el.classList.remove("we-cell-selected", "we-pic-selected");
    });
    convertFontTagsToSpans(clone);
    cleanEmptySpansAndZwsp(clone);
    return clone.innerHTML;
  }

  function ensureCurrentSessionId() {
    try {
      let sid = sessionStorage.getItem(SESSION_ID_KEY);
      if (!sid) {
        sid = `ws_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(SESSION_ID_KEY, sid);
      }
      currentSessionId = sid;
      return sid;
    } catch (_) {
      if (!currentSessionId) currentSessionId = `ws_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      return currentSessionId;
    }
  }

  function hasMeaningfulDraftContent() {
    if (coverHost && !coverHost.hidden && coverHost.innerHTML.trim()) return true;
    if (editor.querySelector("img, table, .we-page-break")) return true;
    const txt = (editor.textContent || "").replace(/\u200B/g, "").replace(/\s+/g, " ").trim();
    if (!txt) return false;
    if (txt.startsWith("Xin chào! Hãy bắt đầu soạn thảo văn bản")) return false;
    return true;
  }

  function restoreSampleImagesInDom(rootEl) {
    rootEl.querySelectorAll("img").forEach((imgEl) => {
      const key = imgEl.getAttribute("data-sample-img") || SAMPLE_IMG_KEY_BY_SRC[imgEl.getAttribute("src") || ""];
      if (key && SAMPLE_IMG_BY_KEY[key]) {
        imgEl.setAttribute("data-sample-img", key);
        if (!imgEl.getAttribute("src")) imgEl.src = SAMPLE_IMG_BY_KEY[key].src;
      }
    });
  }

  function applyDraftDataToEditor(data) {
    if (!data || typeof data !== "object") return;
    if (data.title) {
      state.title = data.title;
      if ($("weDocTitle")) $("weDocTitle").value = data.title;
    }
    if (data.coverHtml) {
      state.coverHtml = data.coverHtml;
      coverHost.innerHTML = data.coverHtml;
      coverHost.hidden = false;
    } else {
      state.coverHtml = "";
      coverHost.innerHTML = "";
      coverHost.hidden = true;
    }
    editor.innerHTML = data.bodyHtml || "<p><br></p>";
    restoreSampleImagesInDom(editor);
    if (data.paperSize && PAPER_MM[data.paperSize]) state.paperSize = data.paperSize;
    if (data.orientation === "landscape" || data.orientation === "portrait") state.orientation = data.orientation;
    if (data.margins && typeof data.margins === "object") state.margins = { ...state.margins, ...data.margins };
    if (data.border) state.border = data.border;
    if (Number.isFinite(Number(data.zoom))) state.zoom = Number(data.zoom);
    if (data.tasks && typeof data.tasks === "object") state.tasks = { ...state.tasks, ...data.tasks };
    isDraftSubmitted = Boolean(data.submitted);
    submittedCodeInSession = String(data.submittedCode || "");
  }

  function clearSessionStudentFields() {
    try {
      sessionStorage.removeItem(SESSION_CLASS_KEY);
      sessionStorage.removeItem(SESSION_MEMBERS_KEY);
      sessionStorage.removeItem(SESSION_GROUP_KEY);
      sessionStorage.removeItem(SESSION_DEDUP_KEY);
    } catch (_) {}
    subMembers = [{ hoTen: "", vaiTro: "" }];
    if ($("weSubClass")) $("weSubClass").value = "";
    if ($("weSubGroupName")) $("weSubGroupName").value = "";
    if ($("weSubTitle")) $("weSubTitle").value = "";
    lastSubmissionSig = "";
    lastSubmissionClientId = "";
    lastSubmittedCode = "";
  }

  function resetDocumentToFresh(skipConfirm) {
    if (!skipConfirm && hasMeaningfulDraftContent() && !isDraftSubmitted) {
      if (!window.confirm("Bạn đang có bài chưa nộp. Dọn sạch để tạo trang mới hoàn toàn (xóa bài, trang bìa, checklist và tên/lớp)?")) {
        return;
      }
    }
    clearTimeout(saveTimer);
    saveTimer = null;
    clearFindMarks();
    clearSelectedImg();
    clearSelectedCells();
    closePopover();

    state.title = "Bai_Thuc_Hanh_Tin_Hoc";
    state.coverHtml = "";
    state.paperSize = "A4";
    state.orientation = "portrait";
    state.margins = { top: 2.54, right: 2.54, bottom: 2.54, left: 2.54 };
    state.border = "none";
    state.zoom = 100;
    state.tasks = {
      format: false,
      align: false,
      pageSetup: false,
      picture: false,
      table: false,
      findReplace: false,
      cover: false
    };
    isDraftSubmitted = false;
    submittedCodeInSession = "";
    hasDirtyChanges = false;
    pendingLegacyDraft = null;
    undoStack = [];
    redoStack = [];

    if ($("weDocTitle")) $("weDocTitle").value = state.title;
    if ($("weTemplateSelect")) $("weTemplateSelect").value = "";
    if (coverHost) {
      coverHost.innerHTML = "";
      coverHost.hidden = true;
    }
    editor.innerHTML = WELCOME_HTML;
    lastSnapshot = editor.innerHTML;
    clearSessionStudentFields();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}

    const banner = $("weDraftRecoveryBanner");
    if (banner) banner.hidden = true;
    const status = $("weSaveStatus");
    if (status) status.textContent = "Trang mới sẵn sàng";

    renderTaskChips();
    applyPaperLayout();
    if (window.innerWidth < 768) autoFitZoomForMobile();
    updateStats();
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Đã dọn sạch trang mới!");
  }

  function saveToLocalStorage() {
    clearTimeout(saveTimer);
    saveTimer = null;
    try {
      const sid = ensureCurrentSessionId();
      const payload = {
        title: ($("weDocTitle")?.value || state.title).trim() || "Tai_Lieu",
        coverHtml: coverHost && !coverHost.hidden ? coverHost.innerHTML : "",
        bodyHtml: getCleanBodyHtml(),
        paperSize: state.paperSize,
        orientation: state.orientation,
        margins: state.margins,
        border: state.border,
        zoom: state.zoom,
        tasks: state.tasks,
        sessionId: sid,
        submitted: isDraftSubmitted,
        submittedCode: submittedCodeInSession,
        updatedAt: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      hasDirtyChanges = false;
      const status = $("weSaveStatus");
      if (status) {
        const now = new Date();
        status.textContent = `Đã lưu ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      }
    } catch (_) {
      const status = $("weSaveStatus");
      if (status) status.textContent = "Chưa lưu (bộ nhớ đầy)";
    }
  }

  function scheduleSave() {
    hasDirtyChanges = true;
    isDraftSubmitted = false;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveToLocalStorage, 1500);
  }

  function formatDraftTimeHHMM(ts) {
    if (!Number.isFinite(ts) || ts <= 0) return "";
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function loadFromLocalStorage() {
    ensureCurrentSessionId();
    const params = new URLSearchParams(window.location.search || "");
    const forceNew = params.get("new") === "1";
    const urlLop = (params.get("lop") || "").trim().slice(0, 30);
    if (urlLop) {
      try { sessionStorage.setItem(SESSION_CLASS_KEY, urlLop); } catch (_) {}
    }

    if (forceNew) {
      editor.innerHTML = WELCOME_HTML;
      const status = $("weSaveStatus");
      if (status) status.textContent = "Trang mới sẵn sàng";
      return;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        editor.innerHTML = WELCOME_HTML;
        return;
      }
      const data = JSON.parse(raw);
      // Nếu bài trước đã nộp xong -> luôn mở trang trắng sạch, reset checklist 0/7
      if (data && data.submitted === true) {
        editor.innerHTML = WELCOME_HTML;
        const status = $("weSaveStatus");
        if (status) status.textContent = "Trang mới sẵn sàng";
        return;
      }

      const ageMs = Date.now() - (Number(data && data.updatedAt) || 0);
      const isSameSession = Boolean(data && data.sessionId && data.sessionId === currentSessionId);
      const isStale = !(Number(data && data.updatedAt) > 0) || ageMs > DRAFT_STALE_MS;
      const hasBody = Boolean(data && data.bodyHtml && String(data.bodyHtml).replace(/<[^>]+>/g, "").replace(/\s+/g, "").trim() && !String(data.bodyHtml).includes("Xin chào! Hãy bắt đầu soạn thảo văn bản"));
      const hasRealContent = hasBody || Boolean(data && data.coverHtml);

      if (isSameSession && !isStale) {
        // Đang trong cùng phiên trình duyệt (VD: lỡ bấm F5) -> tự khôi phục ngay
        applyDraftDataToEditor(data);
        return;
      }

      // Khác phiên (tắt trình duyệt mở lại) hoặc quá 35 phút -> mặc định mở trang trắng mới sạch
      editor.innerHTML = WELCOME_HTML;
      const status = $("weSaveStatus");
      if (status) status.textContent = "Trang mới sẵn sàng";
      if (hasRealContent) {
        pendingLegacyDraft = data;
        const banner = $("weDraftRecoveryBanner");
        const txt = $("weDraftBannerText");
        const timeStr = formatDraftTimeHHMM(Number(data.updatedAt));
        if (txt) {
          txt.textContent = timeStr
            ? `🕒 Phát hiện bản nháp chưa nộp lúc ${timeStr} trên máy này.`
            : "🕒 Phát hiện bản nháp chưa nộp từ tiết trước trên máy này.";
        }
        if (banner) banner.hidden = false;
      }
    } catch (_) {
      editor.innerHTML = WELCOME_HTML;
    }
  }

  // --- Xuất file Microsoft Word (.doc) ---
  function exportWordDoc() {
    const cleanTitle = (($("weDocTitle")?.value || "Tai_Lieu").trim() || "Tai_Lieu").replace(/[\\/:*?"<>|]/g, "_");
    const m = state.margins;
    const size = PAPER_MM[state.paperSize] || PAPER_MM.A4;
    const pageW = state.orientation === "landscape" ? size.h : size.w;
    const pageH = state.orientation === "landscape" ? size.w : size.h;

    const bodyClone = document.createElement("div");
    bodyClone.innerHTML = getCleanBodyHtml();
    bodyClone.querySelectorAll(".we-page-break").forEach((el) => {
      const br = document.createElement("br");
      br.setAttribute("clear", "all");
      br.setAttribute("style", "page-break-before:always");
      el.replaceWith(br);
    });

    const coverBlock = (coverHost && !coverHost.hidden && coverHost.innerHTML.trim())
      ? `<div>${coverHost.innerHTML.replace(/contenteditable="true"/g, "")}</div><br clear="all" style="page-break-before:always">`
      : "";

    const borderCss = state.border === "double"
      ? "border: 4pt double #1e293b; padding: 14pt;"
      : state.border === "single"
        ? "border: 1.5pt solid #1e293b; padding: 14pt;"
        : state.border === "art-blue"
          ? "border: 3pt solid #2563eb; padding: 14pt;"
          : "";

    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${cleanTitle}</title>
<style>
@page { size: ${pageW}cm ${pageH}cm; mso-page-orientation: ${state.orientation}; margin: ${m.top}cm ${m.right}cm ${m.bottom}cm ${m.left}cm; }
body { font-family: "Be Vietnam Pro", Arial, sans-serif; font-size: 13pt; line-height: 1.5; color: #111827; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #334155; padding: 5px 8px; vertical-align: top; }
.we-tbl-word-blue tr:first-child td, .we-tbl-word-blue th { background: #2563eb; color: #ffffff; }
.we-tbl-modern-purple tr:first-child td, .we-tbl-modern-purple th { background: #7c3aed; color: #ffffff; }
.we-tbl-fresh-green tr:first-child td, .we-tbl-fresh-green th { background: #16a34a; color: #ffffff; }
.we-tbl-stripe-orange tr:first-child td, .we-tbl-stripe-orange th { background: #ea580c; color: #ffffff; }
.we-doc-wrap { ${borderCss} }
img { max-width: 100%; height: auto; }
.we-wrap-left { float: left; margin: 4px 12px 6px 0; }
.we-wrap-right { float: right; margin: 4px 0 6px 12px; }
</style>
</head>
<body>
${coverBlock}
<div class="we-doc-wrap">${bodyClone.innerHTML}</div>
</body>
</html>`;

    const blob = new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${cleanTitle}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Đã tải xuống ${cleanTitle}.doc`);
  }

  // --- Gắn toàn bộ sự kiện ---
  function bindEvents() {
    // Tabs
    document.querySelectorAll(".we-tab-btn").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // Giữ vùng chọn khi bấm các nút Ribbon
    document.querySelectorAll(".we-cmd-btn[data-cmd], #weSizeUpBtn, #weSizeDownBtn, #weBtnPageBreak").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
    });
    document.querySelectorAll(".we-cmd-btn[data-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => execRibbonCmd(btn.dataset.cmd));
    });

    // Popovers
    document.querySelectorAll("[data-popover]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => {
        saveSelection();
        e.preventDefault();
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openPopover(btn.dataset.popover, btn);
      });
    });

    // Font family / size / line spacing
    $("weFontFamily").addEventListener("mousedown", () => saveSelection());
    $("weFontFamily").addEventListener("change", (e) => applyFontFamily(e.target.value));
    $("weFontSize").addEventListener("mousedown", () => saveSelection());
    $("weFontSize").addEventListener("change", (e) => applyFontSizePt(Number(e.target.value)));
    $("weSizeUpBtn").addEventListener("click", () => stepFontSize(1));
    $("weSizeDownBtn").addEventListener("click", () => stepFontSize(-1));
    $("weLineSpacing").addEventListener("change", (e) => applyLineSpacing(e.target.value));

    // Insert Page Break & Upload Image
    $("weBtnPageBreak").addEventListener("click", insertPageBreak);
    $("weImageFileInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) compressImageFile(file);
      e.target.value = "";
    });

    // Layout Orientation & Paper Size
    $("weOrientPortrait").addEventListener("click", () => {
      state.orientation = "portrait";
      applyPaperLayout();
      markTask("pageSetup");
      scheduleSave();
    });
    $("weOrientLandscape").addEventListener("click", () => {
      state.orientation = "landscape";
      applyPaperLayout();
      markTask("pageSetup");
      scheduleSave();
    });
    $("wePaperSize").addEventListener("change", (e) => {
      state.paperSize = e.target.value === "A5" ? "A5" : "A4";
      applyPaperLayout();
      markTask("pageSetup");
      scheduleSave();
    });

    // Table Styles / Shading / Borders / Actions / Alignment
    document.querySelectorAll("[data-tbl-style]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        if (!activeTableCell) return;
        const tbl = activeTableCell.closest("table");
        if (!tbl) return;
        tbl.className = `we-tbl-${btn.dataset.tblStyle}`;
        markTask("table");
        pushSnapshot();
        scheduleSave();
      });
    });
    $("weCellBgColor").addEventListener("input", (e) => {
      if (!activeTableCell) return;
      const targets = selectedCells.length > 0 ? selectedCells : [activeTableCell];
      targets.forEach((c) => { c.style.backgroundColor = e.target.value; });
      markTask("table");
      pushSnapshot();
      scheduleSave();
    });
    $("weApplyRowBgBtn").addEventListener("click", () => {
      if (!activeTableCell) return;
      const color = $("weCellBgColor").value;
      Array.from(activeTableCell.parentElement.cells).forEach((c) => { c.style.backgroundColor = color; });
      markTask("table");
      pushSnapshot();
      scheduleSave();
    });
    const updateTableBorder = () => {
      if (!activeTableCell) return;
      const tbl = activeTableCell.closest("table");
      if (!tbl) return;
      const color = $("weTableBorderColor").value;
      const width = $("weTableBorderWidth").value;
      tbl.querySelectorAll("td, th").forEach((c) => {
        c.style.borderWidth = width;
        c.style.borderStyle = width === "0px" ? "none" : "solid";
        c.style.borderColor = color;
      });
      markTask("table");
      pushSnapshot();
      scheduleSave();
    };
    $("weTableBorderColor").addEventListener("input", updateTableBorder);
    $("weTableBorderWidth").addEventListener("change", updateTableBorder);

    document.querySelectorAll("[data-tbl-act]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => handleTableAction(btn.dataset.tblAct));
    });
    document.querySelectorAll("[data-cell-h]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        if (!activeTableCell) return;
        const targets = selectedCells.length > 0 ? selectedCells : [activeTableCell];
        targets.forEach((c) => { c.style.textAlign = btn.dataset.cellH; });
        markTask("table");
        pushSnapshot();
        scheduleSave();
      });
    });
    document.querySelectorAll("[data-cell-v]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        if (!activeTableCell) return;
        const targets = selectedCells.length > 0 ? selectedCells : [activeTableCell];
        targets.forEach((c) => { c.style.verticalAlign = btn.dataset.cellV; });
        markTask("table");
        pushSnapshot();
        scheduleSave();
      });
    });

    // Picture Format Controls
    document.querySelectorAll("[data-pic-size]").forEach((btn) => {
      btn.addEventListener("click", () => setPicWidthPct(Number(btn.dataset.picSize)));
    });
    $("wePicSizeSlider").addEventListener("input", (e) => setPicWidthPct(Number(e.target.value)));
    document.querySelectorAll("[data-pic-align]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!selectedImg) return;
        const a = btn.dataset.picAlign;
        selectedImg.classList.remove("we-wrap-left", "we-wrap-right");
        selectedImg.style.display = "block";
        selectedImg.style.marginLeft = a === "left" ? "0" : "auto";
        selectedImg.style.marginRight = a === "right" ? "0" : "auto";
        updatePicOverlay();
        pushSnapshot();
        scheduleSave();
      });
    });
    document.querySelectorAll("[data-pic-wrap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!selectedImg) return;
        const mode = btn.dataset.picWrap;
        selectedImg.classList.remove("we-wrap-left", "we-wrap-right");
        selectedImg.style.display = "";
        selectedImg.style.marginLeft = "";
        selectedImg.style.marginRight = "";
        if (mode === "left") selectedImg.classList.add("we-wrap-left");
        else if (mode === "right") selectedImg.classList.add("we-wrap-right");
        updatePicOverlay();
        applyZoom();
        pushSnapshot();
        scheduleSave();
      });
    });
    $("wePicRoundBtn").addEventListener("click", () => {
      if (!selectedImg) return;
      selectedImg.classList.toggle("we-pic-rounded");
      scheduleSave();
    });
    $("wePicShadowBtn").addEventListener("click", () => {
      if (!selectedImg) return;
      selectedImg.classList.toggle("we-pic-shadow");
      scheduleSave();
    });
    $("wePicDeleteBtn").addEventListener("click", () => {
      if (!selectedImg) return;
      selectedImg.remove();
      clearSelectedImg();
      pushSnapshot();
      updateStats();
      applyZoom();
      scheduleSave();
    });

    // Find & Replace
    $("weBtnFind").addEventListener("click", () => openFindDialog(false));
    $("weBtnReplace").addEventListener("click", () => openFindDialog(true));
    $("weFindCloseBtn").addEventListener("click", closeFindDialog);
    $("weFindInput").addEventListener("input", () => runFind(false));
    $("weFindCase").addEventListener("change", () => runFind(false));
    $("weFindNextBtn").addEventListener("click", () => {
      if (!findMatches.length) return runFind();
      findIndex = (findIndex + 1) % findMatches.length;
      highlightCurrentMatch();
    });
    $("weFindPrevBtn").addEventListener("click", () => {
      if (!findMatches.length) return runFind();
      findIndex = (findIndex - 1 + findMatches.length) % findMatches.length;
      highlightCurrentMatch();
    });
    $("weReplaceOneBtn").addEventListener("click", replaceCurrentMatch);
    $("weReplaceAllBtn").addEventListener("click", replaceAllMatches);

    // Templates, Export, Print, Title, Zoom
    $("weTemplateSelect").addEventListener("change", (e) => {
      const val = e.target.value;
      e.target.value = "";
      if (!val || !DOC_TEMPLATES[val]) return;
      const tpl = DOC_TEMPLATES[val];
      if (editor.textContent.trim().length > 0 && !confirm("Thay thế nội dung đang soạn bằng bài mẫu này?")) return;
      state.title = tpl.title;
      $("weDocTitle").value = tpl.title;
      editor.innerHTML = tpl.body;
      clearSelectedImg();
      clearSelectedCells();
      activeTableCell = null;
      updateContextualTabs();
      pushSnapshot();
      updateStats();
      applyZoom();
      scheduleSave();
      showToast(`Đã mở bài mẫu: ${tpl.title}`);
    });
    $("weDocTitle").addEventListener("input", () => {
      state.title = $("weDocTitle").value.trim() || "Tai_Lieu";
      scheduleSave();
    });
    $("weExportDocBtn").addEventListener("click", exportWordDoc);
    $("weNewDocBtn")?.addEventListener("click", () => resetDocumentToFresh(false));
    $("weOpenSubmitBtn")?.addEventListener("click", openSubmitModal);
    $("weOpenLookupBtn")?.addEventListener("click", () => openLookupModal(""));
    $("weDraftRestoreBtn")?.addEventListener("click", () => {
      if (!pendingLegacyDraft) return;
      applyDraftDataToEditor(pendingLegacyDraft);
      pendingLegacyDraft = null;
      const banner = $("weDraftRecoveryBanner");
      if (banner) banner.hidden = true;
      renderTaskChips();
      applyPaperLayout();
      updateStats();
      lastSnapshot = editor.innerHTML;
      saveToLocalStorage();
      showToast("Đã khôi phục bản nháp cũ!");
    });
    $("weDraftDiscardBtn")?.addEventListener("click", () => {
      pendingLegacyDraft = null;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      const banner = $("weDraftRecoveryBanner");
      if (banner) banner.hidden = true;
      showToast("Đã xóa bản nháp cũ.");
    });
    $("weDraftDismissBtn")?.addEventListener("click", () => {
      const banner = $("weDraftRecoveryBanner");
      if (banner) banner.hidden = true;
    });
    window.addEventListener("pagehide", () => {
      if (hasDirtyChanges && !isDraftSubmitted && hasMeaningfulDraftContent()) {
        saveToLocalStorage();
      }
    });
    $("wePrintBtn").addEventListener("click", () => {
      clearFindMarks();
      clearSelectedImg();
      clearSelectedCells();
      window.print();
    });
    bindSubmissionEvents();
    $("weZoomSlider").addEventListener("input", (e) => {
      state.zoom = Number(e.target.value);
      applyZoom();
    });
    $("weZoomOutBtn").addEventListener("click", () => {
      state.zoom = Math.max(30, state.zoom - 10);
      applyZoom();
    });
    $("weZoomInBtn").addEventListener("click", () => {
      state.zoom = Math.min(140, state.zoom + 10);
      applyZoom();
    });

    // Tương tác trực tiếp trên trang giấy
    editor.addEventListener("input", () => {
      updateStats();
      applyZoom();
      updatePicOverlay();
      scheduleSave();
    });
    editor.addEventListener("keyup", () => {
      saveSelection();
      syncToolbarState();
      const sel = window.getSelection();
      const node = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).startContainer : null;
      const el = node && node.nodeType === 1 ? node : node && node.parentElement;
      const cell = el ? el.closest("td, th") : null;
      if (cell && editor.contains(cell)) {
        activeTableCell = cell;
        updateContextualTabs();
      } else {
        activeTableCell = null;
        clearSelectedCells();
        updateContextualTabs();
      }
    });
    editor.addEventListener("mousedown", (e) => {
      const img = e.target.closest("img");
      if (img && editor.contains(img)) {
        selectImage(img);
        return;
      }
      clearSelectedImg();
      const cell = e.target.closest("td, th");
      if (cell && editor.contains(cell)) {
        activeTableCell = cell;
        isDraggingCells = true;
        dragStartCell = cell;
        clearSelectedCells();
        updateContextualTabs();
        if (activeTab !== "table") switchTab("table");
      } else {
        activeTableCell = null;
        clearSelectedCells();
        updateContextualTabs();
      }
    });
    editor.addEventListener("mouseover", (e) => {
      if (!isDraggingCells || !dragStartCell) return;
      const cell = e.target.closest("td, th");
      if (cell && editor.contains(cell)) selectCellRect(dragStartCell, cell);
    });
    window.addEventListener("mouseup", () => {
      isDraggingCells = false;
      saveSelection();
      syncToolbarState();
    });
    coverHost.addEventListener("input", scheduleSave);
    document.addEventListener("selectionchange", () => {
      saveSelection();
      syncToolbarState();
    });

    // Đóng popover khi click ngoài
    document.addEventListener("click", (e) => {
      if (popoverEl && !popoverEl.hidden && !popoverEl.contains(e.target) && !e.target.closest("[data-popover]")) {
        closePopover();
      }
    });

    // Phím tắt Word chuẩn
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        openFindDialog(false);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "h") {
        e.preventDefault();
        openFindDialog(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveToLocalStorage();
        showToast("Đã lưu bản nháp!");
      } else if (e.key === "Escape") {
        const subModal = $("modalNopBaiWord");
        if (subModal && !subModal.hidden) {
          closeSubmitModal();
          return;
        }
        const lkModal = $("modalXemDiemWord");
        if (lkModal && !lkModal.hidden) {
          closeLookupModal();
          return;
        }
        closePopover();
        closeFindDialog();
        clearSelectedImg();
      }
    });

    window.addEventListener("resize", () => {
      syncNavbarHeightVar();
      closePopover();
      if (window.innerWidth < 768) autoFitZoomForMobile();
      else applyZoom();
      requestAnimationFrame(updatePicOverlay);
    });
  }

  /* ==========================================================================
     NỘP BÀI WORD MINI (CÁ NHÂN & NHÓM) + TRA CỨU ĐIỂM ĐÃ CHẤM
     ========================================================================== */
  const TASK_LABELS = [
    ["format", "Định dạng chữ"],
    ["align", "Căn lề đoạn"],
    ["pageSetup", "Hướng/Lề trang"],
    ["picture", "Chèn ảnh"],
    ["table", "Bảng & định dạng bảng"],
    ["findReplace", "Tìm & Thay thế"],
    ["cover", "Trang bìa"]
  ];

  let subMode = "single";
  let subMembers = [{ hoTen: "", vaiTro: "" }];
  let isSubmittingWord = false;
  let lastSubmittedCode = "";
  let lastSubmissionSig = "";
  let lastSubmissionClientId = "";

  function quickHashStr(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function getStableClientSubmissionId(sig) {
    if (lastSubmissionSig === sig && lastSubmissionClientId) {
      return lastSubmissionClientId;
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_DEDUP_KEY) || "null");
      if (saved && saved.sig === sig && saved.id) {
        lastSubmissionSig = sig;
        lastSubmissionClientId = saved.id;
        return saved.id;
      }
    } catch (_) {}
    const freshId = `wd_${quickHashStr(sig)}_${Date.now().toString(36)}`;
    lastSubmissionSig = sig;
    lastSubmissionClientId = freshId;
    try {
      sessionStorage.setItem(SESSION_DEDUP_KEY, JSON.stringify({ sig, id: freshId }));
    } catch (_) {}
    return freshId;
  }

  function isRetryableSubmitError(err, httpStatus) {
    if (httpStatus === 429 || httpStatus === 500 || httpStatus === 502 || httpStatus === 503 || httpStatus === 504) {
      return true;
    }
    const msg = String((err && err.message) || err || "");
    if (err && err.name === "AbortError") return true;
    if (/failed to fetch|networkerror|load failed|lock|timeout|quá nhiều lệnh|bận|concurrent|try again|hết thời gian/i.test(msg)) {
      return true;
    }
    return false;
  }

  async function postWordSubmissionWithRetry(apiUrl, bodyObj) {
    const maxAttempts = 3;
    let lastErr = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      if (attempt > 1) {
        const jitterMs = 1500 + Math.floor(Math.random() * 2300);
        setSubStatus(`⏳ Phòng máy đang nộp đông, tự động thử gửi lại (lần ${attempt}/${maxAttempts})...`, "");
        await new Promise((r) => setTimeout(r, jitterMs));
      } else {
        setSubStatus("⏳ Đang gửi bài lên hệ thống thầy cô...", "");
      }

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 25000) : null;
      try {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(bodyObj),
          signal: controller ? controller.signal : undefined
        });
        let data = null;
        try {
          data = await res.json();
        } catch (_) {
          throw Object.assign(new Error("Máy chủ phản hồi tạm gián đoạn."), { status: res.status });
        }
        if (!res.ok || (!data.ok && !data.success) || !data.submissionCode) {
          const err = new Error((data && data.error) || "Máy chủ chưa xác nhận được bài nộp.");
          err.status = res.status;
          throw err;
        }
        return data;
      } catch (err) {
        lastErr = err;
        const canRetry = attempt < maxAttempts && isRetryableSubmitError(err, err && err.status);
        if (!canRetry) throw err;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    throw lastErr || new Error("Không thể gửi bài sau nhiều lần thử.");
  }

  function getScriptApiUrl() {
    if (typeof SCRIPT_URL !== "undefined" && SCRIPT_URL) return SCRIPT_URL;
    return "";
  }

  function readSubmittedHistory() {
    try {
      const arr = JSON.parse(localStorage.getItem(SUBMITTED_STORAGE_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function writeSubmittedHistory(list) {
    try {
      localStorage.setItem(SUBMITTED_STORAGE_KEY, JSON.stringify((list || []).slice(0, 20)));
    } catch (_) {}
  }

  function upsertSubmittedHistory(entry) {
    if (!entry || !entry.submissionCode) return;
    const list = readSubmittedHistory();
    const idx = list.findIndex((it) => String(it.submissionCode || "").toUpperCase() === entry.submissionCode.toUpperCase());
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...entry };
    } else {
      list.unshift(entry);
    }
    writeSubmittedHistory(list);
  }

  function setSubStatus(msg, kind) {
    const el = $("weSubStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "we-inline-status" + (kind === "error" ? " is-error" : kind === "ok" ? " is-ok" : "");
    el.hidden = !msg;
  }

  function setLookupStatus(msg, kind) {
    const el = $("weLookupStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "we-inline-status" + (kind === "error" ? " is-error" : kind === "ok" ? " is-ok" : "");
    el.hidden = !msg;
  }

  function suggestTitleForSubmit() {
    if (coverHost && !coverHost.hidden) {
      const cvTitle = coverHost.querySelector(".we-cv-title")?.textContent?.replace(/\s+/g, " ").trim();
      if (cvTitle) return cvTitle.slice(0, 160);
    }
    const firstBlock = editor.querySelector("h1, h2, p");
    const txt = (firstBlock?.textContent || "").replace(/\s+/g, " ").trim();
    if (txt && txt.length >= 4 && txt.length <= 120 && !/^Xin chào! Hãy bắt đầu/.test(txt)) {
      return txt;
    }
    return (($("weDocTitle")?.value || state.title || "Bài thực hành Word Mini").replace(/_/g, " ").trim()).slice(0, 160);
  }

  function readPassportDefaults() {
    try {
      const p = JSON.parse(localStorage.getItem("hocTapStudentPassportV1") || "{}");
      return {
        name: String(p.displayName || "").trim(),
        cls: String(p.className || "").trim()
      };
    } catch (_) {
      return { name: "", cls: "" };
    }
  }

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function setSubMode(mode) {
    subMode = mode === "group" ? "group" : "single";
    $("weSubModeSingle")?.classList.toggle("is-active", subMode === "single");
    $("weSubModeGroup")?.classList.toggle("is-active", subMode === "group");
    const grpWrap = $("weSubGroupNameWrap");
    if (grpWrap) grpWrap.hidden = subMode !== "group";
    if (subMode === "single" && subMembers.length > 1) {
      subMembers = [subMembers[0]];
    }
    if (subMode === "group" && subMembers.length < 2) {
      subMembers.push({ hoTen: "", vaiTro: "" });
    }
    renderSubMembersList();
  }

  function syncMembersFromInputs() {
    const rows = document.querySelectorAll("#weSubMembersList .we-member-row");
    if (!rows.length) return;
    subMembers = Array.from(rows).map((r) => ({
      hoTen: r.querySelector(".we-member-name")?.value || "",
      vaiTro: r.querySelector(".we-member-role")?.value || ""
    }));
  }

  function renderSubMembersList() {
    const wrap = $("weSubMembersList");
    if (!wrap) return;
    const isGroup = subMode === "group";
    const addBtn = $("weSubAddMemberBtn");
    if (addBtn) {
      addBtn.hidden = !isGroup;
      addBtn.disabled = subMembers.length >= 8;
    }
    wrap.innerHTML = subMembers.map((m, idx) => `
      <div class="we-member-row" data-mem-idx="${idx}">
        <input type="text" class="we-member-name" maxlength="80" placeholder="${isGroup ? `Họ và tên thành viên ${idx + 1}` : "Họ và tên học sinh"}" value="${escapeAttr(m.hoTen)}">
        ${isGroup ? `<input type="text" class="we-member-role" maxlength="40" placeholder="Vai trò (tùy chọn)" value="${escapeAttr(m.vaiTro)}">` : ""}
        ${isGroup && subMembers.length > 1 ? `<button type="button" class="we-member-del" data-del-mem="${idx}" title="Xóa thành viên" aria-label="Xóa thành viên">✕</button>` : ""}
      </div>
    `).join("");

    wrap.querySelectorAll("[data-del-mem]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncMembersFromInputs();
        const i = Number(btn.dataset.delMem);
        if (subMembers.length > 1 && i >= 0 && i < subMembers.length) {
          subMembers.splice(i, 1);
          renderSubMembersList();
        }
      });
    });
  }

  function collectSkillStatsObj() {
    const tmp = document.createElement("div");
    tmp.innerHTML = editor.innerHTML;
    tmp.querySelectorAll(".we-page-break").forEach((n) => n.remove());
    const text = (tmp.textContent || "").replace(/\u200B/g, "");
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const charCount = text.replace(/\s/g, "").length;
    const hasCover = Boolean(coverHost && !coverHost.hidden && coverHost.innerHTML.trim());
    const pageText = $("weStatPages")?.textContent || "1";
    const pageCount = Math.max(1, Number((pageText.match(/\d+/) || ["1"])[0]) || 1);
    const doneCount = TASK_LABELS.filter(([k]) => Boolean(state.tasks[k])).length;
    return {
      wordCount,
      charCount,
      pageCount,
      doneCount,
      tasks: { ...state.tasks, cover: Boolean(state.tasks.cover || hasCover) }
    };
  }

  function stripSampleImgsInClone(rootEl) {
    rootEl.querySelectorAll("img").forEach((imgEl) => {
      const rawSrc = imgEl.getAttribute("src") || "";
      const key = imgEl.getAttribute("data-sample-img") || SAMPLE_IMG_KEY_BY_SRC[rawSrc] || "";
      if (key && SAMPLE_IMG_BY_KEY[key]) {
        imgEl.setAttribute("data-sample-img", key);
        imgEl.removeAttribute("src");
      }
    });
  }

  function buildRawSubmissionClone() {
    const wrap = document.createElement("div");
    if (coverHost && !coverHost.hidden && coverHost.innerHTML.trim()) {
      const cv = document.createElement("div");
      cv.className = "we-sub-cover";
      cv.innerHTML = coverHost.innerHTML.replace(/\s+contenteditable="true"/gi, "");
      stripSampleImgsInClone(cv);
      wrap.appendChild(cv);
    }
    const body = document.createElement("div");
    body.className = "we-sub-body";
    body.innerHTML = getCleanBodyHtml();
    body.querySelectorAll("[contenteditable]").forEach((el) => el.removeAttribute("contenteditable"));
    stripSampleImgsInClone(body);
    wrap.appendChild(body);
    return wrap;
  }

  function compressImageSrcToJpeg(src, maxSide, quality) {
    return new Promise((resolve) => {
      if (!src || !/^data:image\/(png|jpeg|jpg|webp|gif)/i.test(src)) {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const w0 = img.naturalWidth || img.width || 1;
        const h0 = img.naturalHeight || img.height || 1;
        const ratio = Math.min(1, maxSide / Math.max(w0, h0));
        const w = Math.max(1, Math.round(w0 * ratio));
        const h = Math.max(1, Math.round(h0 * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch (_) {
          resolve(src);
        }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    });
  }

  async function packageWordHtmlForSubmission() {
    const wrap = buildRawSubmissionClone();
    const localImgs = Array.from(wrap.querySelectorAll("img")).filter((im) => !im.getAttribute("data-sample-img") && /^data:image\//i.test(im.getAttribute("src") || ""));
    if (localImgs.length > 0) {
      const origSrcs = localImgs.map((im) => im.getAttribute("src") || "");
      const passes = [
        [720, 0.72],
        [720, 0.54],
        [600, 0.44],
        [480, 0.34]
      ];
      for (const [maxSide, q] of passes) {
        for (let i = 0; i < localImgs.length; i += 1) {
          const compressed = await compressImageSrcToJpeg(origSrcs[i], maxSide, q);
          localImgs[i].setAttribute("src", compressed);
        }
        if (wrap.innerHTML.length <= MAX_SUBMIT_HTML_CHARS) break;
      }
    }
    return wrap.innerHTML;
  }

  function renderSubSkillSummary() {
    const st = collectSkillStatsObj();
    const meta = $("weSubMetaText");
    if (meta) meta.textContent = `${st.doneCount}/7 kỹ năng · ${st.wordCount} từ · ${st.pageCount} trang`;
    const chips = $("weSubSkillSummary");
    if (chips) {
      chips.innerHTML = TASK_LABELS.map(([k, lbl]) =>
        `<span class="we-task-chip ${st.tasks[k] ? "is-done" : ""}">${lbl}</span>`
      ).join("");
    }
    const hint = $("weSubSizeHint");
    if (hint) {
      const rawLen = buildRawSubmissionClone().innerHTML.length;
      const isOver = rawLen > MAX_SUBMIT_HTML_CHARS;
      hint.className = "we-sub-size-hint" + (isOver ? " is-over" : "");
      hint.textContent = isOver
        ? `Dung lượng hiện tại ~${rawLen.toLocaleString("vi-VN")} ký tự (khi nộp sẽ tự nén ảnh; tối đa ${MAX_SUBMIT_HTML_CHARS.toLocaleString("vi-VN")} ký tự).`
        : `Dung lượng gói HTML: ~${rawLen.toLocaleString("vi-VN")} / ${MAX_SUBMIT_HTML_CHARS.toLocaleString("vi-VN")} ký tự (đạt chuẩn).`;
    }
  }

  function openSubmitModal() {
    clearFindMarks();
    clearSelectedImg();
    clearSelectedCells();
    closePopover();

    // Chỉ khôi phục Lớp / Họ tên trong đúng phiên hiện tại (sessionStorage) — không lấy dữ liệu học sinh tiết trước từ localStorage
    let sessClass = "";
    let sessGroup = "";
    let sessMembers = null;
    try {
      sessClass = sessionStorage.getItem(SESSION_CLASS_KEY) || "";
      sessGroup = sessionStorage.getItem(SESSION_GROUP_KEY) || "";
      const rawMem = sessionStorage.getItem(SESSION_MEMBERS_KEY);
      if (rawMem) {
        const parsed = JSON.parse(rawMem);
        if (Array.isArray(parsed) && parsed.length) sessMembers = parsed;
      }
    } catch (_) {}

    const clsEl = $("weSubClass");
    if (clsEl && !clsEl.value.trim()) {
      clsEl.value = sessClass;
    }
    const grpEl = $("weSubGroupName");
    if (grpEl && !grpEl.value.trim()) {
      grpEl.value = sessGroup;
    }
    const titleEl = $("weSubTitle");
    if (titleEl) titleEl.value = suggestTitleForSubmit();

    if ((!subMembers.length || !subMembers[0].hoTen) && sessMembers) {
      subMembers = sessMembers;
    } else if (!subMembers.length) {
      subMembers = [{ hoTen: "", vaiTro: "" }];
    }
    setSubMode(subMode);
    renderSubSkillSummary();
    setSubStatus("", "");
    const receipt = $("weSubReceipt");
    if (receipt) receipt.hidden = true;
    const modal = $("modalNopBaiWord");
    if (modal) modal.hidden = false;
  }

  function closeSubmitModal() {
    const modal = $("modalNopBaiWord");
    if (modal) modal.hidden = true;
  }

  async function submitWordMiniToServer() {
    if (isSubmittingWord) return;
    syncMembersFromInputs();

    const lop = ($("weSubClass")?.value || "").trim();
    const tenNhom = subMode === "group" ? ($("weSubGroupName")?.value || "").trim() : "";
    const tieuDeBai = ($("weSubTitle")?.value || "").trim();
    const validMembers = subMembers
      .map((m) => ({ hoTen: String(m.hoTen || "").trim(), vaiTro: subMode === "group" ? String(m.vaiTro || "").trim() : "" }))
      .filter((m) => m.hoTen);

    if (!lop) {
      setSubStatus("Em hãy nhập Lớp (ví dụ: 6A1) trước khi nộp bài nhé.", "error");
      $("weSubClass")?.focus();
      return;
    }
    if (!tieuDeBai) {
      setSubStatus("Em hãy nhập Tiêu đề bài làm trước khi nộp nhé.", "error");
      $("weSubTitle")?.focus();
      return;
    }
    if (!validMembers.length) {
      setSubStatus("Em hãy nhập ít nhất 1 Họ và tên học sinh.", "error");
      return;
    }

    const apiUrl = getScriptApiUrl();
    if (!apiUrl) {
      setSubStatus("⚠️ Chưa cấu hình đường dẫn máy chủ SCRIPT_URL trong common.js.", "error");
      return;
    }

    isSubmittingWord = true;
    const btn = $("weSubConfirmBtn");
    if (btn) btn.disabled = true;
    setSubStatus("⏳ Đang tối ưu hình ảnh và đóng gói bài làm...", "");

    try {
      const packagedHtml = await packageWordHtmlForSubmission();
      if (packagedHtml.length > MAX_SUBMIT_HTML_CHARS) {
        setSubStatus(
          `⚠️ Bài làm hiện nặng ${packagedHtml.length.toLocaleString("vi-VN")} ký tự (vượt giới hạn ${MAX_SUBMIT_HTML_CHARS.toLocaleString("vi-VN")} ký tự của Google Sheet). Em hãy xóa bớt 1–2 ảnh lớn hoặc dùng ảnh mẫu SVG rồi bấm nộp lại nhé!`,
          "error"
        );
        return;
      }

      const skills = collectSkillStatsObj();
      const pageConfig = {
        paperSize: state.paperSize,
        orientation: state.orientation,
        margins: state.margins,
        border: state.border
      };
      const normLop = lop.replace(/\s+/g, "").toUpperCase();
      const memSig = validMembers.map((m) => `${m.hoTen.toLowerCase()}:${(m.vaiTro || "").toLowerCase()}`).join("|");
      const submissionSig = `${normLop}|${tenNhom.toLowerCase()}|${tieuDeBai.toLowerCase()}|${memSig}|${packagedHtml.length}|${quickHashStr(packagedHtml)}`;
      const clientSubmissionId = getStableClientSubmissionId(submissionSig);

      // Lưu tạm thông tin lớp/tên trong phiên hiện tại (sessionStorage) để lỡ retry không phải gõ lại
      try {
        sessionStorage.setItem(SESSION_CLASS_KEY, lop);
        sessionStorage.setItem(SESSION_GROUP_KEY, tenNhom);
        sessionStorage.setItem(SESSION_MEMBERS_KEY, JSON.stringify(validMembers));
      } catch (_) {}

      const data = await postWordSubmissionWithRetry(apiUrl, {
        action: "submitWordSubmission",
        lop,
        tenNhom,
        tieuDeBai,
        members: validMembers,
        cauHinhTrangJSON: JSON.stringify(pageConfig),
        thongKeKyNangJSON: JSON.stringify(skills),
        noiDungHTML: packagedHtml,
        clientSubmissionId
      });

      lastSubmittedCode = data.submissionCode;
      isDraftSubmitted = true;
      submittedCodeInSession = data.submissionCode;
      saveToLocalStorage();
      upsertSubmittedHistory({
        submissionCode: data.submissionCode,
        lop,
        tenNhom,
        tieuDeBai,
        members: validMembers,
        submittedAt: data.submittedAt || new Date().toLocaleString("vi-VN"),
        diem: "",
        nhanXetGV: ""
      });

      const receipt = $("weSubReceipt");
      if (receipt) receipt.hidden = false;
      if ($("weSubReceiptCode")) $("weSubReceiptCode").textContent = data.submissionCode;
      if ($("weSubReceiptMeta")) {
        const who = tenNhom ? `${tenNhom} (${validMembers.length} HS)` : validMembers.map((m) => m.hoTen).join(", ");
        $("weSubReceiptMeta").textContent = `Lớp ${lop} · ${who} · Lúc ${data.submittedAt || "vừa xong"} · Kích thước ${packagedHtml.length.toLocaleString("vi-VN")} ký tự`;
      }
      setSubStatus(data.deduplicated ? "✅ Bài này đã được ghi nhận trước đó (chống nộp trùng)." : "✅ Đã nộp bài thành công cho thầy cô!", "ok");
      showToast(`Đã nộp bài! Mã: ${data.submissionCode}`);
    } catch (err) {
      setSubStatus(`❌ Không thể nộp bài: ${err.message || "Vui lòng thử lại sau."}`, "error");
    } finally {
      isSubmittingWord = false;
      if (btn) btn.disabled = false;
    }
  }

  function renderLookupHistory() {
    const wrap = $("weLookupHistoryList");
    if (!wrap) return;
    const list = readSubmittedHistory();
    if (!list.length) {
      wrap.innerHTML = `<p class="we-sub-size-hint">Chưa có bài nộp Word Mini nào được lưu trên máy này.</p>`;
      return;
    }
    wrap.innerHTML = list.map((it) => {
      const scoreBadge = it.diem !== "" && it.diem !== undefined
        ? `<strong style="color:#15803d;">${escapeAttr(it.diem)} điểm</strong>`
        : `<span style="color:#b45309;">Chờ chấm</span>`;
      return `
        <button type="button" class="we-history-item" data-lookup-code="${escapeAttr(it.submissionCode)}">
          <div>
            <strong>${escapeAttr(it.submissionCode)}</strong> · ${escapeAttr(it.tieuDeBai || "Bài Word Mini")}
            <div style="font-size:0.72rem;opacity:0.75;">Lớp ${escapeAttr(it.lop || "")} · ${escapeAttr(it.submittedAt || "")}</div>
          </div>
          <div>${scoreBadge}</div>
        </button>`;
    }).join("");
    wrap.querySelectorAll("[data-lookup-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = btn.dataset.lookupCode || "";
        if ($("weLookupCodeInput")) $("weLookupCodeInput").value = c;
        runWordScoreLookup(c);
      });
    });
  }

  function openLookupModal(prefillCode) {
    closeSubmitModal();
    closePopover();
    const modal = $("modalXemDiemWord");
    if (modal) modal.hidden = false;
    renderLookupHistory();
    setLookupStatus("", "");
    const resEl = $("weLookupResult");
    if (resEl) resEl.hidden = true;
    const inp = $("weLookupCodeInput");
    const target = (prefillCode || lastSubmittedCode || "").trim();
    if (inp && target) {
      inp.value = target;
      runWordScoreLookup(target);
    }
  }

  function closeLookupModal() {
    const modal = $("modalXemDiemWord");
    if (modal) modal.hidden = true;
  }

  async function runWordScoreLookup(rawCode) {
    const code = String(rawCode || $("weLookupCodeInput")?.value || "").trim().toUpperCase();
    if (!/^WD-[A-Z0-9]{4,10}$/.test(code)) {
      setLookupStatus("Mã bài nộp chưa đúng định dạng (ví dụ: WD-AB12CD).", "error");
      return;
    }
    const apiUrl = getScriptApiUrl();
    if (!apiUrl) {
      setLookupStatus("⚠️ Chưa cấu hình SCRIPT_URL.", "error");
      return;
    }
    const btn = $("weLookupBtn");
    if (btn) btn.disabled = true;
    setLookupStatus(`⏳ Đang tra cứu mã ${code}...`, "");
    try {
      const url = `${apiUrl}${apiUrl.includes("?") ? "&" : "?"}action=lookupWordSubmission&submissionCode=${encodeURIComponent(code)}`;
      const res = await fetch(url, { method: "GET" });
      const data = await res.json();
      if (!res.ok || (!data.ok && !data.success)) {
        throw new Error((data && data.error) || "Không tìm thấy bài nộp.");
      }

      upsertSubmittedHistory({
        submissionCode: data.submissionCode,
        lop: data.lop,
        tenNhom: data.tenNhom,
        tieuDeBai: data.tieuDeBai,
        submittedAt: data.thoiGian,
        diem: data.diem,
        nhanXetGV: data.nhanXetGV
      });
      renderLookupHistory();

      const resEl = $("weLookupResult");
      if (resEl) {
        const hasScore = data.diem !== "" && data.diem !== undefined;
        const students = Array.isArray(data.danhSachHocSinh) ? data.danhSachHocSinh.join(", ") : "";
        resEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>${escapeAttr(data.submissionCode)} — ${escapeAttr(data.tieuDeBai)}</strong>
            <span class="we-lookup-score-pill ${hasScore ? "" : "is-pending"}">${hasScore ? `⭐ ${escapeAttr(data.diem)} / 10` : "⏳ Chưa chấm"}</span>
          </div>
          <div><strong>Lớp:</strong> ${escapeAttr(data.lop)}${data.tenNhom ? ` · <strong>Nhóm:</strong> ${escapeAttr(data.tenNhom)}` : ""}</div>
          <div><strong>Học sinh:</strong> ${escapeAttr(students || "—")}</div>
          <div><strong>Thời gian nộp:</strong> ${escapeAttr(data.thoiGian || "—")}</div>
          <div><strong>Nhận xét của thầy cô:</strong> ${escapeAttr(data.nhanXetGV || (hasScore ? "(Không có nhận xét thêm)" : "Thầy cô chưa nhận xét bài này."))}</div>
        `;
        resEl.hidden = false;
      }
      setLookupStatus("✅ Đã cập nhật kết quả mới nhất!", "ok");
    } catch (err) {
      setLookupStatus(`❌ ${err.message || "Không thể tra cứu lúc này."}`, "error");
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function bindSubmissionEvents() {
    $("weSubCloseBtn")?.addEventListener("click", closeSubmitModal);
    $("weSubCancelBtn")?.addEventListener("click", closeSubmitModal);
    $("modalNopBaiWord")?.addEventListener("click", (e) => {
      if (e.target.id === "modalNopBaiWord") closeSubmitModal();
    });
    $("weSubModeSingle")?.addEventListener("click", () => {
      syncMembersFromInputs();
      setSubMode("single");
    });
    $("weSubModeGroup")?.addEventListener("click", () => {
      syncMembersFromInputs();
      setSubMode("group");
    });
    $("weSubAddMemberBtn")?.addEventListener("click", () => {
      syncMembersFromInputs();
      if (subMembers.length < 8) {
        subMembers.push({ hoTen: "", vaiTro: "" });
        renderSubMembersList();
      }
    });
    $("weSubConfirmBtn")?.addEventListener("click", submitWordMiniToServer);
    $("weSubCopyCodeBtn")?.addEventListener("click", () => {
      const code = ($("weSubReceiptCode")?.textContent || "").trim();
      if (!code) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => showToast(`Đã sao chép mã ${code}`)).catch(() => showToast(code));
      } else {
        showToast(code);
      }
    });
    $("weSubOpenLookupFromReceiptBtn")?.addEventListener("click", () => openLookupModal(lastSubmittedCode));
    $("weSubFinishCleanBtn")?.addEventListener("click", () => {
      closeSubmitModal();
      resetDocumentToFresh(true);
      showToast("Đã dọn sạch trang mới cho bạn tiết sau!");
    });

    $("weLookupCloseBtn")?.addEventListener("click", closeLookupModal);
    $("weLookupDoneBtn")?.addEventListener("click", closeLookupModal);
    $("modalXemDiemWord")?.addEventListener("click", (e) => {
      if (e.target.id === "modalXemDiemWord") closeLookupModal();
    });
    $("weLookupBtn")?.addEventListener("click", () => runWordScoreLookup());
    $("weLookupCodeInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runWordScoreLookup();
      }
    });
  }

  function init() {
    editor = $("weEditor");
    coverHost = $("weCoverPageHost");
    paper = $("wePaper");
    ruler = $("weRuler");
    zoomStage = $("weZoomStage");
    zoomOuter = $("weZoomOuter");
    picOverlay = $("wePicOverlay");
    picOverlayInfo = $("wePicOverlayInfo");
    popoverEl = $("wePopover");
    toastEl = $("weToast");
    if (!editor || !paper) return;

    syncNavbarHeightVar();
    loadFromLocalStorage();
    lastSnapshot = editor.innerHTML;
    renderTaskChips();
    applyPaperLayout();
    autoFitZoomForMobile();
    bindEvents();
    initPicResizeDrag();
    updateStats();

    if (typeof ResizeObserver !== "undefined") {
      let lastObservedH = paper.offsetHeight;
      const ro = new ResizeObserver(() => {
        const curH = paper.offsetHeight;
        if (Math.abs(curH - lastObservedH) > 1) {
          lastObservedH = curH;
          applyZoom();
          updateStats();
          updatePicOverlay();
        }
      });
      ro.observe(paper);
      const nav = document.getElementById("saasNavbar");
      if (nav) {
        const navRo = new ResizeObserver(() => syncNavbarHeightVar());
        navRo.observe(nav);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
