"use strict";

/* ==========================================================================
   TRÌNH DIỄN THUẬT TOÁN TÌM KIẾM & SẮP XẾP (TIN HỌC 7)
   Hỗ trợ: Tìm kiếm tuần tự, Tìm kiếm nhị phân, Sắp xếp chọn, Nổi bọt, Chèn
   ========================================================================== */

const algoState = {
  initialized: false,
  steps: [],
  cursor: 0,
  timerId: null
};

function phanTichMangThuatToan() {
  const input = document.getElementById("algoArrayInput");
  const raw = input ? input.value : "24, 9, 41, 15, 33, 7, 52, 18";
  const parts = raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const nums = [];
  for (let i = 0; i < parts.length; i += 1) {
    const n = Number(parts[i]);
    if (!Number.isFinite(n) || !Number.isInteger(n)) {
      return { ok: false, message: "Vui lòng chỉ nhập các số nguyên cách nhau bởi dấu phẩy hoặc khoảng trắng." };
    }
    nums.push(n);
  }
  if (nums.length < 2 || nums.length > 12) {
    return { ok: false, message: "Hãy nhập từ 2 đến 12 số nguyên để quan sát trực quan nhất." };
  }
  return { ok: true, arr: nums };
}

function taoSnapshot(arr, opts) {
  return {
    arr: arr.slice(),
    comparing: (opts && opts.comparing) || [],
    swapping: (opts && opts.swapping) || [],
    sorted: (opts && opts.sorted) || [],
    found: (opts && opts.found) || [],
    dimmed: (opts && opts.dimmed) || [],
    compares: (opts && opts.compares) || 0,
    swaps: (opts && opts.swaps) || 0,
    text: (opts && opts.text) || ""
  };
}

function sinhCacBuocLinearSearch(arr, target) {
  const steps = [];
  let compares = 0;
  steps.push(taoSnapshot(arr, { text: `Bắt đầu Tìm kiếm tuần tự giá trị ${target} từ chỉ số 0.` }));
  for (let i = 0; i < arr.length; i += 1) {
    compares += 1;
    steps.push(taoSnapshot(arr, {
      comparing: [i],
      compares,
      text: `Bước ${compares}: So sánh a[${i}] = ${arr[i]} với giá trị cần tìm ${target}.`
    }));
    if (arr[i] === target) {
      steps.push(taoSnapshot(arr, {
        found: [i],
        compares,
        text: `Tìm thấy ${target} tại chỉ số ${i} (vị trí thứ ${i + 1}) sau ${compares} lần so sánh!`
      }));
      return steps;
    }
  }
  steps.push(taoSnapshot(arr, {
    dimmed: arr.map((_, idx) => idx),
    compares,
    text: `Đã duyệt hết dãy số nhưng không tìm thấy giá trị ${target}.`
  }));
  return steps;
}

function sinhCacBuocBinarySearch(rawArr, target) {
  const arr = rawArr.slice().sort((a, b) => a - b);
  const steps = [];
  let compares = 0;
  steps.push(taoSnapshot(arr, {
    text: `Tìm kiếm nhị phân yêu cầu dãy đã sắp xếp tăng dần: [${arr.join(", ")}]. Bắt đầu tìm ${target}.`
  }));
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const dimmed = [];
    for (let k = 0; k < arr.length; k += 1) {
      if (k < left || k > right) dimmed.push(k);
    }
    compares += 1;
    steps.push(taoSnapshot(arr, {
      comparing: [mid],
      dimmed,
      compares,
      text: `Khoảng xét [${left}..${right}], chọn phần tử giữa mid = ${mid} (a[${mid}] = ${arr[mid]}). So sánh với ${target}.`
    }));
    if (arr[mid] === target) {
      steps.push(taoSnapshot(arr, {
        found: [mid],
        dimmed,
        compares,
        text: `Tìm thấy ${target} tại chỉ số ${mid} sau chỉ ${compares} lần so sánh!`
      }));
      return steps;
    }
    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  steps.push(taoSnapshot(arr, {
    dimmed: arr.map((_, idx) => idx),
    compares,
    text: `Khoảng tìm kiếm rỗng (left > right). Không tìm thấy ${target} trong dãy.`
  }));
  return steps;
}

