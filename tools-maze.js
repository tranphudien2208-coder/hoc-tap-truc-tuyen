// --- GIẢI MÊ CUNG BẰNG KHỐI LỆNH (SCRATCH MINI) ---
// Ký hiệu bản đồ: '#' tường, '.' đường, 'S' xuất phát, 'G' đích, '*' sao
// Hướng robot: 0=Lên, 1=Phải, 2=Xuống, 3=Trái
const MAZE_LEVELS = [
  {
    title: "Màn 1: Đường thẳng & Rẽ phải (Tuần tự)",
    desc: "Đi thẳng 3 bước, rẽ phải rồi đi thẳng 2 bước để tới cờ đích 🚩.",
    startDir: 1,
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
    desc: "Kết hợp Đi thẳng, Rẽ phải và Rẽ trái để vượt qua góc ngoặt.",
    startDir: 1,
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
    desc: "Thử dùng khối 'Lặp lại 5 lần' chứa 1 khối 'Đi thẳng' để tới đích nhanh gọn!",
    startDir: 1,
    map: [
      "########",
      "#S....G#",
      "########"
    ]
  },
  {
    title: "Màn 4: Bậc thang Vòng lặp",
    desc: "Quan sát mẫu lặp lại: mỗi bậc gồm [Đi thẳng → Rẽ phải → Đi thẳng → Rẽ trái], lặp 3 lần.",
    startDir: 1,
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
    title: "Màn 5: Thu thập tất cả sao ⭐ & về đích",
    desc: "Robot cần đi qua tất cả ngôi sao ⭐ trước khi dừng lại ở cờ 🚩.",
    startDir: 1,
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
let mazeProgram = []; // [{ id, type: 'forward'|'left'|'right'|'repeat', count?: number, children?: [...] }]
let mazeNextBlockId = 1;
let mazeActiveLoopId = null;
let mazeRunToken = 0;
let mazeRobotState = { r: 0, c: 0, dir: 1, starsCollected: new Set(), visited: new Set() };

const DIR_ARROWS = ["⬆️", "➡️", "⬇️", "⬅️"];
const DIR_DELTAS = [
  { dr: -1, dc: 0 },
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 0, dc: -1 }
];

function napDanhSachManMeCung() {
  const sel = document.getElementById("mazeLevelSelect");
  if (!sel) return;
  sel.innerHTML = MAZE_LEVELS.map((lv, idx) => (
    `<option value="${idx}">${maHoaHTML(lv.title)}</option>`
  )).join("");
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

function chonManMeCung(idx) {
  mazeLevelIdx = Number.isInteger(idx) && MAZE_LEVELS[idx] ? idx : 0;
  mazeProgram = [];
  mazeActiveLoopId = null;
  const lv = MAZE_LEVELS[mazeLevelIdx];
  const desc = document.getElementById("mazeLevelDesc");
  if (desc) desc.textContent = lv.desc;
  datLaiRobotMeCung();
  veChuongTrinhMeCung();
}

function datLaiRobotMeCung() {
  mazeRunToken += 1;
  const lv = MAZE_LEVELS[mazeLevelIdx];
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
  const lv = MAZE_LEVELS[mazeLevelIdx];
  const cols = lv.map[0].length;
  gridEl.style.gridTemplateColumns = `repeat(${cols}, auto)`;

  const cells = [];
  lv.map.forEach((row, r) => {
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      const key = `${r},${c}`;
      const isRobot = mazeRobotState.r === r && mazeRobotState.c === c;
      const hasStar = ch === "*" && !mazeRobotState.starsCollected.has(key);
      let cls = "maze-cell";
      if (ch === "#") cls += " is-wall";
      else if (ch === "G") cls += " is-goal";
      else if (mazeRobotState.visited.has(key)) cls += " is-visited";

      let content = "";
      if (isRobot) {
        content = `<span class="maze-robot-badge">🤖<span class="maze-robot-dir">${DIR_ARROWS[mazeRobotState.dir]}</span></span>`;
      } else if (ch === "#") {
        content = "🧱";
      } else if (ch === "G") {
        content = "🚩";
      } else if (hasStar) {
        content = "⭐";
      } else if (mazeRobotState.visited.has(key)) {
        content = "·";
      }
      cells.push(`<div class="${cls}">${content}</div>`);
    }
  });
  gridEl.innerHTML = cells.join("");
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
    blk.count = Math.max(2, Math.min(8, Number(count) || 2));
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
  return "🔁 Lặp lại";
}

function mauLopKhoiMeCung(type) {
  if (type === "forward") return "blk-move";
  if (type === "repeat") return "blk-loop";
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
      ? `Đang chèn khối mới vào bên trong khối "🔁 Lặp lại ${activeLoop.count} lần" (bấm "Thoát vòng lặp" ở khối đó để chèn ra ngoài).`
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
                ${[2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}"${blk.count === n ? " selected" : ""}>${n}</option>`).join("")}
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
  if (mazeProgram.length === 0) {
    datTrangThaiMeCung("Bạn chưa ghép khối lệnh nào!", true);
    return;
  }
  datLaiRobotMeCung();
  const token = mazeRunToken;
  const lv = MAZE_LEVELS[mazeLevelIdx];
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
    } else if (step.type === "forward") {
      const delta = DIR_DELTAS[mazeRobotState.dir];
      const nr = mazeRobotState.r + delta.dr;
      const nc = mazeRobotState.c + delta.dc;
      const cell = lv.map[nr] && lv.map[nr][nc];
      if (!cell || cell === "#") {
        veBanDoMeCung();
        datTrangThaiMeCung("💥 Ôi! Robot đụng vào tường rồi. Hãy kiểm tra lại đường đi nhé!", true);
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
    await new Promise((resolve) => setTimeout(resolve, 260));
  }

  if (token !== mazeRunToken) return;
  document.querySelectorAll(".maze-step-item.is-running-block").forEach((el) => el.classList.remove("is-running-block"));
  if (btnRun) btnRun.disabled = false;

  const endCell = lv.map[mazeRobotState.r][mazeRobotState.c];
  if (endCell === "G" && mazeRobotState.starsCollected.size >= totalStars) {
    datTrangThaiMeCung(`🎉 Xuất sắc! Robot đã tới đích bằng ${demTongKhoi(mazeProgram)} khối lệnh!`);
  } else if (endCell === "G") {
    datTrangThaiMeCung(`⭐ Robot đã tới cờ đích nhưng mới nhặt ${mazeRobotState.starsCollected.size}/${totalStars} ngôi sao. Thử lại nhé!`, true);
  } else {
    datTrangThaiMeCung("Robot đã đi hết lệnh nhưng chưa tới cờ đích 🚩. Hãy thêm hoặc sửa khối lệnh!", true);
  }
}

napDanhSachManMeCung();
chonManMeCung(0);
