"use strict";

/* ==========================================================================
   GIA SƯ AI THẦY ĐIỀN — FLOATING CHATBOT WIDGET (KHÔNG NHÚNG VÀO ADMIN.HTML)
   - Tự ẩn khi ở chế độ Toàn màn hình 2D/3D
   - Tự khóa chống gian lận khi đang làm bài Kiểm tra chưa nộp (lam-bai.html)
   - Hạn mức 15 câu/ngày (localStorage), cooldown 4s, lưu phiên (sessionStorage)
   - Markdown cơ bản + Copy code + DOMPurify (lamSachHTML) + KaTeX (renderMathTrong)
   ========================================================================== */

(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (/admin\.html$/i.test(window.location.pathname || "")) return;

  const AI_CHAT_DAILY_KEY = "hocTapAiChatDailyV1";
  const AI_CHAT_HISTORY_KEY = "hocTapAiChatHistoryV1";
  const AI_CHAT_DAILY_LIMIT = 15;
  const AI_CHAT_MAX_HISTORY_DISPLAY = 20;
  const AI_CHAT_MAX_HISTORY_SEND = 6;
  const AI_CHAT_COOLDOWN_MS = 4000;

  let chatOpen = false;
  let chatBusy = false;
  let lastSendAt = 0;
  let chatMessages = [];
  let lockPollTimer = null;

  function layTrangHienTai() {
    const p = (window.location.pathname || "").toLowerCase();
    if (p.includes("lam-bai")) return "lam-bai.html";
    if (p.includes("cong-cu")) return "cong-cu.html";
    if (p.includes("tro-choi")) return "tro-choi.html";
    return "index.html";
  }

  function layNgayHomNay() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function docHanMucNgay() {
    const today = layNgayHomNay();
    try {
      const raw = localStorage.getItem(AI_CHAT_DAILY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === today && Number.isFinite(Number(parsed.count))) {
          return { date: today, count: Math.max(0, Math.floor(Number(parsed.count))) };
        }
      }
    } catch (_) {}
    return { date: today, count: 0 };
  }

  function tangHanMucNgay() {
    const st = docHanMucNgay();
    st.count += 1;
    try {
      localStorage.setItem(AI_CHAT_DAILY_KEY, JSON.stringify(st));
    } catch (_) {}
    capNhatHienThiHanMuc();
    return st;
  }

  function docLichSuPhien() {
    try {
      const raw = sessionStorage.getItem(AI_CHAT_HISTORY_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((m) => m && (m.role === "user" || m.role === "model") && typeof m.text === "string" && m.text.trim())
        .slice(-AI_CHAT_MAX_HISTORY_DISPLAY);
    } catch (_) {
      return [];
    }
  }

  function luuLichSuPhien() {
    try {
      sessionStorage.setItem(AI_CHAT_HISTORY_KEY, JSON.stringify(chatMessages.slice(-AI_CHAT_MAX_HISTORY_DISPLAY)));
    } catch (_) {}
  }

  function escapeChatHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function dinhDangMarkdownAnToan(rawText) {
    const codeBlocks = [];
    let working = String(rawText || "").replace(/\r\n/g, "\n");
    // Tách khối code ```lang ... ``` trước để giữ nguyên ký tự bên trong
    working = working.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      const safeLang = escapeChatHtml((lang || "").slice(0, 20));
      const safeCode = escapeChatHtml(String(code || "").replace(/\n$/, ""));
      codeBlocks.push(
        `<div class="ai-code-block"><div class="ai-code-head"><span>${safeLang || "code"}</span><button type="button" class="ai-copy-code-btn" data-copy-idx="${idx}">📋 Copy</button></div><pre><code>${safeCode}</code></pre></div>`
      );
      return `@@TDTH_CODE_${idx}@@`;
    });

    // Tách công thức \( ... \) / $$ ... $$ tránh bị escape nhầm
    const mathTokens = [];
    working = working.replace(/(\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\])/g, (m) => {
      const idx = mathTokens.length;
      mathTokens.push(m);
      return `@@TDTH_MATH_${idx}@@`;
    });

    const lines = escapeChatHtml(working).split("\n");
    const htmlParts = [];
    let inList = false;

    const inlineFmt = (s) => s
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (/^@@TDTH_CODE_\d+@@$/.test(trimmed)) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(trimmed);
        return;
      }
      if (/^[-*•]\s+/.test(trimmed)) {
        if (!inList) {
          htmlParts.push("<ul>");
          inList = true;
        }
        htmlParts.push(`<li>${inlineFmt(trimmed.replace(/^[-*•]\s+/, ""))}</li>`);
      } else {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        if (trimmed) {
          htmlParts.push(`<p>${inlineFmt(line)}</p>`);
        }
      }
    });
    if (inList) htmlParts.push("</ul>");

    let out = htmlParts.join("");
    out = out.replace(/@@TDTH_CODE_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)] || "");
    out = out.replace(/@@TDTH_MATH_(\d+)@@/g, (_, idx) => escapeChatHtml(mathTokens[Number(idx)] || ""));

    if (typeof window.lamSachHTML === "function") {
      out = window.lamSachHTML(out);
    }
    return out;
  }

  function layNguCanhTrang() {
    const page = layTrangHienTai();
    let grade = "";
    try {
      if (typeof window.docKhoiLopHocSinh === "function") grade = String(window.docKhoiLopHocSinh() || "");
    } catch (_) {}

    let lessonTitle = "";
    const titleEl = document.getElementById("hienThiTieuDe");
    if (titleEl && titleEl.textContent) {
      lessonTitle = titleEl.textContent.replace(/\s+/g, " ").trim().slice(0, 140);
    }

    let toolName = "";
    if (page === "cong-cu.html") {
      const wsBar = document.getElementById("lab3DWorkstationBar");
      const wsTitle = document.getElementById("lab3DWorkstationTitle");
      if (wsBar && !wsBar.hidden && wsTitle && wsTitle.textContent) {
        toolName = wsTitle.textContent.trim().slice(0, 100);
      } else {
        const activeTab = document.querySelector("#classicToolsTabBar .filter-chip.is-active");
        if (activeTab && activeTab.textContent) {
          toolName = activeTab.textContent.trim().slice(0, 100);
        }
      }
    }
    return { page, grade, lessonTitle, toolName };
  }

  function layGoiYHoiNhanh() {
    const page = layTrangHienTai();
    if (page === "cong-cu.html") {
      return [
        "Giải thích lỗi code Python",
        "Gợi ý câu lệnh SQL SELECT",
        "Cách đổi Thập phân sang Nhị phân",
        "Địa chỉ tuyệt đối $A$1 là gì?"
      ];
    }
    if (page === "tro-choi.html") {
      return [
        "Mẹo đổi nhanh hệ nhị phân",
        "Cách nhận biết link lừa đảo",
        "Quy tắc gõ dấu Telex",
        "Ôn nhanh kiến thức Tin học"
      ];
    }
    if (page === "lam-bai.html") {
      return [
        "Giải thích vì sao em sai",
        "Tóm tắt lại kiến thức cần nhớ",
        "Cho ví dụ dễ hiểu hơn",
        "Cách làm dạng câu Đúng/Sai"
      ];
    }
    return [
      "Giải thích dễ hiểu bài này",
      "Cho em 3 câu hỏi ôn nhanh",
      "Phân biệt Bit và Byte",
      "Cách học hiệu quả trên web"
    ];
  }

  function dangLamBaiKiemTraChuaNop() {
    if (layTrangHienTai() !== "lam-bai.html") return false;
    const isExam = typeof cheDoLamBaiHienTai !== "undefined" && cheDoLamBaiHienTai === "exam";
    const notSubmitted = typeof daNopBai !== "undefined" && !daNopBai;
    const contentEl = document.getElementById("noiDungBaiHoc");
    const contentVisible = Boolean(
      contentEl
      && !contentEl.hidden
      && contentEl.style.display !== "none"
      && contentEl.offsetParent !== null
    );
    return isExam && notSubmitted && contentVisible;
  }

  function dangToanManHinh() {
    return Boolean(document.fullscreenElement || document.querySelector(".is-immersive-fullscreen"));
  }

  function capNhatTrangThaiAnHienNutNoi() {
    const btn = document.getElementById("aiChatToggleBtn");
    const win = document.getElementById("aiChatWindow");
    const hideFs = dangToanManHinh();
    const hideExam = dangLamBaiKiemTraChuaNop();
    const shouldHide = hideFs || hideExam;
    if (btn) {
      btn.classList.toggle("is-hidden-fs", hideFs);
      btn.classList.toggle("is-hidden-exam", hideExam);
    }
    if (shouldHide && win && !win.hidden) {
      dongCuaSoChat();
    }

    // Tự tránh che #quizFloatNavBtn / Footer trên lam-bai.html
    if (btn && !hideFs) {
      const floatNav = document.getElementById("quizFloatNavBtn");
      const floatTop = document.getElementById("quizFloatTopBtn");
      const hasQuizFloat = layTrangHienTai() === "lam-bai.html" && (
        (floatNav && floatNav.offsetParent !== null) || (floatTop && floatTop.offsetParent !== null)
      );
      btn.classList.toggle("is-above-quiz-float", hasQuizFloat);

      const footer = document.querySelector(".site-footer");
      if (footer) {
        const fRect = footer.getBoundingClientRect();
        const overlap = Math.max(0, window.innerHeight - fRect.top);
        if (overlap > 0) {
          btn.style.setProperty("--ai-footer-lift", `${Math.ceil(overlap + 12)}px`);
        } else {
          btn.style.removeProperty("--ai-footer-lift");
        }
      }
    }
  }

  function capNhatHienThiHanMuc() {
    const badge = document.getElementById("aiChatQuotaBadge");
    if (!badge) return;
    const st = docHanMucNgay();
    const remain = Math.max(0, AI_CHAT_DAILY_LIMIT - st.count);
    badge.textContent = `Còn ${remain}/${AI_CHAT_DAILY_LIMIT} lượt hôm nay`;
    badge.classList.toggle("is-empty", remain === 0);
  }

  function capNhatTrangThaiKhoaChongGianLan() {
    const locked = dangLamBaiKiemTraChuaNop();
    const lockBox = document.getElementById("aiChatLockNotice");
    const input = document.getElementById("aiChatInput");
    const sendBtn = document.getElementById("aiChatSendBtn");
    const chipsWrap = document.getElementById("aiChatChips");
    const toggleBtn = document.getElementById("aiChatToggleBtn");

    if (lockBox) lockBox.hidden = !locked;
    if (chipsWrap) chipsWrap.hidden = locked || chatMessages.length > 0;
    if (input) {
      input.disabled = locked || chatBusy;
      input.placeholder = locked ? "Gia sư AI tạm nghỉ trong giờ kiểm tra..." : "Nhập câu hỏi Tin học của em...";
    }
    if (sendBtn) sendBtn.disabled = locked || chatBusy;
    if (toggleBtn) {
      toggleBtn.classList.toggle("is-exam-locked", locked);
      toggleBtn.classList.toggle("is-hidden-exam", locked);
    }
    if (locked && chatOpen) {
      dongCuaSoChat();
    }
  }

  function ganSuKienCopyCode(container) {
    if (!container) return;
    container.querySelectorAll(".ai-copy-code-btn").forEach((btn) => {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const pre = btn.closest(".ai-code-block")?.querySelector("pre code");
        const text = pre ? pre.textContent : "";
        if (!text) return;
        const done = () => {
          btn.textContent = "✅ Đã chép";
          setTimeout(() => { btn.textContent = "📋 Copy"; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => {});
        } else {
          const tmp = document.createElement("textarea");
          tmp.value = text;
          document.body.appendChild(tmp);
          tmp.select();
          try { document.execCommand("copy"); done(); } catch (_) {}
          tmp.remove();
        }
      });
    });
  }

  function veDanhSachTinNhan() {
    const list = document.getElementById("aiChatMessages");
    const chipsWrap = document.getElementById("aiChatChips");
    if (!list) return;

    if (chatMessages.length === 0) {
      list.innerHTML = `<div class="ai-msg is-bot"><div class="ai-msg-bubble">Xin chào em! 👋 Mình là <strong>Gia sư AI Thầy Điền</strong>. Em đang thắc mắc kiến thức Tin học hay bài tập nào? Cứ hỏi mình nhé!</div></div>`;
    } else {
      list.innerHTML = chatMessages.map((m) => {
        const isUser = m.role === "user";
        const content = isUser ? escapeChatHtml(m.text).replace(/\n/g, "<br>") : dinhDangMarkdownAnToan(m.text);
        return `<div class="ai-msg ${isUser ? "is-user" : "is-bot"}"><div class="ai-msg-bubble">${content}</div></div>`;
      }).join("");
      ganSuKienCopyCode(list);
      if (typeof window.renderMathTrong === "function") {
        try { window.renderMathTrong(list); } catch (_) {}
      }
    }

    if (chipsWrap) chipsWrap.hidden = dangLamBaiKiemTraChuaNop() || chatMessages.length > 0;
    list.scrollTop = list.scrollHeight;
  }

  function themTrangThaiDangSuyNghi() {
    const list = document.getElementById("aiChatMessages");
    if (!list) return;
    list.querySelector(".ai-msg.is-thinking")?.remove();
    const div = document.createElement("div");
    div.className = "ai-msg is-bot is-thinking";
    div.innerHTML = `<div class="ai-msg-bubble"><span class="ai-typing-dots">Gia sư AI đang suy nghĩ<span>.</span><span>.</span><span>.</span></span></div>`;
    list.appendChild(div);
    list.scrollTop = list.scrollHeight;
  }

  function layUrlApiAi() {
    if (typeof window.layEndpointAI === "function") return window.layEndpointAI();
    if (typeof ESSAY_API_URL !== "undefined" && ESSAY_API_URL) return ESSAY_API_URL;
    return "";
  }

  async function guiCauHoiAi(rawText) {
    if (dangLamBaiKiemTraChuaNop()) {
      capNhatTrangThaiKhoaChongGianLan();
      return;
    }
    const text = String(rawText || "").trim().slice(0, 500);
    if (!text || chatBusy) return;

    const quota = docHanMucNgay();
    if (quota.count >= AI_CHAT_DAILY_LIMIT) {
      chatMessages.push({ role: "model", text: `Hôm nay em đã dùng hết ${AI_CHAT_DAILY_LIMIT} lượt hỏi Gia sư AI rồi. Hãy ôn tập tiếp và quay lại ngày mai nhé!` });
      luuLichSuPhien();
      veDanhSachTinNhan();
      return;
    }

    const now = Date.now();
    if (lastSendAt && now - lastSendAt < AI_CHAT_COOLDOWN_MS) {
      const waitSec = Math.ceil((AI_CHAT_COOLDOWN_MS - (now - lastSendAt)) / 1000);
      const errEl = document.getElementById("aiChatInlineError");
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = `⏳ Chờ thêm ${waitSec} giây trước khi gửi câu tiếp theo nhé!`;
        setTimeout(() => { if (errEl) errEl.hidden = true; }, 2200);
      }
      return;
    }

    const endpoint = layUrlApiAi();
    if (!endpoint) {
      chatMessages.push({ role: "model", text: "Chưa cấu hình địa chỉ máy chủ Gia sư AI." });
      veDanhSachTinNhan();
      return;
    }

    const errEl = document.getElementById("aiChatInlineError");
    if (errEl) errEl.hidden = true;

    const input = document.getElementById("aiChatInput");
    if (input) input.value = "";

    const historyToSend = chatMessages.slice(-AI_CHAT_MAX_HISTORY_SEND).map((m) => ({
      role: m.role,
      text: m.text.slice(0, 800)
    }));

    chatMessages.push({ role: "user", text });
    luuLichSuPhien();
    veDanhSachTinNhan();

    chatBusy = true;
    lastSendAt = now;
    capNhatTrangThaiKhoaChongGianLan();
    themTrangThaiDangSuyNghi();

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "chatTutor",
          message: text,
          history: historyToSend,
          context: layNguCanhTrang()
        })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success || !data.reply) {
        throw new Error((data && data.error) ? data.error : "Gia sư AI đang bận, em thử lại sau ít giây nhé.");
      }
      tangHanMucNgay();
      chatMessages.push({ role: "model", text: String(data.reply) });
    } catch (err) {
      const msg = err && err.message ? err.message : "Không kết nối được tới Gia sư AI. Em kiểm tra mạng và thử lại nhé!";
      chatMessages.push({ role: "model", text: `⚠️ ${msg}` });
    } finally {
      chatBusy = false;
      luuLichSuPhien();
      veDanhSachTinNhan();
      capNhatTrangThaiKhoaChongGianLan();
    }
  }

  function moCuaSoChat() {
    const win = document.getElementById("aiChatWindow");
    const btn = document.getElementById("aiChatToggleBtn");
    if (!win || dangToanManHinh()) return;
    chatOpen = true;
    win.hidden = false;
    if (btn) btn.setAttribute("aria-expanded", "true");
    capNhatHienThiHanMuc();
    capNhatTrangThaiKhoaChongGianLan();
    veDanhSachTinNhan();
    if (!dangLamBaiKiemTraChuaNop()) {
      setTimeout(() => document.getElementById("aiChatInput")?.focus(), 80);
    }
  }

  function dongCuaSoChat() {
    const win = document.getElementById("aiChatWindow");
    const btn = document.getElementById("aiChatToggleBtn");
    chatOpen = false;
    if (win) win.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function xoaHoiThoaiChat() {
    chatMessages = [];
    luuLichSuPhien();
    veDanhSachTinNhan();
    capNhatTrangThaiKhoaChongGianLan();
  }

  function khoiTaoGiaoDienChatbot() {
    if (document.getElementById("aiChatToggleBtn")) return;
    chatMessages = docLichSuPhien();

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.id = "aiChatToggleBtn";
    toggleBtn.className = "ai-chat-toggle-btn";
    toggleBtn.setAttribute("aria-label", "Mở Gia sư AI Thầy Điền");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.innerHTML = `<span class="ai-btn-icon">🤖</span><span class="ai-btn-label">Hỏi AI</span>`;
    toggleBtn.addEventListener("click", () => {
      if (chatOpen) dongCuaSoChat();
      else moCuaSoChat();
    });

    const chips = layGoiYHoiNhanh();
    const win = document.createElement("aside");
    win.id = "aiChatWindow";
    win.className = "ai-chat-window";
    win.hidden = true;
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-label", "Gia sư AI Thầy Điền");
    win.innerHTML = `
      <div class="ai-chat-header">
        <div class="ai-chat-title-wrap">
          <strong>🤖 Gia sư AI Thầy Điền</strong>
          <small id="aiChatQuotaBadge" class="ai-chat-quota">Còn ${AI_CHAT_DAILY_LIMIT}/${AI_CHAT_DAILY_LIMIT} lượt hôm nay</small>
        </div>
        <div class="ai-chat-header-actions">
          <button type="button" id="aiChatNewBtn" class="ai-chat-hdr-btn" title="Cuộc trò chuyện mới">🗑️ Mới</button>
          <button type="button" id="aiChatCloseBtn" class="ai-chat-hdr-btn" aria-label="Đóng chat">✕</button>
        </div>
      </div>
      <div id="aiChatLockNotice" class="ai-chat-lock-notice" hidden>
        🔒 <strong>Gia sư AI tạm nghỉ trong giờ làm bài kiểm tra.</strong><br>
        Em hãy nộp bài xong rồi hỏi AI giải thích chi tiết nhé!
      </div>
      <div id="aiChatMessages" class="ai-chat-messages" aria-live="polite"></div>
      <div id="aiChatChips" class="ai-chat-chips" aria-label="Gợi ý hỏi nhanh">
        ${chips.map((c) => `<button type="button" class="ai-chat-chip">${escapeChatHtml(c)}</button>`).join("")}
      </div>
      <p id="aiChatInlineError" class="ai-chat-inline-err" hidden></p>
      <form id="aiChatForm" class="ai-chat-form" autocomplete="off">
        <input type="text" id="aiChatInput" class="ai-chat-input" maxlength="500" placeholder="Nhập câu hỏi Tin học của em..." aria-label="Nhập câu hỏi cho Gia sư AI">
        <button type="submit" id="aiChatSendBtn" class="ai-chat-send-btn" aria-label="Gửi câu hỏi">Gửi</button>
      </form>
    `;

    document.body.appendChild(toggleBtn);
    document.body.appendChild(win);

    document.getElementById("aiChatCloseBtn")?.addEventListener("click", dongCuaSoChat);
    document.getElementById("aiChatNewBtn")?.addEventListener("click", xoaHoiThoaiChat);
    document.getElementById("aiChatForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("aiChatInput");
      if (inp) guiCauHoiAi(inp.value);
    });
    win.querySelectorAll(".ai-chat-chip").forEach((chip) => {
      chip.addEventListener("click", () => guiCauHoiAi(chip.textContent));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && chatOpen) dongCuaSoChat();
    });
    document.addEventListener("fullscreenchange", capNhatTrangThaiAnHienNutNoi);
    window.addEventListener("scroll", capNhatTrangThaiAnHienNutNoi, { passive: true });
    window.addEventListener("resize", capNhatTrangThaiAnHienNutNoi, { passive: true });

    // Theo dõi lớp .is-immersive-fullscreen để tự ẩn nút nổi trong 2D/3D Fullscreen
    const obs = new MutationObserver(capNhatTrangThaiAnHienNutNoi);
    obs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });

    if (layTrangHienTai() === "lam-bai.html") {
      lockPollTimer = setInterval(() => {
        capNhatTrangThaiKhoaChongGianLan();
        capNhatTrangThaiAnHienNutNoi();
      }, 1200);
    }

    capNhatHienThiHanMuc();
    capNhatTrangThaiKhoaChongGianLan();
    capNhatTrangThaiAnHienNutNoi();
    veDanhSachTinNhan();
  }

  window.moGiaSuAiChat = moCuaSoChat;
  window.dongGiaSuAiChat = dongCuaSoChat;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", khoiTaoGiaoDienChatbot);
  } else {
    khoiTaoGiaoDienChatbot();
  }
})();
