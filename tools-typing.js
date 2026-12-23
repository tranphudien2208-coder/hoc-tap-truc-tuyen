// --- LUYỆN GÕ PHÍM 10 NGÓN & TIẾNG VIỆT (TELEX / VNI) ---
const TYPING_LESSONS = {
  home: {
    ime: "off",
    guide: "Đặt 8 ngón tay lên hàng phím cơ sở: A S D F (tay trái) và J K L ; (tay phải), hai ngón cái đặt nhẹ lên phím Space.",
    text: "asdf jkl; sad dad fall ask lad all flask salad glad half jaff"
  },
  top: {
    ime: "off",
    guide: "Vươn nhẹ các ngón lên hàng phím trên rồi đưa về hàng cơ sở: Q W E R T - Y U I O P.",
    text: "qwerty uiop quit tree wire power type your row port write top"
  },
  bottom: {
    ime: "off",
    guide: "Đưa các ngón xuống hàng phím dưới (Z X C V B N M , .) rồi trở về hàng cơ sở.",
    text: "zxcv bnm zoom move zero cave back name box van calm next wave"
  },
  telex: {
    ime: "telex",
    guide: "Quy tắc Telex: aa→â, aw→ă, ee→ê, oo→ô, ow→ơ, uw→ư, dd→đ | Thanh dấu: s=sắc, f=huyền, r=hỏi, x=ngã, j=nặng.",
    text: "hoa phượng nở rộ mùa hè học sinh chăm chỉ luyện gõ mười ngón"
  },
  vni: {
    ime: "vni",
    guide: "Quy tắc VNI: a6→â, a8→ă, e6→ê, o6→ô, o7→ơ, u7→ư, d9→đ | Thanh dấu: 1=sắc, 2=huyền, 3=hỏi, 4=ngã, 5=nặng.",
    text: "tin học sáng tạo trường học thân thiện học sinh tích cực rèn luyện"
  },
  sentence: {
    ime: "telex",
    guide: "Luyện gõ câu hoàn chỉnh có chữ hoa, dấu câu và dấu tiếng Việt (mặc định Telex, có thể đổi sang VNI hoặc Tắt).",
    text: "Máy tính xử lý thông tin nhanh chóng và chính xác."
  },
  custom: {
    ime: "off",
    guide: "Tự dán hoặc nhập đoạn văn luyện gõ riêng của em (chọn bộ gõ Telex/VNI phù hợp bên cạnh).",
    text: "Tin học giúp em tư duy logic và sáng tạo mỗi ngày."
  }
};

