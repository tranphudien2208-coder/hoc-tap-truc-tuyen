// --- GIẢI MÊ CUNG BẰNG KHỐI LỆNH (SCRATCH MINI + IF + SAO + TỰ TẠO MÀN) ---
// Ký hiệu bản đồ: '#' tường, '.' đường, 'S' xuất phát, 'G' đích, '*' sao
// Hướng robot: 0=Lên, 1=Phải, 2=Xuống, 3=Trái
const MAZE_STARS_STORAGE_KEY = "hocTapMazeStarsV1";

const MAZE_LEVELS = [
  {
    title: "Màn 1: Đường thẳng & Rẽ phải (Tuần tự)",
    desc: "Đi thẳng 3 bước, rẽ phải rồi đi thẳng 2 bước để tới cờ đích 🚩.",
    startDir: 1,
    parBlocks: 4,
    map: [
      "######",
      "#S...#",
      "####.#",
      "####G#",
      "######"
    ]
  },
  {
    title: "Màn 2: Đường chữ Z (Trái & Phải)",
    desc: "Kết hợp Đi thẳng, Rẽ phải, Rẽ trái (hoặc khối Nếu gặp tường) để vượt góc ngoặt.",
    startDir: 1,
    parBlocks: 7,
    map: [
      "#######",
      "#S..###",
      "###.###",
      "###..G#",
      "#######"
    ]
  },
  {
    title: "Màn 3: Làm quen Vòng lặp (Repeat)",
    desc: "Dùng khối 'Lặp lại 5 lần' chứa 1 khối 'Đi thẳng' để đạt 3 ⭐ thật gọn!",
    startDir: 1,
    parBlocks: 2,
    map: [
      "########",
      "#S....G#",
      "########"
    ]
  },
  {
    title: "Màn 4: Bậc thang Vòng lặp",
    desc: "Mỗi bậc gồm [Đi thẳng → Rẽ phải → Đi thẳng → Rẽ trái], lặp 3 lần.",
    startDir: 1,
    parBlocks: 5,
    map: [
      "######",
      "#S.###",
      "#.####",
      "#..###",
      "##.###",
      "##..G#",
      "######"
    ]
  },
  {
    title: "Màn 5: Thu thập sao ⭐ & Rẽ nhánh IF",
    desc: "Nhặt đủ ⭐ trước khi về cờ 🚩. Thử kết hợp 'Lặp lại' + 'Nếu gặp tường → Rẽ phải'!",
    startDir: 1,
    parBlocks: 7,
    map: [
      "#######",
      "#S.*..#",
      "#####.#",
      "#G*.*.#",
      "#######"
    ]
  }
];

let mazeLevelIdx = 0;
let mazeProgram = [];
let mazeNextBlockId = 1;
let mazeActiveLoopId = null;
let mazeRunToken = 0;
let mazeEditorMode = false;
let mazeCustomLevel = null;
let mazeRobotState = { r: 0, c: 0, dir: 1, starsCollected: new Set(), visited: new Set() };

const DIR_ARROWS = ["⬆️", "➡️", "⬇️", "⬅️"];
const DIR_DELTAS = [
  { dr: -1, dc: 0 },
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 0, dc: -1 }
];

function docSaoMeCung() {
  try {
    const raw = localStorage.getItem(MAZE_STARS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) || {}) : {};
  } catch (_) {
    return {};
  }
}

function luuSaoMeCung(lvNum, stars) {
  const map = docSaoMeCung();
  const key = String(lvNum);
  map[key] = Math.max(Number(map[key] || 0), stars);
  try {
    localStorage.setItem(MAZE_STARS_STORAGE_KEY, JSON.stringify(map));
  } catch (_) {}
}

function layManMeCungHienTai() {
  if (mazeLevelIdx === -1 && mazeCustomLevel) return mazeCustomLevel;
  return MAZE_LEVELS[mazeLevelIdx] || MAZE_LEVELS[0];
}

