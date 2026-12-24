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
      icon: "🟩",
      name: "Mainboard (Bo mạch chủ)",
      role: "Bảng mạch trung tâm kết nối và truyền tín hiệu điện giữa CPU, RAM, SSD, GPU và nguồn điện.",
      example: "Ví dụ: ASUS Prime B760M, Gigabyte H610M — quyết định loại CPU và số khe RAM gắn được.",
      color: 0x0f766e,
      assembled: [-0.22, 0.02, 0.0],
      exploded: [-0.82, 0.06, -0.38]
    },
    {
      key: "cpu",
      icon: "🔲",
      name: "CPU (Bộ xử lý trung tâm)",
      role: "“Bộ não” của máy tính: thực hiện phép tính số học, xử lý logic và điều phối mọi hoạt động chương trình.",
      example: "Ví dụ: Intel Core i5 / Core i7, AMD Ryzen 5 — đo tốc độ bằng GHz và số nhân/luồng.",
      color: 0xcbd5e1,
      assembled: [-0.14, 0.24, -0.02],
      exploded: [-0.2, 0.62, 0.36]
    },
    {
      key: "fan",
      icon: "🌀",
      name: "Quạt tản nhiệt (Cooling Fan)",
      role: "Thổi luồng khí làm mát giúp CPU và thùng máy không bị quá nhiệt khi chạy nặng.",
      example: "Ví dụ: Quạt tản khí 120mm hoặc tản nhiệt nước AIO giữ CPU quanh 40–70°C.",
      color: 0x38bdf8,
      assembled: [0.02, 0.24, -0.02],
      exploded: [0.56, 0.64, 0.52]
    },
    {
      key: "ram",
      icon: "🟣",
      name: "Thanh RAM (Bộ nhớ trong)",
      role: "Lưu trữ tạm thời dữ liệu và chương trình đang mở để CPU truy xuất siêu nhanh (mất dữ liệu khi tắt máy).",
      example: "Ví dụ: 8GB / 16GB DDR4 hoặc DDR5 — càng nhiều RAM thì mở nhiều tab/app càng mượt.",
      color: 0x7c3aed,
      assembled: [-0.12, 0.22, 0.22],
      exploded: [0.34, 0.26, 0.88]
    },
    {
      key: "gpu",
      icon: "🎮",
      name: "Card đồ họa (GPU)",
      role: "Chuyên xử lý hình ảnh 3D, video độ phân giải cao, chơi game, dựng phim và tính toán AI.",
      example: "Ví dụ: NVIDIA GeForce RTX 4060, AMD Radeon RX 7600.",
      color: 0x1e293b,
      assembled: [0.0, -0.08, 0.08],
      exploded: [0.88, -0.02, 0.44]
    },
    {
      key: "ssd",
      icon: "💾",
      name: "Ổ cứng SSD (Lưu trữ lâu dài)",
      role: "Lưu giữ hệ điều hành, phần mềm và tệp cá nhân lâu dài ngay cả khi đã tắt nguồn máy tính.",
      example: "Ví dụ: SSD NVMe 512GB / 1TB giúp mở máy tính chỉ trong khoảng 8–12 giây.",
      color: 0x0284c7,
      assembled: [0.14, -0.2, 0.28],
      exploded: [0.98, -0.34, -0.04]
    },
    {
      key: "psu",
      icon: "⚡",
      name: "Nguồn PSU (Bộ nguồn)",
      role: "Chuyển đổi điện xoay chiều từ ổ cắm (220V) sang điện một chiều an toàn (12V, 5V, 3.3V) cấp cho toàn bộ máy.",
      example: "Ví dụ: Nguồn 550W / 650W chuẩn 80 Plus giúp máy chạy ổn định, bền bỉ.",
      color: 0x334155,
      assembled: [-0.04, -0.38, -0.05],
      exploded: [-0.46, -0.46, 0.72]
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
    { minX: -1.1, maxX: 1.1, minZ: 0.9, maxZ: 2.7 } // Đảo bàn PC kính 3D trung tâm
  ];

  const state = {
    lab: null,
    built: false,
    pcGroup: null,
    pcExploded: false,
    pcInspectActive: false,
    pcSelectedPart: null,
    pcHoveredPart: null,
    pcParts: [], // { spec, mesh, mats[], origEmissive[], badgeSprite }
    pcGlassMats: [],
    pcFanRotor: null,
    pcBadgeSprite: null,
    pcBadgeBaseY: 2.45,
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

  function buildPcHardwareStation(THREE) {
    const spec = ADDON_SPECS[0];
    const g = new THREE.Group();
    g.position.set(0, 0, 1.8);
    g.rotation.y = 0.0;

    // Bục đảo tròn trung tâm sang trọng bên dưới bàn kính PC 3D
    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.52, 0.14, 36),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 })
    );
    dais.position.y = 0.07;
    dais.receiveShadow = true;
    dais.castShadow = true;
    g.add(dais);

    const daisRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.44, 0.03, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
    );
    daisRing.rotation.x = Math.PI / 2;
    daisRing.position.y = 0.14;
    g.add(daisRing);

    // Bàn trưng bày phần cứng
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.1, 1.24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.1 })
    );
    deskTop.position.y = 0.86;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    g.add(deskTop);

    const accentTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.035, 1.26),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
    );
    accentTrim.position.y = 0.83;
    g.add(accentTrim);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.4 });
    [[-0.72, -0.5], [0.72, -0.5], [-0.72, 0.5], [0.72, 0.5]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.86, 0.09), legMat);
      leg.position.set(lx, 0.43, lz);
      leg.castShadow = true;
      g.add(leg);
    });

    // Thùng máy PC vỏ kính trong suốt đặt trên bàn
    const caseRoot = new THREE.Group();
    caseRoot.position.set(0, 1.48, 0);
    g.add(caseRoot);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.6 });
    const cw = 0.68;
    const ch = 1.06;
    const cd = 0.96;

    // Đáy & nóc thùng máy
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.05, cd), frameMat);
    basePlate.position.y = -ch / 2;
    basePlate.castShadow = true;
    caseRoot.add(basePlate);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.05, cd), frameMat);
    topPlate.position.y = ch / 2;
    topPlate.castShadow = true;
    caseRoot.add(topPlate);

    // 4 cột khung góc thùng máy
    [[-cw / 2, -cd / 2], [cw / 2, -cd / 2], [-cw / 2, cd / 2], [cw / 2, cd / 2]].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.045, ch, 0.045), frameMat);
      pillar.position.set(px, 0, pz);
      caseRoot.add(pillar);
    });

    // 2 mặt kính cường lực trong suốt
    const sideGlassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.16,
      roughness: 0.06,
      metalness: 0.3,
      depthWrite: false
    });
    const frontGlassMat = sideGlassMat.clone();
    state.pcGlassMats = [sideGlassMat, frontGlassMat];

    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(cd - 0.06, ch - 0.06), sideGlassMat);
    sideGlass.rotation.y = Math.PI / 2;
    sideGlass.position.set(cw / 2 - 0.01, 0, 0);
    caseRoot.add(sideGlass);

    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.06, ch - 0.06), frontGlassMat);
    frontGlass.position.set(0, 0, cd / 2 - 0.01);
    caseRoot.add(frontGlass);

    // Hitbox tương tác cả bàn PC (khi chưa vào chế độ tách linh kiện)
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 2.05, 1.3),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitBox.position.y = 1.02;
    hitBox.userData.deviceKey = spec.key;
    g.add(hitBox);

    // 7 linh kiện PC rời nhau bên trong thùng máy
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
          if (obj.material && obj.material.isMeshStandardMaterial) {
            mats.push(obj.material);
            origEmissive.push({
              hex: obj.material.emissive ? obj.material.emissive.getHex() : 0x000000,
              intensity: obj.material.emissiveIntensity || 0
            });
          }
        }
      });
      caseRoot.add(meshGroup);
      state.pcParts.push({
        spec: partSpec,
        mesh: meshGroup,
        mats,
        origEmissive
      });
    };

    // 1. Mainboard
    const mbGrp = new THREE.Group();
    const mbBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.72, 0.68),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.48, metalness: 0.2 })
    );
    mbGrp.add(mbBoard);
    const vrm = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.28, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
    );
    vrm.position.set(0.03, 0.2, -0.22);
    mbGrp.add(vrm);
    const pcie = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.04, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.35 })
    );
    pcie.position.set(0.03, -0.1, 0.04);
    mbGrp.add(pcie);
    registerPart(PC_PARTS_SPEC[0], mbGrp);

    // 2. CPU
    const cpuGrp = new THREE.Group();
    const cpuBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.19, 0.19),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 })
    );
    cpuGrp.add(cpuBase);
    const cpuIhs = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.15, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    cpuIhs.position.x = 0.035;
    cpuGrp.add(cpuIhs);
    registerPart(PC_PARTS_SPEC[1], cpuGrp);

    // 3. Quạt tản nhiệt (quay tròn)
    const fanGrp = new THREE.Group();
    const fanRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.022, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    fanRing.rotation.y = Math.PI / 2;
    fanGrp.add(fanRing);

    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.045, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.7 })
    );
    hub.rotation.z = Math.PI / 2;
    rotor.add(hub);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 });
    for (let i = 0; i < 5; i += 1) {
      const ang = (i * Math.PI * 2) / 5;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.09, 0.032), bladeMat);
      blade.position.set(0, Math.cos(ang) * 0.06, Math.sin(ang) * 0.06);
      blade.rotation.x = ang;
      rotor.add(blade);
    }
    fanGrp.add(rotor);
    state.pcFanRotor = rotor;
    registerPart(PC_PARTS_SPEC[2], fanGrp);

    // 4. Thanh RAM (2 thanh song song có LED trên đầu)
    const ramGrp = new THREE.Group();
    [-0.03, 0.03].forEach((rz) => {
      const stick = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.3, 0.032),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35, metalness: 0.35 })
      );
      stick.position.z = rz;
      ramGrp.add(stick);
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.084, 0.028, 0.035),
        new THREE.MeshStandardMaterial({ color: 0xc4b5fd, emissive: 0xa855f7, emissiveIntensity: 0.9 })
      );
      led.position.set(0, 0.155, rz);
      ramGrp.add(led);
    });
    registerPart(PC_PARTS_SPEC[3], ramGrp);

    // 5. Card đồ họa GPU
    const gpuGrp = new THREE.Group();
    const gpuBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.11, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.5 })
    );
    gpuGrp.add(gpuBody);
    const gpuStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.025, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.95 })
    );
    gpuStrip.position.set(0.125, 0.03, 0);
    gpuGrp.add(gpuStrip);
    registerPart(PC_PARTS_SPEC[4], gpuGrp);

    // 6. Ổ cứng SSD
    const ssdGrp = new THREE.Group();
    const ssdBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.16, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.55 })
    );
    ssdGrp.add(ssdBody);
    const ssdTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.07, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
    );
    ssdGrp.add(ssdTag);
    registerPart(PC_PARTS_SPEC[5], ssdGrp);

    // 7. Nguồn PSU
    const psuGrp = new THREE.Group();
    const psuBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.4 })
    );
    psuGrp.add(psuBody);
    const psuStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.28 })
    );
    psuStripe.position.set(0, 0.02, 0);
    psuGrp.add(psuStripe);
    registerPart(PC_PARTS_SPEC[6], psuGrp);

    // Ring highlight dưới chân bàn
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.14, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);

    const badge = createSpriteBadge(THREE, "🔧", "#f59e0b");
    badge.position.set(0, 2.42, 0);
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

    const THREE = state.lab?.THREE;
    if (THREE && state.lab?.camera && state.lab?.viewMode !== "walk") {
      const isNarrow = window.innerWidth <= 640;
      state.lab.cameraGoal = {
        pos: isNarrow
          ? new THREE.Vector3(-1.4, 2.7, 5.8)
          : new THREE.Vector3(-1.85, 2.48, 5.05),
        target: new THREE.Vector3(0, isNarrow ? 1.72 : 1.48, 1.8)
      };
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
      const isNarrow = window.innerWidth <= 640;
      state.lab.cameraGoal = state.pcExploded
        ? {
            pos: isNarrow
              ? new THREE.Vector3(-2.1, 2.95, 7.2)
              : new THREE.Vector3(-2.4, 2.7, 6.1),
            target: new THREE.Vector3(0, isNarrow ? 1.85 : 1.52, 1.8)
          }
        : {
            pos: isNarrow
              ? new THREE.Vector3(-1.4, 2.7, 5.8)
              : new THREE.Vector3(-1.85, 2.48, 5.05),
            target: new THREE.Vector3(0, isNarrow ? 1.72 : 1.48, 1.8)
          };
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
    const meshes = state.pcParts.map((p) => p.mesh);
    const hits = state.lab.raycaster.intersectObjects(meshes, true);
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

      // Quạt tản nhiệt quay tròn
      if (state.pcFanRotor) {
        state.pcFanRotor.rotation.x += dt * (state.pcSelectedPart === "fan" ? 13 : 6.5);
      }

      // Lerp 7 linh kiện tách / lắp mượt mà & highlight linh kiện đang chọn/hover
      const lerpAlpha = Math.min(1, dt * 6.5);
      state.pcParts.forEach((p) => {
        const target = state.pcExploded ? p.spec.exploded : p.spec.assembled;
        p.mesh.position.x += (target[0] - p.mesh.position.x) * lerpAlpha;
        p.mesh.position.y += (target[1] - p.mesh.position.y) * lerpAlpha;
        p.mesh.position.z += (target[2] - p.mesh.position.z) * lerpAlpha;

        const isSel = state.pcInspectActive && p.spec.key === state.pcSelectedPart;
        const isHov = state.pcInspectActive && p.spec.key === state.pcHoveredPart;
        p.mats.forEach((mat, i) => {
          const orig = p.origEmissive[i];
          if (isSel) {
            mat.emissive.setHex(0xfde047);
            mat.emissiveIntensity = 0.65 + 0.2 * Math.sin(t * 5);
          } else if (isHov) {
            mat.emissive.setHex(0x38bdf8);
            mat.emissiveIntensity = 0.45;
          } else {
            mat.emissive.setHex(orig.hex);
            mat.emissiveIntensity = orig.intensity;
          }
        });
      });

      // Làm mờ kính thùng máy khi tách linh kiện để nhìn rõ toàn bộ bên trong
      const glassTargetOp = state.pcExploded ? 0.05 : 0.16;
      state.pcGlassMats.forEach((m) => {
        m.opacity += (glassTargetOp - m.opacity) * Math.min(1, dt * 5);
      });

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