const KEYBOARD_LAYOUT = [
  [
    { id: "`", label: "` ~", finger: "f-pinky-l" },
    { id: "1", label: "1", finger: "f-pinky-l" },
    { id: "2", label: "2", finger: "f-ring-l" },
    { id: "3", label: "3", finger: "f-mid-l" },
    { id: "4", label: "4", finger: "f-index-l" },
    { id: "5", label: "5", finger: "f-index-l" },
    { id: "6", label: "6", finger: "f-index-r" },
    { id: "7", label: "7", finger: "f-index-r" },
    { id: "8", label: "8", finger: "f-mid-r" },
    { id: "9", label: "9", finger: "f-ring-r" },
    { id: "0", label: "0", finger: "f-pinky-r" },
    { id: "-", label: "-", finger: "f-pinky-r" },
    { id: "=", label: "=", finger: "f-pinky-r" },
    { id: "Backspace", label: "⌫", finger: "f-pinky-r", wide: true }
  ],
  [
    { id: "Tab", label: "Tab", finger: "f-pinky-l", wide: true },
    { id: "q", label: "Q", finger: "f-pinky-l" },
    { id: "w", label: "W", finger: "f-ring-l" },
    { id: "e", label: "E", finger: "f-mid-l" },
    { id: "r", label: "R", finger: "f-index-l" },
    { id: "t", label: "T", finger: "f-index-l" },
    { id: "y", label: "Y", finger: "f-index-r" },
    { id: "u", label: "U", finger: "f-index-r" },
    { id: "i", label: "I", finger: "f-mid-r" },
    { id: "o", label: "O", finger: "f-ring-r" },
    { id: "p", label: "P", finger: "f-pinky-r" },
    { id: "[", label: "[", finger: "f-pinky-r" },
    { id: "]", label: "]", finger: "f-pinky-r" },
    { id: "\\", label: "\\", finger: "f-pinky-r" }
  ],
  [
    { id: "CapsLock", label: "Caps", finger: "f-pinky-l", wide: true },
    { id: "a", label: "A", finger: "f-pinky-l" },
    { id: "s", label: "S", finger: "f-ring-l" },
    { id: "d", label: "D", finger: "f-mid-l" },
    { id: "f", label: "F", finger: "f-index-l" },
    { id: "g", label: "G", finger: "f-index-l" },
    { id: "h", label: "H", finger: "f-index-r" },
    { id: "j", label: "J", finger: "f-index-r" },
    { id: "k", label: "K", finger: "f-mid-r" },
    { id: "l", label: "L", finger: "f-ring-r" },
    { id: ";", label: ";", finger: "f-pinky-r" },
    { id: "'", label: "'", finger: "f-pinky-r" },
    { id: "Enter", label: "Enter", finger: "f-pinky-r", wide: true }
  ],
  [
    { id: "ShiftL", label: "Shift", finger: "f-pinky-l", wide: true },
    { id: "z", label: "Z", finger: "f-pinky-l" },
    { id: "x", label: "X", finger: "f-ring-l" },
    { id: "c", label: "C", finger: "f-mid-l" },
    { id: "v", label: "V", finger: "f-index-l" },
    { id: "b", label: "B", finger: "f-index-l" },
    { id: "n", label: "N", finger: "f-index-r" },
    { id: "m", label: "M", finger: "f-index-r" },
    { id: ",", label: ",", finger: "f-mid-r" },
    { id: ".", label: ".", finger: "f-ring-r" },
    { id: "/", label: "/", finger: "f-pinky-r" },
    { id: "ShiftR", label: "Shift", finger: "f-pinky-r", wide: true }
  ],
  [
    { id: " ", label: "Space (Dấu cách)", finger: "f-thumb", space: true }
  ]
];

const VN_TONE_TABLE = {
  a: ["a", "á", "à", "ả", "ã", "ạ"],
  "â": ["â", "ấ", "ầ", "ẩ", "ẫ", "ậ"],
  "ă": ["ă", "ắ", "ằ", "ẳ", "ẵ", "ặ"],
  e: ["e", "é", "è", "ẻ", "ẽ", "ẹ"],
  "ê": ["ê", "ế", "ề", "ể", "ễ", "ệ"],
  i: ["i", "í", "ì", "ỉ", "ĩ", "ị"],
  o: ["o", "ó", "ò", "ỏ", "õ", "ọ"],
  "ô": ["ô", "ố", "ồ", "ổ", "ỗ", "ộ"],
  "ơ": ["ơ", "ớ", "ờ", "ở", "ỡ", "ợ"],
  u: ["u", "ú", "ù", "ủ", "ũ", "ụ"],
  "ư": ["ư", "ứ", "ừ", "ử", "ữ", "ự"],
  y: ["y", "ý", "ỳ", "ỷ", "ỹ", "ỵ"]
};

const CHAR_TO_BASE_AND_TONE = {};
Object.entries(VN_TONE_TABLE).forEach(([base, forms]) => {
  forms.forEach((ch, toneIdx) => {
    CHAR_TO_BASE_AND_TONE[ch] = { base, tone: toneIdx, upper: false };
    CHAR_TO_BASE_AND_TONE[ch.toUpperCase()] = { base, tone: toneIdx, upper: true };
  });
});

let typingLessonKey = "home";
let typingImeMode = "off";
let typingStartTime = 0;
let typingTotalKeystrokes = 0;
let typingWrongKeystrokes = 0;
let typingPrevValue = "";
let typingRewardedCurrentRun = false;