function napDanhSachManMeCung() {
  const sel = document.getElementById("mazeLevelSelect");
  if (!sel) return;
  const saved = docSaoMeCung();
  const curVal = sel.value;
  const opts = MAZE_LEVELS.map((lv, idx) => {
    const s = Number(saved[String(idx + 1)] || 0);
    const starTxt = s > 0 ? ` (${"⭐".repeat(s)})` : "";
    return `<option value="${idx}">${maHoaHTML(lv.title)}${starTxt}</option>`;
  });
  if (mazeCustomLevel) {
    opts.push(`<option value="-1">🛠️ Màn tự tạo / Chia sẻ</option>`);
  }
  sel.innerHTML = opts.join("");
  if (curVal !== "" && (Number(curVal) === -1 ? Boolean(mazeCustomLevel) : Boolean(MAZE_LEVELS[Number(curVal)]))) {
    sel.value = curVal;
  }
}

function timViTriBanDauMeCung(lv) {
  let start = { r: 1, c: 1 };
  let totalStars = 0;
  lv.map.forEach((row, r) => {
    for (let c = 0; c < row.length; c += 1) {
      if (row[c] === "S") start = { r, c };
      if (row[c] === "*") totalStars += 1;
    }
  });
  return { start, totalStars };
}

function capNhatHuyHieuSaoMeCung(starsEarned = 0) {
  const badge = document.getElementById("mazeStarBadge");
  if (!badge) return;
  const lv = layManMeCungHienTai();
  const saved = mazeLevelIdx >= 0 ? Number(docSaoMeCung()[String(mazeLevelIdx + 1)] || 0) : 0;
  const show = Math.max(starsEarned, saved);
  const parText = lv.parBlocks ? `Mục tiêu 3⭐: ≤ ${lv.parBlocks} khối` : "Màn tự do";
  badge.textContent = show > 0 ? `${"⭐".repeat(show)}${"☆".repeat(3 - show)} · ${parText}` : parText;
}

function chonManMeCung(idx) {
  if (idx === -1 && mazeCustomLevel) {
    mazeLevelIdx = -1;
  } else {
    mazeLevelIdx = Number.isInteger(idx) && MAZE_LEVELS[idx] ? idx : 0;
  }
  mazeProgram = [];
  mazeActiveLoopId = null;
  mazeEditorMode = false;
  const edBar = document.getElementById("mazeEditorBar");
  if (edBar) edBar.hidden = true;
  const edBtn = document.getElementById("btnToggleMazeEditor");
  if (edBtn) edBtn.classList.remove("is-active");
  const lv = layManMeCungHienTai();
  const desc = document.getElementById("mazeLevelDesc");
  if (desc) desc.textContent = lv.desc;
  capNhatHuyHieuSaoMeCung(0);
  datLaiRobotMeCung();
  veChuongTrinhMeCung();
}

function datLaiRobotMeCung() {
  mazeRunToken += 1;
  const lv = layManMeCungHienTai();
  const { start } = timViTriBanDauMeCung(lv);
  mazeRobotState = {
    r: start.r,
    c: start.c,
    dir: lv.startDir,
    starsCollected: new Set(),
    visited: new Set([`${start.r},${start.c}`])
  };
  const btnRun = document.getElementById("btnRunMaze");
  if (btnRun) btnRun.disabled = false;
  document.querySelectorAll(".maze-step-item.is-running-block").forEach((el) => el.classList.remove("is-running-block"));
  datTrangThaiMeCung('Chọn khối lệnh bên phải để ghép chương trình rồi bấm "▶ Chạy chương trình".');
  veBanDoMeCung();
}

function datTrangThaiMeCung(msg, isError = false) {
  const el = document.getElementById("mazeStatus");
  if (!el) return;
  el.classList.toggle("error", isError);
  el.textContent = msg;
}

