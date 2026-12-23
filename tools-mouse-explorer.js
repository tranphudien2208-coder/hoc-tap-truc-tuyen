// --- TRÒ CHƠI LUYỆN CHUỘT (5 CHẾ ĐỘ) & MÔ PHỎNG CÂY THƯ MỤC (8 NHIỆM VỤ) ---

// === A. TRÒ CHƠI LUYỆN CHUỘT ===
let mouseMode = "click";
let mouseScore = 0;
let mouseHits = 0;
let mouseAttempts = 0;
let mouseTimeLeft = 30;
let mouseTimerId = null;
let mouseGameActive = false;
let mouseSelectedDragId = null;

const MOUSE_DRAG_ITEMS = [
  { id: "d1", label: "🖱️ Chuột máy tính", group: "hardware" },
  { id: "d2", label: "⌨️ Bàn phím", group: "hardware" },
  { id: "d3", label: "🖥️ Màn hình", group: "hardware" },
  { id: "d4", label: "🖨️ Máy in", group: "hardware" },
  { id: "d5", label: "🎨 Phần mềm Paint", group: "software" },
  { id: "d6", label: "🌐 Trình duyệt Web", group: "software" },
  { id: "d7", label: "📝 Soạn thảo Word", group: "software" },
  { id: "d8", label: "🪟 Hệ điều hành", group: "software" }
];

const RIGHT_CLICK_TASKS = [
  { icon: "📄", name: "BaiTap.docx", action: "open", label: "Mở" },
  { icon: "📁", name: "HocTap", action: "rename", label: "Đổi tên" },
  { icon: "🖼️", name: "LopEm.jpg", action: "copy", label: "Sao chép" },
  { icon: "🗑️", name: "nhap.tmp", action: "delete", label: "Xóa" }
];

function capNhatBangDiemChuot() {
  const s = document.getElementById("mouseScore");
  const h = document.getElementById("mouseHits");
  const a = document.getElementById("mouseAccuracy");
  const t = document.getElementById("mouseTimer");
  if (s) s.textContent = String(mouseScore);
  if (h) h.textContent = String(mouseHits);
  if (a) {
    const acc = mouseAttempts > 0 ? Math.round((mouseHits / mouseAttempts) * 100) : 100;
    a.textContent = `${Math.min(100, acc)}%`;
  }
  if (t) t.textContent = mouseMode === "drag" ? "Tự do" : `${mouseTimeLeft}s`;
}

function doiCheDoTroChoiChuot(mode) {
  mouseMode = mode || "click";
  dungTroChoiChuot();
  const status = document.getElementById("mouseGameStatus");
  const labels = {
    click: "Chế độ Nháy chuột: Bấm nút Bắt đầu rồi nháy chuột trái vào các ngôi sao xuất hiện.",
    dblclick: "Chế độ Nháy đúp: Bấm nút Bắt đầu rồi nháy ĐÚP 2 lần nhanh vào rương kho báu để mở.",
    drag: "Chế độ Kéo – Thả: Bấm nút Bắt đầu rồi kéo (hoặc chạm chọn) từng thẻ vào đúng giỏ Phần cứng / Phần mềm.",
    mixed: "Thử thách tổng hợp: Ngôi sao ⭐ nháy 1 lần, Rương 🔒 nháy đúp 2 lần!",
    rightclick: "Chế độ Nháy chuột phải: Bấm chuột PHẢI vào tệp/thư mục mục tiêu rồi chọn đúng lệnh trong menu ngữ cảnh (trên điện thoại chạm giữ hoặc dùng nút Mở menu)."
  };
  if (status) status.textContent = labels[mouseMode] || "";
  capNhatBangDiemChuot();
}

function dungTroChoiChuot() {
  if (mouseTimerId) clearInterval(mouseTimerId);
  mouseTimerId = null;
  mouseGameActive = false;
  const arena = document.getElementById("mouseArena");
  if (arena) {
    arena.innerHTML = "";
    arena.onclick = null;
  }
}