const KEY_TO_FINGER = {};
KEYBOARD_LAYOUT.forEach((row) => {
  row.forEach((k) => {
    KEY_TO_FINGER[k.id] = k.finger;
  });
});

function veHinhMinhHoa10Ngon() {
  const wrap = document.getElementById("typingHandsDiagram");
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="hand-group" aria-label="Bàn tay trái">
      <div class="hand-palm">
        <span class="finger-pill f-pinky-l" data-finger="f-pinky-l" title="Ngón út trái"><i></i><small>Út</small></span>
        <span class="finger-pill f-ring-l" data-finger="f-ring-l" title="Ngón áp út trái"><i></i><small>Áp</small></span>
        <span class="finger-pill f-mid-l" data-finger="f-mid-l" title="Ngón giữa trái"><i></i><small>Giữa</small></span>
        <span class="finger-pill f-index-l" data-finger="f-index-l" title="Ngón trỏ trái"><i></i><small>Trỏ</small></span>
        <span class="finger-pill f-thumb" data-finger="f-thumb" title="Ngón cái (Space)"><i></i><small>Cái</small></span>
      </div>
      <span class="hand-caption">Tay trái</span>
    </div>
    <div class="hand-group" aria-label="Bàn tay phải">
      <div class="hand-palm">
        <span class="finger-pill f-thumb" data-finger="f-thumb" title="Ngón cái (Space)"><i></i><small>Cái</small></span>
        <span class="finger-pill f-index-r" data-finger="f-index-r" title="Ngón trỏ phải"><i></i><small>Trỏ</small></span>
        <span class="finger-pill f-mid-r" data-finger="f-mid-r" title="Ngón giữa phải"><i></i><small>Giữa</small></span>
        <span class="finger-pill f-ring-r" data-finger="f-ring-r" title="Ngón áp út phải"><i></i><small>Áp</small></span>
        <span class="finger-pill f-pinky-r" data-finger="f-pinky-r" title="Ngón út phải"><i></i><small>Út</small></span>
      </div>
      <span class="hand-caption">Tay phải</span>
    </div>
  `;
}

function danhDauNgonTayHienTai(fingerCls) {
  document.querySelectorAll("#typingHandsDiagram .finger-pill.is-active-finger").forEach((el) => {
    el.classList.remove("is-active-finger");
  });
  if (!fingerCls) return;
  document.querySelectorAll(`#typingHandsDiagram .finger-pill[data-finger="${fingerCls}"]`).forEach((el) => {
    el.classList.add("is-active-finger");
  });
}

function apDungDoanVanTuChon() {
  const ta = document.getElementById("typingCustomText");
  const clean = (ta ? ta.value : "").replace(/\s+/g, " ").trim();
  if (!clean) {
    const hintEl = document.getElementById("typingHintBanner");
    if (hintEl) {
      hintEl.classList.add("error");
      hintEl.textContent = "Hãy nhập hoặc dán ít nhất 1 câu ngắn vào ô đoạn văn riêng.";
    }
    return;
  }
  TYPING_LESSONS.custom.text = clean.slice(0, 600);
  typingLessonKey = "custom";
  datLaiBaiGo();
}

function apDungMauKyTuTiengViet(base, tone, upper) {
  const forms = VN_TONE_TABLE[base];
  if (!forms) return null;
  const ch = forms[tone] || forms[0];
  return upper ? ch.toUpperCase() : ch;
}