function veBanDoMeCung() {
  const gridEl = document.getElementById("mazeGrid");
  if (!gridEl) return;
  const lv = layManMeCungHienTai();
  const cols = lv.map[0].length;
  gridEl.style.gridTemplateColumns = `repeat(${cols}, auto)`;
  gridEl.classList.toggle("is-editing", mazeEditorMode);

  const cells = [];
  lv.map.forEach((row, r) => {
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      const key = `${r},${c}`;
      const isRobot = !mazeEditorMode && mazeRobotState.r === r && mazeRobotState.c === c;
      const hasStar = ch === "*" && (mazeEditorMode || !mazeRobotState.starsCollected.has(key));
      let cls = "maze-cell";
      if (ch === "#") cls += " is-wall";
      else if (ch === "G") cls += " is-goal";
      else if (ch === "S" && mazeEditorMode) cls += " is-start-edit";
      else if (!mazeEditorMode && mazeRobotState.visited.has(key)) cls += " is-visited";

      let content = "";
      if (isRobot) {
        content = `<span class="maze-robot-badge">🤖<span class="maze-robot-dir">${DIR_ARROWS[mazeRobotState.dir]}</span></span>`;
      } else if (mazeEditorMode && ch === "S") {
        content = "🤖";
      } else if (ch === "#") {
        content = "🧱";
      } else if (ch === "G") {
        content = "🚩";
      } else if (hasStar) {
        content = "⭐";
      } else if (!mazeEditorMode && mazeRobotState.visited.has(key)) {
        content = "·";
      }
      const clickAttr = mazeEditorMode ? ` onclick="xoayOLuoiMeCung(${r}, ${c})"` : "";
      cells.push(`<div class="${cls}"${clickAttr}>${content}</div>`);
    }
  });
  gridEl.innerHTML = cells.join("");
}

function batTatTrinhTaoManMeCung() {
  mazeEditorMode = !mazeEditorMode;
  const bar = document.getElementById("mazeEditorBar");
  const btn = document.getElementById("btnToggleMazeEditor");
  if (bar) bar.hidden = !mazeEditorMode;
  if (btn) btn.classList.toggle("is-active", mazeEditorMode);
  if (mazeEditorMode && mazeLevelIdx !== -1) {
    const base = MAZE_LEVELS[mazeLevelIdx];
    mazeCustomLevel = {
      title: "Màn tự tạo / Chia sẻ",
      desc: "Bấm vào các ô trên lưới để đổi Đường → Tường → Sao → Đích → Robot, sau đó bấm Chơi màn này hoặc Sao chép mã chia sẻ.",
      startDir: base.startDir,
      parBlocks: 0,
      map: base.map.slice()
    };
    mazeLevelIdx = -1;
    napDanhSachManMeCung();
    const sel = document.getElementById("mazeLevelSelect");
    if (sel) sel.value = "-1";
  }
  if (mazeEditorMode) {
    datTrangThaiMeCung("🛠️ Chế độ thiết kế: bấm ô lưới để đổi loại ô (. → 🧱 → ⭐ → 🚩 → 🤖).");
  } else {
    datLaiRobotMeCung();
  }
  veBanDoMeCung();
}

function xoayOLuoiMeCung(r, c) {
  if (!mazeEditorMode || !mazeCustomLevel) return;
  const rows = mazeCustomLevel.map.map((s) => s.split(""));
  const cur = rows[r][c];
  const cycle = [".", "#", "*", "G", "S"];
  const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
  if (next === "S" || next === "G") {
    for (let rr = 0; rr < rows.length; rr += 1) {
      for (let cc = 0; cc < rows[rr].length; cc += 1) {
        if (rows[rr][cc] === next) rows[rr][cc] = ".";
      }
    }
  }
  rows[r][c] = next;
  mazeCustomLevel.map = rows.map((arr) => arr.join(""));
  veBanDoMeCung();
}

function saoChepMaManMeCung() {
  const lv = layManMeCungHienTai();
  const payload = `${lv.startDir}|${lv.map.join("/")}`;
  const code = `MZ1:${payload}`;
  const out = document.getElementById("mazeShareCodeInput");
  if (out) out.value = code;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  datTrangThaiMeCung(`📋 Đã tạo & sao chép mã màn: ${code}`);
}