function taoMucTieuChuotPhaiTiepTheo() {
  const arena = document.getElementById("mouseArena");
  if (!arena || !mouseGameActive) return;
  arena.innerHTML = "";
  const task = RIGHT_CLICK_TASKS[Math.floor(Math.random() * RIGHT_CLICK_TASKS.length)];

  const banner = document.createElement("div");
  banner.className = "mouse-rc-prompt";
  banner.innerHTML = `Hãy <strong>nháy chuột phải</strong> vào <code>${maHoaHTML(task.icon + " " + task.name)}</code> và chọn lệnh <strong>"${maHoaHTML(task.label)}"</strong>`;
  arena.appendChild(banner);

  const target = document.createElement("button");
  target.type = "button";
  target.className = "mouse-rc-target";
  target.innerHTML = `<span class="mouse-rc-icon">${task.icon}</span><span>${maHoaHTML(task.name)}</span>`;

  const maxW = Math.max(120, arena.clientWidth - 150);
  const maxH = Math.max(120, arena.clientHeight - 105);
  target.style.left = `${16 + Math.floor(Math.random() * Math.max(10, maxW - 16))}px`;
  target.style.top = `${56 + Math.floor(Math.random() * Math.max(10, maxH - 56))}px`;

  const moMenuNguCanh = (clientX, clientY) => {
    arena.querySelectorAll(".mouse-ctx-menu").forEach((m) => m.remove());
    const menu = document.createElement("div");
    menu.className = "mouse-ctx-menu";
    const items = [
      { key: "open", label: "📂 Mở" },
      { key: "rename", label: "✏️ Đổi tên" },
      { key: "copy", label: "📋 Sao chép" },
      { key: "delete", label: "🗑️ Xóa" }
    ];
    menu.innerHTML = items.map((it) => (
      `<button type="button" class="mouse-ctx-item" data-act="${it.key}">${it.label}</button>`
    )).join("");
    arena.appendChild(menu);

    const aRect = arena.getBoundingClientRect();
    let left = clientX - aRect.left;
    let top = clientY - aRect.top;
    const mW = 152;
    const mH = 148;
    left = Math.max(8, Math.min(aRect.width - mW - 8, left));
    top = Math.max(46, Math.min(aRect.height - mH - 8, top));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;

    menu.querySelectorAll(".mouse-ctx-item").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        mouseAttempts += 1;
        const status = document.getElementById("mouseGameStatus");
        if (btn.dataset.act === task.action) {
          mouseScore += 15;
          mouseHits += 1;
          capNhatBangDiemChuot();
          if (status) status.textContent = `✅ Chuẩn xác! Đã chọn "${task.label}" cho ${task.name} (+15 điểm).`;
          taoMucTieuChuotPhaiTiepTheo();
        } else {
          menu.remove();
          capNhatBangDiemChuot();
          if (status) status.textContent = `❌ Chưa đúng lệnh! Yêu cầu là "${task.label}". Hãy nháy chuột phải lại nhé!`;
        }
      });
    });
  };

  target.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!mouseGameActive) return;
    moMenuNguCanh(e.clientX, e.clientY);
  });

  // Hỗ trợ thiết bị cảm ứng không có chuột phải: nhấn giữ 450ms
  let touchTimer = null;
  target.addEventListener("touchstart", (e) => {
    if (!mouseGameActive) return;
    const t = e.touches && e.touches[0];
    if (!t) return;
    touchTimer = setTimeout(() => moMenuNguCanh(t.clientX, t.clientY), 450);
  }, { passive: true });
  ["touchend", "touchcancel", "touchmove"].forEach((ev) => {
    target.addEventListener(ev, () => { if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; } }, { passive: true });
  });

  target.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!mouseGameActive) return;
    target.classList.remove("is-shake");
    void target.offsetWidth;
    target.classList.add("is-shake");
    const status = document.getElementById("mouseGameStatus");
    if (status) status.textContent = "💡 Bạn đang nháy chuột TRÁI. Hãy bấm chuột PHẢI (hoặc nhấn giữ trên điện thoại) vào mục tiêu!";
  });

  arena.onclick = () => {
    arena.querySelectorAll(".mouse-ctx-menu").forEach((m) => m.remove());
  };

  arena.appendChild(target);
}

function taoMucTieuChuotTiepTheo() {
  if (mouseMode === "rightclick") {
    taoMucTieuChuotPhaiTiepTheo();
    return;
  }
  const arena = document.getElementById("mouseArena");
  if (!arena || !mouseGameActive) return;
  arena.innerHTML = "";
  const needDblClick = mouseMode === "dblclick" || (mouseMode === "mixed" && Math.random() < 0.45);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `mouse-target${needDblClick ? " is-dblclick" : ""}`;
  btn.textContent = needDblClick ? "🔒" : "⭐";
  btn.title = needDblClick ? "Nháy đúp chuột (2 lần nhanh)" : "Nháy chuột 1 lần";

  const maxW = Math.max(80, arena.clientWidth - 90);
  const maxH = Math.max(80, arena.clientHeight - 90);
  btn.style.left = `${12 + Math.floor(Math.random() * (maxW - 12))}px`;
  btn.style.top = `${12 + Math.floor(Math.random() * (maxH - 12))}px`;

  if (needDblClick) {
    let opened = false;
    let lastTapTime = 0;
    const moKhoaRuong = () => {
      if (opened || !mouseGameActive) return;
      opened = true;
      mouseScore += 15;
      mouseHits += 1;
      mouseAttempts += 1;
      capNhatBangDiemChuot();
      const status = document.getElementById("mouseGameStatus");
      if (status) status.textContent = "🎁 Mở khóa rương thành công! +15 điểm";
      taoMucTieuChuotTiepTheo();
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const now = Date.now();
      if (lastTapTime > 0 && now - lastTapTime <= 480) {
        lastTapTime = 0;
        moKhoaRuong();
        return;
      }
      lastTapTime = now;
      btn.classList.remove("is-shake");
      void btn.offsetWidth;
      btn.classList.add("is-shake");
      const status = document.getElementById("mouseGameStatus");
      if (status) status.textContent = "💡 Rương này cần NHÁY ĐÚP / CHẠM 2 LẦN thật nhanh nhé!";
    });
    btn.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      moKhoaRuong();
    });
  } else {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!mouseGameActive) return;
      mouseScore += 10;
      mouseHits += 1;
      mouseAttempts += 1;
      capNhatBangDiemChuot();
      const status = document.getElementById("mouseGameStatus");
      if (status) status.textContent = "⭐ Chính xác! +10 điểm";
      taoMucTieuChuotTiepTheo();
    });
  }
  arena.appendChild(btn);
}