function sinhCacBuocSelectionSort(rawArr) {
  const arr = rawArr.slice();
  const n = arr.length;
  const steps = [];
  const sorted = [];
  let compares = 0;
  let swaps = 0;
  steps.push(taoSnapshot(arr, { text: "Bắt đầu Sắp xếp chọn (Selection Sort): chọn phần tử nhỏ nhất đưa về đầu." }));
  for (let i = 0; i < n - 1; i += 1) {
    let minIdx = i;
    steps.push(taoSnapshot(arr, {
      comparing: [i],
      sorted: sorted.slice(),
      compares,
      swaps,
      text: `Vòng ${i + 1}: Tạm coi a[${minIdx}] = ${arr[minIdx]} là nhỏ nhất trong đoạn [${i}..${n - 1}].`
    }));
    for (let j = i + 1; j < n; j += 1) {
      compares += 1;
      steps.push(taoSnapshot(arr, {
        comparing: [minIdx, j],
        sorted: sorted.slice(),
        compares,
        swaps,
        text: `So sánh a[${j}] = ${arr[j]} với nhỏ nhất tạm thời a[${minIdx}] = ${arr[minIdx]}.`
      }));
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      const tmp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = tmp;
      swaps += 1;
      steps.push(taoSnapshot(arr, {
        swapping: [i, minIdx],
        sorted: sorted.slice(),
        compares,
        swaps,
        text: `Hoán đổi a[${i}] và a[${minIdx}] để đưa giá trị nhỏ nhất ${arr[i]} về vị trí ${i}.`
      }));
    }
    sorted.push(i);
  }
  sorted.push(n - 1);
  steps.push(taoSnapshot(arr, {
    sorted,
    compares,
    swaps,
    text: `Hoàn tất Sắp xếp chọn! Tổng cộng ${compares} lần so sánh và ${swaps} lần hoán đổi.`
  }));
  return steps;
}

function sinhCacBuocBubbleSort(rawArr) {
  const arr = rawArr.slice();
  const n = arr.length;
  const steps = [];
  const sorted = [];
  let compares = 0;
  let swaps = 0;
  steps.push(taoSnapshot(arr, { text: "Bắt đầu Sắp xếp nổi bọt (Bubble Sort): so sánh từng cặp kề nhau." }));
  for (let i = 0; i < n - 1; i += 1) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j += 1) {
      compares += 1;
      steps.push(taoSnapshot(arr, {
        comparing: [j, j + 1],
        sorted: sorted.slice(),
        compares,
        swaps,
        text: `So sánh cặp kề nhau a[${j}] = ${arr[j]} và a[${j + 1}] = ${arr[j + 1]}.`
      }));
      if (arr[j] > arr[j + 1]) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        swaps += 1;
        swapped = true;
        steps.push(taoSnapshot(arr, {
          swapping: [j, j + 1],
          sorted: sorted.slice(),
          compares,
          swaps,
          text: `Vì ${arr[j + 1]} > ${arr[j]}, hoán đổi vị trí a[${j}] và a[${j + 1}].`
        }));
      }
    }
    sorted.push(n - 1 - i);
    if (!swapped) {
      for (let k = 0; k < n - 1 - i; k += 1) sorted.push(k);
      steps.push(taoSnapshot(arr, {
        sorted: Array.from(new Set(sorted)),
        compares,
        swaps,
        text: `Không có cặp nào đổi chỗ trong lượt này → dãy đã sắp xếp xong sớm!`
      }));
      return steps;
    }
  }
  sorted.push(0);
  steps.push(taoSnapshot(arr, {
    sorted: Array.from(new Set(sorted)),
    compares,
    swaps,
    text: `Hoàn tất Sắp xếp nổi bọt! Đã thực hiện ${compares} lần so sánh và ${swaps} lần hoán đổi.`
  }));
  return steps;
}