function xuLyBoGoTiengViet(textBefore, keyChar, mode) {
  if (mode !== "telex" && mode !== "vni") return null;
  const m = textBefore.match(/([^\s]+)$/);
  const word = m ? m[1] : "";
  if (!word) return null;
  const prefix = textBefore.slice(0, textBefore.length - word.length);
  const lowerKey = keyChar.toLowerCase();

  // Đ / đ
  if ((mode === "telex" && lowerKey === "d") || (mode === "vni" && lowerKey === "9")) {
    const idxD = Math.max(word.lastIndexOf("d"), word.lastIndexOf("D"));
    if (idxD >= 0 && word.length - idxD <= 3) {
      const ch = word[idxD];
      const repl = ch === "D" ? "Đ" : "đ";
      return `${prefix}${word.slice(0, idxD)}${repl}${word.slice(idxD + 1)}`;
    }
  }

  // Biến đổi nguyên âm có mũ/móc: â, ă, ê, ô, ơ, ư (và cặp uo -> ươ)
  const shapeTargets = mode === "telex"
    ? { a: { a: "â", w: "ă" }, e: { e: "ê" }, o: { o: "ô", w: "ơ" }, u: { w: "ư" } }
    : { 6: { a: "â", e: "ê", o: "ô" }, 7: { o: "ơ", u: "ư" }, 8: { a: "ă" } };

  const isHornShape = (mode === "telex" && lowerKey === "w") || (mode === "vni" && lowerKey === "7");
  if (isHornShape) {
    for (let i = word.length - 1; i >= 1; i -= 1) {
      const prevInfo = CHAR_TO_BASE_AND_TONE[word[i - 1]];
      const curInfo = CHAR_TO_BASE_AND_TONE[word[i]];
      if (prevInfo && curInfo && prevInfo.base === "u" && curInfo.base === "o") {
        const c1 = apDungMauKyTuTiengViet("ư", prevInfo.tone, prevInfo.upper);
        const c2 = apDungMauKyTuTiengViet("ơ", curInfo.tone, curInfo.upper);
        return `${prefix}${word.slice(0, i - 1)}${c1}${c2}${word.slice(i + 1)}`;
      }
    }
  }

  if (mode === "telex" && (lowerKey === "a" || lowerKey === "e" || lowerKey === "o" || lowerKey === "w")) {
    for (let i = word.length - 1; i >= 0; i -= 1) {
      const info = CHAR_TO_BASE_AND_TONE[word[i]];
      if (!info) continue;
      if (shapeTargets[info.base] && shapeTargets[info.base][lowerKey]) {
        const newBase = shapeTargets[info.base][lowerKey];
        const newChar = apDungMauKyTuTiengViet(newBase, info.tone, info.upper);
        return `${prefix}${word.slice(0, i)}${newChar}${word.slice(i + 1)}`;
      }
    }
  }

  if (mode === "vni" && (lowerKey === "6" || lowerKey === "7" || lowerKey === "8")) {
    const mapVni = shapeTargets[lowerKey];
    for (let i = word.length - 1; i >= 0; i -= 1) {
      const info = CHAR_TO_BASE_AND_TONE[word[i]];
      if (info && mapVni[info.base]) {
        const newChar = apDungMauKyTuTiengViet(mapVni[info.base], info.tone, info.upper);
        return `${prefix}${word.slice(0, i)}${newChar}${word.slice(i + 1)}`;
      }
    }
  }

  // Bỏ thanh dấu
  const toneMap = mode === "telex"
    ? { s: 1, f: 2, r: 3, x: 4, j: 5, z: 0 }
    : { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 0: 0 };

  if (Object.prototype.hasOwnProperty.call(toneMap, lowerKey)) {
    const newTone = toneMap[lowerKey];
    const vowelPositions = [];
    for (let i = 0; i < word.length; i += 1) {
      const info = CHAR_TO_BASE_AND_TONE[word[i]];
      if (info) vowelPositions.push({ i, info });
    }
    if (vowelPositions.length === 0) return null;

    // Chọn nguyên âm mang dấu: ưu tiên nguyên âm có mũ/móc đứng sau cùng (VD: ươ -> đặt dấu trên ơ)
    const shapedVowels = vowelPositions.filter((v) => ["â", "ă", "ê", "ô", "ơ", "ư"].includes(v.info.base));
    let targetPos = shapedVowels.length > 0 ? shapedVowels[shapedVowels.length - 1] : null;
    if (!targetPos) {
      if (vowelPositions.length >= 2) {
        const firstIdx = vowelPositions[0].i;
        const firstBase = vowelPositions[0].info.base;
        const nextIdx = vowelPositions[1].i;
        const lastCharAfter = nextIdx < word.length - 1;
        const giOrQu = (firstIdx > 0 && word[firstIdx - 1].toLowerCase() === "q" && firstBase === "u")
          || (firstIdx > 0 && word[firstIdx - 1].toLowerCase() === "g" && firstBase === "i");
        if (giOrQu || lastCharAfter) {
          targetPos = vowelPositions[1];
        } else {
          targetPos = vowelPositions[0];
        }
      } else {
        targetPos = vowelPositions[0];
      }
    }
    const newChar = apDungMauKyTuTiengViet(targetPos.info.base, newTone, targetPos.info.upper);
    return `${prefix}${word.slice(0, targetPos.i)}${newChar}${word.slice(targetPos.i + 1)}`;
  }

  return null;
}