function khoiTaoTroChoiKeoTha() {
  const arena = document.getElementById("mouseArena");
  if (!arena) return;
  mouseSelectedDragId = null;
  const items = MOUSE_DRAG_ITEMS.slice();
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  arena.innerHTML = `
    <div class="mouse-drag-layout">
      <div class="mouse-drag-items" id="mouseDragPool">
        ${items.map((item) => (
          `<div class="mouse-drag-chip" draggable="true" data-item-id="${item.id}" data-group="${item.group}">${maHoaHTML(item.label)}</div>`
        )).join("")}
      </div>
      <div class="mouse-drop-zones">
        <div class="mouse-drop-zone" data-target-group="hardware">
          <strong>🖥️ Phần cứng (Hardware)</strong>
          <small class="hint-text">Kéo các thiết bị vật lý vào đây</small>
          <div class="mouse-drop-done"></div>
        </div>
        <div class="mouse-drop-zone" data-target-group="software">
          <strong>💿 Phần mềm (Software)</strong>
          <small class="hint-text">Kéo các chương trình máy tính vào đây</small>
          <div class="mouse-drop-done"></div>
        </div>
      </div>
    </div>
  `;

  const xuLyThaVaoO = (itemId, zoneEl) => {
    const chip = arena.querySelector(`.mouse-drag-chip[data-item-id="${itemId}"]`);
    if (!chip) return;
    const expected = chip.dataset.group;
    const target = zoneEl.dataset.targetGroup;
    mouseAttempts += 1;
    const status = document.getElementById("mouseGameStatus");
    if (expected === target) {
      mouseScore += 15;
      mouseHits += 1;
      const doneWrap = zoneEl.querySelector(".mouse-drop-done");
      const tag = document.createElement("span");
      tag.className = "mouse-dropped-tag";
      tag.textContent = chip.textContent;
      if (doneWrap) doneWrap.appendChild(tag);
      chip.remove();
      mouseSelectedDragId = null;
      if (status) status.textContent = "✅ Đúng nhóm rồi! +15 điểm";
      if (!arena.querySelector(".mouse-drag-chip")) {
        mouseGameActive = false;
        if (status) status.textContent = `🎉 Xuất sắc! Bạn đã phân loại xong toàn bộ ${MOUSE_DRAG_ITEMS.length} thẻ với ${mouseScore} điểm!`;
      }
    } else {
      if (status) status.textContent = "❌ Chưa đúng nhóm, thử kéo lại nhé!";
    }
    capNhatBangDiemChuot();
  };

  arena.querySelectorAll(".mouse-drag-chip").forEach((chip) => {
    chip.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", chip.dataset.itemId);
      mouseSelectedDragId = chip.dataset.itemId;
    });
    chip.addEventListener("click", () => {
      arena.querySelectorAll(".mouse-drag-chip").forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      mouseSelectedDragId = chip.dataset.itemId;
      const status = document.getElementById("mouseGameStatus");
      if (status) status.textContent = "Đã chọn thẻ! Hãy bấm vào ô Phần cứng hoặc Phần mềm (hoặc kéo thả vào ô).";
    });
  });

  arena.querySelectorAll(".mouse-drop-zone").forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("is-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("is-over"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("is-over");
      const itemId = e.dataTransfer.getData("text/plain") || mouseSelectedDragId;
      if (itemId) xuLyThaVaoO(itemId, zone);
    });
    zone.addEventListener("click", () => {
      if (mouseSelectedDragId) xuLyThaVaoO(mouseSelectedDragId, zone);
    });
  });
}

function batDauTroChoiChuot() {
  dungTroChoiChuot();
  mouseScore = 0;
  mouseHits = 0;
  mouseAttempts = 0;
  mouseTimeLeft = 30;
  mouseGameActive = true;
  capNhatBangDiemChuot();

  const arena = document.getElementById("mouseArena");
  if (mouseMode === "drag") {
    const status = document.getElementById("mouseGameStatus");
    if (status) status.textContent = "Kéo từng thẻ vào đúng ô Phần cứng hoặc Phần mềm!";
    khoiTaoTroChoiKeoTha();
    return;
  }

  if (arena && mouseMode !== "rightclick") {
    arena.onclick = () => {
      if (!mouseGameActive) return;
      mouseAttempts += 1;
      capNhatBangDiemChuot();
    };
  }

  taoMucTieuChuotTiepTheo();
  mouseTimerId = setInterval(() => {
    mouseTimeLeft -= 1;
    capNhatBangDiemChuot();
    if (mouseTimeLeft <= 0) {
      dungTroChoiChuot();
      const acc = mouseAttempts > 0 ? Math.min(100, Math.round((mouseHits / mouseAttempts) * 100)) : 100;
      const status = document.getElementById("mouseGameStatus");
      if (status) status.textContent = `🏁 Hết giờ! Điểm của bạn: ${mouseScore} (${mouseHits} lần trúng, chính xác ${acc}%).`;
    }
  }, 1000);
}

// === B. MÔ PHỎNG CÂY THƯ MỤC (FILE EXPLORER THỰC HÀNH — 8 NHIỆM VỤ) ===
function taoThuMuc(name, children = []) {
  return { type: "folder", name, children };
}
function taoTep(name) {
  return { type: "file", name };
}