function sinhCacBuocInsertionSort(rawArr) {
  const arr = rawArr.slice();
  const n = arr.length;
  const steps = [];
  let compares = 0;
  let swaps = 0;
  steps.push(taoSnapshot(arr, {
    sorted: [0],
    text: "Bắt đầu Sắp xếp chèn (Insertion Sort): coi phần tử đầu a[0] đã có thứ tự."
  }));
  for (let i = 1; i < n; i += 1) {
    const key = arr[i];
    let j = i - 1;
    compares += 1;
    steps.push(taoSnapshot(arr, {
      comparing: [i, j],
      sorted: Array.from({ length: i }, (_, idx) => idx),
      compares,
      swaps,
      text: `Lấy key = a[${i}] (${key}) để chèn vào phần đã sắp xếp bên trái.`
    }));
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      swaps += 1;
      steps.push(taoSnapshot(arr, {
        swapping: [j, j + 1],
        sorted: Array.from({ length: i }, (_, idx) => idx),
        compares,
        swaps,
        text: `Dịch a[${j}] = ${arr[j]} sang phải để nhường chỗ cho ${key}.`
      }));
      j -= 1;
      if (j >= 0) compares += 1;
    }
    arr[j + 1] = key;
    steps.push(taoSnapshot(arr, {
      sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
      compares,
      swaps,
      text: `Chèn key = ${key} vào vị trí a[${j + 1}].`
    }));
  }
  steps.push(taoSnapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    compares,
    swaps,
    text: `Hoàn tất Sắp xếp chèn! Tổng ${compares} lần so sánh và ${swaps} lần dịch chuyển.`
  }));
  return steps;
}

function dungChayTuDongAlgo() {
  if (algoState.timerId) {
    clearInterval(algoState.timerId);
    algoState.timerId = null;
  }
  const btnPlay = document.getElementById("algoBtnPlay");
  if (btnPlay) btnPlay.textContent = "▶️ Chạy tự động";
}

function veBuocThuatToan() {
  const stage = document.getElementById("algoBarsStage");
  const stepStat = document.getElementById("algoStepStat");
  const compareStat = document.getElementById("algoCompareStat");
  const swapStat = document.getElementById("algoSwapStat");
  const explain = document.getElementById("algoExplainText");
  if (!stage || !algoState.steps.length) return;

  const snap = algoState.steps[algoState.cursor];
  const minVal = Math.min(...snap.arr);
  const maxVal = Math.max(...snap.arr);
  const span = Math.max(1, maxVal - minVal);

  stage.innerHTML = "";
  snap.arr.forEach((val, idx) => {
    const col = document.createElement("div");
    col.className = "algo-bar-col";
    if (snap.comparing.includes(idx)) col.classList.add("is-comparing");
    if (snap.swapping.includes(idx)) col.classList.add("is-swapping");
    if (snap.sorted.includes(idx)) col.classList.add("is-sorted");
    if (snap.found.includes(idx)) col.classList.add("is-found");
    if (snap.dimmed.includes(idx)) col.classList.add("is-dimmed");

    const valEl = document.createElement("span");
    valEl.className = "algo-bar-val";
    valEl.textContent = String(val);

    const fillEl = document.createElement("div");
    fillEl.className = "algo-bar-fill";
    const px = 28 + Math.round(((val - minVal) / span) * 140);
    fillEl.style.height = `${px}px`;

    const idxEl = document.createElement("span");
    idxEl.className = "algo-bar-idx";
    idxEl.textContent = `[${idx}]`;

    col.appendChild(valEl);
    col.appendChild(fillEl);
    col.appendChild(idxEl);
    stage.appendChild(col);
  });

  if (stepStat) stepStat.textContent = `Bước: ${algoState.cursor} / ${algoState.steps.length - 1}`;
  if (compareStat) compareStat.textContent = `So sánh: ${snap.compares}`;
  if (swapStat) swapStat.textContent = `Hoán đổi / Gán: ${snap.swaps}`;
  if (explain) explain.textContent = snap.text;
}