function phanTichPhimCanGo(targetChar, typedSoFarAtPos, mode) {
  if (!targetChar) return { key: "", note: "" };
  const info = CHAR_TO_BASE_AND_TONE[targetChar];
  if (targetChar === "đ" || targetChar === "Đ") {
    if (typedSoFarAtPos && typedSoFarAtPos.toLowerCase() === "d") {
      return {
        key: mode === "vni" ? "9" : "d",
        note: mode === "vni" ? "Đang gõ đ: bấm tiếp phím 9" : "Đang gõ đ: bấm tiếp phím d"
      };
    }
    return {
      key: "d",
      note: mode === "vni" ? "Gõ đ: d + 9" : "Gõ đ: d + d"
    };
  }
  if (!info) {
    return { key: targetChar.toLowerCase(), note: "" };
  }

  const shapeKeyMap = mode === "vni"
    ? { "â": ["a", "6"], "ă": ["a", "8"], "ê": ["e", "6"], "ô": ["o", "6"], "ơ": ["o", "7"], "ư": ["u", "7"] }
    : { "â": ["a", "a"], "ă": ["a", "w"], "ê": ["e", "e"], "ô": ["o", "o"], "ơ": ["o", "w"], "ư": ["u", "w"] };
  const toneKeys = mode === "vni" ? ["", "1", "2", "3", "4", "5"] : ["", "s", "f", "r", "x", "j"];
  const seq = shapeKeyMap[info.base] ? shapeKeyMap[info.base].slice() : [info.base];
  if (info.tone > 0 && mode !== "off") seq.push(toneKeys[info.tone]);

  if (mode === "off") {
    return { key: seq[0], note: `Ký tự tiếp theo: "${targetChar}"` };
  }

  if (typedSoFarAtPos && CHAR_TO_BASE_AND_TONE[typedSoFarAtPos]) {
    const curInfo = CHAR_TO_BASE_AND_TONE[typedSoFarAtPos];
    if (curInfo.base !== info.base && shapeKeyMap[info.base] && shapeKeyMap[info.base][0] === curInfo.base) {
      const k = shapeKeyMap[info.base][1];
      return { key: k, note: `Bấm tiếp phím "${k}" (${seq.join(" + ")})` };
    }
    if (curInfo.base === info.base && curInfo.tone !== info.tone && info.tone > 0) {
      const k = toneKeys[info.tone];
      return { key: k, note: `Bấm dấu "${k}" (${seq.join(" + ")})` };
    }
  }

  return {
    key: seq[0],
    note: seq.length > 1 ? `Gõ "${targetChar}": ${seq.join(" + ")}` : ""
  };
}

function veBanPhimAo() {
  const container = document.getElementById("virtualKeyboard");
  if (!container) return;
  container.innerHTML = KEYBOARD_LAYOUT.map((row) => `
    <div class="vk-row">
      ${row.map((k) => (
        `<div class="vk-key ${k.finger}${k.wide ? " is-wide" : ""}${k.space ? " is-space" : ""}" data-vk-key="${maHoaHTML(k.id)}">${maHoaHTML(k.label)}</div>`
      )).join("")}
    </div>
  `).join("");
}