const EXPLORER_MISSIONS = [
  {
    level: "Tiểu học",
    title: "[Tiểu học] Nhiệm vụ 1: Tạo thư mục & Sao chép tệp",
    desc: 'Tạo thư mục <strong>Toan</strong> bên trong <code>HocTap</code>, rồi sao chép tệp <code>Bai1.docx</code> (hiện nằm trong <code>TaiLieu</code>) vào thư mục <code>Toan</code>.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("HocTap", [taoThuMuc("Van")]),
      taoThuMuc("TaiLieu", [taoTep("Bai1.docx"), taoTep("HuongDan.pdf")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "HocTap", "Toan"], "folder")), msg: "Có thư mục C:\\HocTap\\Toan" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "HocTap", "Toan", "Bai1.docx"], "file")), msg: "Có tệp Bai1.docx trong C:\\HocTap\\Toan" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "TaiLieu", "Bai1.docx"], "file")), msg: "Vẫn giữ bản gốc Bai1.docx trong C:\\TaiLieu (dùng Sao chép)" }
    ]
  },
  {
    level: "Tiểu học",
    title: "[Tiểu học] Nhiệm vụ 2: Tạo tệp mới & Dọn tệp tạm",
    desc: 'Tạo tệp mới tên <strong>GhiChu.txt</strong> trong <code>C:\\HocTap\\Van</code>, sau đó xóa tệp <code>nhap.tmp</code> trong <code>C:\\HocTap</code>.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("HocTap", [taoThuMuc("Van"), taoTep("nhap.tmp"), taoTep("ThoiKhoaBieu.xlsx")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "HocTap", "Van", "GhiChu.txt"], "file")), msg: "Đã tạo tệp GhiChu.txt trong C:\\HocTap\\Van" },
      { ok: !timNodeTheoDuongDan(root, ["C:", "HocTap", "nhap.tmp"], "file"), msg: "Đã xóa tệp nhap.tmp khỏi C:\\HocTap" }
    ]
  },
  {
    level: "Tiểu học",
    title: "[Tiểu học] Nhiệm vụ 3: Đổi tên & Di chuyển (Cut)",
    desc: 'Đổi tên tệp <code>Anh1.jpg</code> (trong <code>HinhAnh</code>) thành <strong>PhongCanh.jpg</strong>, rồi di chuyển (Cắt → Dán) vào <code>HinhAnh\\DuLich</code>.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("HinhAnh", [taoTep("Anh1.jpg"), taoThuMuc("DuLich")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "HinhAnh", "DuLich", "PhongCanh.jpg"], "file")), msg: "Có PhongCanh.jpg trong C:\\HinhAnh\\DuLich" },
      { ok: !timNodeTheoDuongDan(root, ["C:", "HinhAnh", "Anh1.jpg"], "file") && !timNodeTheoDuongDan(root, ["C:", "HinhAnh", "PhongCanh.jpg"], "file"), msg: "Không còn bản cũ trong C:\\HinhAnh (đã di chuyển)" }
    ]
  },
  {
    level: "Tiểu học",
    title: "[Tiểu học] Nhiệm vụ 4: Tổ chức thư mục Web",
    desc: 'Trong <code>C:\\DuAn</code>, tạo thư mục <strong>Web</strong> rồi di chuyển cả <code>index.html</code> và <code>style.css</code> vào thư mục <code>Web</code>.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("DuAn", [taoTep("index.html"), taoTep("style.css"), taoTep("README.txt")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "DuAn", "Web"], "folder")), msg: "Đã tạo thư mục C:\\DuAn\\Web" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "DuAn", "Web", "index.html"], "file")) && !timNodeTheoDuongDan(root, ["C:", "DuAn", "index.html"], "file"), msg: "Đã di chuyển index.html vào C:\\DuAn\\Web" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "DuAn", "Web", "style.css"], "file")) && !timNodeTheoDuongDan(root, ["C:", "DuAn", "style.css"], "file"), msg: "Đã di chuyển style.css vào C:\\DuAn\\Web" }
    ]
  },
  {
    level: "THCS",
    title: "[THCS] Nhiệm vụ 5: Phân loại tệp đa phương tiện (*.mp3, *.jpg)",
    desc: 'Gợi ý dùng ô tìm kiếm <code>*.mp3</code> / <code>*.jpg</code>! Trong <code>C:\\Media</code>, tạo 2 thư mục <strong>Nhac</strong> và <strong>HinhAnh</strong>, di chuyển tệp <code>.mp3</code> vào <code>Nhac</code> và tệp <code>.jpg</code> vào <code>HinhAnh</code>.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("Media", [taoTep("baihat1.mp3"), taoTep("nhacnen.mp3"), taoTep("anh_lop.jpg"), taoTep("phongcanh.jpg"), taoTep("ghi_chu.txt")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "Media", "Nhac", "baihat1.mp3"], "file")) && Boolean(timNodeTheoDuongDan(root, ["C:", "Media", "Nhac", "nhacnen.mp3"], "file")), msg: "Đã di chuyển 2 tệp .mp3 vào C:\\Media\\Nhac" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "Media", "HinhAnh", "anh_lop.jpg"], "file")) && Boolean(timNodeTheoDuongDan(root, ["C:", "Media", "HinhAnh", "phongcanh.jpg"], "file")), msg: "Đã di chuyển 2 tệp .jpg vào C:\\Media\\HinhAnh" },
      { ok: !timNodeTheoDuongDan(root, ["C:", "Media", "baihat1.mp3"], "file") && !timNodeTheoDuongDan(root, ["C:", "Media", "anh_lop.jpg"], "file"), msg: "Không còn tệp .mp3 / .jpg nằm ngoài thư mục phân loại" }
    ]
  },
  {
    level: "THCS",
    title: "[THCS] Nhiệm vụ 6: Sao lưu tài liệu môn Tin học",
    desc: 'Tạo cấu trúc <code>C:\\Backup\\TinHoc</code> rồi <strong>sao chép</strong> (giữ nguyên bản gốc) hai tệp <code>DeCuong.pdf</code> và <code>BaiTap.docx</code> từ <code>C:\\HocTap</code> sang đó.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("HocTap", [taoTep("DeCuong.pdf"), taoTep("BaiTap.docx"), taoTep("LichThi.txt")]),
      taoThuMuc("Backup")
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "Backup", "TinHoc"], "folder")), msg: "Có thư mục C:\\Backup\\TinHoc" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "Backup", "TinHoc", "DeCuong.pdf"], "file")) && Boolean(timNodeTheoDuongDan(root, ["C:", "HocTap", "DeCuong.pdf"], "file")), msg: "Đã sao lưu DeCuong.pdf và giữ bản gốc" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "Backup", "TinHoc", "BaiTap.docx"], "file")) && Boolean(timNodeTheoDuongDan(root, ["C:", "HocTap", "BaiTap.docx"], "file")), msg: "Đã sao lưu BaiTap.docx và giữ bản gốc" }
    ]
  },
  {
    level: "THCS",
    title: "[THCS] Nhiệm vụ 7: Chuẩn hóa tên tệp & dọn tệp rác",
    desc: 'Trong <code>C:\\DuLieu</code>: đổi tên <code>bao_cao_cu.docx</code> thành <strong>BaoCao_2026.docx</strong>, di chuyển vào <code>C:\\DuLieu\\LuuTru</code>, và xóa sạch <code>tam1.tmp</code>, <code>tam2.tmp</code>.',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("DuLieu", [taoThuMuc("LuuTru"), taoTep("bao_cao_cu.docx"), taoTep("tam1.tmp"), taoTep("tam2.tmp")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "DuLieu", "LuuTru", "BaoCao_2026.docx"], "file")), msg: "Có BaoCao_2026.docx trong C:\\DuLieu\\LuuTru" },
      { ok: !timNodeTheoDuongDan(root, ["C:", "DuLieu", "bao_cao_cu.docx"], "file") && !timNodeTheoDuongDan(root, ["C:", "DuLieu", "BaoCao_2026.docx"], "file"), msg: "Đã di chuyển khỏi C:\\DuLieu" },
      { ok: !timNodeTheoDuongDan(root, ["C:", "DuLieu", "tam1.tmp"], "file") && !timNodeTheoDuongDan(root, ["C:", "DuLieu", "tam2.tmp"], "file"), msg: "Đã xóa sạch 2 tệp tạm .tmp" }
    ]
  },
  {
    level: "THCS",
    title: "[THCS] Nhiệm vụ 8: Sắp xếp dự án Website chuẩn",
    desc: 'Trong <code>C:\\WebProject</code>, tạo 3 thư mục <strong>css</strong>, <strong>js</strong>, <strong>images</strong>. Di chuyển <code>style.css</code> → <code>css</code>, <code>app.js</code> → <code>js</code>, <code>logo.png</code> → <code>images</code> (giữ <code>index.html</code> ở gốc).',
    buildInitial: () => taoThuMuc("C:", [
      taoThuMuc("WebProject", [taoTep("index.html"), taoTep("style.css"), taoTep("app.js"), taoTep("logo.png")])
    ]),
    check: (root) => [
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "WebProject", "index.html"], "file")), msg: "Giữ index.html ở C:\\WebProject" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "WebProject", "css", "style.css"], "file")) && !timNodeTheoDuongDan(root, ["C:", "WebProject", "style.css"], "file"), msg: "style.css nằm trong C:\\WebProject\\css" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "WebProject", "js", "app.js"], "file")) && !timNodeTheoDuongDan(root, ["C:", "WebProject", "app.js"], "file"), msg: "app.js nằm trong C:\\WebProject\\js" },
      { ok: Boolean(timNodeTheoDuongDan(root, ["C:", "WebProject", "images", "logo.png"], "file")) && !timNodeTheoDuongDan(root, ["C:", "WebProject", "logo.png"], "file"), msg: "logo.png nằm trong C:\\WebProject\\images" }
    ]
  }
];