function napLaiThuatToan() {
  dungChayTuDongAlgo();
  const parsed = phanTichMangThuatToan();
  const explain = document.getElementById("algoExplainText");
  const select = document.getElementById("algoSelect");
  const targetWrap = document.getElementById("algoTargetWrap");
  const targetInput = document.getElementById("algoTargetInput");
  if (!select) return;

  const algo = select.value;
  if (targetWrap) targetWrap.hidden = algo !== "linear" && algo !== "binary";

  if (!parsed.ok) {
    if (explain) explain.textContent = parsed.message;
    return false;
  }

  const target = targetInput ? parseInt(targetInput.value, 10) : 33;
  const safeTarget = Number.isInteger(target) ? target : parsed.arr[0];

  if (algo === "linear") algoState.steps = sinhCacBuocLinearSearch(parsed.arr, safeTarget);
  else if (algo === "binary") algoState.steps = sinhCacBuocBinarySearch(parsed.arr, safeTarget);
  else if (algo === "selection") algoState.steps = sinhCacBuocSelectionSort(parsed.arr);
  else if (algo === "insertion") algoState.steps = sinhCacBuocInsertionSort(parsed.arr);
  else algoState.steps = sinhCacBuocBubbleSort(parsed.arr);

  algoState.cursor = 0;
  veBuocThuatToan();
  return true;
}

function buocTiepThuatToan() {
  if (!algoState.steps.length) napLaiThuatToan();
  if (algoState.cursor < algoState.steps.length - 1) {
    algoState.cursor += 1;
    veBuocThuatToan();
  } else {
    dungChayTuDongAlgo();
  }
}

function batTatChayTuDongAlgo() {
  if (algoState.timerId) {
    dungChayTuDongAlgo();
    return;
  }
  if (!algoState.steps.length || algoState.cursor >= algoState.steps.length - 1) {
    if (!napLaiThuatToan()) return;
  }
  const speedEl = document.getElementById("algoSpeedSelect");
  const delay = speedEl ? parseInt(speedEl.value, 10) || 550 : 550;
  const btnPlay = document.getElementById("algoBtnPlay");
  if (btnPlay) btnPlay.textContent = "⏸️ Tạm dừng";

  algoState.timerId = setInterval(() => {
    if (algoState.cursor < algoState.steps.length - 1) {
      algoState.cursor += 1;
      veBuocThuatToan();
    } else {
      dungChayTuDongAlgo();
    }
  }, delay);
}

function khoiTaoAlgoUI() {
  if (algoState.initialized) return;
  algoState.initialized = true;

  const select = document.getElementById("algoSelect");
  const arrInput = document.getElementById("algoArrayInput");
  const targetInput = document.getElementById("algoTargetInput");
  const btnPlay = document.getElementById("algoBtnPlay");
  const btnStep = document.getElementById("algoBtnStep");
  const btnRandom = document.getElementById("algoBtnRandom");
  const btnReset = document.getElementById("algoBtnReset");
  const speedSelect = document.getElementById("algoSpeedSelect");

  if (select) select.addEventListener("change", napLaiThuatToan);
  if (arrInput) arrInput.addEventListener("change", napLaiThuatToan);
  if (targetInput) targetInput.addEventListener("change", napLaiThuatToan);
  if (btnReset) btnReset.addEventListener("click", napLaiThuatToan);
  if (btnStep) {
    btnStep.addEventListener("click", () => {
      dungChayTuDongAlgo();
      buocTiepThuatToan();
    });
  }
  if (btnPlay) btnPlay.addEventListener("click", batTatChayTuDongAlgo);
  if (speedSelect) {
    speedSelect.addEventListener("change", () => {
      if (algoState.timerId) {
        dungChayTuDongAlgo();
        batTatChayTuDongAlgo();
      }
    });
  }
  if (btnRandom) {
    btnRandom.addEventListener("click", () => {
      const nums = [];
      for (let i = 0; i < 8; i += 1) {
        nums.push(Math.floor(Math.random() * 88) + 8);
      }
      if (arrInput) arrInput.value = nums.join(", ");
      if (targetInput) targetInput.value = String(nums[Math.floor(Math.random() * nums.length)]);
      napLaiThuatToan();
    });
  }

  napLaiThuatToan();
}

document.addEventListener("DOMContentLoaded", khoiTaoAlgoUI);
