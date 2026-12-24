"use strict";

/* ==========================================================================
   PHÒNG LAB TIN HỌC 3D — 3 MÔ HÌNH TƯƠNG TÁC CHUYÊN SÂU (ADDONS)
   1. Bàn Khám phá Phần cứng PC 3D (Exploded View + 7 linh kiện + 5 câu hỏi)
   2. Mô phỏng Mạng Máy Tính 3D (Router Wi-Fi + cáp LAN + gói tin chạy thực tế)
   3. Bảng Trắng Thông Minh 3D (tự đọc bài mới nhất từ duLieuBaiHoc/cache)
   ========================================================================== */

(function () {
  const PC_PARTS_SPEC = [
    {
      key: "mainboard",
      shortLabel: "Mainboard",
      icon: "🟩",
      name: "Mainboard (Bo mạch chủ ATX)",
      role: "Bảng mạch trung tâm kết nối và truyền tín hiệu điện giữa CPU, RAM, SSD, GPU và nguồn điện.",
      example: "Ví dụ: ASUS Prime B760M, Gigabyte H610M — quyết định loại CPU và số khe RAM gắn được.",
      color: 0x0f766e,
      labelOffsetY: 0.56,
      assembled: [-0.36, 0.14, -0.14],
      exploded: [-1.18, 0.22, -0.82]
    },
    {
      key: "cpu",
      shortLabel: "CPU",
      icon: "🔲",
      name: "CPU (Bộ xử lý trung tâm)",
      role: "“Bộ não” của máy tính: thực hiện phép tính số học, xử lý logic và điều phối mọi hoạt động chương trình.",
      example: "Ví dụ: Intel Core i5 / Core i7, AMD Ryzen 5 — đo tốc độ bằng GHz và số nhân/luồng.",
      color: 0xcbd5e1,
      labelOffsetY: 0.26,
      assembled: [-0.31, 0.30, -0.22],
      exploded: [-0.36, 0.96, -0.12]
    },
    {
      key: "fan",
      shortLabel: "Tản nhiệt",
      icon: "🌀",
      name: "Tản nhiệt CPU (Tower Air Cooler)",
      role: "Hệ thống ống đồng, lá nhôm xếp tầng và quạt 120mm giúp truyền và tản nhiệt nhanh để CPU không quá nóng.",
      example: "Ví dụ: Tản khí tháp 4 ống đồng hoặc tản nhiệt nước AIO giữ CPU ổn định quanh 40–70°C.",
      color: 0x38bdf8,
      labelOffsetY: 0.36,
      assembled: [-0.14, 0.30, -0.22],
      exploded: [0.46, 0.98, 0.10]
    },
    {
      key: "ram",
      shortLabel: "RAM",
      icon: "🟣",
      name: "Thanh RAM (2× DDR5 Dual-Channel)",
      role: "Lưu trữ tạm thời dữ liệu và chương trình đang mở để CPU truy xuất siêu nhanh (mất dữ liệu khi tắt máy).",
      example: "Ví dụ: 2×8GB hoặc 2×16GB DDR5 5600MHz — cắm khe Dual-Channel giúp máy đa nhiệm mượt hơn.",
      color: 0x7c3aed,
      labelOffsetY: 0.30,
      assembled: [-0.26, 0.30, 0.08],
      exploded: [0.18, 0.42, 0.98]
    },
    {
      key: "gpu",
      shortLabel: "GPU",
      icon: "🎮",
      name: "Card đồ họa GPU (RTX Dual-Fan)",
      role: "Chuyên xử lý hình ảnh 3D, video độ phân giải cao, chơi game, dựng phim và tính toán AI.",
      example: "Ví dụ: NVIDIA GeForce RTX 4060 8GB GDDR6, AMD Radeon RX 7600.",
      color: 0x1e293b,
      labelOffsetY: 0.28,
      assembled: [-0.15, 0.04, -0.17],
      exploded: [1.14, 0.12, 0.04]
    },
    {
      key: "ssd",
      shortLabel: "SSD",
      icon: "💾",
      name: "Ổ cứng SSD (NVMe M.2 & SATA 2.5\")",
      role: "Lưu giữ hệ điều hành, phần mềm và tệp cá nhân lâu dài ngay cả khi đã tắt nguồn máy tính.",
      example: "Ví dụ: SSD NVMe PCIe 1TB (5500 MB/s) giúp mở Windows và ứng dụng chỉ trong 8–12 giây.",
      color: 0x0284c7,
      labelOffsetY: 0.28,
      assembled: [-0.31, -0.14, 0.38],
      exploded: [0.96, -0.46, 0.72]
    },
    {
      key: "psu",
      shortLabel: "Nguồn PSU",
      icon: "⚡",
      name: "Bộ nguồn PSU (650W 80+ Gold)",
      role: "Chuyển đổi điện xoay chiều từ ổ cắm (220V) sang điện một chiều an toàn (12V, 5V, 3.3V) cấp cho toàn bộ máy.",
      example: "Ví dụ: Nguồn 650W chuẩn 80 Plus Gold có dây cáp bọc lưới giúp máy chạy ổn định, bền bỉ.",
      color: 0x334155,
      labelOffsetY: 0.28,
      assembled: [-0.10, -0.56, -0.34],
      exploded: [-0.62, -0.72, 0.56]
    }
  ];

  const PC_QUIZ_QUESTIONS = [
    {
      q: "Linh kiện nào được ví như “bộ não” xử lý mọi lệnh của máy tính?",
      opts: ["CPU", "Ổ cứng SSD", "Nguồn PSU", "Quạt tản nhiệt"],
      ans: 0,
      note: "CPU (Central Processing Unit) thực hiện tính toán và điều phối toàn bộ chương trình."
    },
    {
      q: "Khi mất điện đột ngột, dữ liệu đang lưu ở đâu sẽ bị mất hết?",
      opts: ["Ổ cứng SSD", "Thanh RAM", "Mainboard", "Nguồn PSU"],
      ans: 1,
      note: "RAM là bộ nhớ khả biến (tạm thời), chỉ giữ dữ liệu khi máy tính còn nguồn điện."
    },
    {
      q: "Bạn cần máy lưu nhiều video, tài liệu lâu dài và khởi động Windows nhanh. Nên chọn nâng cấp linh kiện nào?",
      opts: ["Quạt tản nhiệt", "Nguồn PSU", "Ổ cứng SSD", "Vỏ thùng máy"],
      ans: 2,
      note: "Ổ cứng SSD lưu trữ dữ liệu lâu dài với tốc độ đọc/ghi rất nhanh."
    },
    {
      q: "Linh kiện nào giúp chuyển điện áp 220V từ ổ cắm thành điện một chiều cấp cho máy tính?",
      opts: ["Card đồ họa GPU", "Mainboard", "Thanh RAM", "Nguồn PSU"],
      ans: 3,
      note: "Bộ nguồn (PSU) chuyển đổi và ổn định dòng điện an toàn cho từng linh kiện bên trong."
    },
    {
      q: "Để học thiết kế đồ họa 3D, dựng video mượt và không bị nóng CPU khi chạy nặng, cặp linh kiện nào đóng vai trò quan trọng nhất?",
      opts: ["GPU và Quạt tản nhiệt", "SSD và Dây mạng", "Bàn phím và Chuột", "Chuột và Loa"],
      ans: 0,
      note: "GPU tăng tốc xử lý hình ảnh/3D, còn quạt tản nhiệt giữ máy mát ổn định."
    }
  ];

  const ADDON_SPECS = [
    {
      key: "pc_case",
      kind: "pc_case",
      zone: "hardware",
      zoneLabel: "🔧 Phần cứng PC 3D",
      title: "🔧 Thùng máy PC kính 3D (Tách 7 linh kiện)",
      shortTitle: "🔧 Khám phá Phần cứng PC",
      interactAt: [0, 1.8],
      radius: 2.65
    },
    {
      key: "router_3d",
      kind: "router_3d",
      zone: "network",
      zoneLabel: "🌐 Mạng Máy Tính 3D",
      title: "🌐 Router Wi-Fi 3D & Gói tin LAN",
      shortTitle: "🌐 Router & Mô phỏng Mạng",
      interactAt: [9.2, -8.3],
      radius: 2.4
    },
    {
      key: "smart_board",
      kind: "smart_board",
      zone: "board",
      zoneLabel: "🖥️ Bảng Thông Minh",
      title: "🖥️ Bảng Trắng Thông Minh Thầy Điền",
      shortTitle: "🖥️ Bảng Thông Minh (Bài mới)",
      interactAt: [0, -8.3],
      radius: 2.8
    }
  ];

  const ADDON_COLLIDERS = [
    { minX: -1.35, maxX: 1.35, minZ: 0.8, maxZ: 2.8 } // Đảo bàn PC kính 3D trung tâm (Mid-Tower 1.45×)
  ];

  const state = {
    lab: null,
    built: false,
    pcGroup: null,
    pcCaseRoot: null,
    pcExploded: false,
    pcInspectActive: false,
    pcSelectedPart: null,
    pcHoveredPart: null,
    pcParts: [], // { spec, mesh, mats[], origEmissive[], labelSprite }
    pcGlassMats: [],
    pcSidePanelGroup: null,
    pcCableGroup: null,
    pcCableMats: [],
    pcStudioLights: [],
    savedControlsLimits: null,
    pcFanRotor: null,
    pcCaseFans: [], // { rotor, axis, speed }
    pcGpuFans: [],
    pcPsuFan: null,
    pcBadgeSprite: null,
    pcBadgeBaseY: 2.95,
    routerGroup: null,
    routerLeds: [],
    routerBadgeSprite: null,
    routerBadgeBaseY: 3.72,
    networkCables: [], // { pts[], mat, color }
    packets: [],       // { mesh, pts[], segLengths[], totalLen, prog, speed, isBurst, reverse }
    packetGroup: null,
    packetSpawnTimer: 0,
    smartBoardObj: null, // { canvas, tex }
    smartBoardBadgeSprite: null,
    smartBoardBadgeBaseY: 4.98,
    lastBoardDark: null,
    lastBoardTitle: "",
    latestLesson: null,
    quizIdx: 0,
    quizScore: 0,
    quizAnswered: false,
    domReady: false
  };

  function getAddonSpecs() {
    return ADDON_SPECS.slice();
  }

  function getColliders() {
    return ADDON_COLLIDERS.slice();
  }

  function readLatestLessonInfo() {
    const fallback = {
      title: "Chào mừng đến Phòng Lab Tin học 3D — Thầy Điền",
      subtitle: "Chọn thiết bị 3D hoặc bấm vào bảng để ôn tập & làm bài",
      id: "",
      grade: "",
      isGradeMatch: false,
      isFallback: true
    };
    const preferredGrade = typeof window.docKhoiLopHocSinh === "function" ? window.docKhoiLopHocSinh() : "";

    const extractFromRows = (rows) => {
      if (!Array.isArray(rows) || !rows.length) return null;
      const published = rows.filter((r) => {
        if (!Array.isArray(r)) return false;
        const status = String(r[14] || "published").trim().toLowerCase();
        return status !== "hidden" && String(r[1] || "").trim().length > 0;
      });
      if (!published.length) return null;
      let chosen = null;
      let isGradeMatch = false;
      if (preferredGrade) {
        const gradeMatches = published.filter((r) => String(r[10] || "").trim() === preferredGrade);
        if (gradeMatches.length) {
          chosen = gradeMatches[gradeMatches.length - 1];
          isGradeMatch = true;
        }
      }
      if (!chosen) chosen = published[published.length - 1];
      const gradeVal = String(chosen[10] || "").trim();
      return {
        title: String(chosen[1] || "").trim(),
        subtitle: gradeVal ? `Lớp ${gradeVal} · ${String(chosen[5] || "Tin học").trim()}` : String(chosen[5] || "Bài ôn tập mới nhất").trim(),
        id: String(chosen[0] || "").trim(),
        grade: gradeVal,
        isGradeMatch,
        isFallback: false
      };
    };

    if (Array.isArray(window.duLieuBaiHoc) && window.duLieuBaiHoc.length) {
      const found = extractFromRows(window.duLieuBaiHoc);
      if (found) return found;
    }

    const cacheSources = [
      { store: window.localStorage, key: "hocTapStudentLessonsSWR_v1" },
      { store: window.sessionStorage, key: "hocTapStudentLessonsCacheV28" },
      { store: window.localStorage, key: "hocTapStudentLessonsCacheV28" }
    ];
    for (let i = 0; i < cacheSources.length; i += 1) {
      try {
        const raw = cacheSources[i].store?.getItem(cacheSources[i].key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const rows = Array.isArray(parsed)
          ? parsed
          : (Array.isArray(parsed?.lessons)
            ? parsed.lessons
            : (Array.isArray(parsed?.data) ? parsed.data : (Array.isArray(parsed?.rows) ? parsed.rows : [])));
        const found = extractFromRows(rows);
        if (found) return found;
      } catch (_) {}
    }
    return fallback;
  }

  function createSpriteBadge(THREE, emoji, borderHex) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 128, 128);
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.beginPath();
      ctx.arc(64, 68, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(64, 68, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "44px 'Segoe UI Emoji', 'Apple Color Emoji', 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0f172a";
      ctx.fillText(emoji, 64, 70);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(0.76, 0.76, 1);
    sp.renderOrder = 7;
    return sp;
  }

  function polylinePoint(THREE, pts, segLengths, totalLen, prog) {
    const targetDist = Math.max(0, Math.min(1, prog)) * totalLen;
    let acc = 0;
    for (let i = 0; i < segLengths.length; i += 1) {
      const len = segLengths[i];
      if (acc + len >= targetDist || i === segLengths.length - 1) {
        const localT = len > 0 ? (targetDist - acc) / len : 0;
        const a = pts[i];
        const b = pts[i + 1];
        return new THREE.Vector3(
          a[0] + (b[0] - a[0]) * localT,
          a[1] + (b[1] - a[1]) * localT,
          a[2] + (b[2] - a[2]) * localT
        );
      }
      acc += len;
    }
    const last = pts[pts.length - 1];
    return new THREE.Vector3(last[0], last[1], last[2]);
  }

  function buildCableRoute(THREE, rawPts, colorHex) {
    const grp = new THREE.Group();
    const isDark = document.body.classList.contains("dark-mode");
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: isDark ? 0.9 : 0.25,
      roughness: 0.35
    });
    const segLengths = [];
    let totalLen = 0;
    for (let i = 0; i < rawPts.length - 1; i += 1) {
      const a = new THREE.Vector3(rawPts[i][0], rawPts[i][1], rawPts[i][2]);
      const b = new THREE.Vector3(rawPts[i + 1][0], rawPts[i + 1][1], rawPts[i + 1][2]);
      const len = a.distanceTo(b);
      segLengths.push(len);
      totalLen += len;
      if (len < 0.001) continue;
      const geo = new THREE.CylinderGeometry(0.026, 0.026, len, 6);
      const seg = new THREE.Mesh(geo, mat);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(b, a).normalize();
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      grp.add(seg);
    }
    return { group: grp, pts: rawPts, segLengths, totalLen, mat, colorHex };
  }

  /* --- Bộ tạo Texture sắc nét 512–1024px cho phần cứng PC thật --- */
  function createHiResTex(THREE, w, h, drawFn, aniso) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.max(1, aniso || 4);
    tex.needsUpdate = true;
    return tex;
  }

  function makeMeshFilterTexture(THREE, w, h, aniso) {
    return createHiResTex(THREE, w, h, (ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = "rgba(17, 24, 39, 0.88)";
      ctx.fillRect(0, 0, cw, ch);
      // Lỗ tổ ong lục giác xuyên thấu để nhìn thấy 3 quạt ARGB bên trong
      ctx.globalCompositeOperation = "destination-out";
      const r = 9;
      const dx = r * 1.75;
      const dy = r * 1.52;
      for (let row = 0; row * dy < ch + r * 2; row += 1) {
        const offsetX = row % 2 === 0 ? 0 : dx / 2;
        for (let col = -1; col * dx < cw + r * 2; col += 1) {
          const cx = col * dx + offsetX;
          const cy = row * dy;
          ctx.beginPath();
          for (let s = 0; s < 6; s += 1) {
            const ang = (Math.PI / 3) * s + Math.PI / 6;
            const px = cx + Math.cos(ang) * (r * 0.72);
            const py = cy + Math.sin(ang) * (r * 0.72);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(71, 85, 105, 0.65)";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, cw - 4, ch - 4);
    }, aniso);
  }

  function makeMotherboardTexture(THREE, aniso) {
    return createHiResTex(THREE, 1024, 1024, (ctx, w, h) => {
      // Nền PCB đen-xanh đậm
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#0b1922");
      bg.addColorStop(0.5, "#0d222b");
      bg.addColorStop(1, "#09151d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Lưới họa tiết mạch in kỹ thuật chìm
      ctx.strokeStyle = "rgba(14, 165, 233, 0.12)";
      ctx.lineWidth = 2;
      for (let i = 0; i < w; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }

      // Đường mạch đồng (copper traces) chạy giữa CPU -> RAM -> PCIe -> Chipset
      const traceCols = ["rgba(217, 119, 6, 0.55)", "rgba(245, 158, 11, 0.35)", "rgba(56, 189, 248, 0.25)"];
      for (let i = 0; i < 42; i += 1) {
        ctx.strokeStyle = traceCols[i % traceCols.length];
        ctx.lineWidth = i % 5 === 0 ? 3.5 : 2;
        const y0 = 140 + i * 18;
        ctx.beginPath();
        ctx.moveTo(120 + (i % 6) * 20, y0);
        ctx.lineTo(420 + (i % 8) * 18, y0);
        ctx.lineTo(480 + (i % 8) * 18, y0 + (i % 2 === 0 ? 46 : -46));
        ctx.lineTo(860 - (i % 4) * 30, y0 + (i % 2 === 0 ? 46 : -46));
        ctx.stroke();
      }
      // Bus dọc từ CPU xuống PCIe & M.2
      for (let j = 0; j < 18; j += 1) {
        ctx.strokeStyle = "rgba(217, 119, 6, 0.42)";
        ctx.lineWidth = 2.2;
        const x = 250 + j * 14;
        ctx.beginPath();
        ctx.moveTo(x, 220);
        ctx.lineTo(x, 580);
        ctx.lineTo(x + 40, 620);
        ctx.lineTo(x + 40, 880);
        ctx.stroke();
      }

      // Chấm via mạ đồng nhỏ
      ctx.fillStyle = "#f59e0b";
      for (let i = 0; i < 60; i += 1) {
        const vx = 80 + ((i * 173) % 860);
        const vy = 80 + ((i * 227) % 860);
        ctx.beginPath();
        ctx.arc(vx, vy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 9 lỗ ốc bắt standoff mạ đồng ATX
      const holes = [
        [52, 52], [512, 52], [968, 52],
        [52, 512], [512, 512], [968, 512],
        [52, 968], [512, 968], [968, 968]
      ];
      holes.forEach(([hx, hy]) => {
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.arc(hx, hy, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#020617";
        ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hx, hy, 22, 0, Math.PI * 2); ctx.stroke();
      });

      // Vùng silkscreen & ký hiệu kỹ thuật
      ctx.strokeStyle = "rgba(226, 232, 240, 0.5)";
      ctx.lineWidth = 3;
      ctx.strokeRect(210, 145, 290, 290); // CPU socket outline
      ctx.strokeRect(560, 115, 230, 355); // RAM zone
      ctx.strokeRect(110, 560, 520, 90);  // PCIe x16
      ctx.strokeRect(110, 720, 420, 80);  // M.2 SSD zone

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "800 34px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("ATX MOTHERBOARD", 120, 912);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 22px 'JetBrains Mono', monospace";
      ctx.fillText("DDR5 · PCIe 5.0 · NVMe M.2", 120, 948);

      ctx.fillStyle = "rgba(248, 250, 252, 0.78)";
      ctx.font = "700 18px 'JetBrains Mono', monospace";
      ctx.fillText("LGA SOCKET", 290, 134);
      ctx.fillText("DIMM A1 A2 B1 B2", 575, 104);
      ctx.fillText("PCIEX16_1 ARMOR", 120, 548);
      ctx.fillText("M.2_1 GEN4 x4", 120, 708);
      ctx.fillText("24-PIN ATX", 830, 360);
      ctx.fillText("8-PIN CPU", 90, 96);
    }, aniso);
  }

  function makeRearIoTexture(THREE, aniso) {
    return createHiResTex(THREE, 256, 512, (ctx, w, h) => {
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);

      // 2 cổng USB đen + 4 cổng USB 3.0 xanh dương
      const drawUsb = (x, y, col) => {
        ctx.fillStyle = "#0f172a"; ctx.fillRect(x, y, 42, 68);
        ctx.fillStyle = col; ctx.fillRect(x + 8, y + 8, 12, 52);
        ctx.fillStyle = "#e2e8f0"; ctx.fillRect(x + 24, y + 10, 8, 48);
      };
      drawUsb(46, 36, "#1e293b");
      drawUsb(110, 36, "#1e293b");
      drawUsb(46, 128, "#2563eb");
      drawUsb(110, 128, "#2563eb");
      drawUsb(46, 212, "#2563eb");
      drawUsb(110, 212, "#2563eb");

      // HDMI & DisplayPort
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(172, 128, 46, 86);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.strokeRect(176, 132, 38, 78);

      // Cổng mạng RJ45 LAN
      ctx.fillStyle = "#334155";
      ctx.fillRect(46, 304, 88, 78);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(58, 316, 64, 54);
      ctx.fillStyle = "#22c55e"; ctx.fillRect(54, 308, 12, 8);
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(114, 308, 12, 8);

      // 3 jack Audio 3.5mm (xanh dương, xanh lá, hồng)
      const jacks = ["#38bdf8", "#22c55e", "#f43f5e"];
      jacks.forEach((jc, idx) => {
        const jy = 428;
        const jx = 58 + idx * 66;
        ctx.fillStyle = jc;
        ctx.beginPath(); ctx.arc(jx, jy, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(jx, jy, 10, 0, Math.PI * 2); ctx.fill();
      });
    }, aniso);
  }

  function makeCpuTopTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 512, (ctx, w, h) => {
      // Bề mặt nhôm phay xước IHS bạc
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#e2e8f0");
      g.addColorStop(0.5, "#cbd5e1");
      g.addColorStop(1, "#94a3b8");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      for (let y = 0; y < h; y += 6) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 10;
      ctx.strokeRect(18, 18, w - 36, h - 36);

      // Mũi tên tam giác vàng định vị góc Pin-1
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.moveTo(46, 464);
      ctx.lineTo(106, 464);
      ctx.lineTo(46, 404);
      ctx.closePath();
      ctx.fill();

      // Chữ khắc laser sắc nét
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.font = "900 46px 'JetBrains Mono', monospace";
      ctx.fillText("CORE", w / 2, 185);
      ctx.font = "800 38px 'JetBrains Mono', monospace";
      ctx.fillText("PROCESSOR", w / 2, 238);
      ctx.fillStyle = "#1e293b";
      ctx.font = "700 30px 'JetBrains Mono', monospace";
      ctx.fillText("8-Core · 4.2GHz", w / 2, 310);
      ctx.fillStyle = "#334155";
      ctx.font = "600 22px 'JetBrains Mono', monospace";
      ctx.fillText("L3 CACHE 24MB · LGA", w / 2, 360);
    }, aniso);
  }

  function makeCpuBottomTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#0f5132";
      ctx.fillRect(0, 0, w, h);
      // Lưới chân tiếp xúc mạ vàng LGA
      const pad = 42;
      const step = 22;
      for (let y = pad; y <= h - pad; y += step) {
        for (let x = pad; x <= w - pad; x += step) {
          // Chừa khoang tụ điện ở chính giữa
          if (x > 190 && x < 322 && y > 190 && y < 322) continue;
          ctx.fillStyle = "#eab308";
          ctx.beginPath();
          ctx.arc(x, y, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(x - 1.5, y - 1.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Cụm tụ SMD ở tâm
      ctx.fillStyle = "#334155";
      ctx.fillRect(204, 204, 104, 104);
      ctx.fillStyle = "#d97706";
      for (let i = 0; i < 4; i += 1) {
        for (let j = 0; j < 4; j += 1) {
          ctx.fillRect(216 + j * 22, 216 + i * 22, 12, 14);
        }
      }
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 8;
      ctx.strokeRect(14, 14, w - 28, h - 28);
    }, aniso);
  }

  function makeRamLabelTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 256, (ctx, w, h) => {
      // Vỏ nhôm titan tối + đường cắt thể thao
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#1e293b");
      g.addColorStop(0.5, "#334155");
      g.addColorStop(1, "#0f172a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(124, 58, 237, 0.35)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(140, 0);
      ctx.lineTo(205, 0);
      ctx.lineTo(65, h);
      ctx.closePath();
      ctx.fill();

      // Tem kỹ thuật DDR5 trắng sắc nét
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(156, 56, 326, 122);
      ctx.strokeStyle = "#7c3aed";
      ctx.lineWidth = 5;
      ctx.strokeRect(156, 56, 326, 122);

      ctx.fillStyle = "#0f172a";
      ctx.font = "900 40px 'JetBrains Mono', monospace";
      ctx.fillText("DDR5 · 16GB", 178, 108);
      ctx.fillStyle = "#6d28d9";
      ctx.font = "800 32px 'JetBrains Mono', monospace";
      ctx.fillText("5600MHz · DUAL", 178, 152);
    }, aniso);
  }

  function makeGpuSideTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 128, (ctx, w, h) => {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(0.6, "#818cf8");
      grad.addColorStop(1, "#a855f7");
      ctx.fillStyle = grad;
      ctx.fillRect(16, 12, w - 32, 14);
      ctx.fillRect(16, h - 24, w - 32, 10);

      ctx.fillStyle = "#e0f2fe";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 46px 'JetBrains Mono', monospace";
      ctx.fillText("GPU · 8GB GDDR6", w / 2, h / 2 + 2);
    }, aniso);
  }

  function makeGpuBackplateTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      // Các rãnh thoát nhiệt chéo
      ctx.fillStyle = "#020617";
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.moveTo(310 + i * 28, 34);
        ctx.lineTo(328 + i * 28, 34);
        ctx.lineTo(298 + i * 28, 222);
        ctx.lineTo(280 + i * 28, 222);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(28, 64); ctx.lineTo(240, 64); ctx.lineTo(260, 88);
      ctx.stroke();

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "900 34px 'JetBrains Mono', monospace";
      ctx.fillText("RTX SERIES", 32, 128);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 22px 'JetBrains Mono', monospace";
      ctx.fillText("DUAL-FAN EDITION", 32, 168);
    }, aniso);
  }

  function makeGpuBracketTexture(THREE, aniso) {
    return createHiResTex(THREE, 256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 0, w, h);
      // 3 DisplayPort + 1 HDMI
      for (let i = 0; i < 4; i += 1) {
        const px = 20 + i * 56;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(px, 38, 42, 22);
        ctx.strokeStyle = i === 3 ? "#f59e0b" : "#38bdf8";
        ctx.lineWidth = 3;
        ctx.strokeRect(px, 38, 42, 22);
        ctx.fillStyle = "#1e293b";
        ctx.font = "700 16px monospace";
        ctx.fillText(i === 3 ? "HDMI" : "DP", px + 8, 86);
      }
    }, aniso);
  }

  function makeSsdLabelTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 360, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#0c4a6e");
      g.addColorStop(0.55, "#0284c7");
      g.addColorStop(1, "#1e293b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 2);

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(28, 32, w - 56, h - 64);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(28, 32, w - 56, 72);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 36px 'JetBrains Mono', monospace";
      ctx.fillText("SSD NVMe / SATA", 50, 82);

      ctx.fillStyle = "#0f172a";
      ctx.font = "900 64px 'JetBrains Mono', monospace";
      ctx.fillText("1TB", 50, 192);
      ctx.fillStyle = "#0369a1";
      ctx.font = "800 30px 'JetBrains Mono', monospace";
      ctx.fillText("READ: 5500 MB/s", 50, 246);
      ctx.fillStyle = "#475569";
      ctx.font = "700 22px 'JetBrains Mono', monospace";
      ctx.fillText("SOLID STATE DRIVE · 3D NAND", 50, 294);
    }, aniso);
  }

  function makePsuLabelTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#111827";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      // Huy hiệu 80+ GOLD
      ctx.fillStyle = "#facc15";
      ctx.fillRect(30, 34, 152, 188);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.font = "900 54px 'JetBrains Mono', monospace";
      ctx.fillText("80+", 106, 108);
      ctx.font = "900 34px 'JetBrains Mono', monospace";
      ctx.fillText("GOLD", 106, 156);
      ctx.font = "700 18px sans-serif";
      ctx.fillText("CERTIFIED", 106, 196);

      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 72px 'JetBrains Mono', monospace";
      ctx.fillText("650W", 210, 114);
      ctx.fillStyle = "#fde047";
      ctx.font = "700 24px 'JetBrains Mono', monospace";
      ctx.fillText("CONTINUOUS POWER", 210, 156);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 20px 'JetBrains Mono', monospace";
      ctx.fillText("ACTIVE PFC · 120mm FAN", 210, 194);
    }, aniso);
  }

  function makePsuRearTexture(THREE, aniso) {
    return createHiResTex(THREE, 512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, w, h);
      // Lưới tổ ong bên trái
      ctx.fillStyle = "#020617";
      for (let r = 0; r < 8; r += 1) {
        for (let c = 0; c < 10; c += 1) {
          ctx.beginPath();
          ctx.arc(38 + c * 24 + (r % 2) * 12, 34 + r * 26, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Ổ cắm AC 3 chấu C14
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(320, 82, 92, 72);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 4;
      ctx.strokeRect(320, 82, 92, 72);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(340, 108, 12, 28);
      ctx.fillRect(380, 108, 12, 28);
      ctx.fillRect(360, 94, 12, 24);
      // Công tắc nguồn đỏ I/O
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(430, 86, 48, 66);
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(454, 98); ctx.lineTo(454, 114); ctx.stroke();
      ctx.beginPath(); ctx.arc(454, 134, 8, 0, Math.PI * 2); ctx.stroke();
    }, aniso);
  }

  function makePartPillLabel(THREE, text, borderHex, aniso) {
    const tex = createHiResTex(THREE, 256, 80, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const pad = 8;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 28);
      } else {
        ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
      }
      ctx.fill();
      ctx.strokeStyle = borderHex || "#38bdf8";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 30px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2 + 2);
    }, aniso);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(0.68, 0.21, 1);
    sp.renderOrder = 12;
    sp.visible = false;
    return sp;
  }

  function makeAerodynamicFan(THREE, radius, bladeColor, glowHex, bladeCount, axis) {
    const fanGrp = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.3 });
    const outer = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.13, 10, 28), frameMat);
    if (axis === "x") outer.rotation.y = Math.PI / 2;
    else if (axis === "y") outer.rotation.x = Math.PI / 2;
    fanGrp.add(outer);

    if (glowHex) {
      const ledRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.94, radius * 0.045, 8, 28),
        new THREE.MeshStandardMaterial({ color: glowHex, emissive: glowHex, emissiveIntensity: 1.0 })
      );
      if (axis === "x") ledRing.rotation.y = Math.PI / 2;
      else if (axis === "y") ledRing.rotation.x = Math.PI / 2;
      fanGrp.add(ledRing);
    }

    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, radius * 0.22, 16),
      new THREE.MeshStandardMaterial({ color: bladeColor, roughness: 0.3, metalness: 0.35 })
    );
    if (axis === "x") hub.rotation.z = Math.PI / 2;
    else if (axis === "z") hub.rotation.x = Math.PI / 2;
    rotor.add(hub);

    const bMat = new THREE.MeshStandardMaterial({
      color: bladeColor,
      emissive: glowHex || 0x000000,
      emissiveIntensity: glowHex ? 0.24 : 0,
      roughness: 0.35,
      metalness: 0.2
    });
    const bLen = radius * 0.64;
    const bWid = radius * 0.28;
    for (let i = 0; i < bladeCount; i += 1) {
      const ang = (i * Math.PI * 2) / bladeCount;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(axis === "x" ? radius * 0.06 : bWid, axis === "y" ? radius * 0.06 : bLen, axis === "z" ? radius * 0.06 : bWid), bMat);
      const rOff = radius * 0.54;
      if (axis === "x") {
        blade.position.set(0, Math.cos(ang) * rOff, Math.sin(ang) * rOff);
        blade.rotation.set(ang, 0.38, 0);
      } else if (axis === "z") {
        blade.position.set(Math.cos(ang) * rOff, Math.sin(ang) * rOff, 0);
        blade.rotation.set(0.38, 0, ang);
      } else {
        blade.position.set(Math.cos(ang) * rOff, 0, Math.sin(ang) * rOff);
        blade.rotation.set(0.35, ang, 0);
      }
      rotor.add(blade);
    }
    fanGrp.add(rotor);
    return { group: fanGrp, rotor };
  }

  function buildPcHardwareStation(THREE) {
    const spec = ADDON_SPECS[0];
    const g = new THREE.Group();
    g.position.set(0, 0, 1.8);
    g.rotation.y = -0.64;

    const renderer = state.lab && state.lab.renderer;
    const maxAniso = renderer && renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 4;
    const aniso = Math.min(8, maxAniso || 4);

    // Bục đảo tròn trung tâm sang trọng bên dưới bàn kính PC 3D
    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(1.56, 1.66, 0.14, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 })
    );
    dais.position.y = 0.07;
    dais.receiveShadow = true;
    dais.castShadow = true;
    g.add(dais);

    const daisRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.03, 10, 52),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
    );
    daisRing.rotation.x = Math.PI / 2;
    daisRing.position.y = 0.14;
    g.add(daisRing);

    // Bàn trưng bày phần cứng mở rộng cho thùng máy Mid-Tower ATX 1.45×
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.08, 0.1, 1.56),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.12 })
    );
    deskTop.position.y = 0.86;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    g.add(deskTop);

    const accentTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.035, 1.58),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
    );
    accentTrim.position.y = 0.83;
    g.add(accentTrim);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.42 });
    [[-0.9, -0.64], [0.9, -0.64], [-0.9, 0.64], [0.9, 0.64]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.86, 0.1), legMat);
      leg.position.set(lx, 0.43, lz);
      leg.castShadow = true;
      g.add(leg);
    });

    // Thùng máy Mid-Tower ATX chân thực (~1.45× cũ: 0.92 × 1.48 × 1.32)
    const cw = 0.92;
    const ch = 1.48;
    const cd = 1.32;
    const caseRoot = new THREE.Group();
    caseRoot.position.set(0, 0.91 + 0.055 + ch / 2, 0);
    g.add(caseRoot);
    state.pcCaseRoot = caseRoot;

    // 2 đèn Studio soi cận cảnh (chỉ bật khi ở Inspect Mode)
    const studioKey = new THREE.PointLight(0xfff7ed, 2.2, 8.5);
    studioKey.position.set(2.4, 2.6, 2.2);
    studioKey.visible = false;
    g.add(studioKey);
    const studioRim = new THREE.PointLight(0x7dd3fc, 1.8, 8.5);
    studioRim.position.set(-2.2, 2.2, -2.0);
    studioRim.visible = false;
    g.add(studioRim);
    state.pcStudioLights = [studioKey, studioRim];

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.45 });
    const innerTrayMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.4 });
    const metalSilverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.84 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.22, metalness: 0.88 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9 });

    // 4 chân cao su chống rung dưới đáy case
    const footMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.05 });
    [[-0.36, -0.52], [0.36, -0.52], [-0.36, 0.52], [0.36, 0.52]].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.06, 16), footMat);
      foot.position.set(fx, -ch / 2 - 0.028, fz);
      foot.castShadow = true;
      caseRoot.add(foot);
    });

    // Đáy, nóc & vách khay Mainboard (-X) + mặt sau (-Z)
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.04, cd), steelMat);
    basePlate.position.y = -ch / 2 + 0.02;
    basePlate.castShadow = true;
    caseRoot.add(basePlate);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.045, cd), steelMat);
    topPlate.position.y = ch / 2 - 0.022;
    topPlate.castShadow = true;
    caseRoot.add(topPlate);

    const trayWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, ch, cd), steelMat);
    trayWall.position.set(-cw / 2 + 0.02, 0, 0);
    trayWall.castShadow = true;
    trayWall.receiveShadow = true;
    caseRoot.add(trayWall);

    // Thanh gờ đi dây bên cạnh Mainboard
    const cableBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.88, 0.09), innerTrayMat);
    cableBar.position.set(-cw / 2 + 0.06, 0.14, 0.25);
    caseRoot.add(cableBar);

    // Vách sau thép (-Z) + quạt hút ra 120mm phía sau
    const rearWallTop = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.42, 0.035), steelMat);
    rearWallTop.position.set(0, ch / 2 - 0.21, -cd / 2 + 0.018);
    caseRoot.add(rearWallTop);
    const rearWallSide = new THREE.Mesh(new THREE.BoxGeometry(0.32, ch, 0.035), steelMat);
    rearWallSide.position.set(cw / 2 - 0.16, 0, -cd / 2 + 0.018);
    caseRoot.add(rearWallSide);
    const rearFan = makeAerodynamicFan(THREE, 0.18, 0x334155, 0x38bdf8, 9, "z");
    rearFan.group.position.set(-0.08, 0.42, -cd / 2 + 0.055);
    caseRoot.add(rearFan.group);

    // Nóc case: lưới lọc bụi tổ ong + nút Power phát sáng + 2 USB 3.0 + jack 3.5mm
    const meshTex = makeMeshFilterTexture(THREE, 512, 1024, aniso);
    const topFilter = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.84),
      new THREE.MeshStandardMaterial({ map: meshTex, transparent: true, alphaTest: 0.12, roughness: 0.65, metalness: 0.4 })
    );
    topFilter.rotation.x = -Math.PI / 2;
    topFilter.position.set(-0.04, ch / 2 + 0.004, -0.06);
    caseRoot.add(topFilter);

    const pwrBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.018, 18),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.0 })
    );
    pwrBtn.position.set(0.26, ch / 2 + 0.005, 0.48);
    caseRoot.add(pwrBtn);
    [0.08, 0.16].forEach((ux) => {
      const usb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.025), new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.25 }));
      usb.position.set(ux, ch / 2 + 0.004, 0.48);
      caseRoot.add(usb);
    });
    const audioJack = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.015, 12), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    audioJack.position.set(-0.01, ch / 2 + 0.004, 0.48);
    caseRoot.add(audioJack);

    // Mặt trước dạng lưới Mesh (+Z) + 3 quạt hút 120mm viền ARGB quay thấy mờ qua lưới
    const frontMeshMat = new THREE.MeshStandardMaterial({
      map: meshTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.55,
      metalness: 0.45,
      side: THREE.DoubleSide
    });
    const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.1, ch - 0.14), frontMeshMat);
    frontMesh.position.set(0, 0, cd / 2 + 0.006);
    caseRoot.add(frontMesh);

    // Viền khung mặt trước
    [[-cw / 2 + 0.028, 0], [cw / 2 - 0.028, 0]].forEach(([px]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, ch, 0.055), steelMat);
      pillar.position.set(px, 0, cd / 2 - 0.02);
      caseRoot.add(pillar);
    });

    state.pcCaseFans = [{ rotor: rearFan.rotor, axis: "z", speed: 4.5 }];
    const frontGlows = [0x38bdf8, 0x818cf8, 0xa855f7];
    [0.42, 0.0, -0.42].forEach((fy, idx) => {
      const ff = makeAerodynamicFan(THREE, 0.2, 0x1f2937, frontGlows[idx], 9, "z");
      ff.group.position.set(0, fy, cd / 2 - 0.075);
      caseRoot.add(ff.group);
      state.pcCaseFans.push({ rotor: ff.rotor, axis: "z", speed: 3.4 + idx * 0.25 });
    });

    // Vách che nguồn PSU Shroud có ô cắt hở khoe tem công suất 650W
    const shroudTop = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.08, 0.032, cd - 0.22), innerTrayMat);
    shroudTop.position.set(0, -ch / 2 + 0.36, -0.07);
    caseRoot.add(shroudTop);
    const shroudFront = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.08, 0.34, 0.032), innerTrayMat);
    shroudFront.position.set(0, -ch / 2 + 0.19, cd / 2 - 0.18);
    caseRoot.add(shroudFront);
    // 2 mảng vách hông PSU Shroud trái/phải chừa ô cắt ở giữa khoe tem PSU
    const shroudSideFront = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.56), innerTrayMat);
    shroudSideFront.position.set(cw / 2 - 0.04, -ch / 2 + 0.19, 0.2);
    caseRoot.add(shroudSideFront);
    const shroudSideRear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.14), innerTrayMat);
    shroudSideRear.position.set(cw / 2 - 0.04, -ch / 2 + 0.19, -0.57);
    caseRoot.add(shroudSideRear);

    // Nắp hông kính cường lực trong suốt (+X) có viền đen & 4 ốc vặn tay thumbscrews
    const sidePanelGroup = new THREE.Group();
    const glassMat = THREE.MeshPhysicalMaterial
      ? new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.22,
          metalness: 0.15,
          roughness: 0.08,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      : new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.22,
          metalness: 0.15,
          roughness: 0.08,
          depthWrite: false,
          side: THREE.DoubleSide
        });
    state.pcGlassMats = [glassMat];
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(cd - 0.06, ch - 0.06), glassMat);
    sideGlass.rotation.y = Math.PI / 2;
    sideGlass.position.set(cw / 2 - 0.008, 0, 0);
    sidePanelGroup.add(sideGlass);

    // Khung viền đen mảnh quanh kính
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.4, metalness: 0.5 });
    [-(ch / 2 - 0.035), (ch / 2 - 0.035)].forEach((by) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.042, cd - 0.04), borderMat);
      bar.position.set(cw / 2 - 0.006, by, 0);
      sidePanelGroup.add(bar);
    });
    [-(cd / 2 - 0.035), (cd / 2 - 0.035)].forEach((bz) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, ch - 0.04, 0.042), borderMat);
      bar.position.set(cw / 2 - 0.006, 0, bz);
      sidePanelGroup.add(bar);
    });
    // 4 ốc vặn tay kim loại (thumbscrews)
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sy, sz]) => {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.032, 14), metalSilverMat);
      screw.rotation.z = Math.PI / 2;
      screw.position.set(cw / 2 + 0.012, sy * (ch / 2 - 0.08), sz * (cd / 2 - 0.08));
      sidePanelGroup.add(screw);
    });
    caseRoot.add(sidePanelGroup);
    state.pcSidePanelGroup = sidePanelGroup;

    // 2 bó dây cáp nguồn đen bọc lưới (PSU -> 24-pin ATX & PSU -> 8-pin GPU)
    const cableGroup = new THREE.Group();
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.08, transparent: true, opacity: 1 });
    state.pcCableMats = [cableMat];
    const cable24Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, -0.44, -0.14),
      new THREE.Vector3(-0.26, -0.22, 0.24),
      new THREE.Vector3(-0.24, 0.14, 0.26),
      new THREE.Vector3(-0.32, 0.20, 0.21)
    ]);
    const cable24 = new THREE.Mesh(new THREE.TubeGeometry(cable24Curve, 24, 0.024, 8, false), cableMat);
    cableGroup.add(cable24);

    const cableGpuCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -0.44, -0.14),
      new THREE.Vector3(0.14, -0.24, 0.14),
      new THREE.Vector3(0.12, -0.02, 0.14),
      new THREE.Vector3(0.03, 0.05, 0.06)
    ]);
    const cableGpu = new THREE.Mesh(new THREE.TubeGeometry(cableGpuCurve, 22, 0.017, 8, false), cableMat);
    cableGroup.add(cableGpu);
    caseRoot.add(cableGroup);
    state.pcCableGroup = cableGroup;

    // Hitbox tương tác cả bàn PC (khi chưa vào chế độ Soi cận cảnh)
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 2.55, 1.55),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitBox.position.y = 1.28;
    hitBox.userData.deviceKey = spec.key;
    g.add(hitBox);

    // Đăng ký 7 linh kiện + nhãn tên mini khi tách (Exploded View)
    state.pcParts = [];
    const registerPart = (partSpec, meshGroup) => {
      meshGroup.position.set(partSpec.assembled[0], partSpec.assembled[1], partSpec.assembled[2]);
      const mats = [];
      const origEmissive = [];
      meshGroup.traverse((obj) => {
        if (obj.isMesh) {
          obj.userData.pcPartKey = partSpec.key;
          obj.userData.deviceKey = spec.key;
          obj.castShadow = true;
          if (obj.material && (obj.material.isMeshStandardMaterial || obj.material.isMeshPhysicalMaterial)) {
            mats.push(obj.material);
            origEmissive.push({
              hex: obj.material.emissive ? obj.material.emissive.getHex() : 0x000000,
              intensity: obj.material.emissiveIntensity || 0
            });
          }
        }
      });
      const labelSprite = makePartPillLabel(THREE, partSpec.shortLabel || partSpec.key.toUpperCase(), `#${partSpec.color.toString(16).padStart(6, "0")}`, aniso);
      labelSprite.position.set(0, partSpec.labelOffsetY || 0.34, 0);
      labelSprite.userData.pcPartKey = partSpec.key;
      labelSprite.userData.deviceKey = spec.key;
      meshGroup.add(labelSprite);

      caseRoot.add(meshGroup);
      state.pcParts.push({
        spec: partSpec,
        mesh: meshGroup,
        mats,
        origEmissive,
        labelSprite
      });
    };

    /* 1. MAINBOARD ATX */
    const mbGrp = new THREE.Group();
    const mbTex = makeMotherboardTexture(THREE, aniso);
    const mbSideMat = new THREE.MeshStandardMaterial({ color: 0x0b1922, roughness: 0.45, metalness: 0.2 });
    const mbFaceMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.25 });
    const mbBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.88, 0.78),
      [mbFaceMat, mbSideMat, mbSideMat, mbSideMat, mbSideMat, mbSideMat]
    );
    mbGrp.add(mbBoard);

    // Khối tản nhiệt VRM nhôm phay xước (góc trên & trái sau)
    const vrmLeft = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.11), metalSilverMat);
    vrmLeft.position.set(0.05, 0.18, -0.27);
    mbGrp.add(vrmLeft);
    const vrmTop = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.28), metalSilverMat);
    vrmTop.position.set(0.045, 0.36, -0.06);
    mbGrp.add(vrmTop);

    // Cụm cổng I/O mặt sau bằng thép bạc (USB xanh, HDMI, LAN, Audio)
    const ioTex = makeRearIoTexture(THREE, aniso);
    const ioFace = new THREE.MeshStandardMaterial({ map: ioTex, roughness: 0.3, metalness: 0.65 });
    const ioShield = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.36, 0.12),
      [metalSilverMat, metalSilverMat, metalSilverMat, metalSilverMat, metalSilverMat, ioFace]
    );
    ioShield.position.set(0.045, 0.19, -0.35);
    mbGrp.add(ioShield);

    // Pin tròn CMOS CR2032 bạc
    const cmos = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.018, 18), metalSilverMat);
    cmos.rotation.z = Math.PI / 2;
    cmos.position.set(0.025, -0.22, -0.18);
    mbGrp.add(cmos);

    // Dãy 7 tụ điện trụ bạc quanh VRM
    for (let i = 0; i < 7; i += 1) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.048, 12), metalSilverMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(0.038, 0.04 + i * 0.045, -0.19);
      mbGrp.add(cap);
    }

    // Khung Socket CPU kim loại + cần gài
    const sockFrame = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.23, 0.23), metalSilverMat);
    sockFrame.position.set(0.025, 0.16, -0.08);
    mbGrp.add(sockFrame);
    const sockLever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), metalSilverMat);
    sockLever.position.set(0.038, 0.16, 0.05);
    mbGrp.add(sockLever);

    // 4 khe DIMM RAM có chốt khóa trắng/đen 2 đầu
    const dimmColors = [0x0f172a, 0x334155, 0x0f172a, 0x334155];
    for (let i = 0; i < 4; i += 1) {
      const sz = 0.14 + i * 0.042;
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.022), new THREE.MeshStandardMaterial({ color: dimmColors[i], roughness: 0.4 }));
      slot.position.set(0.03, 0.16, sz);
      mbGrp.add(slot);
      [-0.18, 0.18].forEach((ly) => {
        const latch = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.028, 0.026), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x475569 }));
        latch.position.set(0.032, 0.16 + ly, sz);
        mbGrp.add(latch);
      });
    }

    // 2 khe PCIe x16 bọc giáp kim loại bạc
    [-0.1, -0.26].forEach((py) => {
      const pcie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.42), metalSilverMat);
      pcie.position.set(0.032, py, -0.04);
      mbGrp.add(pcie);
    });

    // Tản nhiệt Chipset có rãnh xẻ
    const chipset = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.3 }));
    chipset.position.set(0.038, -0.26, 0.18);
    mbGrp.add(chipset);

    // Đầu cắm 24-pin ATX & 8-pin CPU
    const atx24 = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.19, 0.045), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    atx24.position.set(0.035, 0.08, 0.34);
    mbGrp.add(atx24);
    const cpu8 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    cpu8.position.set(0.035, 0.39, -0.26);
    mbGrp.add(cpu8);
    registerPart(PC_PARTS_SPEC[0], mbGrp);

    /* 2. CPU (IHS laser + mặt dưới LGA mạ vàng) */
    const cpuGrp = new THREE.Group();
    const cpuSubstrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.19, 0.19),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.2 })
    );
    cpuGrp.add(cpuSubstrate);
    const cpuTopTex = makeCpuTopTexture(THREE, aniso);
    const cpuBotTex = makeCpuBottomTexture(THREE, aniso);
    const cpuIhs = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.155, 0.155),
      [
        new THREE.MeshStandardMaterial({ map: cpuTopTex, metalness: 0.85, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ map: cpuBotTex, metalness: 0.72, roughness: 0.28 }),
        metalSilverMat, metalSilverMat, metalSilverMat, metalSilverMat
      ]
    );
    cpuIhs.position.x = 0.022;
    cpuGrp.add(cpuIhs);
    const cpuPads = new THREE.Mesh(
      new THREE.PlaneGeometry(0.175, 0.175),
      new THREE.MeshStandardMaterial({ map: cpuBotTex, metalness: 0.78, roughness: 0.24 })
    );
    cpuPads.rotation.y = -Math.PI / 2;
    cpuPads.position.x = -0.013;
    cpuGrp.add(cpuPads);
    registerPart(PC_PARTS_SPEC[1], cpuGrp);

    /* 3. TẢN NHIỆT CPU — TOWER AIR COOLER (12 lá nhôm + 4 ống đồng + quạt 120mm 9 cánh) */
    const fanGrp = new THREE.Group();
    const coldPlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.14), copperMat);
    coldPlate.position.x = -0.14;
    fanGrp.add(coldPlate);

    // 12 lá nhôm bạc xếp tầng song song
    for (let i = 0; i < 12; i += 1) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.26, 0.26), metalSilverMat);
      fin.position.x = -0.09 + i * 0.022;
      fanGrp.add(fin);
    }
    // 4 ống đồng dẫn nhiệt (heatpipes) xuyên qua tháp nhôm
    [-0.08, -0.028, 0.028, 0.08].forEach((hz) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 10), copperMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0.02, 0.09, hz);
      fanGrp.add(pipe);
      const pipeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 10), copperMat);
      pipeBot.rotation.z = Math.PI / 2;
      pipeBot.position.set(0.02, -0.09, hz);
      fanGrp.add(pipeBot);
    });
    // Khung vuông quạt 120mm + 9 cánh cong + vòng LED xanh dịu
    const fanFrameBox = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.28), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, transparent: true, opacity: 0.42 }));
    fanFrameBox.position.x = 0.20;
    fanGrp.add(fanFrameBox);
    const coolerFan = makeAerodynamicFan(THREE, 0.125, 0x38bdf8, 0x38bdf8, 9, "x");
    coolerFan.group.position.x = 0.205;
    fanGrp.add(coolerFan.group);
    state.pcFanRotor = coolerFan.rotor;
    registerPart(PC_PARTS_SPEC[2], fanGrp);

    /* 4. RAM — 2 THANH DDR5 DUAL-CHANNEL */
    const ramGrp = new THREE.Group();
    const ramTex = makeRamLabelTexture(THREE, aniso);
    const ramSideMat = new THREE.MeshStandardMaterial({ map: ramTex, roughness: 0.32, metalness: 0.5 });
    const ramEdgeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 });
    [-0.045, 0.045].forEach((rz) => {
      const stick = new THREE.Group();
      stick.position.z = rz;
      const hs = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.31, 0.028),
        [ramEdgeMat, ramEdgeMat, ramEdgeMat, ramEdgeMat, ramSideMat, ramSideMat]
      );
      hs.position.x = 0.015;
      stick.add(hs);
      // Dải LED RGB mỏng trên đỉnh
      const rgbTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.315, 0.032),
        new THREE.MeshStandardMaterial({ color: 0xc4b5fd, emissive: 0xa855f7, emissiveIntensity: 0.95 })
      );
      rgbTop.position.x = 0.072;
      stick.add(rgbTop);
      // Chân mạch PCB xanh & tiếp xúc đồng mạ vàng có rãnh khuyết (notch)
      const pcbLower = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.30, 0.014), new THREE.MeshStandardMaterial({ color: 0x065f46 }));
      pcbLower.position.x = -0.05;
      stick.add(pcbLower);
      const pinTop = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.016), goldMat);
      pinTop.position.set(-0.062, 0.075, 0);
      stick.add(pinTop);
      const pinBot = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.13, 0.016), goldMat);
      pinBot.position.set(-0.062, -0.08, 0);
      stick.add(pinBot);
      ramGrp.add(stick);
    });
    registerPart(PC_PARTS_SPEC[3], ramGrp);

    /* 5. CARD ĐỒ HỌA GPU (RTX DUAL-FAN) */
    const gpuGrp = new THREE.Group();
    const gpuBackTex = makeGpuBackplateTexture(THREE, aniso);
    const gpuSideTex = makeGpuSideTexture(THREE, aniso);
    const gpuBrkTex = makeGpuBracketTexture(THREE, aniso);
    const gpuDarkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.36, metalness: 0.55 });
    const gpuBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.13, 0.68),
      [
        new THREE.MeshStandardMaterial({ map: gpuSideTex, emissive: 0x38bdf8, emissiveMap: gpuSideTex, emissiveIntensity: 0.5 }),
        gpuDarkMat,
        new THREE.MeshStandardMaterial({ map: gpuBackTex, roughness: 0.35, metalness: 0.62 }),
        gpuDarkMat,
        gpuDarkMat,
        gpuDarkMat
      ]
    );
    gpuGrp.add(gpuBody);

    // Khối lá nhôm + 2 ống đồng lộ cạnh hông
    for (let i = 0; i < 8; i += 1) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.055, 0.012), metalSilverMat);
      f.position.set(0.16, -0.02, -0.26 + i * 0.072);
      gpuGrp.add(f);
    }
    const gpuPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.54, 10), copperMat);
    gpuPipe.rotation.x = Math.PI / 2;
    gpuPipe.position.set(0.16, -0.04, 0);
    gpuGrp.add(gpuPipe);

    // 2 quạt 9 cánh quay ở mặt dưới (-Y)
    state.pcGpuFans = [];
    [-0.17, 0.17].forEach((gz) => {
      const gf = makeAerodynamicFan(THREE, 0.125, 0x334155, 0x38bdf8, 9, "y");
      gf.group.position.set(0.0, -0.068, gz);
      gpuGrp.add(gf.group);
      state.pcGpuFans.push(gf.rotor);
    });

    // Chân cắm PCIe mạ vàng (-X)
    const gpuPcie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.022, 0.28), goldMat);
    gpuPcie.position.set(-0.18, 0.03, -0.08);
    gpuGrp.add(gpuPcie);

    // Khung chắn cổng mặt sau (3 DP + 1 HDMI)
    const gpuBrk = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.135, 0.022),
      new THREE.MeshStandardMaterial({ map: gpuBrkTex, metalness: 0.72, roughness: 0.28 })
    );
    gpuBrk.position.set(0, 0, -0.35);
    gpuGrp.add(gpuBrk);

    // Đầu nguồn 8-pin PCIe
    const gpuPwr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    gpuPwr.position.set(0.165, 0.02, 0.22);
    gpuGrp.add(gpuPwr);
    registerPart(PC_PARTS_SPEC[4], gpuGrp);

    /* 6. Ổ CỨNG SSD (2.5" SATA + M.2 NVMe) */
    const ssdGrp = new THREE.Group();
    const ssdTex = makeSsdLabelTexture(THREE, aniso);
    const ssdEdgeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.3 });
    const ssdBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.22, 0.32),
      [
        new THREE.MeshStandardMaterial({ map: ssdTex, roughness: 0.35, metalness: 0.35 }),
        ssdEdgeMat, ssdEdgeMat, ssdEdgeMat, ssdEdgeMat, ssdEdgeMat
      ]
    );
    ssdGrp.add(ssdBody);
    // 2 cổng chữ L mạ vàng mặt cạnh dưới
    const sataData = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.03, 0.07), goldMat);
    sataData.position.set(0, -0.115, -0.06);
    ssdGrp.add(sataData);
    const sataPwr = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.03, 0.11), goldMat);
    sataPwr.position.set(0, -0.115, 0.05);
    ssdGrp.add(sataPwr);
    // 4 ốc cố định góc
    [[-0.08, -0.13], [-0.08, 0.13], [0.08, -0.13], [0.08, 0.13]].forEach(([sy, sz]) => {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 8), metalSilverMat);
      sc.rotation.z = Math.PI / 2;
      sc.position.set(0, sy, sz);
      ssdGrp.add(sc);
    });
    // Kèm thanh SSD M.2 NVMe nổi cạnh trên (chip Controller + 2 chip NAND + chân vàng)
    const m2Stick = new THREE.Group();
    m2Stick.position.set(0.035, 0.16, 0);
    const m2Pcb = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.065, 0.24), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }));
    m2Stick.add(m2Pcb);
    const m2Ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.04), metalSilverMat);
    m2Ctrl.position.set(0.005, 0, -0.06);
    m2Stick.add(m2Ctrl);
    [0.01, 0.075].forEach((mz) => {
      const nand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.045, 0.052), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      nand.position.set(0.005, 0, mz);
      m2Stick.add(nand);
    });
    const m2Pins = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.06, 0.026), goldMat);
    m2Pins.position.set(0, 0, -0.128);
    m2Stick.add(m2Pins);
    ssdGrp.add(m2Stick);
    registerPart(PC_PARTS_SPEC[5], ssdGrp);

    /* 7. BỘ NGUỒN PSU (650W 80+ GOLD) */
    const psuGrp = new THREE.Group();
    const psuLblTex = makePsuLabelTexture(THREE, aniso);
    const psuRearTex = makePsuRearTexture(THREE, aniso);
    const psuBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.52, metalness: 0.45 });
    const psuBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.26, 0.46),
      [
        new THREE.MeshStandardMaterial({ map: psuLblTex, roughness: 0.35, metalness: 0.3 }),
        psuBlackMat,
        psuBlackMat,
        psuBlackMat,
        psuBlackMat,
        new THREE.MeshStandardMaterial({ map: psuRearTex, roughness: 0.45, metalness: 0.45 })
      ]
    );
    psuGrp.add(psuBody);
    // Quạt nguồn lớn quay ở mặt trên
    const psuFan = makeAerodynamicFan(THREE, 0.145, 0x334155, null, 9, "y");
    psuFan.group.position.set(0, 0.135, 0);
    psuGrp.add(psuFan.group);
    state.pcPsuFan = psuFan.rotor;
    registerPart(PC_PARTS_SPEC[6], psuGrp);

    // Ring highlight dưới chân bàn
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.38, 40), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);

    const badge = createSpriteBadge(THREE, "🔧", "#f59e0b");
    badge.position.set(0, 2.95, 0);
    badge.userData.deviceKey = spec.key;
    g.add(badge);
    state.pcBadgeSprite = badge;

    state.pcGroup = g;
    return {
      spec,
      group: g,
      ringMat,
      statusLampMat: null,
      anchorY: 2.15,
      hoverFactor: 0,
      chairPivot: null,
      badgeSprite: badge,
      badgeBaseY: 2.42
    };
  }

  function buildRouterAndNetwork(THREE, scene) {
    const spec = ADDON_SPECS[1];
    const g = new THREE.Group();
    g.position.set(9.2, 3.3, -9.52);

    // Kệ treo Router sát tường sau (ngay dưới đồng hồ)
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.065, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.35 })
    );
    shelf.position.y = -0.12;
    shelf.castShadow = true;
    g.add(shelf);

    // Thân Router Wi-Fi 3D
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.16, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.5 })
    );
    body.castShadow = true;
    g.add(body);

    // 2 ăng-ten Wi-Fi
    [-0.3, 0.3].forEach((ax, idx) => {
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.024, 0.52, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
      );
      ant.position.set(ax, 0.3, -0.1);
      ant.rotation.z = idx === 0 ? 0.16 : -0.16;
      g.add(ant);
    });

    // Dải đèn trạng thái nhấp nháy
    state.routerLeds = [];
    for (let i = 0; i < 4; i += 1) {
      const col = i === 0 ? 0x22c55e : 0x38bdf8;
      const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.03), mat);
      led.position.set(-0.2 + i * 0.13, 0.0, 0.195);
      g.add(led);
      state.routerLeds.push({ mat, phase: i * 1.1 });
    }

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.95, 0.72),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitBox.position.y = 0.18;
    hitBox.userData.deviceKey = spec.key;
    g.add(hitBox);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 24), ringMat);
    ring.position.set(0, 0.08, 0.25);
    g.add(ring);

    const badge = createSpriteBadge(THREE, "🌐", "#0ea5e9");
    badge.position.set(0, 0.9, 0.22);
    badge.userData.deviceKey = spec.key;
    g.add(badge);
    state.routerBadgeSprite = badge;
    state.routerGroup = g;

    // 4 tuyến cáp mạng phát sáng chạy gọn theo chân tường/sàn (phòng 28×20)
    const routes = [
      { pts: [[-10.2, 0.055, 3.0], [-12.2, 0.055, 3.0], [-12.2, 0.055, -9.66], [9.0, 0.055, -9.66], [9.0, 3.2, -9.66]], color: 0x22c55e }, // Tiểu học -> Router
      { pts: [[-2.0, 0.055, -5.2], [-2.0, 0.055, -9.62], [9.1, 0.055, -9.62], [9.1, 3.2, -9.62]], color: 0x3b82f6 },                      // THCS -> Router
      { pts: [[7.6, 0.055, -5.1], [7.6, 0.055, -9.58], [9.2, 0.055, -9.58], [9.2, 3.2, -9.58]], color: 0xa855f7 },                        // THPT -> Router
      { pts: [[9.35, 3.2, -9.64], [9.35, 0.055, -9.64], [11.2, 0.055, -9.64], [11.2, 0.055, -5.2]], color: 0x0ea5e9 }                     // Router -> SQL Server
    ];

    state.networkCables = routes.map((rt) => {
      const cable = buildCableRoute(THREE, rt.pts, rt.color);
      scene.add(cable.group);
      return cable;
    });

    state.packetGroup = new THREE.Group();
    scene.add(state.packetGroup);

    return {
      spec,
      group: g,
      ringMat,
      statusLampMat: null,
      anchorY: 0.72,
      hoverFactor: 0,
      chairPivot: null,
      badgeSprite: badge,
      badgeBaseY: 0.9
    };
  }

  function spawnPacket(routeIdx, reverse, isBurst) {
    const THREE = state.lab?.THREE;
    const cable = state.networkCables[routeIdx];
    if (!THREE || !cable || !state.packetGroup) return;
    const isResponse = Boolean(reverse);
    const col = isBurst
      ? (isResponse ? 0x4ade80 : 0xfde047)
      : (isResponse ? 0x22c55e : 0x38bdf8);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(isBurst ? 0.115 : 0.08, 10, 10),
      new THREE.MeshBasicMaterial({ color: col })
    );
    state.packetGroup.add(mesh);
    state.packets.push({
      mesh,
      pts: cable.pts,
      segLengths: cable.segLengths,
      totalLen: cable.totalLen,
      prog: isResponse ? 1 : 0,
      speed: isBurst ? 0.68 : 0.34,
      reverse: isResponse,
      isBurst: Boolean(isBurst)
    });
  }

  function drawSmartBoardCanvas(isDark) {
    const obj = state.smartBoardObj;
    if (!obj) return;
    const info = readLatestLessonInfo();
    state.latestLesson = info;
    if (state.lastBoardDark === isDark && state.lastBoardTitle === info.title) return;
    state.lastBoardDark = isDark;
    state.lastBoardTitle = info.title;

    const ctx = obj.canvas.getContext("2d");
    if (!ctx) return;
    const w = obj.canvas.width;
    const h = obj.canvas.height;

    const bg = ctx.createLinearGradient(0, 0, w, h);
    if (isDark) {
      bg.addColorStop(0, "#0f172a");
      bg.addColorStop(1, "#1e1b4b");
    } else {
      bg.addColorStop(0, "#ffffff");
      bg.addColorStop(1, "#eff6ff");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Thanh tiêu đề gradient xanh-tím
    const head = ctx.createLinearGradient(0, 0, w, 0);
    head.addColorStop(0, "#2563eb");
    head.addColorStop(1, "#7c3aed");
    ctx.fillStyle = head;
    ctx.fillRect(0, 0, w, 58);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 20px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("🖥️ BẢNG THÔNG MINH · THẦY ĐIỀN", 32, 30);

    // Nhãn ngày & trạng thái
    const badgeText = info.isFallback
      ? "CHÀO MỪNG"
      : (info.isGradeMatch && info.grade ? `BÀI LỚP ${info.grade}` : "BÀI MỚI NHẤT");
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.fillRect(w - 166, 15, 134, 28);
    ctx.fillStyle = "#fef08a";
    ctx.font = "700 13px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(badgeText, w - 99, 30);

    // Tiêu đề bài học tự xuống dòng (tối đa 2 dòng, tăng lề trái/phải 34px)
    ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
    ctx.font = "800 26px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "left";
    const words = info.title.split(/\s+/);
    const lines = [];
    let cur = "";
    words.forEach((word) => {
      const test = cur ? `${cur} ${word}` : word;
      if (ctx.measureText(test).width > w - 76 && cur) {
        lines.push(cur);
        cur = word;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);
    const shownLines = lines.slice(0, 2);
    if (lines.length > 2) shownLines[1] = `${shownLines[1].slice(0, -1)}…`;
    shownLines.forEach((ln, idx) => {
      ctx.fillText(ln, 38, 112 + idx * 38);
    });

    // Mô tả phụ & nút gợi ý
    ctx.fillStyle = isDark ? "#94a3b8" : "#475569";
    ctx.font = "600 17px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(info.subtitle.slice(0, 40), 38, 202);

    ctx.fillStyle = isDark ? "rgba(56, 189, 248, 0.22)" : "#dbeafe";
    ctx.fillRect(38, 234, 284, 42);
    ctx.fillStyle = isDark ? "#7dd3fc" : "#1d4ed8";
    ctx.font = "800 16px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("👆 Chạm để mở nhanh bài ôn →", 54, 256);

    obj.tex.needsUpdate = true;
  }

  function buildSmartBoard(THREE) {
    const spec = ADDON_SPECS[2];
    const g = new THREE.Group();
    g.position.set(0, 3.45, -9.74);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(3.04, 1.82, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.65 })
    );
    frame.castShadow = true;
    g.add(frame);

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 300;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    state.smartBoardObj = { canvas, tex };

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.86, 1.64),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.3 })
    );
    screen.position.z = 0.056;
    g.add(screen);

    // Khay bút dưới bảng
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.06, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.55 })
    );
    tray.position.set(0, -0.94, 0.09);
    g.add(tray);

    const isDark = document.body.classList.contains("dark-mode");
    drawSmartBoardCanvas(isDark);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 1.9, 0.35),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitBox.userData.deviceKey = spec.key;
    g.add(hitBox);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0x2563eb, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.48, 32), ringMat);
    ring.position.set(0, 0, 0.12);
    g.add(ring);

    const badge = createSpriteBadge(THREE, "🖥️", "#2563eb");
    badge.position.set(0, 1.24, 0.25);
    badge.userData.deviceKey = spec.key;
    g.add(badge);
    state.smartBoardBadgeSprite = badge;

    return {
      spec,
      group: g,
      ringMat,
      statusLampMat: null,
      anchorY: 1.05,
      hoverFactor: 0,
      chairPivot: null,
      badgeSprite: badge,
      badgeBaseY: 1.24
    };
  }

  /* --- Giao diện nổi HTML bên trong #lab3DStageWrap (giữ Native Fullscreen) --- */
  function ensureOverlayUI() {
    if (state.domReady) return;
    const wrap = document.getElementById("lab3DStageWrap");
    if (!wrap) return;
    state.domReady = true;

    wrap.insertAdjacentHTML("beforeend", `
      <div id="lab3DPcBar" class="lab3d-addon-bar" hidden role="toolbar" aria-label="Điều khiển Khám phá Phần cứng PC">
        <button type="button" id="lab3DPcExplodeBtn" class="btn btn-primary btn-sm">💥 Tách linh kiện 3D</button>
        <button type="button" id="lab3DPcQuizBtn" class="btn btn-secondary btn-sm">❓ Câu hỏi<span class="lab3d-pc-quiz-extra"> nhanh phần cứng</span></button>
        <button type="button" id="lab3DPcCloseBtn" class="btn btn-secondary btn-sm">✕ Đóng</button>
      </div>

      <div id="lab3DPcPartCard" class="lab3d-addon-card lab3d-pc-part-card" hidden role="status" aria-live="polite">
        <div class="lab3d-addon-card-head">
          <strong id="lab3DPcPartName">Linh kiện PC</strong>
          <button type="button" class="lab3d-addon-x" id="lab3DPcPartClose" aria-label="Đóng thẻ linh kiện">✕</button>
        </div>
        <p id="lab3DPcPartRole"></p>
        <small id="lab3DPcPartExample"></small>
      </div>

      <div id="lab3DPcQuizCard" class="lab3d-addon-card lab3d-pc-quiz-card" hidden role="dialog" aria-label="Câu hỏi nhanh phần cứng PC">
        <div class="lab3d-addon-card-head">
          <strong id="lab3DPcQuizMeta">❓ Câu hỏi 1/5</strong>
          <button type="button" class="lab3d-addon-x" id="lab3DPcQuizClose" aria-label="Đóng câu hỏi">✕</button>
        </div>
        <div id="lab3DPcQuizBody"></div>
      </div>

      <div id="lab3DRouterCard" class="lab3d-addon-card lab3d-router-card" hidden role="dialog" aria-label="Mô phỏng Mạng LAN và Gói tin">
        <div class="lab3d-addon-card-head">
          <strong>🌐 Mô phỏng Mạng Máy Tính 3D</strong>
          <button type="button" class="lab3d-addon-x" id="lab3DRouterClose" aria-label="Đóng thẻ Router">✕</button>
        </div>
        <ul class="lab3d-net-list">
          <li><strong>Mạng LAN:</strong> Kết nối các máy ở góc Tiểu học, THCS, THPT trong cùng phòng Lab.</li>
          <li><strong>Địa chỉ IPv4:</strong> Ví dụ máy học sinh <code>192.168.1.12</code> · Server SQL <code>192.168.1.100</code>.</li>
          <li><strong>Router (192.168.1.1):</strong> Điều phối gói tin <span class="net-dot-req">● Xanh dương</span> (gửi yêu cầu) &amp; <span class="net-dot-res">● Xanh lá</span> (phản hồi).</li>
        </ul>
        <div class="lab3d-addon-actions">
          <button type="button" id="lab3DSendPacketBtn" class="btn btn-primary btn-sm">📡 Gửi gói tin thử nghiệm</button>
          <span id="lab3DPacketStatus" class="lab3d-net-status">Đang chạy chu kỳ nền...</span>
        </div>
      </div>

      <div id="lab3DBoardCard" class="lab3d-addon-card lab3d-board-card" hidden role="dialog" aria-label="Bảng thông minh Thầy Điền">
        <div class="lab3d-addon-card-head">
          <strong>🖥️ Bảng Trắng Thông Minh 3D</strong>
          <button type="button" class="lab3d-addon-x" id="lab3DBoardClose" aria-label="Đóng bảng thông minh">✕</button>
        </div>
        <p id="lab3DBoardLessonText" class="lab3d-board-lesson"></p>
        <div class="lab3d-addon-actions lab3d-board-btns">
          <a href="index.html" class="btn btn-secondary btn-sm button-link">📖 Về trang ôn tập</a>
          <a id="lab3DBoardQuizLink" href="lam-bai.html" class="btn btn-primary btn-sm button-link">✏️ Vào làm bài mới nhất</a>
          <a href="tro-choi.html" class="btn btn-secondary btn-sm button-link">🎮 Sang Quảng trường 2D</a>
        </div>
      </div>
    `);

    document.getElementById("lab3DPcExplodeBtn")?.addEventListener("click", () => {
      togglePcExplode();
    });
    document.getElementById("lab3DPcQuizBtn")?.addEventListener("click", () => {
      openPcQuiz();
    });
    document.getElementById("lab3DPcCloseBtn")?.addEventListener("click", () => {
      closePcInspector();
    });
    document.getElementById("lab3DPcPartClose")?.addEventListener("click", () => {
      selectPcPart(null);
    });
    document.getElementById("lab3DPcQuizClose")?.addEventListener("click", () => {
      const qc = document.getElementById("lab3DPcQuizCard");
      if (qc) qc.hidden = true;
    });
    document.getElementById("lab3DRouterClose")?.addEventListener("click", () => {
      const rc = document.getElementById("lab3DRouterCard");
      if (rc) rc.hidden = true;
    });
    document.getElementById("lab3DSendPacketBtn")?.addEventListener("click", () => {
      sendTestPacketBurst();
    });
    document.getElementById("lab3DBoardClose")?.addEventListener("click", () => {
      const bc = document.getElementById("lab3DBoardCard");
      if (bc) bc.hidden = true;
    });
  }

  function hideAllPopups() {
    ["lab3DRouterCard", "lab3DBoardCard", "lab3DPcQuizCard", "lab3DPcPartCard"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }

  function getPcInspectCameraGoal(THREE, exploded, isNarrow) {
    const localPos = exploded
      ? (isNarrow ? new THREE.Vector3(4.5, 2.55, 2.95) : new THREE.Vector3(3.85, 2.28, 2.45))
      : (isNarrow ? new THREE.Vector3(3.65, 2.2, 1.65) : new THREE.Vector3(3.05, 1.98, 1.32));
    const localTarget = exploded
      ? new THREE.Vector3(0.05, 1.72, 0.08)
      : new THREE.Vector3(-0.08, 1.70, -0.02);
    if (state.pcGroup) {
      state.pcGroup.updateMatrixWorld();
      return {
        pos: localPos.applyMatrix4(state.pcGroup.matrixWorld),
        target: localTarget.applyMatrix4(state.pcGroup.matrixWorld)
      };
    }
    return { pos: localPos, target: localTarget };
  }

  function openPcInspector() {
    ensureOverlayUI();
    hideAllPopups();
    const podium = document.getElementById("lab3DPodiumCard");
    if (podium) podium.hidden = true;

    state.pcInspectActive = true;
    const bar = document.getElementById("lab3DPcBar");
    if (bar) bar.hidden = false;
    const wrap = document.getElementById("lab3DStageWrap");
    if (wrap) wrap.classList.add("is-pc-inspect-mode");

    // Bật 2 đèn Studio chiếu cận cảnh để nổi bật kim loại & ống đồng
    state.pcStudioLights.forEach((lt) => { lt.visible = true; });

    // Mở khóa xoay 360° & zoom sát minDistance = 2.0 khi soi cận cảnh PC
    const ctrl = state.lab?.controls;
    if (ctrl && !state.savedControlsLimits) {
      state.savedControlsLimits = {
        minAzimuthAngle: ctrl.minAzimuthAngle,
        maxAzimuthAngle: ctrl.maxAzimuthAngle,
        minPolarAngle: ctrl.minPolarAngle,
        maxPolarAngle: ctrl.maxPolarAngle,
        minDistance: ctrl.minDistance,
        maxDistance: ctrl.maxDistance
      };
      ctrl.minAzimuthAngle = -Infinity;
      ctrl.maxAzimuthAngle = Infinity;
      ctrl.minPolarAngle = 0.12;
      ctrl.maxPolarAngle = Math.PI * 0.49;
      ctrl.minDistance = 2.0;
      ctrl.maxDistance = 12.0;
    }

    const THREE = state.lab?.THREE;
    if (THREE && state.lab?.camera && state.lab?.viewMode !== "walk") {
      state.lab.cameraGoal = getPcInspectCameraGoal(THREE, false, window.innerWidth <= 640);
    }
    selectPcPart("cpu");
  }

  function closePcInspector() {
    state.pcInspectActive = false;
    state.pcExploded = false;
    selectPcPart(null);
    const bar = document.getElementById("lab3DPcBar");
    if (bar) bar.hidden = true;
    const qc = document.getElementById("lab3DPcQuizCard");
    if (qc) qc.hidden = true;
    const expBtn = document.getElementById("lab3DPcExplodeBtn");
    if (expBtn) expBtn.textContent = "💥 Tách linh kiện 3D";
    const wrap = document.getElementById("lab3DStageWrap");
    if (wrap) wrap.classList.remove("is-pc-inspect-mode");

    // Tắt đèn Studio & khôi phục giới hạn OrbitControls của phòng Lab
    state.pcStudioLights.forEach((lt) => { lt.visible = false; });
    const ctrl = state.lab?.controls;
    if (ctrl && state.savedControlsLimits) {
      const lim = state.savedControlsLimits;
      ctrl.minAzimuthAngle = lim.minAzimuthAngle;
      ctrl.maxAzimuthAngle = lim.maxAzimuthAngle;
      ctrl.minPolarAngle = lim.minPolarAngle;
      ctrl.maxPolarAngle = lim.maxPolarAngle;
      ctrl.minDistance = lim.minDistance;
      ctrl.maxDistance = lim.maxDistance;
      state.savedControlsLimits = null;
    }

    if (state.lab?.mode === "lab3d" && state.lab?.viewMode !== "walk" && typeof window.datGocNhinLab3D === "function") {
      window.datGocNhinLab3D(state.lab.activeZone || "overview");
    }
  }

  function togglePcExplode() {
    state.pcExploded = !state.pcExploded;
    const expBtn = document.getElementById("lab3DPcExplodeBtn");
    if (expBtn) {
      expBtn.textContent = state.pcExploded ? "🧩 Lắp lại" : "💥 Tách linh kiện 3D";
    }
    if (typeof window.lab3DPlaySound === "function") window.lab3DPlaySound("beep");
    if (state.pcExploded && typeof window.lab3DAwardReward === "function") {
      window.lab3DAwardReward("pc_explode", 25, "Khám phá tách linh kiện PC 3D");
    }
    const THREE = state.lab?.THREE;
    if (THREE && state.lab?.camera && state.lab?.viewMode !== "walk") {
      state.lab.cameraGoal = getPcInspectCameraGoal(THREE, state.pcExploded, window.innerWidth <= 640);
    }
  }

  function selectPcPart(partKey) {
    state.pcSelectedPart = partKey || null;
    const card = document.getElementById("lab3DPcPartCard");
    if (!partKey) {
      if (card) card.hidden = true;
      return;
    }
    const spec = PC_PARTS_SPEC.find((p) => p.key === partKey);
    if (!spec || !card) return;
    document.getElementById("lab3DPcPartName").textContent = `${spec.icon} ${spec.name}`;
    document.getElementById("lab3DPcPartRole").textContent = spec.role;
    document.getElementById("lab3DPcPartExample").textContent = spec.example;
    card.hidden = false;
    if (state.pcInspectActive && typeof window.lab3DPlaySound === "function") window.lab3DPlaySound("beep");
  }

  function openPcQuiz() {
    ensureOverlayUI();
    state.quizIdx = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    const qc = document.getElementById("lab3DPcQuizCard");
    if (qc) qc.hidden = false;
    renderPcQuizQuestion();
  }

  function renderPcQuizQuestion() {
    const meta = document.getElementById("lab3DPcQuizMeta");
    const body = document.getElementById("lab3DPcQuizBody");
    if (!body || !meta) return;

    if (state.quizIdx >= PC_QUIZ_QUESTIONS.length) {
      meta.textContent = "🎉 Hoàn thành thử thách!";
      if (typeof window.lab3DAwardReward === "function") {
        window.lab3DAwardReward("pc_quiz_done", 25, "Hoàn thành Quiz Phần cứng PC");
      } else if (typeof window.lab3DPlaySound === "function") {
        window.lab3DPlaySound("chime");
      }
      body.innerHTML = `
        <p class="lab3d-quiz-score">Bạn đạt <strong>${state.quizScore}/${PC_QUIZ_QUESTIONS.length}</strong> câu đúng về Phần cứng PC!</p>
        <div class="lab3d-addon-actions">
          <button type="button" class="btn btn-primary btn-sm" id="lab3DPcQuizRetry">🔁 Làm lại</button>
          <button type="button" class="btn btn-secondary btn-sm" id="lab3DPcQuizDone">Xong</button>
        </div>
      `;
      document.getElementById("lab3DPcQuizRetry")?.addEventListener("click", openPcQuiz);
      document.getElementById("lab3DPcQuizDone")?.addEventListener("click", () => {
        const qc = document.getElementById("lab3DPcQuizCard");
        if (qc) qc.hidden = true;
      });
      return;
    }

    const q = PC_QUIZ_QUESTIONS[state.quizIdx];
    meta.textContent = `❓ Câu hỏi phần cứng ${state.quizIdx + 1}/${PC_QUIZ_QUESTIONS.length}`;
    body.innerHTML = `
      <p class="lab3d-quiz-q">${q.q}</p>
      <div class="lab3d-quiz-opts">
        ${q.opts.map((opt, idx) => `<button type="button" class="btn btn-secondary btn-sm lab3d-quiz-opt" data-opt="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`).join("")}
      </div>
      <div id="lab3DPcQuizFb" class="lab3d-quiz-fb" hidden></div>
    `;
    state.quizAnswered = false;
    body.querySelectorAll(".lab3d-quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.quizAnswered) return;
        state.quizAnswered = true;
        const picked = parseInt(btn.getAttribute("data-opt"), 10);
        const fb = document.getElementById("lab3DPcQuizFb");
        const isOk = picked === q.ans;
        if (isOk) {
          state.quizScore += 1;
          if (typeof window.lab3DPlaySound === "function") window.lab3DPlaySound("chime");
        } else if (typeof window.lab3DPlaySound === "function") {
          window.lab3DPlaySound("beep");
        }
        body.querySelectorAll(".lab3d-quiz-opt").forEach((b, i) => {
          b.disabled = true;
          if (i === q.ans) b.classList.add("is-quiz-ok");
          else if (i === picked && !isOk) b.classList.add("is-quiz-wrong");
        });
        if (fb) {
          fb.hidden = false;
          fb.className = `lab3d-quiz-fb ${isOk ? "is-ok" : "is-wrong"}`;
          fb.innerHTML = `${isOk ? "🎉 Chính xác!" : "💡 Chưa đúng!"} ${q.note} <button type="button" class="btn btn-primary btn-sm lab3d-quiz-next" id="lab3DPcQuizNext">${state.quizIdx + 1 < PC_QUIZ_QUESTIONS.length ? "Câu tiếp →" : "Xem điểm"}</button>`;
          document.getElementById("lab3DPcQuizNext")?.addEventListener("click", () => {
            state.quizIdx += 1;
            renderPcQuizQuestion();
          });
        }
      });
    });
  }

  function sendTestPacketBurst() {
    const statusEl = document.getElementById("lab3DPacketStatus");
    if (statusEl) statusEl.textContent = "📡 Đang gửi gói tin: PC → Router → Server SQL...";
    if (typeof window.lab3DPlaySound === "function") window.lab3DPlaySound("beep");
    if (typeof window.lab3DAwardReward === "function") {
      window.lab3DAwardReward("router_packet", 25, "Gửi gói tin Mạng LAN");
    }
    [0, 1, 2].forEach((rIdx, i) => {
      setTimeout(() => spawnPacket(rIdx, false, true), i * 160);
    });
    setTimeout(() => spawnPacket(3, false, true), 520);
    setTimeout(() => {
      spawnPacket(3, true, true);
      if (statusEl) statusEl.textContent = "✅ Server SQL đang phản hồi gói tin về các máy...";
    }, 1150);
    setTimeout(() => {
      [0, 1, 2].forEach((rIdx, i) => {
        setTimeout(() => spawnPacket(rIdx, true, true), i * 140);
      });
      if (statusEl) statusEl.textContent = "✅ Hoàn tất! 100% gói tin tới đích (0% mất mát).";
    }, 1750);
  }

  function openRouterCard() {
    ensureOverlayUI();
    hideAllPopups();
    if (state.pcInspectActive) closePcInspector();
    const podium = document.getElementById("lab3DPodiumCard");
    if (podium) podium.hidden = true;
    const rc = document.getElementById("lab3DRouterCard");
    if (rc) rc.hidden = false;
  }

  function openSmartBoardCard() {
    ensureOverlayUI();
    hideAllPopups();
    if (state.pcInspectActive) closePcInspector();
    const podium = document.getElementById("lab3DPodiumCard");
    if (podium) podium.hidden = true;
    const info = readLatestLessonInfo();
    const textEl = document.getElementById("lab3DBoardLessonText");
    if (textEl) {
      textEl.textContent = info.isFallback
        ? info.title
        : (info.isGradeMatch && info.grade
          ? `🎓 Bài ưu tiên Lớp ${info.grade}: ${info.title}`
          : `📌 Bài mới nhất: ${info.title}`);
    }
    const linkEl = document.getElementById("lab3DBoardQuizLink");
    if (linkEl) linkEl.href = info.id ? `lam-bai.html?bai=${encodeURIComponent(info.id)}` : "lam-bai.html";
    const bc = document.getElementById("lab3DBoardCard");
    if (bc) bc.hidden = false;
  }

  function raycastPcPart(clientX, clientY) {
    if (!state.lab || !state.lab.raycaster || !state.lab.camera || !state.pcParts.length) return null;
    const canvas = document.getElementById("lab3DCanvas");
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = state.lab.pointerNdc;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    state.lab.raycaster.setFromCamera(ndc, state.lab.camera);
    const targets = [];
    state.pcParts.forEach((p) => {
      targets.push(p.mesh);
      if (p.labelSprite && p.labelSprite.visible) targets.push(p.labelSprite);
    });
    const hits = state.lab.raycaster.intersectObjects(targets, true);
    for (let i = 0; i < hits.length; i += 1) {
      const pk = hits[i].object?.userData?.pcPartKey;
      if (pk) return pk;
    }
    return null;
  }

  window.Lab3DAddons = {
    getExtraProps: getAddonSpecs,
    getColliders,
    build(lab) {
      if (state.built || !lab || !lab.THREE || !lab.scene) return [];
      state.built = true;
      state.lab = lab;
      const THREE = lab.THREE;
      const scene = lab.scene;

      ensureOverlayUI();
      const backParent = (lab.wallGroups && lab.wallGroups.backWallGroup) || scene;
      const pcItem = buildPcHardwareStation(THREE);
      scene.add(pcItem.group);

      const routerItem = buildRouterAndNetwork(THREE, scene);
      backParent.add(routerItem.group);

      const boardItem = buildSmartBoard(THREE);
      backParent.add(boardItem.group);

      // Bắn sẵn 3 gói tin nền để mở phòng đã thấy chuyển động ngay
      spawnPacket(0, false, false);
      spawnPacket(1, true, false);
      spawnPacket(3, false, false);

      return [pcItem, routerItem, boardItem];
    },
    applyTheme(isDark) {
      state.networkCables.forEach((c) => {
        c.mat.emissiveIntensity = isDark ? 0.95 : 0.25;
      });
      drawSmartBoardCanvas(isDark);
    },
    update(t, dt, isDark) {
      if (!state.built) return;
      const THREE = state.lab?.THREE;
      if (!THREE) return;

      const isLowQ = state.lab && state.lab.quality === "low";
      const fanMult = isLowQ ? 0.55 : 1.0;

      // Quạt tháp tản nhiệt CPU, 3 quạt hút ARGB mặt trước, quạt sau, 2 quạt GPU & quạt PSU
      if (state.pcFanRotor) {
        state.pcFanRotor.rotation.x += dt * (state.pcSelectedPart === "fan" ? 13 : 6.8) * fanMult;
      }
      state.pcCaseFans.forEach((cf) => {
        cf.rotor.rotation.z += dt * cf.speed * fanMult;
      });
      state.pcGpuFans.forEach((gf) => {
        gf.rotation.y += dt * (state.pcSelectedPart === "gpu" ? 12 : 6.2) * fanMult;
      });
      if (state.pcPsuFan) {
        state.pcPsuFan.rotation.y += dt * 4.2 * fanMult;
      }

      // Lerp 7 linh kiện tách / lắp mượt mà, hiện nhãn mini khi tách & highlight đang chọn/hover
      const lerpAlpha = Math.min(1, dt * 6.5);
      state.pcParts.forEach((p) => {
        const target = state.pcExploded ? p.spec.exploded : p.spec.assembled;
        p.mesh.position.x += (target[0] - p.mesh.position.x) * lerpAlpha;
        p.mesh.position.y += (target[1] - p.mesh.position.y) * lerpAlpha;
        p.mesh.position.z += (target[2] - p.mesh.position.z) * lerpAlpha;

        if (p.labelSprite) {
          p.labelSprite.visible = state.pcExploded;
        }

        const isSel = state.pcInspectActive && p.spec.key === state.pcSelectedPart;
        const isHov = state.pcInspectActive && p.spec.key === state.pcHoveredPart;
        p.mats.forEach((mat, i) => {
          const orig = p.origEmissive[i];
          if (isSel) {
            mat.emissive.setHex(0xfde047);
            mat.emissiveIntensity = Math.max(orig.intensity, 0.22 + 0.1 * Math.sin(t * 5));
          } else if (isHov) {
            mat.emissive.setHex(0x38bdf8);
            mat.emissiveIntensity = Math.max(orig.intensity, 0.14);
          } else {
            mat.emissive.setHex(orig.hex);
            mat.emissiveIntensity = orig.intensity;
          }
        });
      });

      // Nắp hông kính cường lực trượt tách mượt sang phía sau-phải để không che 7 linh kiện từ góc nhìn chính
      if (state.pcSidePanelGroup) {
        const sideTargetX = state.pcExploded ? 0.58 : 0.0;
        const sideTargetZ = state.pcExploded ? -1.32 : 0.0;
        state.pcSidePanelGroup.position.x += (sideTargetX - state.pcSidePanelGroup.position.x) * Math.min(1, dt * 5.2);
        state.pcSidePanelGroup.position.z += (sideTargetZ - state.pcSidePanelGroup.position.z) * Math.min(1, dt * 5.2);
      }
      const glassTargetOp = state.pcExploded ? 0.05 : 0.22;
      state.pcGlassMats.forEach((m) => {
        m.opacity += (glassTargetOp - m.opacity) * Math.min(1, dt * 5);
      });

      // 2 bó dây nguồn bọc lưới mờ/ẩn mượt khi bấm Tách linh kiện 3D
      const cableTargetOp = state.pcExploded ? 0.0 : 1.0;
      state.pcCableMats.forEach((m) => {
        m.opacity += (cableTargetOp - m.opacity) * Math.min(1, dt * 6);
      });
      if (state.pcCableGroup) {
        state.pcCableGroup.visible = state.pcCableMats.some((m) => m.opacity > 0.04);
      }

      // Icon nổi nhấp nhô
      if (state.pcBadgeSprite) {
        state.pcBadgeSprite.position.y = state.pcBadgeBaseY + Math.sin(t * 2.1 + 0.4) * 0.08;
        state.pcBadgeSprite.visible = !state.pcInspectActive;
      }
      if (state.routerBadgeSprite) {
        state.routerBadgeSprite.position.y = 0.9 + Math.sin(t * 2.3 + 1.2) * 0.06;
      }
      if (state.smartBoardBadgeSprite) {
        state.smartBoardBadgeSprite.position.y = 1.24 + Math.sin(t * 2.0 + 2.1) * 0.06;
      }

      // Đèn Router nhấp nháy
      state.routerLeds.forEach((ld) => {
        ld.mat.emissiveIntensity = Math.sin(t * 6.0 + ld.phase) > 0 ? 1.15 : 0.18;
      });

      // Sinh gói tin định kỳ trên dây mạng LAN
      state.packetSpawnTimer += dt;
      if (state.packetSpawnTimer >= 1.5 && state.packets.length < 14) {
        state.packetSpawnTimer = 0;
        const rIdx = Math.floor(Math.random() * state.networkCables.length);
        spawnPacket(rIdx, Math.random() > 0.5, false);
      }

      // Di chuyển các gói tin dọc theo tuyến cáp
      state.packets = state.packets.filter((pk) => {
        pk.prog += (pk.reverse ? -1 : 1) * pk.speed * dt;
        if (pk.prog < 0 || pk.prog > 1) {
          state.packetGroup?.remove(pk.mesh);
          pk.mesh.geometry?.dispose?.();
          pk.mesh.material?.dispose?.();
          return false;
        }
        const pos = polylinePoint(THREE, pk.pts, pk.segLengths, pk.totalLen, pk.prog);
        pk.mesh.position.copy(pos);
        return true;
      });

      // Cập nhật bảng thông minh nếu dữ liệu bài học vừa nạp xong sau khi dựng cảnh 3D
      if (Math.floor(t) % 3 === 0) {
        drawSmartBoardCanvas(isDark);
      }
    },
    handleInteract(spec) {
      if (!spec) return false;
      if (spec.kind === "pc_case") {
        if (!state.pcInspectActive) openPcInspector();
        return true;
      }
      if (spec.kind === "router_3d") {
        openRouterCard();
        return true;
      }
      if (spec.kind === "smart_board") {
        openSmartBoardCard();
        return true;
      }
      return false;
    },
    onPointerTap(clientX, clientY) {
      if (!state.pcInspectActive) return false;
      const partKey = raycastPcPart(clientX, clientY);
      if (partKey) {
        selectPcPart(partKey);
        return true;
      }
      return false;
    },
    onHover(clientX, clientY) {
      if (!state.pcInspectActive) {
        state.pcHoveredPart = null;
        return false;
      }
      const partKey = raycastPcPart(clientX, clientY);
      state.pcHoveredPart = partKey;
      const canvas = document.getElementById("lab3DCanvas");
      if (canvas && partKey) canvas.style.cursor = "pointer";
      return Boolean(partKey);
    },
    handleEscape() {
      const ids = ["lab3DPcQuizCard", "lab3DRouterCard", "lab3DBoardCard"];
      for (let i = 0; i < ids.length; i += 1) {
        const el = document.getElementById(ids[i]);
        if (el && !el.hidden) {
          el.hidden = true;
          return true;
        }
      }
      if (state.pcInspectActive) {
        closePcInspector();
        return true;
      }
      return false;
    },
    isPcInspecting() {
      return state.pcInspectActive;
    },
    openPcInspector,
    togglePcExplode,
    selectPcPart,
    openPcQuiz,
    closePcInspector,
    openRouterCard,
    sendTestPacketBurst,
    openSmartBoardCard
  };
})();