let explorerMissionIdx = 0;
let explorerRoot = null;
let explorerCurrentPath = ["C:"];
let explorerSelectedName = null;
let explorerClipboard = null;
let explorerPromptAction = null;
let explorerSearchQuery = "";

function timNodeTheoDuongDan(root, pathArr, expectedType = null) {
  let cur = root;
  if (!cur || pathArr[0] !== cur.name) return null;
  for (let i = 1; i < pathArr.length; i += 1) {
    if (!cur.children) return null;
    cur = cur.children.find((c) => c.name === pathArr[i]) || null;
    if (!cur) return null;
  }
  if (expectedType && cur.type !== expectedType) return null;
  return cur;
}

function nhanBanNode(node) {
  return JSON.parse(JSON.stringify(node));
}

function pathBangNhau(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function khopBoLocTep(name, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  if (q.includes("*")) {
    const escaped = q.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    return new RegExp(`^${escaped}$`, "i").test(name);
  }
  return name.toLowerCase().includes(q);
}

function napDanhSachNhiemVuExplorer() {
  const select = document.getElementById("explorerMissionSelect");
  if (!select) return;
  const cur = select.value;
  select.innerHTML = EXPLORER_MISSIONS.map((m, idx) => {
    const done = typeof window.daHoanThanhThuThachCongCu === "function" && window.daHoanThanhThuThachCongCu(`explorer-${idx + 1}`);
    return `<option value="${idx}">${done ? "✅ " : ""}${maHoaHTML(m.title)}</option>`;
  }).join("");
  if (cur !== "" && EXPLORER_MISSIONS[Number(cur)]) select.value = cur;
}

function chonNhiemVuThuMuc(idx) {
  explorerMissionIdx = Number.isInteger(idx) && EXPLORER_MISSIONS[idx] ? idx : 0;
  datLaiNhiemVuThuMuc();
}

function datLaiNhiemVuThuMuc() {
  const mission = EXPLORER_MISSIONS[explorerMissionIdx];
  explorerRoot = mission.buildInitial();
  explorerCurrentPath = ["C:"];
  explorerSelectedName = null;
  explorerClipboard = null;
  explorerSearchQuery = "";
  const searchInp = document.getElementById("explorerSearchInput");
  if (searchInp) searchInp.value = "";
  dongHopNhapExplorer();
  const card = document.getElementById("explorerMissionCard");
  if (card) {
    card.innerHTML = `<strong>${maHoaHTML(mission.title)}:</strong> ${mission.desc}`;
  }
  const msg = document.getElementById("explorerCheckResult");
  if (msg) {
    msg.classList.remove("error");
    msg.textContent = "Hãy dùng các nút trên thanh công cụ để thực hiện nhiệm vụ.";
  }
  veExplorer();
}

function datThongBaoExplorer(text, isError = false) {
  const msg = document.getElementById("explorerCheckResult");
  if (!msg) return;
  msg.classList.toggle("error", isError);
  msg.textContent = text;
}

function locTepExplorer(query) {
  explorerSearchQuery = String(query || "");
  veExplorer();
}

function dieuHuongTuThanhDiaChiExplorer(rawPath) {
  const cleaned = String(rawPath || "").trim().replace(/\//g, "\\").replace(/\\+$/, "");
  if (!cleaned) return;
  const parts = cleaned.split("\\").filter(Boolean);
  if (parts[0] && parts[0].toLowerCase() === "c:") parts[0] = "C:";
  const target = timNodeTheoDuongDan(explorerRoot, parts, "folder");
  if (target) {
    explorerCurrentPath = parts;
    explorerSelectedName = null;
    veExplorer();
  } else {
    datThongBaoExplorer(`Không tìm thấy thư mục "${cleaned}".`, true);
  }
}

function veExplorer() {
  const crumbEl = document.getElementById("explorerBreadcrumb");
  const addrEl = document.getElementById("explorerAddressBar");
  const treeEl = document.getElementById("explorerTree");
  const contentsEl = document.getElementById("explorerContents");
  if (!explorerRoot) return;

  if (addrEl && document.activeElement !== addrEl) {
    addrEl.value = explorerCurrentPath.join("\\");
  }

  if (crumbEl) {
    crumbEl.innerHTML = `<span>Đường dẫn:</span> ${explorerCurrentPath.map((seg, idx) => (
      `${idx > 0 ? "<span>›</span>" : ""}<button type="button" class="explorer-crumb-btn" onclick="moThuMucTheoDoDai(${idx + 1})">${maHoaHTML(seg)}</button>`
    )).join("")}`;
  }

  if (treeEl) {
    const renderTreeBranch = (node, path, depth) => {
      if (node.type !== "folder") return "";
      const isActive = pathBangNhau(path, explorerCurrentPath);
      const pathJson = encodeURIComponent(JSON.stringify(path));
      const kids = (node.children || []).filter((c) => c.type === "folder")
        .map((c) => renderTreeBranch(c, path.concat(c.name), depth + 1)).join("");
      return `
        <button type="button" class="explorer-tree-node${isActive ? " is-active" : ""}" style="padding-left:${8 + depth * 14}px" onclick="moThuMucTuTree('${pathJson}')">
          <span>${isActive ? "📂" : "📁"}</span><span>${maHoaHTML(node.name)}</span>
        </button>
        ${kids}
      `;
    };
    treeEl.innerHTML = renderTreeBranch(explorerRoot, ["C:"], 0);
  }

  const curFolder = timNodeTheoDuongDan(explorerRoot, explorerCurrentPath, "folder");
  const openBtn = document.getElementById("btnMoThuMucExplorer");
  if (openBtn) {
    const selectedObj = curFolder && explorerSelectedName
      ? (curFolder.children || []).find((c) => c.name === explorerSelectedName)
      : null;
    openBtn.hidden = !(selectedObj && selectedObj.type === "folder");
  }
  if (contentsEl) {
    const q = explorerSearchQuery.trim();
    if (q) {
      const matches = [];
      const scan = (node, path) => {
        (node.children || []).forEach((item) => {
          if (khopBoLocTep(item.name, q)) {
            matches.push({ item, parentPath: path.slice() });
          }
          if (item.type === "folder") scan(item, path.concat(item.name));
        });
      };
      scan(explorerRoot, ["C:"]);
      if (matches.length === 0) {
        contentsEl.innerHTML = `<p class="hint-text">Không tìm thấy tệp/thư mục khớp "${maHoaHTML(q)}".</p>`;
      } else {
        contentsEl.innerHTML = matches.map(({ item, parentPath }) => {
          const isSelected = explorerSelectedName === item.name && pathBangNhau(parentPath, explorerCurrentPath);
          const encodedParent = encodeURIComponent(JSON.stringify(parentPath));
          return `
            <div class="explorer-item-card${isSelected ? " is-selected" : ""}" data-exp-name="${maHoaHTML(item.name)}" data-exp-type="${item.type}" data-exp-parent="${encodedParent}">
              <span class="explorer-item-icon">${item.type === "folder" ? "📁" : "📄"}</span>
              <span>${maHoaHTML(item.name)}<br><small class="hint-text">${maHoaHTML(parentPath.join("\\"))}</small></span>
            </div>
          `;
        }).join("");
        contentsEl.querySelectorAll(".explorer-item-card").forEach((card) => {
          card.addEventListener("click", () => {
            try {
              const p = JSON.parse(decodeURIComponent(card.dataset.expParent));
              if (Array.isArray(p)) explorerCurrentPath = p;
            } catch (_) {}
            explorerSelectedName = card.dataset.expName;
            veExplorer();
          });
        });
      }
      return;
    }

    const children = (curFolder && curFolder.children) || [];
    if (children.length === 0) {
      contentsEl.innerHTML = `<p class="hint-text">(Thư mục trống)</p>`;
    } else {
      const sorted = children.slice().sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, "vi") : a.type === "folder" ? -1 : 1));
      contentsEl.innerHTML = sorted.map((item) => {
        const isSelected = explorerSelectedName === item.name;
        const isCut = explorerClipboard && explorerClipboard.mode === "cut"
          && explorerClipboard.name === item.name && pathBangNhau(explorerClipboard.parentPath, explorerCurrentPath);
        return `
          <div class="explorer-item-card${isSelected ? " is-selected" : ""}${isCut ? " is-cut" : ""}" data-exp-name="${maHoaHTML(item.name)}" data-exp-type="${item.type}">
            <span class="explorer-item-icon">${item.type === "folder" ? "📁" : "📄"}</span>
            <span>${maHoaHTML(item.name)}</span>
          </div>
        `;
      }).join("");
      contentsEl.querySelectorAll(".explorer-item-card").forEach((card) => {
        card.addEventListener("click", () => {
          explorerSelectedName = card.dataset.expName;
          veExplorer();
        });
        card.addEventListener("dblclick", () => {
          if (card.dataset.expType === "folder") {
            explorerCurrentPath = explorerCurrentPath.concat(card.dataset.expName);
            explorerSelectedName = null;
            veExplorer();
          }
        });
      });
    }
  }
}