function napMaManMeCung() {
  const inp = document.getElementById("mazeShareCodeInput");
  const raw = (inp ? inp.value : "").trim() || (window.prompt("Dán mã màn Mê cung (bắt đầu bằng MZ1:):", "") || "").trim();
  if (!raw) return;
  const m = raw.match(/^MZ1:([0-3])\|([#.*SG\/]+)$/i);
  if (!m) {
    datTrangThaiMeCung("Mã màn không hợp lệ (định dạng đúng: MZ1:1|######/#S..G#/######).", true);
    return;
  }
  const startDir = Number(m[1]);
  const mapRows = m[2].split("/").filter(Boolean);
  const w = mapRows[0] ? mapRows[0].length : 0;
  if (mapRows.length < 3 || mapRows.length > 10 || w < 3 || w > 12 || mapRows.some((r) => r.length !== w)) {
    datTrangThaiMeCung("Kích thước bản đồ chia sẻ không hợp lệ (3–10 hàng, 3–12 cột).", true);
    return;
  }
  mazeCustomLevel = {
    title: "Màn tự tạo / Chia sẻ",
    desc: "Màn chơi được nạp từ mã chia sẻ.",
    startDir,
    parBlocks: 0,
    map: mapRows
  };
  mazeLevelIdx = -1;
  mazeEditorMode = false;
  const edBar = document.getElementById("mazeEditorBar");
  if (edBar) edBar.hidden = true;
  napDanhSachManMeCung();
  const sel = document.getElementById("mazeLevelSelect");
  if (sel) sel.value = "-1";
  capNhatHuyHieuSaoMeCung(0);
  datLaiRobotMeCung();
  datTrangThaiMeCung("✅ Đã nạp màn chia sẻ thành công! Hãy ghép khối lệnh để giải nhé.");
}

function themKhoiMeCung(type) {
  const newBlock = type === "repeat"
    ? { id: mazeNextBlockId++, type: "repeat", count: 3, children: [] }
    : { id: mazeNextBlockId++, type };

  if (mazeActiveLoopId && type !== "repeat") {
    const loop = mazeProgram.find((b) => b.id === mazeActiveLoopId && b.type === "repeat");
    if (loop) {
      loop.children.push(newBlock);
      veChuongTrinhMeCung();
      return;
    }
  }
  mazeProgram.push(newBlock);
  if (type === "repeat") mazeActiveLoopId = newBlock.id;
  veChuongTrinhMeCung();
}

function xoaKhoiTrongDanhSach(list, id) {
  const idx = list.findIndex((b) => b.id === id);
  if (idx >= 0) {
    list.splice(idx, 1);
    if (mazeActiveLoopId === id) mazeActiveLoopId = null;
    return true;
  }
  return list.some((b) => Array.isArray(b.children) && xoaKhoiTrongDanhSach(b.children, id));
}

function diChuyenKhoiTrongDanhSach(list, id, delta) {
  const idx = list.findIndex((b) => b.id === id);
  if (idx >= 0) {
    const next = idx + delta;
    if (next >= 0 && next < list.length) {
      [list[idx], list[next]] = [list[next], list[idx]];
    }
    return true;
  }
  return list.some((b) => Array.isArray(b.children) && diChuyenKhoiTrongDanhSach(b.children, id, delta));
}

function xoaKhoiMeCung(id) {
  xoaKhoiTrongDanhSach(mazeProgram, id);
  veChuongTrinhMeCung();
}

function doiThuTuKhoiMeCung(id, delta) {
  diChuyenKhoiTrongDanhSach(mazeProgram, id, delta);
  veChuongTrinhMeCung();
}

function doiSoLanLapMeCung(id, count) {
  const blk = mazeProgram.find((b) => b.id === id && b.type === "repeat");
  if (blk) {
    blk.count = Math.max(2, Math.min(12, Number(count) || 2));
  }
}

function chonVongLapDichMeCung(id) {
  mazeActiveLoopId = mazeActiveLoopId === id ? null : id;
  veChuongTrinhMeCung();
}

function xoaHetKhoiMeCung() {
  mazeProgram = [];
  mazeActiveLoopId = null;
  datLaiRobotMeCung();
  veChuongTrinhMeCung();
}

function demTongKhoi(list) {
  return list.reduce((sum, b) => sum + 1 + (Array.isArray(b.children) ? demTongKhoi(b.children) : 0), 0);
}

function nhanKhoiMeCung(type) {
  if (type === "forward") return "⬆️ Đi thẳng";
  if (type === "left") return "↩️ Rẽ trái";
  if (type === "right") return "↪️ Rẽ phải";
  if (type === "ifWallRight") return "🔀 Nếu gặp tường → Rẽ phải";
  if (type === "ifWallLeft") return "🔀 Nếu gặp tường → Rẽ trái";
  return "🔁 Lặp lại";
}

function mauLopKhoiMeCung(type) {
  if (type === "forward") return "blk-move";
  if (type === "repeat") return "blk-loop";
  if (type === "ifWallRight" || type === "ifWallLeft") return "blk-if";
  return "blk-turn";
}

function veChuongTrinhMeCung() {
  const listEl = document.getElementById("mazeProgramList");
  const countEl = document.getElementById("mazeBlockCount");
  const targetHint = document.getElementById("mazeInsertTargetHint");
  if (countEl) countEl.textContent = String(demTongKhoi(mazeProgram));

  if (targetHint) {
    const activeLoop = mazeActiveLoopId ? mazeProgram.find((b) => b.id === mazeActiveLoopId) : null;
    targetHint.textContent = activeLoop
      ? `Đang chèn khối mới vào bên trong khối "🔁 Lặp lại ${activeLoop.count} lần" (bấm "Thoát vòng lặp" để chèn ra ngoài).`
      : "Các khối bấm thêm sẽ nối vào cuối chương trình.";
  }

  if (!listEl) return;
  if (mazeProgram.length === 0) {
    listEl.innerHTML = `<p class="hint-text">Chưa có khối lệnh nào. Bấm các nút khối ở trên để thêm.</p>`;
    return;
  }

  const renderBlock = (blk, allowNestedLoopSelect) => {
    const cls = mauLopKhoiMeCung(blk.type);
    const isTarget = blk.type === "repeat" && blk.id === mazeActiveLoopId;
    const headerControls = `
      <span class="maze-step-actions">
        ${blk.type === "repeat" && allowNestedLoopSelect
          ? `<button type="button" onclick="chonVongLapDichMeCung(${blk.id})">${isTarget ? "Thoát vòng lặp" : "+ Chèn vào đây"}</button>`
          : ""}
        <button type="button" onclick="doiThuTuKhoiMeCung(${blk.id}, -1)" title="Lên">↑</button>
        <button type="button" onclick="doiThuTuKhoiMeCung(${blk.id}, 1)" title="Xuống">↓</button>
        <button type="button" onclick="xoaKhoiMeCung(${blk.id})" title="Xóa">✕</button>
      </span>
    `;
    if (blk.type === "repeat") {
      const childrenHtml = blk.children.length
        ? blk.children.map((ch) => renderBlock(ch, false)).join("")
        : `<div class="hint-text" style="color:rgba(255,255,255,0.85);">Chưa có lệnh trong vòng lặp</div>`;
      return `
        <div class="maze-step-item ${cls}" data-block-id="${blk.id}">
          <div class="maze-step-row">
            <span>🔁 Lặp lại
              <select class="maze-loop-select" onchange="doiSoLanLapMeCung(${blk.id}, this.value)">
                ${[2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => `<option value="${n}"${blk.count === n ? " selected" : ""}>${n}</option>`).join("")}
              </select> lần
            </span>
            ${headerControls}
          </div>
          <div class="maze-loop-children">${childrenHtml}</div>
        </div>
      `;
    }
    return `
      <div class="maze-step-item ${cls}" data-block-id="${blk.id}">
        <div class="maze-step-row">
          <span>${nhanKhoiMeCung(blk.type)}</span>
          ${headerControls}
        </div>
      </div>
    `;
  };

  listEl.innerHTML = mazeProgram.map((b) => renderBlock(b, true)).join("");
}

function giaiNenChuongTrinhMeCung(list, out = []) {
  list.forEach((b) => {
    if (b.type === "repeat") {
      for (let i = 0; i < b.count; i += 1) {
        giaiNenChuongTrinhMeCung(b.children || [], out);
      }
    } else {
      out.push({ id: b.id, type: b.type });
    }
  });
  return out;
}

async function chayMeCung() {
  if (mazeEditorMode) batTatTrinhTaoManMeCung();
  if (mazeProgram.length === 0) {
    datTrangThaiMeCung("Bạn chưa ghép khối lệnh nào!", true);
    return;
  }
  datLaiRobotMeCung();
  const token = mazeRunToken;
  const lv = layManMeCungHienTai();
  const { totalStars } = timViTriBanDauMeCung(lv);
  const steps = giaiNenChuongTrinhMeCung(mazeProgram);
  if (steps.length === 0) {
    datTrangThaiMeCung("Khối Lặp lại chưa có lệnh bên trong!", true);
    return;
  }
  if (steps.length > 80) {
    datTrangThaiMeCung("Chương trình vượt quá 80 bước thực thi.", true);
    return;
  }

  const btnRun = document.getElementById("btnRunMaze");
  if (btnRun) btnRun.disabled = true;
  datTrangThaiMeCung("Robot đang di chuyển...");

  for (let i = 0; i < steps.length; i += 1) {
    if (token !== mazeRunToken) return;
    const step = steps[i];
    document.querySelectorAll(".maze-step-item.is-running-block").forEach((el) => el.classList.remove("is-running-block"));
    const blockEl = document.querySelector(`.maze-step-item[data-block-id="${step.id}"]`);
    if (blockEl) blockEl.classList.add("is-running-block");

    if (step.type === "left") {
      mazeRobotState.dir = (mazeRobotState.dir + 3) % 4;
    } else if (step.type === "right") {
      mazeRobotState.dir = (mazeRobotState.dir + 1) % 4;
    } else if (step.type === "ifWallRight" || step.type === "ifWallLeft") {
      const delta = DIR_DELTAS[mazeRobotState.dir];
      const ahead = lv.map[mazeRobotState.r + delta.dr] && lv.map[mazeRobotState.r + delta.dr][mazeRobotState.c + delta.dc];
      if (!ahead || ahead === "#") {
        mazeRobotState.dir = step.type === "ifWallRight"
          ? (mazeRobotState.dir + 1) % 4
          : (mazeRobotState.dir + 3) % 4;
      }
    } else if (step.type === "forward") {
      const delta = DIR_DELTAS[mazeRobotState.dir];
      const nr = mazeRobotState.r + delta.dr;
      const nc = mazeRobotState.c + delta.dc;
      const cell = lv.map[nr] && lv.map[nr][nc];
      if (!cell || cell === "#") {
        veBanDoMeCung();
        datTrangThaiMeCung("💥 Ôi! Robot đụng vào tường rồi. Hãy kiểm tra lại đường đi hoặc thêm khối Nếu gặp tường!", true);
        if (btnRun) btnRun.disabled = false;
        return;
      }
      mazeRobotState.r = nr;
      mazeRobotState.c = nc;
      const key = `${nr},${nc}`;
      mazeRobotState.visited.add(key);
      if (cell === "*") mazeRobotState.starsCollected.add(key);
    }

    veBanDoMeCung();
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  if (token !== mazeRunToken) return;
  document.querySelectorAll(".maze-step-item.is-running-block").forEach((el) => el.classList.remove("is-running-block"));
  if (btnRun) btnRun.disabled = false;

  const endCell = lv.map[mazeRobotState.r][mazeRobotState.c];
  const blockCount = demTongKhoi(mazeProgram);
  if (endCell === "G" && mazeRobotState.starsCollected.size >= totalStars) {
    let stars = 3;
    if (lv.parBlocks > 0) {
      if (blockCount <= lv.parBlocks) stars = 3;
      else if (blockCount <= lv.parBlocks + 3) stars = 2;
      else stars = 1;
    }
    if (mazeLevelIdx >= 0) {
      luuSaoMeCung(mazeLevelIdx + 1, stars);
      napDanhSachManMeCung();
    }
    capNhatHuyHieuSaoMeCung(stars);
    let rewardMsg = "";
    if (stars === 3 && mazeLevelIdx >= 0 && typeof window.congThuongBaiThucHanh === "function") {
      const rw = window.congThuongBaiThucHanh(`maze-${mazeLevelIdx + 1}`, 25, `Đạt 3 sao Mê cung: ${lv.title}`);
      rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP!" : " · (Đã nhận thưởng XP màn này)";
    }
    const hintOpt = (lv.parBlocks > 0 && stars < 3) ? ` (Thử rút gọn còn ≤ ${lv.parBlocks} khối bằng vòng lặp/IF để đạt 3 ⭐!)` : "";
    datTrangThaiMeCung(`🎉 Xuất sắc! Đạt ${"⭐".repeat(stars)}${"☆".repeat(3 - stars)} với ${blockCount} khối lệnh!${rewardMsg}${hintOpt}`);
  } else if (endCell === "G") {
    datTrangThaiMeCung(`⭐ Robot đã tới cờ đích nhưng mới nhặt ${mazeRobotState.starsCollected.size}/${totalStars} ngôi sao. Thử lại nhé!`, true);
  } else {
    datTrangThaiMeCung("Robot đã đi hết lệnh nhưng chưa tới cờ đích 🚩. Hãy thêm hoặc sửa khối lệnh!", true);
  }
}

napDanhSachManMeCung();
chonManMeCung(0);