function capNhatHienThiLuyenGo() {
  const lesson = TYPING_LESSONS[typingLessonKey] || TYPING_LESSONS.home;
  const target = lesson.text;
  const input = document.getElementById("typingInput");
  const targetBox = document.getElementById("typingTargetDisplay");
  const hintEl = document.getElementById("typingHintBanner");
  const typed = input ? input.value : "";

  if (targetBox) {
    const chars = Array.from(target);
    const typedChars = Array.from(typed);
    targetBox.innerHTML = chars.map((ch, idx) => {
      let cls = "t-char";
      if (idx < typedChars.length) {
        cls += typedChars[idx] === ch ? " is-done" : " is-wrong";
      } else if (idx === typedChars.length) {
        cls += " is-current";
      }
      const disp = ch === " " ? "&nbsp;" : maHoaHTML(ch);
      return `<span class="${cls}">${disp}</span>`;
    }).join("");
  }

  const typedChars = Array.from(typed);
  const targetChars = Array.from(target);
  let correctCount = 0;
  typedChars.forEach((ch, i) => {
    if (i < targetChars.length && ch === targetChars[i]) correctCount += 1;
  });

  const elapsedMin = typingStartTime ? Math.max((Date.now() - typingStartTime) / 60000, 1 / 60) : 0;
  const wpm = elapsedMin > 0 && correctCount > 0 ? Math.round((correctCount / 5) / elapsedMin) : 0;
  const accuracy = typingTotalKeystrokes > 0
    ? Math.max(0, Math.round(((typingTotalKeystrokes - typingWrongKeystrokes) / typingTotalKeystrokes) * 100))
    : 100;
  const progress = Math.min(100, Math.round((correctCount / targetChars.length) * 100));

  const wpmEl = document.getElementById("typingWpm");
  const accEl = document.getElementById("typingAccuracy");
  const errEl = document.getElementById("typingErrors");
  const progEl = document.getElementById("typingProgress");
  if (wpmEl) wpmEl.textContent = `${wpm} WPM`;
  if (accEl) accEl.textContent = `${accuracy}%`;
  if (errEl) errEl.textContent = String(typingWrongKeystrokes);
  if (progEl) progEl.textContent = `${progress}%`;

  // Highlight phím tiếp theo trên bàn phím ảo
  document.querySelectorAll("#virtualKeyboard .vk-key.is-next-key").forEach((el) => {
    el.classList.remove("is-next-key");
  });

  if (typed === target) {
    danhDauNgonTayHienTai("");
    let rewardMsg = "";
    if (!typingRewardedCurrentRun) {
      typingRewardedCurrentRun = true;
      if (wpm >= 25 && accuracy >= 90 && typeof window.congThuongBaiThucHanh === "function") {
        const rw = window.congThuongBaiThucHanh(`typing-${typingLessonKey}`, 25, `Hoàn thành bài Gõ 10 ngón (${wpm} WPM, ${accuracy}%)`);
        rewardMsg = rw.awarded ? " · 🎉 Đã cộng +25 XP!" : " · (Bài này đã nhận thưởng XP trước đó)";
      } else if (wpm < 25 || accuracy < 90) {
        rewardMsg = " (Mục tiêu nhận +25 XP: ≥ 25 WPM & chính xác ≥ 90%)";
      }
    }
    if (hintEl) {
      hintEl.classList.remove("error");
      hintEl.textContent = `🎉 Tuyệt vời! Bạn đã hoàn thành bài gõ với tốc độ ${wpm} WPM và độ chính xác ${accuracy}%!${rewardMsg}`;
    }
    return;
  }

  let nextIdx = typedChars.length;
  for (let i = 0; i < typedChars.length && i < targetChars.length; i += 1) {
    if (typedChars[i] !== targetChars[i]) {
      nextIdx = i;
      break;
    }
  }
  const expectedChar = targetChars[nextIdx] || "";
  const currentCharAtPos = typedChars[nextIdx] || "";
  const hintInfo = phanTichPhimCanGo(expectedChar, currentCharAtPos, typingImeMode);
  if (hintInfo.key) {
    document.querySelectorAll("#virtualKeyboard .vk-key").forEach((el) => {
      if (el.dataset.vkKey === hintInfo.key) el.classList.add("is-next-key");
    });
    danhDauNgonTayHienTai(KEY_TO_FINGER[hintInfo.key] || "");
  } else {
    danhDauNgonTayHienTai("");
  }
  if (hintEl) {
    hintEl.classList.remove("error");
    hintEl.textContent = hintInfo.note || (expectedChar === " " ? "Bấm phím Space (Dấu cách)" : `Phím tiếp theo: ${expectedChar}`);
  }
}