function moThuMucDangChonExplorer() {
  if (!explorerSelectedName) return;
  const curFolder = timNodeTheoDuongDan(explorerRoot, explorerCurrentPath, "folder");
  const item = curFolder && (curFolder.children || []).find((c) => c.name === explorerSelectedName);
  if (item && item.type === "folder") {
    explorerCurrentPath = explorerCurrentPath.concat(item.name);
    explorerSelectedName = null;
    veExplorer();
  }
}

function moThuMucTheoDoDai(len) {
  explorerCurrentPath = explorerCurrentPath.slice(0, len);
  explorerSelectedName = null;
  veExplorer();
}

function moThuMucTuTree(encodedPath) {
  try {
    const path = JSON.parse(decodeURIComponent(encodedPath));
    if (Array.isArray(path) && path.length > 0) {
      explorerCurrentPath = path;
      explorerSelectedName = null;
      explorerSearchQuery = "";
      const searchInp = document.getElementById("explorerSearchInput");
      if (searchInp) searchInp.value = "";
      veExplorer();
    }
  } catch (_) {}
}

function moHopNhapExplorer(action) {
  if (action === "rename" && !explorerSelectedName) {
    datThongBaoExplorer("Hãy bấm chọn một thư mục hoặc tệp trước khi Đổi tên.", true);
    return;
  }
  explorerPromptAction = action;
  const box = document.getElementById("explorerInlinePrompt");
  const lbl = document.getElementById("explorerPromptLabel");
  const inp = document.getElementById("explorerPromptInput");
  if (!box || !lbl || !inp) return;
  if (action === "newFolder") {
    lbl.textContent = "Tên thư mục mới:";
    inp.value = "";
  } else if (action === "newFile") {
    lbl.textContent = "Tên tệp mới:";
    inp.value = "";
  } else {
    lbl.textContent = `Đổi tên "${explorerSelectedName}" thành:`;
    inp.value = explorerSelectedName || "";
  }
  box.hidden = false;
  inp.focus();
}

function dongHopNhapExplorer() {
  explorerPromptAction = null;
  const box = document.getElementById("explorerInlinePrompt");
  if (box) box.hidden = true;
}

function xacNhanHopNhapExplorer() {
  const inp = document.getElementById("explorerPromptInput");
  const name = (inp ? inp.value : "").trim();
  if (!name || /[\\/:*?"<>|]/.test(name)) {
    datThongBaoExplorer('Tên không hợp lệ (không để trống hoặc chứa ký tự \\ / : * ? " < > |).', true);
    return;
  }
  const curFolder = timNodeTheoDuongDan(explorerRoot, explorerCurrentPath, "folder");
  if (!curFolder) return;
  if ((curFolder.children || []).some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    datThongBaoExplorer(`Đã tồn tại mục tên "${name}" trong thư mục này.`, true);
    return;
  }
  if (explorerPromptAction === "newFolder") {
    curFolder.children.push(taoThuMuc(name));
    explorerSelectedName = name;
    datThongBaoExplorer(`Đã tạo thư mục "${name}".`);
  } else if (explorerPromptAction === "newFile") {
    curFolder.children.push(taoTep(name));
    explorerSelectedName = name;
    datThongBaoExplorer(`Đã tạo tệp "${name}".`);
  } else if (explorerPromptAction === "rename") {
    const target = curFolder.children.find((c) => c.name === explorerSelectedName);
    if (target) {
      target.name = name;
      explorerSelectedName = name;
      datThongBaoExplorer(`Đã đổi tên thành "${name}".`);
    }
  }
  dongHopNhapExplorer();
  veExplorer();
}

function saoChepMucExplorer() {
  if (!explorerSelectedName) {
    datThongBaoExplorer("Hãy chọn một thư mục hoặc tệp để Sao chép.", true);
    return;
  }
  explorerClipboard = { mode: "copy", parentPath: explorerCurrentPath.slice(), name: explorerSelectedName };
  datThongBaoExplorer(`Đã sao chép "${explorerSelectedName}". Hãy mở thư mục đích và bấm Dán (Paste).`);
  veExplorer();
}

function catMucExplorer() {
  if (!explorerSelectedName) {
    datThongBaoExplorer("Hãy chọn một thư mục hoặc tệp để Di chuyển (Cắt).", true);
    return;
  }
  explorerClipboard = { mode: "cut", parentPath: explorerCurrentPath.slice(), name: explorerSelectedName };
  datThongBaoExplorer(`Đã cắt "${explorerSelectedName}". Hãy mở thư mục đích và bấm Dán (Paste).`);
  veExplorer();
}

function danMucExplorer() {
  if (!explorerClipboard) {
    datThongBaoExplorer("Bộ nhớ tạm đang trống. Hãy chọn mục rồi bấm Sao chép hoặc Di chuyển trước.", true);
    return;
  }
  const srcFolder = timNodeTheoDuongDan(explorerRoot, explorerClipboard.parentPath, "folder");
  const destFolder = timNodeTheoDuongDan(explorerRoot, explorerCurrentPath, "folder");
  if (!srcFolder || !destFolder) {
    datThongBaoExplorer("Không tìm thấy thư mục nguồn hoặc đích.", true);
    return;
  }
  const srcIdx = srcFolder.children.findIndex((c) => c.name === explorerClipboard.name);
  if (srcIdx < 0) {
    datThongBaoExplorer("Mục nguồn không còn tồn tại.", true);
    return;
  }
  const srcItem = srcFolder.children[srcIdx];
  if (srcItem.type === "folder") {
    const srcFull = explorerClipboard.parentPath.concat(srcItem.name);
    const isDescendant = explorerCurrentPath.length >= srcFull.length
      && srcFull.every((seg, i) => seg === explorerCurrentPath[i]);
    if (isDescendant) {
      datThongBaoExplorer("Không thể dán thư mục vào chính bên trong nó.", true);
      return;
    }
  }
  if (destFolder.children.some((c) => c.name.toLowerCase() === srcItem.name.toLowerCase())) {
    datThongBaoExplorer(`Thư mục đích đã có mục tên "${srcItem.name}".`, true);
    return;
  }
  const cloned = nhanBanNode(srcItem);
  destFolder.children.push(cloned);
  if (explorerClipboard.mode === "cut") {
    srcFolder.children.splice(srcIdx, 1);
    explorerClipboard = null;
  }
  explorerSelectedName = cloned.name;
  datThongBaoExplorer(`Đã dán "${cloned.name}" vào ${explorerCurrentPath.join("\\")}.`);
  veExplorer();
}

function xoaMucExplorer() {
  if (!explorerSelectedName) {
    datThongBaoExplorer("Hãy chọn một thư mục hoặc tệp muốn Xóa.", true);
    return;
  }
  const curFolder = timNodeTheoDuongDan(explorerRoot, explorerCurrentPath, "folder");
  if (!curFolder) return;
  const idx = curFolder.children.findIndex((c) => c.name === explorerSelectedName);
  if (idx >= 0) {
    const removed = curFolder.children.splice(idx, 1)[0];
    explorerSelectedName = null;
    datThongBaoExplorer(`Đã xóa "${removed.name}".`);
    veExplorer();
  }
}

function kiemTraNhiemVuThuMuc() {
  const mission = EXPLORER_MISSIONS[explorerMissionIdx];
  const results = mission.check(explorerRoot);
  const allOk = results.every((r) => r.ok);
  const summary = results.map((r) => `${r.ok ? "✅" : "❌"} ${r.msg}`).join(" | ");
  let rewardMsg = "";
  if (allOk && typeof window.congThuongBaiThucHanh === "function") {
    const rw = window.congThuongBaiThucHanh(`explorer-${explorerMissionIdx + 1}`, 20, `Hoàn thành nhiệm vụ Cây thư mục #${explorerMissionIdx + 1}`);
    rewardMsg = rw.awarded ? " · 🎉 Đã cộng +20 XP vào Hồ sơ Học sinh!" : " · (Đã nhận thưởng XP nhiệm vụ này)";
    napDanhSachNhiemVuExplorer();
  }
  datThongBaoExplorer(allOk ? `🎉 Hoàn thành xuất sắc!${rewardMsg} ${summary}` : `Chưa đạt yêu cầu: ${summary}`, !allOk);
}

napDanhSachNhiemVuExplorer();
chonNhiemVuThuMuc(0);