function chonBaiLuyenGo(key) {
  typingLessonKey = TYPING_LESSONS[key] ? key : "home";
  const lesson = TYPING_LESSONS[typingLessonKey];
  const customWrap = document.getElementById("typingCustomWrap");
  if (customWrap) customWrap.hidden = typingLessonKey !== "custom";
  const imeSelect = document.getElementById("typingImeSelect");
  typingImeMode = lesson.ime || "off";
  if (imeSelect) imeSelect.value = typingImeMode;
  const guideEl = document.getElementById("typingImeGuide");
  if (guideEl) guideEl.textContent = lesson.guide;
  datLaiBaiGo();
}

function capNhatCheDoBoGo(mode) {
  typingImeMode = mode || "off";
  capNhatHienThiLuyenGo();
}

function datLaiBaiGo() {
  typingStartTime = 0;
  typingTotalKeystrokes = 0;
  typingWrongKeystrokes = 0;
  typingPrevValue = "";
  typingRewardedCurrentRun = false;
  const input = document.getElementById("typingInput");
  if (input) input.value = "";
  capNhatHienThiLuyenGo();
}

function ganSuKienLuyenGo() {
  const input = document.getElementById("typingInput");
  if (!input) return;
  input.addEventListener("input", (event) => {
    let val = input.value;
    if (!typingStartTime && val.length > 0) typingStartTime = Date.now();
    const isSingleInsert = val.length === typingPrevValue.length + 1
      && (!event.inputType || event.inputType === "insertText" || event.inputType === "insertCompositionText")
      && !event.isComposing;

    if (isSingleInsert) {
      typingTotalKeystrokes += 1;
      if (typingImeMode !== "off") {
        const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
        const keyChar = cursor > 0 ? val[cursor - 1] : "";
        if (keyChar && keyChar.length === 1) {
          const before = val.slice(0, cursor - 1);
          const transformed = xuLyBoGoTiengViet(before, keyChar, typingImeMode);
          if (transformed !== null) {
            const after = val.slice(cursor);
            val = transformed + after;
            input.value = val;
            try {
              input.selectionStart = input.selectionEnd = transformed.length;
            } catch (_) {}
          }
        }
      }
    }

    typingPrevValue = val;
    const lesson = TYPING_LESSONS[typingLessonKey] || TYPING_LESSONS.home;
    const typed = Array.from(val);
    const target = Array.from(lesson.text);
    const lastIdx = typed.length - 1;
    if (isSingleInsert && lastIdx >= 0 && lastIdx < target.length && typed[lastIdx] !== target[lastIdx]) {
      const chCur = CHAR_TO_BASE_AND_TONE[typed[lastIdx]];
      const chTarget = CHAR_TO_BASE_AND_TONE[target[lastIdx]];
      const dangGoTiengViet = typingImeMode !== "off"
        && ((chCur && chTarget && chCur.base === chTarget.base)
          || (typed[lastIdx].toLowerCase() === "d" && target[lastIdx].toLowerCase() === "đ")
          || (typed[lastIdx].toLowerCase() === "u" && target[lastIdx] === "ư")
          || (typed[lastIdx].toLowerCase() === "ư" && target[lastIdx] === "ư"));
      if (!dangGoTiengViet) typingWrongKeystrokes += 1;
    }
    capNhatHienThiLuyenGo();
  });
}

veBanPhimAo();
veHinhMinhHoa10Ngon();
ganSuKienLuyenGo();
chonBaiLuyenGo("home");
