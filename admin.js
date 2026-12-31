let mediaDangChinhSua = null;
let danhSachCauHoiTam = [];
let duLieuBaiHocAdmin = [];
let tenGiaoVienHienTai = "";
let lanTaiDanhSachBaiHocAdmin = 0;
let viTriDangSua = -1;
let idBaiHocDangSua = null;
let idBaiHocChoLuu = null;
let dangLuuBaiHoc = false;
let oDangChon = "qText";
let taiKhoanDangNhap = null;
let danhSachTaiKhoanGiaoVien = [];
let tenDangNhapTaiKhoanDangSua = null;

function layKhoaBanNhap() {
  return `${TIEN_TO_BAN_NHAP}${khoaTheoTenGiaoVien(tenGiaoVienHienTai)}`;
}

function chuyenDoiHienMatKhau(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const seHien = input.type === "password";
  input.type = seHien ? "text" : "password";
  if (btn) {
    btn.textContent = seHien ? "🙈" : "👁️";
    btn.setAttribute("aria-label", seHien ? "Ẩn mật khẩu" : "Hiện mật khẩu");
    btn.title = seHien ? "Ẩn mật khẩu" : "Hiện mật khẩu";
  }
}

async function postAuthenticatedApi(action, payload = {}, options = {}) {
  const sessionToken = taiKhoanDangNhap && taiKhoanDangNhap.sessionToken;
  if (!["login", "getLoginSalt"].includes(action) && !sessionToken) {
    throw new Error("Phiên đăng nhập đã hết. Hãy đăng nhập lại.");
  }

  const controller = new AbortController();
  const externalSignal = options && options.signal;
  let abortedByUser = false;
  const onExternalAbort = () => {
    abortedByUser = true;
    controller.abort();
  };
  if (externalSignal) {
    if (externalSignal.aborted) {
      abortedByUser = true;
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }
  const timeoutMs = Number(options && options.timeoutMs) > 0
    ? Number(options.timeoutMs)
    : (action === "login" && !payload.passwordProof ? 300000 : action === "generateLessonWithAI" ? 90000 : 30000);
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action,
        ...payload,
        ...(sessionToken ? { sessionToken } : {})
      }),
      signal: controller.signal
    });
    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (error) {
      throw new Error(responseText.replace(/^Error:\s*/, "") || `Máy chủ trả về HTTP ${response.status}`);
    }
    if (!response.ok || data.success !== true) {
      throw new Error(data.error || `Máy chủ trả về HTTP ${response.status}`);
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      if (abortedByUser) {
        const cancelErr = new Error("Đã hủy yêu cầu tạo bản nháp AI.");
        cancelErr.name = "UserCancelledError";
        throw cancelErr;
      }
      if (action === "login") {
        const waitLimit = payload.passwordProof ? "30 giây" : "5 phút";
        throw new Error(`Đăng nhập chưa hoàn tất sau ${waitLimit}. Kiểm tra Apps Script → Executions trước khi thử lại.`);
      }
      if (action === "generateLessonWithAI") {
        throw new Error("AI đang phản hồi quá lâu (quá 90 giây). Thầy thử giảm số lượng câu hỏi hoặc bấm tạo lại.");
      }
      throw new Error("Máy chủ xác thực phản hồi quá lâu. Hãy kiểm tra Apps Script đã được triển khai và thử lại.");
    }
    if (error instanceof TypeError) {
      throw new Error("Không kết nối được Apps Script. Hãy kiểm tra URL triển khai, quyền truy cập và kết nối mạng.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

async function kiemTraPhienBanBackend() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(`${SCRIPT_URL}?action=health`, {
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`Máy chủ trả về HTTP ${response.status}`);
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error("Apps Script không trả về thông tin phiên bản.");
    }
    if (!SUPPORTED_BACKEND_VERSIONS.includes(data.version)) {
      throw new Error(
        "Apps Script đang chạy phiên bản cũ hoặc URL chưa đúng. Hãy cập nhật Code.gs từ lesson_backend.gs, triển khai New version và kiểm tra SCRIPT_URL."
      );
    }
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Không nhận được phản hồi kiểm tra phiên bản từ Apps Script trong 30 giây.");
    }
    if (error instanceof TypeError) {
      throw new Error("Không kết nối được Apps Script. Hãy kiểm tra URL triển khai và kết nối mạng.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function coHoTroXacMinhMatKhauTrenTrinhDuyet() {
  return Boolean(
    window.crypto
    && window.crypto.subtle
    && window.crypto.getRandomValues
    && typeof TextEncoder !== "undefined"
    && typeof btoa === "function"
  );
}

function maHoaBase64Url(bytes) {
  let binary = "";
  bytes.forEach((value) => { binary += String.fromCharCode(value); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function taoSaltNgauNhien() {
  return maHoaBase64Url(window.crypto.getRandomValues(new Uint8Array(32)));
}

async function taoPasswordProof(password, salt) {
  const passwordKey = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await window.crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: new TextEncoder().encode(salt),
    iterations: 100000,
    hash: "SHA-256"
  }, passwordKey, 256);
  return maHoaBase64Url(new Uint8Array(derivedBits));
}

function hienThiTrangThaiDangNhap(message, isError = false) {
  const status = document.getElementById("trangThaiHoSoGiaoVien");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
}

async function xuLyDangNhapGiaoVien(event) {
  event.preventDefault();
  const usernameInput = document.getElementById("tenDangNhap");
  const passwordInput = document.getElementById("matKhauDangNhap");
  const submitButton = event.currentTarget.querySelector('button[type="submit"]');
  const username = usernameInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  submitButton.disabled = true;
  hienThiTrangThaiDangNhap("Đang kiểm tra máy chủ...");
  try {
    await kiemTraPhienBanBackend();
    const saltResult = await postAuthenticatedApi("getLoginSalt", { username });
    let loginPayload = { username, password };
    if (coHoTroXacMinhMatKhauTrenTrinhDuyet()) {
      const passwordSalt = saltResult.salt || taoSaltNgauNhien();
      hienThiTrangThaiDangNhap(
        saltResult.salt
          ? "Đang xác minh mật khẩu an toàn trên trình duyệt..."
          : "Đang khởi tạo xác minh mật khẩu an toàn..."
      );
      loginPayload = {
        username,
        passwordProof: await taoPasswordProof(password, passwordSalt),
        ...(!saltResult.salt ? { password, passwordSalt } : {})
      };
    } else {
      hienThiTrangThaiDangNhap("Đang xác minh tài khoản...");
    }
    const result = await postAuthenticatedApi("login", loginPayload);
    if (!result.user || !result.sessionToken) {
      throw new Error("Máy chủ trả về phiên đăng nhập không hợp lệ.");
    }
    taiKhoanDangNhap = { ...result.user, sessionToken: result.sessionToken };
    tenGiaoVienHienTai = result.user.name;
    luuPhienDangNhapGiaoVien();
    chuyenKhoDuLieuTheoTenTaiKhoan(result.user.previousNames, result.user.name);
    moKhoGiaoVienSauDangNhap();
  } catch (error) {
    console.error("Đăng nhập giáo viên thất bại:", error);
    hienThiTrangThaiDangNhap(error.message, true);
  } finally {
    passwordInput.value = "";
    submitButton.disabled = false;
  }
}

function chuyenKhoDuLieuTheoTenTaiKhoan(previousNames, currentName) {
  if (!Array.isArray(previousNames)) return;
  previousNames.forEach((previousName) => {
    if (typeof previousName !== "string" || previousName.toLowerCase() === currentName.toLowerCase()) return;

    try {
      const oldLessonKey = layKhoaKhoBai(previousName);
      const oldLessonsRaw = localStorage.getItem(oldLessonKey);
      const currentLessons = docKhoBaiGiaoVien(currentName);
      const previousLessons = docKhoBaiGiaoVien(previousName);
      const knownIds = new Set(currentLessons.map((lesson) => String(lesson.id)));
      const migratedLessons = previousLessons
        .filter((lesson) => !knownIds.has(String(lesson.id)))
        .map((lesson) => ({ ...lesson, giaoVien: currentName }));
      if (migratedLessons.length > 0) {
        luuKhoBaiGiaoVien(currentName, currentLessons.concat(migratedLessons));
      }
      if (oldLessonsRaw) localStorage.removeItem(oldLessonKey);

      const oldDraftKey = `${TIEN_TO_BAN_NHAP}${khoaTheoTenGiaoVien(previousName)}`;
      const newDraftKey = layKhoaBanNhap();
      const oldDraft = localStorage.getItem(oldDraftKey);
      if (oldDraft && !localStorage.getItem(newDraftKey)) localStorage.setItem(newDraftKey, oldDraft);
      if (oldDraft) localStorage.removeItem(oldDraftKey);
    } catch (error) {
      console.error(`Không thể chuyển dữ liệu cục bộ từ hồ sơ "${previousName}":`, error);
    }
  });
}

function moKhoGiaoVienSauDangNhap() {
  try {
    const danhSach = docDanhSachHoSoGiaoVien();
    if (!danhSach.some((name) => name.toLowerCase() === tenGiaoVienHienTai.toLowerCase())) {
      danhSach.push(tenGiaoVienHienTai);
      localStorage.setItem(KHOA_DANH_SACH_GIAO_VIEN, JSON.stringify({ version: 1, names: danhSach }));
    }
  } catch (error) {
    console.error("Không thể cập nhật danh sách hồ sơ cục bộ:", error);
  }

  document.getElementById("teacherLoginForm").hidden = true;
  document.getElementById("taiKhoanGiaoVienDangNhap").hidden = false;
  document.getElementById("hoSoGiaoVien")?.classList.add("is-signed-in");
  document.getElementById("tenTaiKhoanDangNhap").textContent = tenGiaoVienHienTai;
  document.getElementById("tenDangNhapDangNhap").textContent = `Tên đăng nhập: ${taiKhoanDangNhap.username}`;
  document.getElementById("vaiTroTaiKhoanDangNhap").textContent = taiKhoanDangNhap.role === "admin"
    ? "Quản trị viên"
    : "Giáo viên";
  document.getElementById("giaoVienDangChon").textContent = tenGiaoVienHienTai;
  document.getElementById("teacherWorkspace").hidden = false;
  document.getElementById("dieuHuongGiaoVien").hidden = false;

  const laQuanTriVien = taiKhoanDangNhap.role === "admin";
  document.getElementById("linkQuanLyTaiKhoan").hidden = !laQuanTriVien;
  document.getElementById("quanLyTaiKhoan").hidden = !laQuanTriVien;
  document.getElementById("linkKetQuaHocTap").hidden = !laQuanTriVien;
  document.getElementById("ketQuaHocTap").hidden = !laQuanTriVien;
  document.getElementById("btnNhapBaiHocCu").hidden = !laQuanTriVien;
  document.getElementById("timKiemBaiHocAdmin").value = "";

  hienThiTrangThaiDangNhap(`Đã đăng nhập với tên ${taiKhoanDangNhap.username}.`);
  capNhatCanhBaoTenAdmin();
  datLaiFormBaiHoc();
  khoiPhucBanNhap();
  taiDanhSachBaiHocAdmin();
  if (laQuanTriVien) {
    taiDanhSachTaiKhoanGiaoVien();
    taiDanhSachLopKetQua();
    capNhatQuyenSoHuuBaiHocCu();
  }
  taiBaiNopMindmapAdmin(true);
  taiBaiNopWordAdmin(true);
}

async function capNhatQuyenSoHuuBaiHocCu() {
  const sessionToken = taiKhoanDangNhap && taiKhoanDangNhap.sessionToken;
  if (!sessionToken) return;

  try {
    const result = await postAuthenticatedApi("migrateLegacyLessonOwners");
    if (!taiKhoanDangNhap || taiKhoanDangNhap.sessionToken !== sessionToken) return;
    if (result.migrated) {
      taiDanhSachBaiHocAdmin();
      hienThiTrangThaiDangNhap("Đã đăng nhập; quyền sở hữu bài học cũ đã được cập nhật.");
    }
  } catch (error) {
    if (!taiKhoanDangNhap || taiKhoanDangNhap.sessionToken !== sessionToken) return;
    console.error("Không thể cập nhật quyền sở hữu bài học cũ:", error);
    hienThiTrangThaiDangNhap(
      `Đã đăng nhập nhưng không thể cập nhật quyền sở hữu bài học cũ: ${error.message}`,
      true
    );
  }
}

async function nhapBaiHocTuSheetCu() {
  if (!taiKhoanDangNhap || taiKhoanDangNhap.role !== "admin") {
    alert("Chỉ quản trị viên mới có thể nhập bài từ Sheet cũ.");
    return;
  }
  if (!confirm("Sao chép bài từ Sheet cũ vào kho hiện tại? Bài trùng ID sẽ được bỏ qua; Sheet nguồn không bị thay đổi.")) {
    return;
  }

  const button = document.getElementById("btnNhapBaiHocCu");
  const status = document.getElementById("trangThaiNhapBaiHocCu");
  button.disabled = true;
  status.textContent = "Đang nhập bài từ Sheet cũ...";
  status.classList.remove("error");
  try {
    const result = await postAuthenticatedApi("importLegacyLessons");
    if (!Number.isInteger(result.imported) || !Number.isInteger(result.skipped)) {
      throw new Error("Máy chủ trả về số lượng bài nhập không hợp lệ.");
    }
    status.textContent = result.imported === 0 && result.skipped === 0
      ? "Không tìm thấy bài có ID để nhập trong tab Lessons."
      : `Đã nhập ${result.imported} bài mới, bỏ qua ${result.skipped} bài trùng ID. Sheet nguồn không bị thay đổi.`;
    taiDanhSachBaiHocAdmin();
  } catch (error) {
    console.error("Không thể nhập bài từ Sheet cũ:", error);
    status.textContent = `Không thể nhập bài: ${error.message}`;
    status.classList.add("error");
  } finally {
    button.disabled = false;
  }
}

function luuPhienDangNhapGiaoVien() {
  try {
    if (taiKhoanDangNhap && taiKhoanDangNhap.sessionToken) {
      sessionStorage.setItem(KHOA_PHIEN_GIAO_VIEN, JSON.stringify(taiKhoanDangNhap));
    }
  } catch (error) {
    console.warn("Không thể lưu phiên đăng nhập vào sessionStorage:", error);
  }
}

function xoaPhienDangNhapGiaoVien() {
  try {
    sessionStorage.removeItem(KHOA_PHIEN_GIAO_VIEN);
  } catch (error) {
    console.warn("Không thể xóa phiên đăng nhập:", error);
  }
}

function khoiPhucPhienDangNhapGiaoVien() {
  try {
    const raw = sessionStorage.getItem(KHOA_PHIEN_GIAO_VIEN);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved || !saved.sessionToken || !saved.username || !saved.name) return false;
    taiKhoanDangNhap = saved;
    tenGiaoVienHienTai = saved.name;
    moKhoGiaoVienSauDangNhap();
    return true;
  } catch (error) {
    xoaPhienDangNhapGiaoVien();
    return false;
  }
}

function dangXuatGiaoVien() {
  taiKhoanDangNhap = null;
  tenGiaoVienHienTai = "";
  xoaPhienDangNhapGiaoVien();
  document.getElementById("teacherWorkspace").hidden = true;
  document.getElementById("dieuHuongGiaoVien").hidden = true;
  document.getElementById("taiKhoanGiaoVienDangNhap").hidden = true;
  document.getElementById("teacherLoginForm").hidden = false;
  document.getElementById("hoSoGiaoVien")?.classList.remove("is-signed-in");
  document.getElementById("linkQuanLyTaiKhoan").hidden = true;
  document.getElementById("quanLyTaiKhoan").hidden = true;
  document.getElementById("linkKetQuaHocTap").hidden = true;
  document.getElementById("ketQuaHocTap").hidden = true;
  const banner = document.getElementById("canhBaoTenHienThiAdmin");
  if (banner) banner.hidden = true;
  hienThiTrangThaiDangNhap("Đã đăng xuất khỏi không gian giáo viên.");
}

function thongBaoTaiKhoanGiaoVien(message, isError = false) {
  const status = document.getElementById("trangThaiTaiKhoanGiaoVien");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function batDauSuaTaiKhoanGiaoVien(account) {
  tenDangNhapTaiKhoanDangSua = account.username;
  document.getElementById("tenDangNhapForm").value = account.username;
  document.getElementById("tenDangNhapForm").disabled = true;
  document.getElementById("tenTaiKhoanForm").value = account.name;
  const isCurrentAccount = account.username === taiKhoanDangNhap.username;
  const roleInput = document.getElementById("vaiTroTaiKhoanForm");
  roleInput.value = account.role;
  roleInput.disabled = isCurrentAccount;
  const passwordInput = document.getElementById("matKhauTaiKhoanForm");
  passwordInput.required = !account.passwordSet;
  passwordInput.value = "";
  document.getElementById("goiYMatKhauTaiKhoan").textContent =
    account.passwordSet
      ? "Để trống nếu không muốn đổi mật khẩu. Mật khẩu mới cần ít nhất 12 ký tự."
      : "Tài khoản này chưa có mật khẩu. Hãy đặt mật khẩu mới, ít nhất 12 ký tự.";
  document.getElementById("btnLuuTaiKhoan").textContent = "Lưu thay đổi";
  document.getElementById("btnHuySuaTaiKhoan").hidden = false;
  document.getElementById("tenTaiKhoanForm").focus();
}

function huySuaTaiKhoanGiaoVien() {
  tenDangNhapTaiKhoanDangSua = null;
  const form = document.getElementById("teacherAccountForm");
  form.reset();
  document.getElementById("tenDangNhapForm").disabled = false;
  document.getElementById("vaiTroTaiKhoanForm").disabled = false;
  document.getElementById("matKhauTaiKhoanForm").required = true;
  document.getElementById("goiYMatKhauTaiKhoan").textContent =
    "Ít nhất 12 ký tự; khi sửa, để trống nếu không đổi.";
  document.getElementById("btnLuuTaiKhoan").textContent = "Tạo tài khoản";
  document.getElementById("btnHuySuaTaiKhoan").hidden = true;
}

function hienThiDanhSachTaiKhoanGiaoVien() {
  const container = document.getElementById("danhSachTaiKhoanGiaoVien");
  if (!container) return;
  container.replaceChildren();

  if (danhSachTaiKhoanGiaoVien.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.textContent = "Chưa có tài khoản giáo viên nào được cấp quyền.";
    container.appendChild(emptyState);
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "table-scroll";
  const table = document.createElement("table");
  table.className = "teacher-account-table";
  const head = document.createElement("thead");
  const headingRow = document.createElement("tr");
  ["Giáo viên", "Tên đăng nhập", "Vai trò", "Trạng thái", "Thao tác"].forEach((label) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    headingRow.appendChild(cell);
  });
  head.appendChild(headingRow);
  const body = document.createElement("tbody");

  danhSachTaiKhoanGiaoVien
    .slice()
    .sort((a, b) => a.username.localeCompare(b.username))
    .forEach((account) => {
      const row = document.createElement("tr");
      [
        account.name,
        account.username,
        account.role === "admin" ? "Quản trị viên" : "Giáo viên",
        account.active ? "Đang hoạt động" : "Đã khóa"
      ].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

      const actions = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "account-row-actions";
      const laTaiKhoanHienTai = account.username === taiKhoanDangNhap.username;
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "btn-edit";
      editButton.textContent = "Sửa";
      editButton.addEventListener("click", () => batDauSuaTaiKhoanGiaoVien(account));
      actionGroup.appendChild(editButton);

      if (!laTaiKhoanHienTai) {
        const activeButton = document.createElement("button");
        activeButton.type = "button";
        activeButton.className = account.active ? "btn-secondary" : "btn-success";
        activeButton.textContent = account.active ? "Khóa" : "Mở khóa";
        activeButton.addEventListener("click", () => doiTrangThaiTaiKhoanGiaoVien(account));
        actionGroup.appendChild(activeButton);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn-delete";
        deleteButton.textContent = "Xóa";
        deleteButton.addEventListener("click", () => xoaTaiKhoanGiaoVien(account));
        actionGroup.appendChild(deleteButton);
      }

      actions.appendChild(actionGroup);
      row.appendChild(actions);
      body.appendChild(row);
    });

  table.append(head, body);
  wrapper.appendChild(table);
  container.appendChild(wrapper);
}

async function taiDanhSachTaiKhoanGiaoVien() {
  thongBaoTaiKhoanGiaoVien("Đang tải danh sách tài khoản...");
  try {
    const result = await postAuthenticatedApi("listTeacherAccounts");
    danhSachTaiKhoanGiaoVien = result.accounts;
    hienThiDanhSachTaiKhoanGiaoVien();
    thongBaoTaiKhoanGiaoVien(`Có ${danhSachTaiKhoanGiaoVien.length} tài khoản được cấp quyền.`);
  } catch (error) {
    console.error("Không tải được tài khoản giáo viên:", error);
    thongBaoTaiKhoanGiaoVien(error.message, true);
  }
}

async function luuTaiKhoanGiaoVien(event) {
  event.preventDefault();
  const username = document.getElementById("tenDangNhapForm").value.trim().toLowerCase();
  const name = document.getElementById("tenTaiKhoanForm").value.trim();
  const role = document.getElementById("vaiTroTaiKhoanForm").value;
  const password = document.getElementById("matKhauTaiKhoanForm").value;
  if (!username || !name || (!tenDangNhapTaiKhoanDangSua && !password)) {
    thongBaoTaiKhoanGiaoVien("Vui lòng nhập tên đăng nhập, tên hiển thị và mật khẩu.", true);
    return;
  }

  const isChangingOwnPassword = Boolean(
    password
    && taiKhoanDangNhap
    && username === taiKhoanDangNhap.username
  );
  try {
    const payload = { username, name, role };
    if (password) payload.password = password;
    const result = await postAuthenticatedApi("saveTeacherAccount", payload);
    if (result.account.username === taiKhoanDangNhap.username) {
      const previousName = tenGiaoVienHienTai;
      taiKhoanDangNhap.name = result.account.name;
      tenGiaoVienHienTai = result.account.name;
      if (previousName !== result.account.name) {
        chuyenKhoDuLieuTheoTenTaiKhoan(result.account.previousNames, result.account.name);
      }
      document.getElementById("tenTaiKhoanDangNhap").textContent = result.account.name;
      document.getElementById("giaoVienDangChon").textContent = result.account.name;
      capNhatCanhBaoTenAdmin();
    }
    huySuaTaiKhoanGiaoVien();
    if (isChangingOwnPassword) {
      dangXuatGiaoVien();
      hienThiTrangThaiDangNhap("Mật khẩu đã đổi. Hãy đăng nhập lại bằng mật khẩu mới.");
      return;
    }
    await taiDanhSachTaiKhoanGiaoVien();
    thongBaoTaiKhoanGiaoVien(`Đã lưu tài khoản ${result.account.username}.`);
  } catch (error) {
    console.error("Không thể lưu tài khoản giáo viên:", error);
    thongBaoTaiKhoanGiaoVien(error.message, true);
  } finally {
    document.getElementById("matKhauTaiKhoanForm").value = "";
  }
}

async function doiTrangThaiTaiKhoanGiaoVien(account) {
  const actionText = account.active ? "khóa" : "mở khóa";
  if (!confirm(`Bạn có chắc muốn ${actionText} tài khoản ${account.username}?`)) return;
  try {
    await postAuthenticatedApi("setTeacherAccountActive", {
      username: account.username,
      active: !account.active
    });
    await taiDanhSachTaiKhoanGiaoVien();
  } catch (error) {
    console.error("Không thể đổi trạng thái tài khoản:", error);
    thongBaoTaiKhoanGiaoVien(error.message, true);
  }
}

async function xoaTaiKhoanGiaoVien(account) {
  if (!confirm(`Xóa tài khoản ${account.username} khỏi ứng dụng?`)) return;
  try {
    await postAuthenticatedApi("deleteTeacherAccount", { username: account.username });
    if (tenDangNhapTaiKhoanDangSua === account.username) huySuaTaiKhoanGiaoVien();
    await taiDanhSachTaiKhoanGiaoVien();
  } catch (error) {
    console.error("Không thể xóa quyền truy cập tài khoản:", error);
    thongBaoTaiKhoanGiaoVien(error.message, true);
  }
}

function thongBaoBanNhap(noiDung, laLoi = false) {
  const thongBao = document.getElementById("trangThaiBanNhap");
  if (!thongBao) return;
  thongBao.textContent = noiDung;
  thongBao.classList.toggle("error", laLoi);
}

function datLaiFormBaiHoc() {
  document.getElementById("monHoc").value = "";
  const lopHoc = document.getElementById("lopHoc");
  if (lopHoc) lopHoc.value = "";
  document.getElementById("chuDe").value = "";
  document.getElementById("tieuDe").value = "";
  document.getElementById("tomTat").innerHTML = "";
  document.getElementById("thoiLuongPhut").value = "0";
  document.getElementById("tronCauHoi").checked = false;
  document.getElementById("tronDapAn").checked = false;
  if (document.getElementById("trangThaiBaiHoc")) document.getElementById("trangThaiBaiHoc").value = "published";
  if (document.getElementById("maTruyCapBaiHoc")) document.getElementById("maTruyCapBaiHoc").value = "";
  if (document.getElementById("thoiGianMo")) document.getElementById("thoiGianMo").value = "";
  if (document.getElementById("thoiGianDong")) document.getElementById("thoiGianDong").value = "";
  if (document.getElementById("gioiHanLuotNop")) document.getElementById("gioiHanLuotNop").value = "0";
  if (document.getElementById("hocKyBaiHoc")) document.getElementById("hocKyBaiHoc").value = "";
  if (document.getElementById("chiChoPhepKiemTra")) document.getElementById("chiChoPhepKiemTra").checked = false;
  taiTaiLieuVaoForm(null);
  danhSachCauHoiTam = [];
  viTriDangSua = -1;
  idBaiHocDangSua = null;
  idBaiHocChoLuu = null;
  capNhatTrangThaiSuaBaiHoc();
  xoaFormCauHoi();
  hienThiDanhSachCauHoiTam();
}

function capNhatTrangThaiSuaBaiHoc() {
  const nutLuu = document.getElementById("btnLuuBaiHoc");
  const nutHuy = document.getElementById("btnHuySuaBaiHoc");
  if (nutLuu) nutLuu.textContent = idBaiHocDangSua ? "Cập nhật bài ở kho chung" : "Lưu lên kho chung";
  if (nutHuy) nutHuy.style.display = idBaiHocDangSua ? "inline-block" : "none";
}

function themDongTaiLieuForm(title = "", url = "") {
  const container = document.getElementById("danhSachTaiLieuForm");
  if (!container) return;
  if (container.querySelectorAll(".material-form-row").length >= 12) {
    alert("Mỗi bài học đính kèm tối đa 12 tài liệu.");
    return;
  }
  const row = document.createElement("div");
  row.className = "material-form-row";
  row.innerHTML = `
    <input type="text" class="material-title-input" maxlength="120" placeholder="Tên tài liệu (VD: Slide bài 1 PDF)" value="${maHoaHTML(title)}">
    <input type="url" class="material-url-input" maxlength="500" placeholder="https://drive.google.com/file/d/... hoặc link PDF" value="${maHoaHTML(url)}">
    <button type="button" class="btn-delete btn-sm" onclick="this.closest('.material-form-row').remove(); luuBanNhap();">Xóa</button>
  `;
  container.appendChild(row);
}

function docTaiLieuTuForm() {
  const videoUrl = (document.getElementById("videoBaiGiang")?.value || "").trim();
  const materials = [];
  document.querySelectorAll("#danhSachTaiLieuForm .material-form-row").forEach((row) => {
    const title = (row.querySelector(".material-title-input")?.value || "").trim();
    const url = (row.querySelector(".material-url-input")?.value || "").trim();
    if (url) {
      materials.push({ title: title || "Tài liệu đính kèm", url });
    }
  });
  return { videoUrl, materials };
}

function taiTaiLieuVaoForm(taiLieu) {
  const videoEl = document.getElementById("videoBaiGiang");
  const container = document.getElementById("danhSachTaiLieuForm");
  if (videoEl) videoEl.value = (taiLieu && typeof taiLieu.videoUrl === "string") ? taiLieu.videoUrl : "";
  if (container) {
    container.innerHTML = "";
    const list = taiLieu && Array.isArray(taiLieu.materials) ? taiLieu.materials : [];
    list.forEach((m) => {
      if (m && m.url) themDongTaiLieuForm(m.title || "", m.url);
    });
  }
}

function layDuLieuBanNhap() {
  const loaiCauHoi = document.getElementById("loaiCauHoi").value;
  const points = Number(document.getElementById("diemToiDaCauHoi").value);
  let cauHoiDangSoan;
  if (loaiCauHoi === "essay") {
    cauHoiDangSoan = {
      type: "essay",
      q: document.getElementById("qText").innerHTML,
      rubric: docBaremTuForm(),
      points,
      explanation: document.getElementById("questionExplanation").innerHTML
    };
  } else if (loaiCauHoi === "trueFalse") {
    cauHoiDangSoan = {
      type: "trueFalse",
      q: document.getElementById("qText").innerHTML,
      statements: ["tfA", "tfB", "tfC", "tfD"].map((id) => document.getElementById(id).innerHTML),
      answers: ["tfAnsA", "tfAnsB", "tfAnsC", "tfAnsD"].map((id) => document.getElementById(id).value === "true"),
      points,
      explanation: document.getElementById("questionExplanation").innerHTML
    };
  } else {
    cauHoiDangSoan = {
      q: document.getElementById("qText").innerHTML,
      opts: ["optA", "optB", "optC", "optD"].map((id) => document.getElementById(id).innerHTML),
      ans: Number(document.getElementById("correctOpt").value),
      points,
      explanation: document.getElementById("questionExplanation").innerHTML
    };
  }
  return {
    version: 1,
    monHoc: document.getElementById("monHoc").value,
    lopHoc: document.getElementById("lopHoc") ? document.getElementById("lopHoc").value : "",
    chuDe: document.getElementById("chuDe").value,
    tieuDe: document.getElementById("tieuDe").value,
    tomTat: document.getElementById("tomTat").innerHTML,
    thoiLuongPhut: document.getElementById("thoiLuongPhut").value,
    tronCauHoi: document.getElementById("tronCauHoi").checked,
    tronDapAn: document.getElementById("tronDapAn").checked,
    trangThai: document.getElementById("trangThaiBaiHoc")?.value || "published",
    maTruyCap: document.getElementById("maTruyCapBaiHoc")?.value || "",
    thoiGianMo: document.getElementById("thoiGianMo")?.value || "",
    thoiGianDong: document.getElementById("thoiGianDong")?.value || "",
    gioiHanLuotNop: document.getElementById("gioiHanLuotNop")?.value || "0",
    hocKy: document.getElementById("hocKyBaiHoc")?.value || "",
    chiKiemTra: document.getElementById("chiChoPhepKiemTra")?.checked === true,
    taiLieu: docTaiLieuTuForm(),
    cauHoiDangSoan,
    danhSachCauHoiTam,
    viTriDangSua,
    baiHocDangSuaId: idBaiHocDangSua,
    baiHocChoLuuId: idBaiHocChoLuu
  };
}

function luuBanNhap() {
  if (!document.getElementById("danhSachCauHoiDaThem") || !tenGiaoVienHienTai) return;
  try {
    localStorage.setItem(layKhoaBanNhap(), JSON.stringify(layDuLieuBanNhap()));
    thongBaoBanNhap("Bản nháp đã được tự lưu trên trình duyệt này.");
  } catch (error) {
    console.error("Không thể lưu bản nháp bài học:", error);
    thongBaoBanNhap("Không thể tự lưu bản nháp trên trình duyệt này.", true);
  }
}

function khoiPhucBanNhap() {
  if (!tenGiaoVienHienTai) return;
  try {
    const duLieuDaLuu = localStorage.getItem(layKhoaBanNhap());
    if (!duLieuDaLuu) return;

    const banNhap = JSON.parse(duLieuDaLuu);
    const cauHoiDangSoan = banNhap.cauHoiDangSoan;
    const cauHoiDangSoanHopLe = cauHoiDangSoan && (
      cauHoiDangSoan.type === "essay"
        ? typeof cauHoiDangSoan.q === "string"
          && laBaremHopLe(cauHoiDangSoan.rubric, true)
          && (cauHoiDangSoan.points === undefined || laDiemCauHoiHopLe(cauHoiDangSoan.points, true))
        : laCauHoiHopLe(cauHoiDangSoan, true)
    );
    if (
      !banNhap
      || banNhap.version !== 1
      || typeof banNhap.monHoc !== "string"
      || (banNhap.lopHoc !== undefined
        && (typeof banNhap.lopHoc !== "string"
          || !/^(?:[1-9]|1[0-2])?$/.test(banNhap.lopHoc)))
      || typeof banNhap.chuDe !== "string"
      || typeof banNhap.tieuDe !== "string"
      || typeof banNhap.tomTat !== "string"
      || (banNhap.thoiLuongPhut !== undefined
        && (!Number.isInteger(Number(banNhap.thoiLuongPhut))
          || Number(banNhap.thoiLuongPhut) < 0
          || Number(banNhap.thoiLuongPhut) > 480))
      || (banNhap.tronCauHoi !== undefined && typeof banNhap.tronCauHoi !== "boolean")
      || (banNhap.tronDapAn !== undefined && typeof banNhap.tronDapAn !== "boolean")
      || (banNhap.baiHocDangSuaId !== undefined
        && banNhap.baiHocDangSuaId !== null
        && typeof banNhap.baiHocDangSuaId !== "string")
      || (banNhap.baiHocChoLuuId !== undefined
        && banNhap.baiHocChoLuuId !== null
        && (typeof banNhap.baiHocChoLuuId !== "string"
          || !/^[a-z0-9-]{1,64}$/.test(banNhap.baiHocChoLuuId)))
      || !Array.isArray(banNhap.danhSachCauHoiTam)
      || !banNhap.danhSachCauHoiTam.every((item) => laCauHoiHopLe(item, true))
      || !cauHoiDangSoanHopLe
    ) {
      throw new Error("Bản nháp không đúng định dạng");
    }

    document.getElementById("monHoc").value = banNhap.monHoc;
    if (document.getElementById("lopHoc")) {
      document.getElementById("lopHoc").value = banNhap.lopHoc || "";
    }
    document.getElementById("chuDe").value = banNhap.chuDe;
    document.getElementById("tieuDe").value = banNhap.tieuDe;
    document.getElementById("tomTat").innerHTML = banNhap.tomTat;
    document.getElementById("thoiLuongPhut").value = String(banNhap.thoiLuongPhut || 0);
    document.getElementById("tronCauHoi").checked = banNhap.tronCauHoi === true;
    document.getElementById("tronDapAn").checked = banNhap.tronDapAn === true;
    if (document.getElementById("trangThaiBaiHoc")) {
      document.getElementById("trangThaiBaiHoc").value = banNhap.trangThai === "hidden" ? "hidden" : "published";
    }
    if (document.getElementById("maTruyCapBaiHoc")) {
      document.getElementById("maTruyCapBaiHoc").value = banNhap.maTruyCap || "";
    }
    if (document.getElementById("thoiGianMo")) document.getElementById("thoiGianMo").value = banNhap.thoiGianMo || "";
    if (document.getElementById("thoiGianDong")) document.getElementById("thoiGianDong").value = banNhap.thoiGianDong || "";
    if (document.getElementById("gioiHanLuotNop")) document.getElementById("gioiHanLuotNop").value = String(banNhap.gioiHanLuotNop || 0);
    if (document.getElementById("hocKyBaiHoc")) document.getElementById("hocKyBaiHoc").value = banNhap.hocKy || "";
    if (document.getElementById("chiChoPhepKiemTra")) document.getElementById("chiChoPhepKiemTra").checked = banNhap.chiKiemTra === true;
    taiTaiLieuVaoForm(banNhap.taiLieu || null);
    document.getElementById("qText").innerHTML = cauHoiDangSoan.q;
    document.getElementById("questionExplanation").innerHTML = cauHoiDangSoan.explanation || "";
    if (cauHoiDangSoan.type === "essay") {
      document.getElementById("loaiCauHoi").value = "essay";
      taiBaremVaoForm(cauHoiDangSoan.rubric);
    } else if (cauHoiDangSoan.type === "trueFalse") {
      document.getElementById("loaiCauHoi").value = "trueFalse";
      ["tfA", "tfB", "tfC", "tfD"].forEach((id, index) => {
        document.getElementById(id).innerHTML = cauHoiDangSoan.statements[index];
      });
      ["tfAnsA", "tfAnsB", "tfAnsC", "tfAnsD"].forEach((id, index) => {
        document.getElementById(id).value = String(cauHoiDangSoan.answers[index]);
      });
    } else {
      document.getElementById("loaiCauHoi").value = "multiple";
  if (document.getElementById("mucDoCauHoi")) document.getElementById("mucDoCauHoi").value = "";
      ["optA", "optB", "optC", "optD"].forEach((id, index) => {
        document.getElementById(id).innerHTML = cauHoiDangSoan.opts[index];
      });
      document.getElementById("correctOpt").value = String(cauHoiDangSoan.ans);
    }
    datDiemCauHoiVaoForm(
      layDiemToiDaCauHoi(cauHoiDangSoan),
      cauHoiDangSoan.type || "multiple"
    );
    doiLoaiCauHoi();
    danhSachCauHoiTam = banNhap.danhSachCauHoiTam;
    viTriDangSua = Number.isInteger(banNhap.viTriDangSua) ? banNhap.viTriDangSua : -1;
    idBaiHocDangSua = typeof banNhap.baiHocDangSuaId === "string" ? banNhap.baiHocDangSuaId : null;
    idBaiHocChoLuu = typeof banNhap.baiHocChoLuuId === "string" ? banNhap.baiHocChoLuuId : null;
    capNhatTrangThaiSuaBaiHoc();
    if (viTriDangSua < 0 || viTriDangSua >= danhSachCauHoiTam.length) viTriDangSua = -1;

    if (viTriDangSua >= 0) {
      document.getElementById("tieuDeFormCauHoi").innerText = `Đang chỉnh sửa câu hỏi số ${viTriDangSua + 1}`;
      document.getElementById("btnLuuCauHoi").innerText = "Lưu thay đổi câu hỏi";
      document.getElementById("btnHuySua").style.display = "inline-block";
    }
    hienThiDanhSachCauHoiTam();
    thongBaoBanNhap("Đã khôi phục bản nháp trước đó từ trình duyệt này.");
  } catch (error) {
    console.error("Không thể khôi phục bản nháp bài học:", error);
    thongBaoBanNhap("Không thể khôi phục bản nháp đã lưu.", true);
  }
}

function xoaBanNhap() {
  if (!tenGiaoVienHienTai) return;
  if (!confirm("Xóa bản nháp chưa đăng trên trình duyệt này?")) return;
  try {
    localStorage.removeItem(layKhoaBanNhap());
  } catch (error) {
    console.error("Không thể xóa bản nháp bài học:", error);
    thongBaoBanNhap("Không thể xóa bản nháp trên trình duyệt này.", true);
    return;
  }

  document.getElementById("monHoc").value = "";
  if (document.getElementById("lopHoc")) document.getElementById("lopHoc").value = "";
  document.getElementById("chuDe").value = "";
  document.getElementById("tieuDe").value = "";
  document.getElementById("tomTat").innerHTML = "";
  danhSachCauHoiTam = [];
  viTriDangSua = -1;
  idBaiHocDangSua = null;
  capNhatTrangThaiSuaBaiHoc();
  xoaFormCauHoi();
  hienThiDanhSachCauHoiTam();
  thongBaoBanNhap("Đã xóa bản nháp trên trình duyệt này.");
}

document.addEventListener("focusin", (e) => {
  const editor = e.target.closest(".q-editor, .opt-editor");
  if (editor) {
    oDangChon = editor.id;
  }
});


function chenHtmlTaiConTro(editorId, html) {
  const editor = document.getElementById(editorId);
  if (!editor) return;
  editor.focus();
  document.execCommand("insertHTML", false, html);
  luuBanNhap();
}

function layUrlMediaHttps(value) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url;
  } catch (error) {
    return null;
  }
}

function layDriveFileId(url) {
  const host = url.hostname.toLowerCase();
  if (!["drive.google.com", "docs.google.com"].includes(host)) return "";
  const pathMatch = url.pathname.match(/\/d\/([A-Za-z0-9_-]{10,})/);
  if (pathMatch) return pathMatch[1];
  return url.searchParams.get("id") || "";
}

function chuanHoaUrlAnh(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return trimmed;
  const url = layUrlMediaHttps(trimmed);
  if (!url) return "";
  const driveId = layDriveFileId(url);
  if (driveId) return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`;
  return url.href;
}

function taoIframeVideo(url, widthCss = "100%") {
  const host = url.hostname.toLowerCase();
  let videoId = "";
  let embedUrl = "";
  if (host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] || "";
    if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
    videoId = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/)?.[1] || "";
    if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
  } else if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    videoId = url.pathname.match(/(?:^|\/)(\d+)(?:\/|$)/)?.[1] || "";
    if (/^\d+$/.test(videoId)) embedUrl = `https://player.vimeo.com/video/${videoId}`;
  } else {
    const driveId = layDriveFileId(url);
    if (driveId) {
      embedUrl = `https://drive.google.com/file/d/${driveId}/preview`;
    }
  }
  const styleAttr = widthCss && widthCss !== "100%" ? ` style="max-width:${maHoaHTML(widthCss)};"` : "";
  return embedUrl
    ? `<div class="media-frame"${styleAttr}><iframe src="${maHoaHTML(embedUrl)}" title="Video bài học" loading="lazy" allow="fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
    : "";
}

function capNhatGoiYMediaModal() {
  const loai = document.getElementById("loaiMediaModal")?.value || "image";
  const vungAnh = document.getElementById("vungTaiAnhTuMay");
  const vungMoTa = document.getElementById("vungMoTaAnh");
  if (vungAnh) vungAnh.hidden = loai !== "image";
  if (vungMoTa) vungMoTa.hidden = loai !== "image";
}

function moModalMedia(editorId, type = "image", existingEl = null) {
  const modal = document.getElementById("modalChenMedia");
  if (!modal) return;
  mediaDangChinhSua = { editorId, el: existingEl };
  const loaiSelect = document.getElementById("loaiMediaModal");
  const urlInput = document.getElementById("urlMediaModal");
  const sizeSelect = document.getElementById("kichThuocMediaModal");
  const altInput = document.getElementById("moTaMediaModal");
  const fileInput = document.getElementById("fileAnhTaiLen");
  const status = document.getElementById("trangThaiMediaModal");
  const btnXacNhan = document.getElementById("btnXacNhanMedia");
  const btnXoa = document.getElementById("btnXoaMediaDangSua");

  if (status) { status.textContent = ""; status.classList.remove("error"); }
  if (fileInput) fileInput.value = "";
  loaiSelect.value = type;
  loaiSelect.disabled = Boolean(existingEl);
  sizeSelect.value = "100%";
  altInput.value = "";
  urlInput.value = "";

  if (existingEl) {
    if (existingEl.tagName === "IMG") {
      loaiSelect.value = "image";
      urlInput.value = existingEl.getAttribute("src") || "";
      altInput.value = existingEl.getAttribute("alt") || "";
      sizeSelect.value = existingEl.style.maxWidth || "100%";
    } else if (existingEl.tagName === "AUDIO") {
      loaiSelect.value = "audio";
      urlInput.value = existingEl.getAttribute("src") || "";
    } else {
      loaiSelect.value = "video";
      const iframe = existingEl.tagName === "IFRAME" ? existingEl : existingEl.querySelector("iframe");
      const video = existingEl.tagName === "VIDEO" ? existingEl : existingEl.querySelector("video");
      urlInput.value = (iframe && iframe.getAttribute("src")) || (video && video.getAttribute("src")) || "";
      sizeSelect.value = existingEl.style.maxWidth || "100%";
    }
    if (btnXacNhan) btnXacNhan.textContent = "Cập nhật media";
    if (btnXoa) btnXoa.hidden = false;
  } else {
    if (btnXacNhan) btnXacNhan.textContent = "Chèn vào bài";
    if (btnXoa) btnXoa.hidden = true;
  }

  capNhatGoiYMediaModal();
  modal.hidden = false;
  urlInput.focus();
}

function xuLyChonAnhTuMay(input) {
  const file = input && input.files && input.files[0];
  const status = document.getElementById("trangThaiMediaModal");
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    if (status) { status.textContent = "Vui lòng chọn tệp hình ảnh hợp lệ."; status.classList.add("error"); }
    return;
  }
  if (status) { status.textContent = "Đang xử lý và nén ảnh..."; status.classList.remove("error"); }

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else { w = Math.round((w * maxDim) / h); h = maxDim; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/webp", 0.78);
      if (dataUrl.length > 42000) {
        const jpegUrl = canvas.toDataURL("image/jpeg", 0.65);
        document.getElementById("urlMediaModal").value = jpegUrl;
      } else {
        document.getElementById("urlMediaModal").value = dataUrl;
      }
      if (status) { status.textContent = "Đã nạp ảnh từ máy. Bấm Chèn / Cập nhật để lưu vào bài."; }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function xacNhanMediaModal() {
  if (!mediaDangChinhSua) return;
  const loai = document.getElementById("loaiMediaModal").value;
  const rawUrl = document.getElementById("urlMediaModal").value.trim();
  const widthCss = document.getElementById("kichThuocMediaModal").value || "100%";
  const altText = (document.getElementById("moTaMediaModal").value || "Ảnh minh họa").trim();
  const status = document.getElementById("trangThaiMediaModal");

  let html = "";
  if (loai === "image") {
    const safeImgUrl = chuanHoaUrlAnh(rawUrl);
    if (!safeImgUrl) {
      if (status) { status.textContent = "Vui lòng chọn ảnh từ máy hoặc nhập URL HTTPS hợp lệ."; status.classList.add("error"); }
      return;
    }
    const styleAttr = widthCss !== "100%" ? ` style="max-width:${maHoaHTML(widthCss)};"` : "";
    html = `<img src="${maHoaHTML(safeImgUrl)}" alt="${maHoaHTML(altText)}" loading="lazy"${styleAttr}>`;
  } else {
    const url = layUrlMediaHttps(rawUrl);
    if (!url) {
      if (status) { status.textContent = "URL media phải hợp lệ và bắt đầu bằng HTTPS."; status.classList.add("error"); }
      return;
    }
    if (loai === "audio") {
      html = `<audio controls preload="none" src="${maHoaHTML(url.href)}">Trình duyệt không hỗ trợ phát âm thanh.</audio>`;
    } else {
      const styleAttr = widthCss !== "100%" ? ` style="max-width:${maHoaHTML(widthCss)};"` : "";
      html = taoIframeVideo(url, widthCss)
        || `<video controls preload="none" src="${maHoaHTML(url.href)}"${styleAttr}>Trình duyệt không hỗ trợ phát video.</video>`;
    }
  }

  if (mediaDangChinhSua.el) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    const newEl = wrapper.firstElementChild;
    if (newEl) {
      mediaDangChinhSua.el.replaceWith(newEl);
      luuBanNhap();
    }
  } else {
    chenHtmlTaiConTro(mediaDangChinhSua.editorId, html);
  }
  mediaDangChinhSua = null;
  dongModal("modalChenMedia");
}

function xoaMediaDangSua() {
  if (mediaDangChinhSua && mediaDangChinhSua.el) {
    mediaDangChinhSua.el.remove();
    luuBanNhap();
  }
  mediaDangChinhSua = null;
  dongModal("modalChenMedia");
}

function capNhatMediaTrongEditor(editorId) {
  const editor = document.getElementById(editorId);
  if (!editor) return;
  const mediaList = editor.querySelectorAll("img, .media-frame, video, audio, iframe");
  if (mediaList.length === 0) {
    alert("Chưa có ảnh hoặc video nào trong ô soạn thảo này. Hãy bấm nút Ảnh hoặc Video để chèn trước.");
    return;
  }
  const sel = window.getSelection();
  let targetEl = null;
  if (sel && sel.anchorNode && editor.contains(sel.anchorNode)) {
    const node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
    targetEl = node ? node.closest("img, .media-frame, video, audio, iframe") : null;
  }
  if (!targetEl) targetEl = mediaList[mediaList.length - 1];
  const type = targetEl.tagName === "IMG" ? "image" : targetEl.tagName === "AUDIO" ? "audio" : "video";
  moModalMedia(editorId, type, targetEl);
}

function capNhatMediaTheoFocus() {
  capNhatMediaTrongEditor(oDangChon);
}

function chenMediaVaoEditor(editorId, type) {
  moModalMedia(editorId, type, null);
}

function chenMediaTheoFocus(type) {
  chenMediaVaoEditor(oDangChon, type);
}

function chenCongThucVaoEditor(editorId) {
  const formula = prompt("Nhập công thức LaTeX (ví dụ: x^2 + y^2 = z^2):");
  if (formula === null || !formula.trim()) return;
  chenHtmlTaiConTro(editorId, `<span>\\(${maHoaHTML(formula.trim())}\\)</span>`);
}

function chenCongThucTheoFocus() {
  chenCongThucVaoEditor(oDangChon);
}

// --- ĐỊNH DẠNG FONT CHỮ ---
function dinhDang(idVung, lenh) {
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand(lenh, false, null);
}

function doiCoChu(idVung, coChu) {
  if (!coChu) return;
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("fontSize", false, coChu);
}

function doiFontChu(idVung, font) {
  if (!font) return;
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("fontName", false, font);
}

function doiMauChu(idVung, mau) {
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("foreColor", false, mau);
}

function xoaDinhDang(idVung) {
  const el = document.getElementById(idVung);
  if (!el) return;
  el.focus();
  document.execCommand("removeFormat", false, null);
}

function dinhDangTheoFocus(lenh) {
  dinhDang(oDangChon, lenh);
}

function doiCoChuTheoFocus(coChu) {
  doiCoChu(oDangChon, coChu);
}

function doiFontChuTheoFocus(font) {
  doiFontChu(oDangChon, font);
}

function doiMauChuTheoFocus(mau) {
  doiMauChu(oDangChon, mau);
}

function xoaDinhDangTheoFocus() {
  xoaDinhDang(oDangChon);
}

// --- PHẦN GIÁO VIÊN: THÊM / SỬA / XÓA CÂU HỎI ---
function doiLoaiCauHoi() {
  const loaiCauHoi = document.getElementById("loaiCauHoi").value;
  document.getElementById("mcqQuestionFields").hidden = loaiCauHoi !== "multiple";
  document.getElementById("trueFalseQuestionFields").hidden = loaiCauHoi !== "trueFalse";
  document.getElementById("essayQuestionFields").hidden = loaiCauHoi !== "essay";

  const pointsInput = document.getElementById("diemToiDaCauHoi");
  const previousDefault = pointsInput.dataset.defaultPoints;
  const nextDefault = diemMacDinhCuaLoaiCauHoi(loaiCauHoi);
  if (previousDefault === undefined || Number(pointsInput.value) === Number(previousDefault)) {
    pointsInput.value = String(nextDefault);
  }
  pointsInput.dataset.defaultPoints = String(nextDefault);
  capNhatGoiYDiemCauHoi();
}

function datDiemCauHoiVaoForm(points, loaiCauHoi) {
  const pointsInput = document.getElementById("diemToiDaCauHoi");
  pointsInput.value = String(points);
  pointsInput.dataset.defaultPoints = String(diemMacDinhCuaLoaiCauHoi(loaiCauHoi));
}

function capNhatGoiYDiemCauHoi() {
  const loaiCauHoi = document.getElementById("loaiCauHoi").value;
  const points = Number(document.getElementById("diemToiDaCauHoi").value);
  const pointsText = Number.isFinite(points)
    ? points.toLocaleString("vi-VN", { maximumFractionDigits: 4 })
    : "—";
  const hint = document.getElementById("goiYDiemCauHoi");
  if (!hint) return;

  if (loaiCauHoi === "trueFalse") {
    const eachStatement = Number.isFinite(points)
      ? (points / 4).toLocaleString("vi-VN", { maximumFractionDigits: 4 })
      : "—";
    hint.textContent = `Tối đa ${pointsText} điểm; mỗi ý đúng được ${eachStatement} điểm.`;
  } else if (loaiCauHoi === "essay") {
    hint.textContent = `Điểm barem được quy đổi theo tỷ lệ đạt sang tối đa ${pointsText} điểm.`;
  } else {
    hint.textContent = `Trả lời đúng được tối đa ${pointsText} điểm.`;
  }
}

function docBaremTuForm() {
  return Array.from(document.querySelectorAll("#rubricCriteria .rubric-row")).map((row) => ({
    criterion: row.querySelector(".rubric-name").value.trim(),
    description: row.querySelector(".rubric-description").value.trim(),
    maxPoints: Number(row.querySelector(".rubric-points").value)
  }));
}

function capNhatTongDiemBarem() {
  const total = docBaremTuForm().reduce((sum, criterion) => sum + criterion.maxPoints, 0);
  const totalElement = document.getElementById("rubricTotal");
  totalElement.textContent = `Tổng điểm barem: ${Number.isFinite(total) ? total : 0} / 100`;
  totalElement.classList.toggle("error", total > 100);
  document.querySelectorAll("#rubricCriteria .rubric-remove").forEach((button) => {
    button.disabled = document.querySelectorAll("#rubricCriteria .rubric-row").length <= 1;
  });
}

function themTieuChiBarem(criterion = "", description = "", maxPoints = 1) {
  const danhSach = document.getElementById("rubricCriteria");
  if (!danhSach) return;
  if (danhSach.querySelectorAll(".rubric-row").length >= 10) {
    alert("Mỗi câu tự luận tối đa 10 tiêu chí barem.");
    return;
  }
  const row = document.createElement("div");
  row.className = "rubric-row";

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.className = "rubric-name";
  nameInput.maxLength = 100;
  nameInput.placeholder = "Tên tiêu chí (VD: Nêu đúng khái niệm)";
  nameInput.setAttribute("aria-label", "Tên tiêu chí barem");
  nameInput.value = criterion;

  const descriptionInput = document.createElement("textarea");
  descriptionInput.className = "rubric-description";
  descriptionInput.maxLength = 500;
  descriptionInput.rows = 2;
  descriptionInput.placeholder = "Mô tả yêu cầu để đạt điểm";
  descriptionInput.setAttribute("aria-label", "Mô tả tiêu chí barem");
  descriptionInput.value = description;

  const pointsInput = document.createElement("input");
  pointsInput.type = "number";
  pointsInput.className = "rubric-points";
  pointsInput.min = "0.25";
  pointsInput.max = "100";
  pointsInput.step = "0.25";
  pointsInput.value = String(maxPoints);
  pointsInput.setAttribute("aria-label", "Điểm tối đa của tiêu chí");

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "btn-delete rubric-remove";
  removeButton.textContent = "Xóa tiêu chí";
  removeButton.addEventListener("click", () => {
    if (danhSach.querySelectorAll(".rubric-row").length <= 1) return;
    row.remove();
    capNhatTongDiemBarem();
    luuBanNhap();
  });

  row.append(nameInput, descriptionInput, pointsInput, removeButton);
  danhSach.appendChild(row);
  row.addEventListener("input", capNhatTongDiemBarem);
  capNhatTongDiemBarem();
}

function taiBaremVaoForm(rubric) {
  const danhSach = document.getElementById("rubricCriteria");
  danhSach.replaceChildren();
  (rubric.length ? rubric : [{ criterion: "", description: "", maxPoints: 1 }]).forEach((criterion) => {
    themTieuChiBarem(criterion.criterion, criterion.description, criterion.maxPoints);
  });
}

function xoaFormCauHoi() {
  ["qText", "questionExplanation", "optA", "optB", "optC", "optD", "tfA", "tfB", "tfC", "tfD"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
  document.getElementById("loaiCauHoi").value = "multiple";
  datDiemCauHoiVaoForm(diemMacDinhCuaLoaiCauHoi("multiple"), "multiple");
  document.getElementById("correctOpt").value = "0";
  ["tfAnsA", "tfAnsB", "tfAnsC", "tfAnsD"].forEach((id) => {
    document.getElementById(id).value = "true";
  });
  taiBaremVaoForm([{ criterion: "", description: "", maxPoints: 1 }]);
  doiLoaiCauHoi();
  viTriDangSua = -1;
  document.getElementById("tieuDeFormCauHoi").innerText = "Thêm câu hỏi";
  document.getElementById("btnLuuCauHoi").innerText = "+ Thêm câu hỏi vào bài";
  document.getElementById("btnHuySua").style.display = "none";
}

function luuCauHoiTam() {
  const q = document.getElementById("qText").innerHTML.trim();
  if (!coNoiDung(q)) return alert("Vui lòng nhập nội dung câu hỏi.");
  const points = Number(document.getElementById("diemToiDaCauHoi").value);
  if (!laDiemCauHoiHopLe(points)) {
    alert("Điểm tối đa mỗi câu phải lớn hơn 0 và không vượt quá 100.");
    document.getElementById("diemToiDaCauHoi").focus();
    return;
  }
  let cauHoiMoi;
  const explanation = document.getElementById("questionExplanation").innerHTML.trim();
  const level = document.getElementById("mucDoCauHoi")?.value || "";
  const loaiCauHoi = document.getElementById("loaiCauHoi").value;
  if (loaiCauHoi === "essay") {
    const rubric = docBaremTuForm();
    if (!laBaremHopLe(rubric)) {
      return alert("Vui lòng nhập tên, mô tả và điểm tối đa hợp lệ cho từng tiêu chí; tổng điểm không vượt quá 100.");
    }
    cauHoiMoi = { type: "essay", q, rubric, points, explanation, ...(level ? { level } : {}) };
  } else if (loaiCauHoi === "trueFalse") {
    const statements = ["tfA", "tfB", "tfC", "tfD"]
      .map((id) => document.getElementById(id).innerHTML.trim());
    if (statements.some((statement) => !coNoiDung(statement))) {
      return alert("Vui lòng nhập đủ nội dung cho cả 4 ý đúng/sai.");
    }
    const answers = ["tfAnsA", "tfAnsB", "tfAnsC", "tfAnsD"]
      .map((id) => document.getElementById(id).value === "true");
    cauHoiMoi = { type: "trueFalse", q, statements, answers, points, explanation, ...(level ? { level } : {}) };
  } else {
    const opts = ["optA", "optB", "optC", "optD"]
      .map((id) => document.getElementById(id).innerHTML.trim());
    if (opts.some((option) => !coNoiDung(option))) {
      return alert("Vui lòng nhập đủ nội dung câu hỏi và 4 đáp án!");
    }
    cauHoiMoi = {
      q,
      opts,
      ans: Number.parseInt(document.getElementById("correctOpt").value, 10),
      points,
      explanation,
      ...(level ? { level } : {})
    };
  }

  if (viTriDangSua >= 0) {
    danhSachCauHoiTam[viTriDangSua] = cauHoiMoi;
  } else {
    danhSachCauHoiTam.push(cauHoiMoi);
  }

  xoaFormCauHoi();
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
}

function suaCauHoi(index) {
  const item = danhSachCauHoiTam[index];
  if (!item) return;

  viTriDangSua = index;
  document.getElementById("qText").innerHTML = item.q;
  document.getElementById("questionExplanation").innerHTML = item.explanation || "";
  if (document.getElementById("mucDoCauHoi")) document.getElementById("mucDoCauHoi").value = item.level || "";
  if (item.type === "essay") {
    document.getElementById("loaiCauHoi").value = "essay";
    taiBaremVaoForm(item.rubric);
  } else if (item.type === "trueFalse") {
    document.getElementById("loaiCauHoi").value = "trueFalse";
    ["tfA", "tfB", "tfC", "tfD"].forEach((id, answerIndex) => {
      document.getElementById(id).innerHTML = item.statements[answerIndex];
    });
    ["tfAnsA", "tfAnsB", "tfAnsC", "tfAnsD"].forEach((id, answerIndex) => {
      document.getElementById(id).value = String(item.answers[answerIndex]);
    });
  } else {
    document.getElementById("loaiCauHoi").value = "multiple";
    ["optA", "optB", "optC", "optD"].forEach((id, answerIndex) => {
      document.getElementById(id).innerHTML = item.opts[answerIndex];
    });
    document.getElementById("correctOpt").value = String(item.ans);
  }
  datDiemCauHoiVaoForm(layDiemToiDaCauHoi(item), item.type || "multiple");
  doiLoaiCauHoi();

  document.getElementById("tieuDeFormCauHoi").innerText = `Đang chỉnh sửa câu hỏi số ${index + 1}`;
  document.getElementById("btnLuuCauHoi").innerText = "Lưu thay đổi câu hỏi";
  document.getElementById("btnHuySua").style.display = "inline-block";

  document.getElementById("tieuDeFormCauHoi").scrollIntoView({ behavior: "smooth" });
  luuBanNhap();
}

function huySuaCauHoi() {
  xoaFormCauHoi();
  luuBanNhap();
}

function xoaCauHoi(index) {
  if (!confirm(`Bạn có chắc muốn xóa câu hỏi số ${index + 1}?`)) return;
  danhSachCauHoiTam.splice(index, 1);
  if (viTriDangSua === index) {
    xoaFormCauHoi();
  } else if (viTriDangSua > index) {
    viTriDangSua--;
  }
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
}

function hienThiDanhSachCauHoiTam() {
  const vungHienThi = document.getElementById("danhSachCauHoiDaThem");
  if (!vungHienThi) return;

  if (danhSachCauHoiTam.length === 0) {
    vungHienThi.innerHTML = "<p>Chưa có câu hỏi nào được thêm vào bài.</p>";
    return;
  }

  const tongDiem = danhSachCauHoiTam.reduce((sum, item) => sum + layDiemToiDaCauHoi(item), 0);
  const nhanDapAn = ["A", "B", "C", "D"];
  vungHienThi.innerHTML = `
    <div class="question-list-summary">
      <strong>Số câu hỏi trong bài: ${danhSachCauHoiTam.length} câu</strong>
      <span>Tổng điểm: ${Number(tongDiem.toFixed(2))} điểm</span>
    </div>
  ` + danhSachCauHoiTam
    .map((item, idx) => {
      const noiDungDapAn = item.type === "essay"
        ? `<ul>${item.rubric.map((criterion) => (
          `<li>${maHoaHTML(criterion.criterion)} (${criterion.maxPoints} điểm): ${maHoaHTML(criterion.description)}</li>`
        )).join("")}</ul>`
        : item.type === "trueFalse"
        ? `<ol type="a">${item.statements.map((statement, answerIndex) => (
          `<li>${lamSachHTML(statement)} — <strong>${item.answers[answerIndex] ? "Đúng" : "Sai"}</strong></li>`
        )).join("")}</ol>`
        : `<div><strong>Đáp án đúng:</strong> ${nhanDapAn[item.ans]}</div>`;
      const loaiHienThi = item.type === "essay"
        ? "Tự luận"
        : item.type === "trueFalse" ? "Đúng/Sai" : "Trắc nghiệm";
      return `
        <div class="preview-card">
          <div><strong>Câu ${idx + 1} (${loaiHienThi}, tối đa ${layDiemToiDaCauHoi(item)} điểm${item.level ? `, ${maHoaHTML(item.level)}` : ""}):</strong> ${lamSachHTML(item.q)}</div>
          ${noiDungDapAn}
        ${item.explanation ? `<div class="question-explanation"><strong>Lời giải:</strong> ${lamSachHTML(item.explanation)}</div>` : ""}
          <div class="preview-actions">
            <button type="button" class="btn-edit" onclick="suaCauHoi(${idx})">Chỉnh sửa</button>
            <button type="button" class="btn-delete" onclick="xoaCauHoi(${idx})">Xóa</button>
          </div>
        </div>
      `;
    })
    .join("");
  renderMathTrong(vungHienThi);
}

async function luuBaiHoc() {
  if (!tenGiaoVienHienTai) {
    return alert("Vui lòng đăng nhập bằng tài khoản giáo viên trước khi lưu bài.");
  }
  if (!taiKhoanDangNhap || !taiKhoanDangNhap.sessionToken) {
    return alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại trước khi lưu bài.");
  }
  if (dangLuuBaiHoc) return;

  const monHoc = document.getElementById("monHoc").value.trim();
  const lopHoc = document.getElementById("lopHoc")?.value || "";
  const chuDe = document.getElementById("chuDe").value.trim() || "Chủ đề chung";
  const tieuDe = document.getElementById("tieuDe").value.trim();
  const tomTat = document.getElementById("tomTat").innerHTML.trim();
  const thoiLuongPhut = Number(document.getElementById("thoiLuongPhut").value);
  if (!monHoc) {
    alert("Vui lòng chọn hoặc nhập môn học.");
    document.getElementById("monHoc").focus();
    return;
  }
  if (!/^(?:[1-9]|1[0-2])$/.test(lopHoc)) {
    alert("Vui lòng chọn lớp áp dụng từ Lớp 1 đến Lớp 12.");
    document.getElementById("lopHoc")?.focus();
    return;
  }
  if (!Number.isInteger(thoiLuongPhut) || thoiLuongPhut < 0 || thoiLuongPhut > 480) {
    alert("Thời lượng phải là số nguyên từ 0 đến 480 phút.");
    document.getElementById("thoiLuongPhut").focus();
    return;
  }
  if (!tieuDe || danhSachCauHoiTam.length === 0) {
    return alert("Thiếu tên bài học hoặc chưa có câu hỏi!");
  }

  const laDangSua = Boolean(idBaiHocDangSua);
  let baiMoi;
  try {
    let baiCu = null;
    if (laDangSua) {
      await damBaoDuLieuCauHoiBaiHocAdmin(idBaiHocDangSua);
      baiCu = timBaiHocChoSua(idBaiHocDangSua);
      if (!baiCu) {
        throw new Error("Không tìm thấy bản gốc đang sửa trong kho của thiết bị này.");
      }
    } else if (!idBaiHocChoLuu) {
      idBaiHocChoLuu = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    }

    const thoiGianHienTai = new Date().toISOString();
    const giaoVienLuu = taiKhoanDangNhap.role !== "admin"
      ? tenGiaoVienHienTai
      : (baiCu && baiCu.giaoVien && baiCu.giaoVien !== "Dữ liệu chung" ? baiCu.giaoVien : tenGiaoVienHienTai);
    baiMoi = {
      id: baiCu ? baiCu.id : idBaiHocChoLuu,
      giaoVien: giaoVienLuu,
      monHoc,
      lopHoc,
      chuDe,
      tieuDe,
      tomTat,
      cauHoi: danhSachCauHoiTam,
      thoiLuongPhut,
      tronCauHoi: document.getElementById("tronCauHoi").checked,
      tronDapAn: document.getElementById("tronDapAn").checked,
      trangThai: document.getElementById("trangThaiBaiHoc")?.value === "hidden" ? "hidden" : "published",
      maTruyCap: (document.getElementById("maTruyCapBaiHoc")?.value || "").trim(),
      thoiGianMo: (document.getElementById("thoiGianMo")?.value || "").trim(),
      thoiGianDong: (document.getElementById("thoiGianDong")?.value || "").trim(),
      gioiHanLuotNop: Number(document.getElementById("gioiHanLuotNop")?.value || 0),
      hocKy: document.getElementById("hocKyBaiHoc")?.value || "",
      chiKiemTra: document.getElementById("chiChoPhepKiemTra")?.checked === true,
      taiLieu: docTaiLieuTuForm(),
      ngayTao: baiCu ? baiCu.ngayTao : thoiGianHienTai
    };
    if (baiCu) baiMoi.ngayCapNhat = thoiGianHienTai;
  } catch (error) {
    console.error("Không thể lưu bài học vào kho của giáo viên:", error);
    alert(`Không thể chuẩn bị bài để lưu vào kho dùng chung: ${error.message}`);
    return;
  }

  const saveButton = document.getElementById("btnLuuBaiHoc");
  dangLuuBaiHoc = true;
  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = "Đang lưu lên kho chung...";
  }
  try {
    luuBanNhap();
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "saveLesson",
        sessionToken: taiKhoanDangNhap && taiKhoanDangNhap.sessionToken,
        lesson: baiMoi
      })
    });
    const result = (await response.text()).trim();
    if (!response.ok || result.toLowerCase() !== "updated") {
      throw new Error(result.replace(/^Error:\s*/, "") || `Máy chủ trả về HTTP ${response.status}`);
    }

    let thongBaoPhu = "";
    try {
      const danhSachBai = docKhoBaiGiaoVien(tenGiaoVienHienTai);
      const danhSachMoi = danhSachBai.filter((bai) => String(bai.id) !== String(baiMoi.id));
      if (danhSachMoi.length !== danhSachBai.length) {
        luuKhoBaiGiaoVien(tenGiaoVienHienTai, danhSachMoi);
      }
    } catch (error) {
      console.error("Không thể dọn bản cục bộ sau khi đã đồng bộ:", error);
      thongBaoPhu = "\nKhông xóa được bản cục bộ cũ trên thiết bị này.";
    }

    try {
      localStorage.removeItem(layKhoaBanNhap());
    } catch (error) {
      console.error("Không thể xóa bản nháp sau khi lưu bài:", error);
      thongBaoPhu += "\nKhông xóa được bản nháp cục bộ.";
    }
    datLaiFormBaiHoc();
    taiDanhSachBaiHocAdmin();
    thongBaoBanNhap("Bài đã được lưu vào kho dùng chung.");
    alert(`Đã lưu bài "${tieuDe}" vào kho dùng chung. Các thiết bị khác có thể tải lại để xem.${thongBaoPhu}`);
  } catch (error) {
    console.error("Không thể lưu bài học vào kho dùng chung:", error);
    luuBanNhap();
    thongBaoBanNhap(`Chưa đồng bộ bài lên kho dùng chung. Nội dung vẫn còn trên màn hình: ${error.message}`, true);
    alert(`Không thể lưu bài lên kho dùng chung: ${error.message}\n\nNội dung vẫn còn trên màn hình; bài chưa được đăng trên thiết bị khác.`);
  } finally {
    dangLuuBaiHoc = false;
    if (saveButton) {
      saveButton.disabled = false;
      capNhatTrangThaiSuaBaiHoc();
    }
  }
}


function taiDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;
  if (!tenGiaoVienHienTai) return;
  const tenGiaoVien = tenGiaoVienHienTai;
  const requestId = ++lanTaiDanhSachBaiHocAdmin;

  let baiHocCuaGiaoVien = [];
  let baiHocCucBoKhac = [];
  let loiKhoCuaGiaoVien = null;
  try {
    if (taiKhoanDangNhap && taiKhoanDangNhap.role === "admin") {
      const baiHocCucBo = layTatCaBaiHocDiaPhuong();
      baiHocCuaGiaoVien = baiHocCucBo
        .filter((row) => String(row[6] || "").trim().toLowerCase() === tenGiaoVien.toLowerCase())
        .map((row) => {
          row[23] = row[23] || row[7] || "";
          row[7] = "local";
          return row;
        });
      baiHocCucBoKhac = baiHocCucBo
        .filter((row) => String(row[6] || "").trim().toLowerCase() !== tenGiaoVien.toLowerCase())
        .map((row) => {
          row[23] = row[23] || row[7] || "";
          row[7] = "local-other";
          row[8] = row[6];
          return row;
        });
    } else {
      baiHocCuaGiaoVien = docKhoBaiGiaoVien(tenGiaoVienHienTai).map((bai) => [
        bai.id,
        bai.tieuDe,
        bai.tomTat,
        JSON.stringify(bai.cauHoi),
        bai.chuDe,
        bai.monHoc,
        bai.giaoVien,
        "local",
        "",
        "",
        bai.lopHoc || "",
        Number(bai.thoiLuongPhut || 0),
        bai.tronCauHoi === true,
        bai.tronDapAn === true,
        bai.trangThai || "published",
        bai.maTruyCap || "",
        bai.thoiGianMo || "",
        bai.thoiGianDong || "",
        Number(bai.gioiHanLuotNop || 0),
        bai.hocKy || "",
        bai.chiKiemTra === true,
        "",
        bai.taiLieu ? JSON.stringify(bai.taiLieu) : "",
        bai.ngayTao || ""
      ]);
    }
  } catch (error) {
    console.error("Không thể đọc kho bài của giáo viên:", error);
    loiKhoCuaGiaoVien = error;
  }
  duLieuBaiHocAdmin = baiHocCuaGiaoVien;
  locDanhSachBaiHocAdmin();

  const taiKhoChungAdmin = async () => {
    try {
      const authRes = await postAuthenticatedApi("getAdminLessons");
      if (authRes && Array.isArray(authRes.data)) return authRes.data;
    } catch (authErr) {
      if (!/Unknown action/i.test(String(authErr && authErr.message))) {
        throw authErr;
      }
    }
    const res = await fetch(`${SCRIPT_URL}?action=getLessons`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };

  taiKhoChungAdmin()
    .then((data) => {
      if (requestId !== lanTaiDanhSachBaiHocAdmin || tenGiaoVien !== tenGiaoVienHienTai) return;
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học chung không hợp lệ");
      const baiHocDungChung = data.slice(1).map((row) => {
        const bai = row.slice();
        bai[5] = bai[5] || "Chưa phân loại";
        bai[6] = bai[6] || "Dữ liệu chung";
        bai[23] = bai[7] || "";
        bai[14] = bai[14] || "published";
        bai[15] = bai[15] || "";
        bai[16] = bai[16] || "";
        bai[17] = bai[17] || "";
        bai[18] = Number(bai[18] || 0);
        bai[19] = bai[19] || "";
        bai[20] = bai[20] === true || String(bai[20] || "").trim().toLowerCase() === "true";
        bai[7] = taiKhoanDangNhap
          && String(bai[9] || "").trim().toLowerCase() === taiKhoanDangNhap.username
          ? "owned"
          : "shared";
        return bai;
      });
      const idBaiHocChung = new Set(baiHocDungChung.map((row) => String(row[0])));
      const baiHocCucBoChuaDongBo = baiHocCucBoKhac.filter((row) => !idBaiHocChung.has(String(row[0])));
      duLieuBaiHocAdmin = loaiBoBaiHocTrungLap(
        baiHocDungChung.concat(baiHocCuaGiaoVien, baiHocCucBoChuaDongBo)
      );
      locDanhSachBaiHocAdmin();
      if (loiKhoCuaGiaoVien) {
        const trangThai = document.getElementById("trangThaiBaiHocAdmin");
        if (trangThai) {
          trangThai.textContent = "Không đọc được kho riêng; hiện chỉ hiển thị bài dùng chung.";
          trangThai.classList.add("error");
        }
      }
    })
    .catch((error) => {
      if (requestId !== lanTaiDanhSachBaiHocAdmin || tenGiaoVien !== tenGiaoVienHienTai) return;
      console.error("Không tải được bài học dùng chung:", error);
      duLieuBaiHocAdmin = baiHocCuaGiaoVien.concat(baiHocCucBoKhac);
      locDanhSachBaiHocAdmin();
      const trangThai = document.getElementById("trangThaiBaiHocAdmin");
      if (trangThai) {
        trangThai.textContent = loiKhoCuaGiaoVien
          ? "Không thể đọc kho bài riêng hoặc tải bài dùng chung."
          : "Không tải được bài dùng chung; hiện chỉ hiển thị các bài cục bộ trên thiết bị này.";
        trangThai.classList.add("error");
      }
    });
}

async function damBaoDuLieuCauHoiBaiHocAdmin(idBai) {
  const id = String(idBai || "");
  const index = duLieuBaiHocAdmin.findIndex((row) => String(row[0]) === id);
  if (index < 0) return null;
  const row = duLieuBaiHocAdmin[index];
  if (String(row[3] || "").trim() || row[7] === "local" || row[7] === "local-other") {
    return row;
  }
  let matchedRow = null;
  try {
    const authRes = await postAuthenticatedApi("getAdminLessons");
    if (authRes && Array.isArray(authRes.data)) {
      matchedRow = authRes.data.slice(1).find((r) => String(r[0]) === id) || null;
    }
  } catch (authErr) {
    if (!/Unknown action/i.test(String(authErr && authErr.message))) {
      throw authErr;
    }
  }
  if (!matchedRow) {
    const response = await fetch(`${SCRIPT_URL}?action=getLessonDetail&id=${encodeURIComponent(id)}`, {
      cache: "no-store"
    });
    if (!response.ok) {
      throw new Error(`Không tải được chi tiết bài học (HTTP ${response.status}).`);
    }
    const res = await response.json();
    if (!res || !res.success || !Array.isArray(res.lesson)) {
      throw new Error((res && res.error) || "Không tìm thấy chi tiết câu hỏi của bài học.");
    }
    matchedRow = res.lesson;
  }
  const chiTiet = matchedRow.slice();
  chiTiet[5] = chiTiet[5] || row[5] || "Chưa phân loại";
  chiTiet[6] = chiTiet[6] || row[6] || "Dữ liệu chung";
  chiTiet[23] = row[23] || chiTiet[7] || "";
  chiTiet[22] = chiTiet[22] || row[22] || "";
  chiTiet[14] = chiTiet[14] || row[14] || "published";
  chiTiet[15] = chiTiet[15] || "";
  chiTiet[16] = chiTiet[16] || "";
  chiTiet[17] = chiTiet[17] || "";
  chiTiet[18] = Number(chiTiet[18] || 0);
  chiTiet[19] = chiTiet[19] || "";
  chiTiet[20] = chiTiet[20] === true || String(chiTiet[20] || "").trim().toLowerCase() === "true";
  chiTiet[7] = row[7];
  duLieuBaiHocAdmin[index] = chiTiet;
  return chiTiet;
}

function timBaiHocChoSua(idBai) {
  const id = String(idBai);
  const dongChung = duLieuBaiHocAdmin.find((row) => {
    if (String(row[0]) !== id) return false;
    const loaiKho = row[7] || "local";
    return loaiKho === "owned"
      || loaiKho === "local"
      || (loaiKho === "shared" && taiKhoanDangNhap && taiKhoanDangNhap.role === "admin");
  });
  if (dongChung) return taoBaiHocTuDong(dongChung);

  return docKhoBaiGiaoVien(tenGiaoVienHienTai)
    .find((bai) => String(bai.id) === id) || null;
}

async function suaBaiHoc(idBai) {
  if (!tenGiaoVienHienTai) {
    return alert("Vui lòng đăng nhập bằng tài khoản giáo viên trước khi sửa bài.");
  }

  const id = String(idBai);
  if (idBaiHocDangSua === id) return;
  const coNoiDungChuaLuu = Boolean(
    idBaiHocDangSua
    || document.getElementById("tieuDe").value.trim()
    || document.getElementById("monHoc").value.trim()
    || (document.getElementById("lopHoc") && document.getElementById("lopHoc").value)
    || document.getElementById("chuDe").value.trim()
    || coNoiDung(document.getElementById("tomTat").innerHTML)
    || coNoiDung(document.getElementById("qText").innerHTML)
    || danhSachCauHoiTam.length
  );
  if (coNoiDungChuaLuu && !confirm("Mở bài này sẽ thay thế nội dung đang soạn chưa lưu. Bạn có muốn tiếp tục không?")) {
    return;
  }

  let baiCanSua;
  try {
    await damBaoDuLieuCauHoiBaiHocAdmin(id);
    baiCanSua = timBaiHocChoSua(id);
  } catch (error) {
    console.error("Không thể đọc bài học cần sửa:", error);
    alert("Không thể mở bài học cần sửa. Hãy tải lại danh sách và thử lại.");
    return;
  }
  if (!baiCanSua) {
    alert("Không tìm thấy bài học trong kho dùng chung hoặc kho của tài khoản đang đăng nhập.");
    return;
  }

  document.getElementById("monHoc").value = baiCanSua.monHoc;
  if (document.getElementById("lopHoc")) {
    document.getElementById("lopHoc").value = baiCanSua.lopHoc || "";
  }
  document.getElementById("chuDe").value = baiCanSua.chuDe;
  document.getElementById("tieuDe").value = baiCanSua.tieuDe;
  document.getElementById("tomTat").innerHTML = baiCanSua.tomTat;
  document.getElementById("thoiLuongPhut").value = String(baiCanSua.thoiLuongPhut || 0);
  document.getElementById("tronCauHoi").checked = baiCanSua.tronCauHoi === true;
  document.getElementById("tronDapAn").checked = baiCanSua.tronDapAn === true;
  if (document.getElementById("trangThaiBaiHoc")) {
    document.getElementById("trangThaiBaiHoc").value = baiCanSua.trangThai === "hidden" ? "hidden" : "published";
  }
  if (document.getElementById("maTruyCapBaiHoc")) {
    document.getElementById("maTruyCapBaiHoc").value = baiCanSua.maTruyCap || "";
  }
  if (document.getElementById("thoiGianMo")) document.getElementById("thoiGianMo").value = baiCanSua.thoiGianMo || "";
  if (document.getElementById("thoiGianDong")) document.getElementById("thoiGianDong").value = baiCanSua.thoiGianDong || "";
  if (document.getElementById("gioiHanLuotNop")) document.getElementById("gioiHanLuotNop").value = String(baiCanSua.gioiHanLuotNop || 0);
  if (document.getElementById("hocKyBaiHoc")) document.getElementById("hocKyBaiHoc").value = baiCanSua.hocKy || "";
  if (document.getElementById("chiChoPhepKiemTra")) {
    document.getElementById("chiChoPhepKiemTra").checked = baiCanSua.chiKiemTra === true;
  }
  taiTaiLieuVaoForm(baiCanSua.taiLieu || null);
  danhSachCauHoiTam = JSON.parse(JSON.stringify(baiCanSua.cauHoi));
  idBaiHocDangSua = id;
  idBaiHocChoLuu = null;
  xoaFormCauHoi();
  capNhatTrangThaiSuaBaiHoc();
  hienThiDanhSachCauHoiTam();
  thongBaoBanNhap(`Đang sửa bài "${baiCanSua.tieuDe}".`);
  luuBanNhap();
  document.getElementById("teacherWorkspace").scrollIntoView({ behavior: "smooth", block: "start" });
}

function taoBaiHocTuDong(row) {
  const cauHoi = JSON.parse(row[3] || "[]");
  if (!Array.isArray(cauHoi) || !cauHoi.every(laCauHoiHopLe)) {
    throw new Error("Dữ liệu câu hỏi của bài đã đăng không hợp lệ");
  }
  return {
    id: String(row[0]),
    tieuDe: String(row[1] || ""),
    tomTat: String(row[2] || ""),
    cauHoi,
    chuDe: String(row[4] || "Chủ đề chung"),
    monHoc: String(row[5] || "Chưa phân loại"),
    giaoVien: String(row[6] || ""),
    ngayTao: String(row[23] || row[7] || new Date().toISOString()),
    lopHoc: String(row[10] || ""),
    thoiLuongPhut: Number(row[11] || 0),
    tronCauHoi: row[12] === true || String(row[12]).toLowerCase() === "true",
    tronDapAn: row[13] === true || String(row[13]).toLowerCase() === "true",
    trangThai: String(row[14] || "published").trim().toLowerCase() === "hidden" ? "hidden" : "published",
    maTruyCap: String(row[15] || "").trim(),
    thoiGianMo: String(row[16] || "").trim(),
    thoiGianDong: String(row[17] || "").trim(),
    gioiHanLuotNop: Number(row[18] || 0),
    hocKy: String(row[19] || "").trim(),
    chiKiemTra: row[20] === true || String(row[20] || "").trim().toLowerCase() === "true",
    taiLieu: docTaiLieuBaiHoc(row)
  };
}

function huySuaBaiHoc() {
  if (!idBaiHocDangSua) return;
  if (!confirm("Hủy sửa bài này? Mọi thay đổi chưa lưu sẽ bị mất.")) return;

  try {
    localStorage.removeItem(layKhoaBanNhap());
  } catch (error) {
    console.error("Không thể xóa bản nháp đang sửa:", error);
    alert("Không thể xóa bản nháp trên trình duyệt này. Bài vẫn đang ở chế độ sửa.");
    return;
  }
  datLaiFormBaiHoc();
  thongBaoBanNhap("Đã hủy sửa bài. Bài đã đăng không bị thay đổi.");
}

function locDanhSachBaiHocAdmin() {
  const vungDS = document.getElementById("danhSachBaiHocAdmin");
  if (!vungDS) return;

  const oTimKiem = document.getElementById("timKiemBaiHocAdmin");
  const tuKhoa = chuanHoaTimKiem(oTimKiem ? oTimKiem.value : "");
  const lopDangLoc = document.getElementById("locLopBaiHocAdmin")?.value || "";
  const dsBai = duLieuBaiHocAdmin.filter((row) => {
    const lopHoc = row[10] ? `Lớp ${row[10]}` : "";
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${row[4] || ""} ${row[5] || ""} ${lopHoc}`);
    return thongTin.includes(tuKhoa) && (!lopDangLoc || String(row[10] || "") === lopDangLoc);
  });
  const trangThai = document.getElementById("trangThaiBaiHocAdmin");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = `Đang hiển thị ${dsBai.length}/${duLieuBaiHocAdmin.length} bài học.`;
  }

  if (dsBai.length === 0) {
    const thongBao = document.createElement("p");
    thongBao.textContent = duLieuBaiHocAdmin.length === 0
      ? "Không tìm thấy bài trong kho chung hoặc kho thiết bị này. Bài cũ có thể đang ở trình duyệt hoặc Google Sheet khác."
      : "Không tìm thấy bài học phù hợp.";
    vungDS.replaceChildren(thongBao);
    return;
  }

  const cards = dsBai.map((row) => {
    const idBai = row[0];
    const tenBai = String(row[1] || "Bài học chưa có tiêu đề");
    const dangAn = String(row[14] || "published").trim().toLowerCase() === "hidden";
    let soCau = "";
    try {
      const cauHoi = JSON.parse(row[3] || "[]");
      if (!Array.isArray(cauHoi)) throw new Error("Danh sách câu hỏi không hợp lệ");
      soCau = `${cauHoi.length} câu hỏi`;
    } catch (error) {
      console.error(`Dữ liệu câu hỏi của bài "${tenBai}" không hợp lệ:`, error);
      soCau = "Dữ liệu câu hỏi bị lỗi";
    }

    const card = document.createElement("div");
    card.className = `preview-card admin-lesson-row${dangAn ? " is-hidden-lesson" : ""}`;
    const details = document.createElement("div");
    details.className = "admin-lesson-details";

    const gradeTag = document.createElement("span");
    gradeTag.className = "grade-tag";
    gradeTag.textContent = row[10] ? `Lớp ${row[10]}` : "Chưa phân lớp";
    const subjectTag = document.createElement("span");
    subjectTag.className = "subject-tag";
    subjectTag.textContent = row[5] || "Chưa phân loại";
    const statusTag = document.createElement("span");
    statusTag.className = `lesson-status-tag ${dangAn ? "is-hidden" : "is-published"}`;
    statusTag.textContent = dangAn ? "Đang ẩn" : "Công khai";
    const questionCountTag = document.createElement("span");
    questionCountTag.className = "question-count-tag";
    questionCountTag.textContent = soCau;
    const title = document.createElement("strong");
    title.className = "admin-lesson-title";
    title.textContent = tenBai;
    const meta = document.createElement("div");
    meta.className = "admin-question-count";
    meta.textContent = [
      row[4] || "Chủ đề chung",
      row[6] || "",
      row[19] || "",
      String(row[15] || "").trim() ? "Có mã truy cập" : "",
      row[7] === "shared"
        ? "Bài dùng chung"
        : row[7] === "local-other"
          ? `Kho cục bộ của ${row[8] || row[6] || "giáo viên khác"}`
          : ""
    ].filter(Boolean).join(" · ");

    details.append(gradeTag, subjectTag, statusTag, questionCountTag, title, meta);
    const actions = document.createElement("div");
    actions.className = "preview-actions";
    const coQuyenSua = (row[7] || "local") === "local"
      || row[7] === "owned"
      || (row[7] === "shared" && taiKhoanDangNhap && taiKhoanDangNhap.role === "admin");
    const coQuyenAnHien = coQuyenSua
      || (row[7] === "local-other" && taiKhoanDangNhap && taiKhoanDangNhap.role === "admin");
    if (coQuyenSua) {
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "btn-edit";
      editButton.textContent = "Sửa bài";
      editButton.addEventListener("click", () => suaBaiHoc(idBai));
      actions.appendChild(editButton);
    }
    if (coQuyenAnHien) {
      const toggleButton = document.createElement("button");
      toggleButton.type = "button";
      toggleButton.className = `btn-outline btn-toggle-visibility${dangAn ? " is-hidden-lesson" : ""}`;
      toggleButton.textContent = dangAn ? "Hiện bài" : "Ẩn bài";
      toggleButton.addEventListener("click", () => chuyenTrangThaiHienThiBaiHoc(idBai, toggleButton));
      actions.appendChild(toggleButton);
    }
    if ((row[7] || "local") !== "local-other") {
      const cloneButton = document.createElement("button");
      cloneButton.type = "button";
      cloneButton.className = "btn-secondary";
      cloneButton.textContent = "Nhân bản";
      cloneButton.addEventListener("click", () => nhanBanBaiHoc(idBai));
      actions.appendChild(cloneButton);
    }
    const qrButton = document.createElement("button");
    qrButton.type = "button";
    qrButton.className = "btn-outline";
    qrButton.textContent = "Link / QR";
    qrButton.addEventListener("click", () => chiaSeBaiHoc(idBai, tenBai));
    actions.appendChild(qrButton);
    if (
      (row[7] || "local") === "local"
      || row[7] === "owned"
      || (taiKhoanDangNhap && taiKhoanDangNhap.role === "admin")
    ) {
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn-delete";
      deleteButton.textContent = "Xóa bài";
      deleteButton.addEventListener("click", () => {
        xoaBaiHoc(idBai, encodeURIComponent(tenBai), row[7] || "local", row[8]);
      });
      actions.appendChild(deleteButton);
    }

    card.append(details, actions);
    return card;
  });
  vungDS.replaceChildren(...cards);
}

async function chuyenTrangThaiHienThiBaiHoc(idBai, buttonEl) {
  if (!tenGiaoVienHienTai) {
    return alert("Vui lòng đăng nhập bằng tài khoản giáo viên trước khi đổi trạng thái bài học.");
  }

  const id = String(idBai);
  const index = duLieuBaiHocAdmin.findIndex((row) => String(row[0]) === id);
  if (index < 0) {
    return alert("Không tìm thấy bài học cần cập nhật trạng thái.");
  }

  const row = duLieuBaiHocAdmin[index];
  const loaiKho = row[7] || "local";
  const dangAn = String(row[14] || "published").trim().toLowerCase() === "hidden";
  const trangThaiMoi = dangAn ? "published" : "hidden";
  const tenBai = String(row[1] || "Bài học");
  const statusEl = document.getElementById("trangThaiBaiHocAdmin");

  if (buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = trangThaiMoi === "hidden" ? "Đang ẩn..." : "Đang hiện...";
  }

  try {
    if (loaiKho === "local" || loaiKho === "local-other") {
      const tenKho = loaiKho === "local-other" ? (row[8] || row[6]) : tenGiaoVienHienTai;
      if (!tenKho) throw new Error("Không xác định được kho cục bộ của bài học.");
      const danhSachBai = docKhoBaiGiaoVien(tenKho);
      const viTriKho = danhSachBai.findIndex((bai) => String(bai.id) === id);
      if (viTriKho < 0) throw new Error("Không tìm thấy bài học trong kho cục bộ.");
      danhSachBai[viTriKho] = {
        ...danhSachBai[viTriKho],
        trangThai: trangThaiMoi,
        ngayCapNhat: new Date().toISOString()
      };
      luuKhoBaiGiaoVien(tenKho, danhSachBai);
      duLieuBaiHocAdmin[index][14] = trangThaiMoi;
    } else {
      if (!taiKhoanDangNhap || !taiKhoanDangNhap.sessionToken) {
        throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }
      await damBaoDuLieuCauHoiBaiHocAdmin(id);
      const dongDayDu = duLieuBaiHocAdmin[index];
      const bai = taoBaiHocTuDong(dongDayDu);
      if (!Array.isArray(bai.cauHoi) || bai.cauHoi.length === 0) {
        throw new Error("Bài học chưa có dữ liệu câu hỏi nên không thể đổi trạng thái.");
      }
      const baiCapNhat = {
        ...bai,
        giaoVien: taiKhoanDangNhap.role !== "admin"
          ? tenGiaoVienHienTai
          : (bai.giaoVien && bai.giaoVien !== "Dữ liệu chung" ? bai.giaoVien : tenGiaoVienHienTai),
        trangThai: trangThaiMoi,
        ngayCapNhat: new Date().toISOString()
      };
      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "saveLesson",
          sessionToken: taiKhoanDangNhap.sessionToken,
          lesson: baiCapNhat
        })
      });
      const result = (await response.text()).trim();
      if (!response.ok || result.toLowerCase() !== "updated") {
        throw new Error(result.replace(/^Error:\s*/, "") || `Máy chủ trả về HTTP ${response.status}`);
      }
      duLieuBaiHocAdmin[index][14] = trangThaiMoi;
    }

    if (idBaiHocDangSua === id && document.getElementById("trangThaiBaiHoc")) {
      document.getElementById("trangThaiBaiHoc").value = trangThaiMoi;
      luuBanNhap();
    }
    locDanhSachBaiHocAdmin();
    if (statusEl) {
      statusEl.classList.remove("error");
      statusEl.textContent = trangThaiMoi === "hidden"
        ? `Đã ẩn bài "${tenBai}" khỏi trang học sinh.`
        : `Đã hiển thị công khai bài "${tenBai}" cho học sinh.`;
    }
  } catch (error) {
    console.error("Không thể cập nhật trạng thái ẩn/hiện bài học:", error);
    if (buttonEl) {
      buttonEl.disabled = false;
      buttonEl.textContent = dangAn ? "Hiện bài" : "Ẩn bài";
    }
    alert(`Không thể ${trangThaiMoi === "hidden" ? "ẩn" : "hiện"} bài học: ${error.message}`);
  }
}

async function xoaBaiHoc(idBai, tenBaiMaHoa, loaiKho = "local", tenKhoCucBo) {
  const tenBai = decodeURIComponent(tenBaiMaHoa);
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn bài học:\n"${tenBai}"?`)) return;

  if (loaiKho === "local-other") {
    if (!taiKhoanDangNhap || taiKhoanDangNhap.role !== "admin" || !tenKhoCucBo) {
      alert("Chỉ quản trị viên mới có thể xóa bài cục bộ của hồ sơ khác.");
      return;
    }
    try {
      const danhSachBai = docKhoBaiGiaoVien(tenKhoCucBo);
      const danhSachMoi = danhSachBai.filter((bai) => String(bai.id) !== String(idBai));
      if (danhSachMoi.length === danhSachBai.length) {
        throw new Error("Không tìm thấy bài trong kho cục bộ của hồ sơ này.");
      }
      luuKhoBaiGiaoVien(tenKhoCucBo, danhSachMoi);
      alert("Đã xóa bài khỏi kho cục bộ của hồ sơ giáo viên.");
      taiDanhSachBaiHocAdmin();
    } catch (error) {
      console.error("Không thể xóa bài khỏi kho cục bộ:", error);
      alert(`Không thể xóa bài: ${error.message}`);
    }
    return;
  }

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "deleteLesson",
        id: String(idBai),
        sessionToken: taiKhoanDangNhap && taiKhoanDangNhap.sessionToken
      })
    });
    const result = (await response.text()).trim();
    if (!response.ok || result.startsWith("Error:")) {
      throw new Error(result.replace(/^Error:\s*/, "") || `HTTP ${response.status}`);
    }
    if (result !== "Deleted" && result !== "Not found") {
      throw new Error("Máy chủ trả về kết quả xóa không hợp lệ");
    }
    if (result === "Not found" && loaiKho !== "local") {
      throw new Error("Không tìm thấy bài học dùng chung để xóa");
    }

    const danhSachBai = docKhoBaiGiaoVien(tenGiaoVienHienTai);
    const danhSachMoi = danhSachBai.filter((bai) => bai.id !== String(idBai));
    if (danhSachMoi.length !== danhSachBai.length) {
      luuKhoBaiGiaoVien(tenGiaoVienHienTai, danhSachMoi);
    }
    if (idBaiHocDangSua === String(idBai)) {
      let daXoaBanNhap = true;
      try {
        localStorage.removeItem(layKhoaBanNhap());
      } catch (error) {
        console.error("Không thể xóa bản nháp của bài đã xóa:", error);
        daXoaBanNhap = false;
      }
      datLaiFormBaiHoc();
      thongBaoBanNhap(daXoaBanNhap
        ? "Bài đang sửa đã bị xóa khỏi kho."
        : "Bài đã xóa nhưng không thể xóa bản nháp trên trình duyệt này.", !daXoaBanNhap);
    }
    alert(result === "Deleted" ? "Đã xóa bài học." : "Đã xóa bài lưu trên thiết bị này.");
    taiDanhSachBaiHocAdmin();
  } catch (error) {
    console.error("Không thể xóa bài học:", error);
    alert(`Không thể xóa bài học: ${error.message}`);
  }
}

function parseDiemAnToan(val) {
  if (typeof val === "number" && Number.isFinite(val)) {
    return Math.round(Math.max(0, Math.min(10, val)) * 100) / 100;
  }
  const s = String(val === null || val === undefined ? "" : val).trim().replace(/\s+/g, "").replace(/,/g, ".");
  if (!s) return 0;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return 0;
  const n = Number(m[0]);
  if (!Number.isFinite(n)) return 0;
  return Math.round(Math.max(0, Math.min(10, n)) * 100) / 100;
}

function chuanHoaLopHocAdmin(lop) {
  let s = String(lop === null || lop === undefined ? "" : lop).trim();
  if (!s) return "";
  s = s.replace(/^(?:lớp|lop)\s+/i, "").replace(/\s+/g, "").toUpperCase().slice(0, 30);
  return s;
}

function layGiaTriCotKetQua(row, colIndex, objectKeys = []) {
  if (Array.isArray(row)) return row[colIndex];
  if (!row || typeof row !== "object") return "";
  for (let i = 0; i < objectKeys.length; i += 1) {
    const k = objectKeys[i];
    if (Object.prototype.hasOwnProperty.call(row, k) && row[k] !== undefined && row[k] !== null) {
      return row[k];
    }
  }
  return "";
}

function layLopTuDongKetQua(row, lopIndex = 2) {
  if (Array.isArray(row)) return chuanHoaLopHocAdmin(row[lopIndex]);
  if (!row || typeof row !== "object") return "";
  const key = Object.keys(row).find((name) => (
    ["lop", "class", "studentclass"].includes(chuanHoaTimKiem(name).replace(/[\s_-]/g, ""))
  ));
  return key ? chuanHoaLopHocAdmin(row[key]) : "";
}

function tachDuLieuKetQua(data) {
  if (!Array.isArray(data)) throw new Error("Dữ liệu kết quả không hợp lệ");
  const dongTieuDe = Array.isArray(data[0]) ? data[0] : null;
  const timCot = (aliases, fallback) => {
    if (!dongTieuDe) return fallback;
    const found = dongTieuDe.findIndex((cell) => aliases.includes(chuanHoaTimKiem(cell).replace(/[\s_-]/g, "")));
    return found >= 0 ? found : fallback;
  };
  const lopHeaderIdx = dongTieuDe
    ? dongTieuDe.findIndex((cell) => ["lop", "class", "studentclass"].includes(chuanHoaTimKiem(cell).replace(/[\s_-]/g, "")))
    : -1;
  const ngayHeaderIdx = dongTieuDe
    ? dongTieuDe.findIndex((cell) => ["ngay", "thoigian", "date", "submittedat"].includes(chuanHoaTimKiem(cell).replace(/[\s_-]/g, "")))
    : -1;
  const coTieuDe = lopHeaderIdx >= 0 || ngayHeaderIdx >= 0;
  return {
    rows: coTieuDe ? data.slice(1) : data,
    ngayIndex: timCot(["ngay", "thoigian", "date", "submittedat"], 0),
    hoTenIndex: timCot(["hoten", "ten", "hocsinh", "name", "studentname"], 1),
    lopIndex: timCot(["lop", "class", "studentclass"], 2),
    baiHocIndex: timCot(["baihoc", "tenbai", "lesson", "lessontitle"], 3),
    diemIndex: timCot(["diem", "diemso", "score"], 4),
    chiTietIndex: timCot(["chitietjson", "chitiet", "details"], 6),
    elapsedIndex: timCot(["thoigianlamgiay", "elapsedsec", "durationsec"], 7)
  };
}

function layBaiHocTuDongKetQua(row, baiHocIndex = 3) {
  if (!row) return "";
  return String(layGiaTriCotKetQua(row, baiHocIndex, ["BaiHoc", "baiHoc", "lessonTitle"]) || "").trim();
}

function capNhatDropdownBoLocKetQua(rows, lopIndex, baiHocIndex = 3) {
  const selectLop = document.getElementById("locLopKetQua");
  const selectBai = document.getElementById("locBaiHocKetQua");
  let danhSachLop = [];
  let danhSachBai = [];

  if (selectLop) {
    const lopHienTai = chuanHoaLopHocAdmin(selectLop.value);
    danhSachLop = [...new Set(
      rows.map((row) => layLopTuDongKetQua(row, lopIndex)).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "vi", { numeric: true, sensitivity: "base" }));
    selectLop.replaceChildren(new Option("-- Tất cả lớp --", ""));
    danhSachLop.forEach((lop) => selectLop.add(new Option(lop, lop)));
    if (danhSachLop.includes(lopHienTai)) selectLop.value = lopHienTai;
  }

  if (selectBai) {
    const baiHienTai = selectBai.value;
    danhSachBai = [...new Set(
      rows.map((row) => layBaiHocTuDongKetQua(row, baiHocIndex)).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "vi", { numeric: true, sensitivity: "base" }));
    selectBai.replaceChildren(new Option("-- Tất cả bài học --", ""));
    danhSachBai.forEach((bai) => selectBai.add(new Option(bai, bai)));
    if (danhSachBai.includes(baiHienTai)) selectBai.value = baiHienTai;
  }

  return { danhSachLop, danhSachBai };
}

async function taiDanhSachLopKetQua() {
  const selectLop = document.getElementById("locLopKetQua");
  const selectBai = document.getElementById("locBaiHocKetQua");
  const status = document.getElementById("trangThaiLopKetQua");
  if (!selectLop) return;

  selectLop.disabled = true;
  if (selectBai) selectBai.disabled = true;
  try {
    const result = await postAuthenticatedApi("getResults");
    const { rows, lopIndex, baiHocIndex } = tachDuLieuKetQua(result.data);
    const { danhSachLop, danhSachBai } = capNhatDropdownBoLocKetQua(rows, lopIndex, baiHocIndex);
    if (status) {
      status.classList.remove("error");
      status.textContent = (danhSachLop.length || danhSachBai.length)
        ? `Đã tải ${danhSachLop.length} lớp và ${danhSachBai.length} bài học có kết quả.`
        : "Chưa có kết quả học tập để tải.";
    }
  } catch (error) {
    console.error("Không thể tải danh sách lớp kết quả:", error);
    if (status) {
      status.textContent = `Không thể tải danh sách lớp: ${error.message}`;
      status.classList.add("error");
    }
  } finally {
    selectLop.disabled = false;
    if (selectBai) selectBai.disabled = false;
  }
}

function layNhanCheDoGopKetQua(mode) {
  switch (mode) {
    case "best": return "Điểm cao nhất mỗi HS";
    case "latest": return "Lần nộp gần nhất mỗi HS";
    case "first": return "Lần nộp đầu tiên mỗi HS";
    default: return "Tất cả lượt nộp";
  }
}

function chuyenThoiGianKetQuaMs(val) {
  if (!val) return 0;
  const s = String(val).trim();
  const parsed = Date.parse(s);
  if (Number.isFinite(parsed)) return parsed;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0)).getTime();
  }
  return 0;
}

function gopKetQuaTheoCheDo(parsedRows, mode = "all") {
  if (!Array.isArray(parsedRows) || !mode || mode === "all") {
    return (parsedRows || []).map((r) => ({ ...r, attemptCount: 1 }));
  }
  const groups = new Map();
  parsedRows.forEach((r, orderIdx) => {
    const key = [
      String(r.hoTen || "").trim().toLocaleLowerCase("vi"),
      String(r.lop || "").trim().toLocaleLowerCase("vi"),
      String(r.baiHoc || "").trim().toLocaleLowerCase("vi")
    ].join("|");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ item: r, orderIdx, ts: chuyenThoiGianKetQuaMs(r.ngay) });
  });
  const result = [];
  groups.forEach((entries) => {
    entries.sort((a, b) => (a.ts && b.ts && a.ts !== b.ts) ? a.ts - b.ts : a.orderIdx - b.orderIdx);
    let chosen = entries[entries.length - 1].item;
    if (mode === "first") {
      chosen = entries[0].item;
    } else if (mode === "best") {
      chosen = entries.reduce((best, cur) => {
        if (cur.item.diem > best.item.diem) return cur;
        if (cur.item.diem === best.item.diem && cur.orderIdx >= best.orderIdx) return cur;
        return best;
      }, entries[0]).item;
    }
    result.push({ ...chosen, attemptCount: entries.length });
  });
  result.sort((a, b) => a.idx - b.idx);
  return result;
}

async function xuatExcel() {
  try {
    const result = await postAuthenticatedApi("getResults");
    const data = result.data;
    if (typeof XLSX === "undefined") throw new Error("Thư viện xuất Excel chưa tải");
    const { rows, ngayIndex, hoTenIndex, lopIndex, baiHocIndex, diemIndex } = tachDuLieuKetQua(data);
    const lopDangChon = chuanHoaLopHocAdmin(document.getElementById("locLopKetQua")?.value || "");
    const baiDangChon = document.getElementById("locBaiHocKetQua")?.value.trim() || "";
    const cheDoGop = document.getElementById("cheDoGopKetQua")?.value || "all";
    const filteredEntries = rows
      .map((row, idx) => {
        const ngay = layGiaTriCotKetQua(row, ngayIndex, ["Ngay", "ngay"]) || "";
        const hoTen = String(layGiaTriCotKetQua(row, hoTenIndex, ["HoTen", "hoTen"]) || "").trim();
        const lop = layLopTuDongKetQua(row, lopIndex);
        const baiHoc = layBaiHocTuDongKetQua(row, baiHocIndex);
        const diem = parseDiemAnToan(layGiaTriCotKetQua(row, diemIndex, ["Diem", "diem", "score"]));
        let normalizedRaw = row;
        if (Array.isArray(row)) {
          normalizedRaw = row.slice();
          if (normalizedRaw.length > diemIndex) normalizedRaw[diemIndex] = diem;
        } else if (row && typeof row === "object") {
          normalizedRaw = { ...row, Diem: diem };
        }
        return { idx, ngay, hoTen, lop, baiHoc, diem, rawRow: normalizedRaw };
      })
      .filter((r) => {
        const matchLop = !lopDangChon || chuanHoaLopHocAdmin(r.lop) === lopDangChon;
        const matchBai = !baiDangChon || r.baiHoc.toLocaleLowerCase() === baiDangChon.toLocaleLowerCase();
        return matchLop && matchBai;
      });
    if (filteredEntries.length === 0) {
      const filterDesc = [
        lopDangChon ? `lớp ${lopDangChon}` : "",
        baiDangChon ? `bài "${baiDangChon}"` : ""
      ].filter(Boolean).join(" - ");
      alert(filterDesc
        ? `Không có kết quả học tập của ${filterDesc} để xuất.`
        : "Chưa có kết quả học tập để xuất.");
      return;
    }

    const headerOffset = data.length - rows.length;
    const headerRow = headerOffset > 0 && Array.isArray(data[0]) ? [...data[0]] : null;
    const groupedEntries = gopKetQuaTheoCheDo(filteredEntries, cheDoGop);
    let ws = null;
    if (cheDoGop === "all") {
      const ketQua = groupedEntries.map((entry) => entry.rawRow);
      ws = Array.isArray(ketQua[0])
        ? XLSX.utils.aoa_to_sheet(data.slice(0, headerOffset).concat(ketQua))
        : ketQua[0] && typeof ketQua[0] === "object"
          ? XLSX.utils.json_to_sheet(ketQua)
          : null;
    } else if (Array.isArray(groupedEntries[0].rawRow)) {
      const outHeader = headerRow ? [...headerRow, "Số lượt đã làm"] : ["Ngày", "Họ tên", "Lớp", "Bài học", "Điểm", "Số lượt đã làm"];
      const outRows = groupedEntries.map((entry) => [...entry.rawRow, entry.attemptCount]);
      ws = XLSX.utils.aoa_to_sheet([outHeader, ...outRows]);
    } else if (groupedEntries[0].rawRow && typeof groupedEntries[0].rawRow === "object") {
      const outObjects = groupedEntries.map((entry) => ({
        ...entry.rawRow,
        "Số lượt đã làm": entry.attemptCount
      }));
      ws = XLSX.utils.json_to_sheet(outObjects);
    }
    if (!ws) throw new Error("Định dạng dữ liệu kết quả không hợp lệ");
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "KetQuaHocSinh");
    const slug = (s) => chuanHoaTimKiem(s).replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 32);
    const tenFileLop = lopDangChon ? `_Lop_${slug(lopDangChon)}` : "";
    const tenFileBai = baiDangChon ? `_Bai_${slug(baiDangChon)}` : "";
    const tenFileGop = cheDoGop !== "all" ? `_${cheDoGop}` : "";
    XLSX.writeFile(wb, `KetQua_TracNghiem${tenFileLop}${tenFileBai}${tenFileGop}.xlsx`);
  } catch (error) {
    console.error("Không thể xuất kết quả:", error);
    alert(`Không thể tải kết quả: ${error.message}`);
  }
}

async function nhanBanBaiHoc(idBai) {
  if (!tenGiaoVienHienTai) {
    return alert("Vui lòng đăng nhập bằng tài khoản giáo viên trước khi nhân bản bài.");
  }
  const id = String(idBai);
  let baiGoc = null;
  try {
    await damBaoDuLieuCauHoiBaiHocAdmin(id);
    const dong = duLieuBaiHocAdmin.find((row) => String(row[0]) === id);
    baiGoc = dong ? taoBaiHocTuDong(dong) : docKhoBaiGiaoVien(tenGiaoVienHienTai).find((b) => String(b.id) === id);
  } catch (error) {
    alert(`Không thể đọc bài học để nhân bản: ${error.message}`);
    return;
  }
  if (!baiGoc) {
    alert("Không tìm thấy bài học để nhân bản.");
    return;
  }
  document.getElementById("monHoc").value = baiGoc.monHoc || "";
  if (document.getElementById("lopHoc")) document.getElementById("lopHoc").value = baiGoc.lopHoc || "";
  document.getElementById("chuDe").value = baiGoc.chuDe || "";
  document.getElementById("tieuDe").value = `Bản sao - ${baiGoc.tieuDe}`;
  document.getElementById("tomTat").innerHTML = baiGoc.tomTat || "";
  document.getElementById("thoiLuongPhut").value = String(baiGoc.thoiLuongPhut || 0);
  document.getElementById("tronCauHoi").checked = baiGoc.tronCauHoi === true;
  document.getElementById("tronDapAn").checked = baiGoc.tronDapAn === true;
  if (document.getElementById("trangThaiBaiHoc")) document.getElementById("trangThaiBaiHoc").value = "published";
  if (document.getElementById("maTruyCapBaiHoc")) document.getElementById("maTruyCapBaiHoc").value = baiGoc.maTruyCap || "";
  if (document.getElementById("chiChoPhepKiemTra")) {
    document.getElementById("chiChoPhepKiemTra").checked = baiGoc.chiKiemTra === true;
  }
  taiTaiLieuVaoForm(baiGoc.taiLieu || null);
  danhSachCauHoiTam = JSON.parse(JSON.stringify(baiGoc.cauHoi || []));
  idBaiHocDangSua = null;
  idBaiHocChoLuu = null;
  xoaFormCauHoi();
  capNhatTrangThaiSuaBaiHoc();
  hienThiDanhSachCauHoiTam();
  thongBaoBanNhap(`Đã nhân bản từ bài "${baiGoc.tieuDe}". Bạn có thể chỉnh sửa và lưu thành bài mới.`);
  luuBanNhap();
  document.getElementById("teacherWorkspace").scrollIntoView({ behavior: "smooth", block: "start" });
}

function moNhapHangLoat() {
  const modal = document.getElementById("modalNhapHangLoat");
  const status = document.getElementById("trangThaiNhapHangLoat");
  if (status) {
    status.textContent = "";
    status.classList.remove("error");
  }
  if (modal) {
    modal.hidden = false;
    document.getElementById("noiDungNhapHangLoat")?.focus();
  }
}

function phanTichVaThemCauHoiHangLoat() {
  const raw = document.getElementById("noiDungNhapHangLoat")?.value || "";
  const status = document.getElementById("trangThaiNhapHangLoat");
  const diemMacDinh = Number(document.getElementById("diemMacDinhHangLoat")?.value || 0.25);
  if (!laDiemCauHoiHopLe(diemMacDinh)) {
    if (status) {
      status.textContent = "Điểm mỗi câu phải từ 0.01 đến 100.";
      status.classList.add("error");
    }
    return;
  }

  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let current = [];
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (/^(?:Câu|Bai|Bài)\s*\d+\s*[:.)]/i.test(trimmed) && current.length > 0) {
      blocks.push(current);
      current = [trimmed];
    } else if (!trimmed && current.length > 0) {
      const hasOptions = current.some((l) => /^\*?[A-Da-d][.)]\s*/.test(l));
      if (hasOptions) {
        blocks.push(current);
        current = [];
      }
    } else if (trimmed) {
      current.push(trimmed);
    }
  });
  if (current.length > 0) blocks.push(current);

  const parsed = [];
  const errors = [];
  blocks.forEach((block, idx) => {
    let qText = "";
    const opts = ["", "", "", ""];
    let ans = -1;
    let explanation = "";
    let points = diemMacDinh;
    let readingOpts = false;

    block.forEach((line) => {
      const optMatch = line.match(/^(\*?)([A-Da-d])[.)]\s*(.+)$/);
      const ansMatch = line.match(/^(?:Đáp án|Dap an|ĐA|DA)\s*[:.]\s*([A-Da-d])$/i);
      const expMatch = line.match(/^(?:Giải thích|Giai thich|Lời giải|Loi giai)\s*[:.]\s*(.+)$/i);
      const ptsMatch = line.match(/^(?:Điểm|Diem)\s*[:.]\s*([0-9]+(?:[.,][0-9]+)?)$/i);

      if (optMatch) {
        readingOpts = true;
        const optIdx = "ABCD".indexOf(optMatch[2].toUpperCase());
        opts[optIdx] = maHoaHTML(optMatch[3].trim());
        if (optMatch[1] === "*") ans = optIdx;
      } else if (ansMatch) {
        ans = "ABCD".indexOf(ansMatch[1].toUpperCase());
      } else if (expMatch) {
        explanation = maHoaHTML(expMatch[1].trim());
      } else if (ptsMatch) {
        const val = Number(ptsMatch[1].replace(",", "."));
        if (laDiemCauHoiHopLe(val)) points = val;
      } else if (!readingOpts) {
        const cleanedQ = line.replace(/^(?:Câu|Bai|Bài)\s*\d+\s*[:.)]\s*/i, "");
        qText = qText ? `${qText}<br>${maHoaHTML(cleanedQ)}` : maHoaHTML(cleanedQ);
      }
    });

    if (!qText || opts.some((o) => !o) || ans < 0 || ans > 3) {
      errors.push(`Khối ${idx + 1}`);
    } else {
      const item = { type: "multiple", q: qText, opts, ans, points };
      if (explanation) item.explanation = explanation;
      parsed.push(item);
    }
  });

  if (parsed.length === 0) {
    if (status) {
      status.textContent = "Không phân tích được câu hỏi hợp lệ nào. Hãy kiểm tra lại định dạng (Câu 1, A/B/C/D, * hoặc Đáp án:).";
      status.classList.add("error");
    }
    return;
  }

  danhSachCauHoiTam = danhSachCauHoiTam.concat(parsed);
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
  dongModal("modalNhapHangLoat");
  document.getElementById("noiDungNhapHangLoat").value = "";
  const msg = errors.length
    ? `Đã thêm ${parsed.length} câu hỏi (bỏ qua ${errors.length} khối chưa đúng định dạng: ${errors.join(", ")}).`
    : `Đã thêm ${parsed.length} câu hỏi vào bài.`;
  thongBaoBanNhap(msg, errors.length > 0);
}

function xemTruocBaiHoc() {
  const modal = document.getElementById("modalXemTruocBai");
  const container = document.getElementById("noiDungXemTruocBai");
  if (!modal || !container) return;

  const tieuDe = document.getElementById("tieuDe")?.value.trim() || "Bài học chưa có tiêu đề";
  const monHoc = document.getElementById("monHoc")?.value.trim() || "Chưa phân loại";
  const lopHoc = document.getElementById("lopHoc")?.value || "";
  const chuDe = document.getElementById("chuDe")?.value.trim() || "Chủ đề chung";
  const tomTat = document.getElementById("tomTat")?.innerHTML.trim() || "";
  const thoiLuong = Number(document.getElementById("thoiLuongPhut")?.value || 0);
  const trangThai = document.getElementById("trangThaiBaiHoc")?.value === "hidden" ? "Đang ẩn" : "Công khai";

  const nhan = ["A", "B", "C", "D"];
  const cauHoiHtml = danhSachCauHoiTam.length
    ? danhSachCauHoiTam.map((item, i) => {
      let body = "";
      if (item.type === "essay") {
        body = `<p class="hint-text"><em>Câu tự luận (${layDiemToiDaCauHoi(item)} điểm) — ${item.rubric.length} tiêu chí chấm.</em></p>`;
      } else if (item.type === "trueFalse") {
        body = `<ol type="a">${item.statements.map((s) => `<li>${lamSachHTML(s)}</li>`).join("")}</ol>`;
      } else {
        body = `<ul class="preview-options">${item.opts.map((o, idx) => `<li><strong>${nhan[idx]}.</strong> ${lamSachHTML(o)}</li>`).join("")}</ul>`;
      }
      return `<div class="preview-card"><div><strong>Câu ${i + 1}:</strong> ${lamSachHTML(item.q)}</div>${body}</div>`;
    }).join("")
    : "<p>Chưa có câu hỏi nào.</p>";

  container.innerHTML = `
    <div class="lesson-header">
      <span class="grade-tag">${lopHoc ? `Lớp ${maHoaHTML(lopHoc)}` : "Chưa phân lớp"}</span>
      <span class="subject-tag">${maHoaHTML(monHoc)}</span>
      <span class="lesson-tag">${maHoaHTML(chuDe)}</span>
      <h3>${maHoaHTML(tieuDe)}</h3>
      <p class="hint-text">Trạng thái: ${trangThai}${thoiLuong > 0 ? ` · Thời lượng: ${thoiLuong} phút` : " · Không giới hạn thời gian"}</p>
    </div>
    <div class="summary-box"><div class="summary-content">${tomTat ? lamSachHTML(tomTat) : "<em>Chưa có tóm tắt.</em>"}</div></div>
    ${(() => {
      const tl = docTaiLieuTuForm();
      let extra = "";
      if (tl.videoUrl) extra += `<h5>🎬 Video bài giảng</h5>${lamSachHTML(taoTrinhPhatVideoBaiGiang(tl.videoUrl))}`;
      if (tl.materials.length) extra += `<h5>📚 Tài liệu đính kèm (${tl.materials.length})</h5><ul>${tl.materials.map((m) => `<li>${maHoaHTML(m.title)} — <a href="${maHoaHTML(m.url)}" target="_blank" rel="noopener noreferrer">${maHoaHTML(m.url)}</a></li>`).join("")}</ul>`;
      return extra;
    })()}
    <h4>Danh sách câu hỏi (${danhSachCauHoiTam.length} câu)</h4>
    ${cauHoiHtml}
  `;
  modal.hidden = false;
  renderMathTrong(container);
}

let hienThiTatCaKetQuaThongKe = false;

function phanTichDuLieuThongKe(parsed) {
  const byStudent = new Map();
  const wrongStats = new Map();

  parsed.forEach((r) => {
    const key = `${String(r.hoTen || "").trim().toLocaleLowerCase()}__${String(r.lop || "").trim().toLocaleLowerCase()}`;
    const prev = byStudent.get(key) || { hoTen: r.hoTen, lop: r.lop, count: 0, total: 0, max: 0 };
    prev.count += 1;
    prev.total += r.diem;
    prev.max = Math.max(prev.max, r.diem);
    byStudent.set(key, prev);

    if (r.chiTietJSON) {
      try {
        const list = JSON.parse(r.chiTietJSON);
        if (Array.isArray(list)) {
          list.forEach((c) => {
            if (c && (c.type === "multiple" || !c.type) && c.q) {
              const qKey = String(c.q).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
              const qStat = wrongStats.get(qKey) || { q: qKey, total: 0, wrong: 0 };
              qStat.total += 1;
              if (Number(c.answer) !== Number(c.correct)) qStat.wrong += 1;
              wrongStats.set(qKey, qStat);
            }
          });
        }
      } catch (_) {}
    }
  });

  const topStudents = [...byStudent.values()]
    .sort((a, b) => b.max - a.max || (b.total / b.count) - (a.total / a.count));
  const topWrong = [...wrongStats.values()]
    .filter((w) => w.wrong > 0)
    .sort((a, b) => (b.wrong / b.total) - (a.wrong / a.total));

  const bands = [
    { key: "xuat_sac", icon: "🟢", label: "Xuất sắc (9.0 – 10)", cls: "is-excellent", count: 0 },
    { key: "gioi", icon: "🔵", label: "Giỏi (8.0 – 8.9)", cls: "is-good", count: 0 },
    { key: "kha", icon: "🟣", label: "Khá (6.5 – 7.9)", cls: "is-fair", count: 0 },
    { key: "dat", icon: "🟡", label: "Đạt (5.0 – 6.4)", cls: "is-pass", count: 0 },
    { key: "chua_dat", icon: "🔴", label: "Cần cố gắng (< 5.0)", cls: "is-low", count: 0 }
  ];
  parsed.forEach((r) => {
    const s = Number(r.diem) || 0;
    if (s >= 9) bands[0].count += 1;
    else if (s >= 8) bands[1].count += 1;
    else if (s >= 6.5) bands[2].count += 1;
    else if (s >= 5) bands[3].count += 1;
    else bands[4].count += 1;
  });

  return { uniqueStudents: byStudent.size, topStudents, topWrong, bands };
}

function taoHtmlPhoDiem5Muc(bands, tong) {
  const safeTotal = Math.max(1, Number(tong) || 0);
  const rowsHtml = bands.map((b) => {
    const pct = ((b.count / safeTotal) * 100).toFixed(1);
    const barWidth = b.count > 0 ? Math.max(2, Number(pct)) : 0;
    return `
      <div class="score-dist-row">
        <div class="score-dist-label">${b.icon} <span>${maHoaHTML(b.label)}</span></div>
        <div class="score-dist-track">
          <div class="score-dist-fill ${b.cls}" style="width:${barWidth}%;"></div>
        </div>
        <div class="score-dist-meta"><strong>${b.count}</strong> lượt (${pct}%)</div>
      </div>
    `;
  }).join("");

  return `
    <div class="score-dist-card">
      <h5>📊 Biểu đồ Phổ điểm 5 mức</h5>
      <div class="score-dist-list">${rowsHtml}</div>
    </div>
  `;
}

function taoVanBanBaoCaoNhanXetLop({ parsed, stats, lopDangChon, baiDangChon, tb, tyLeDat, maxScore, minScore }) {
  const tong = parsed.length;
  const khaGioiCount = stats.bands[0].count + stats.bands[1].count + stats.bands[2].count;
  const tyLeKhaGioi = ((khaGioiCount / Math.max(1, tong)) * 100).toFixed(1);
  const lopText = lopDangChon ? `Lớp ${lopDangChon}` : "Các lớp";
  const baiText = baiDangChon ? `"${baiDangChon}"` : "các bài ôn tập";
  const top3 = stats.topStudents.slice(0, 3);
  const wrongTop = stats.topWrong.slice(0, 3);

  const lines = [
    `📢 BÁO CÁO KẾT QUẢ ÔN TẬP — ${lopText.toUpperCase()}`,
    `📚 Nội dung: ${baiText}`,
    `👥 Thống kê: ${stats.uniqueStudents} học sinh tham gia (${tong} lượt nộp).`,
    `📊 Điểm TB: ${tb}/10 | Cao nhất: ${maxScore} | Thấp nhất: ${minScore}`,
    `✅ Tỷ lệ đạt (≥ 5.0): ${tyLeDat}% | Tỷ lệ Khá – Giỏi (≥ 6.5): ${tyLeKhaGioi}% (${khaGioiCount}/${tong} lượt).`
  ];

  if (top3.length > 0) {
    lines.push("");
    lines.push("🌟 Tuyên dương Top học sinh đạt điểm cao:");
    top3.forEach((s, i) => {
      const medal = ["🥇", "🥈", "🥉"][i] || "•";
      lines.push(`${medal} ${s.hoTen}${s.lop ? ` (${s.lop})` : ""}: ${s.max.toFixed(2)} điểm`);
    });
  }

  if (wrongTop.length > 0) {
    lines.push("");
    lines.push("⚠️ Một số nội dung cả lớp cần ôn kỹ lại:");
    wrongTop.forEach((w, i) => {
      const rate = Math.round((w.wrong / w.total) * 100);
      lines.push(`${i + 1}. ${w.q} (sai ${rate}%)`);
    });
  }

  lines.push("");
  lines.push("Thầy/Cô khen ngợi tinh thần tự học của các em. Chúc cả lớp ôn tập thật tốt! 💪");
  return lines.join("\n");
}

function saoChepBaoCaoNhanXetLop() {
  const ta = document.getElementById("oBaoCaoNhanXetLop");
  const status = document.getElementById("trangThaiSaoChepBaoCao");
  if (!ta) return;
  ta.select();
  const done = () => {
    if (status) {
      status.classList.remove("error");
      status.textContent = "✅ Đã sao chép! Thầy có thể dán ngay vào Zalo lớp.";
      setTimeout(() => {
        if (status.textContent.includes("Đã sao chép")) status.textContent = "";
      }, 3500);
    }
  };
  navigator.clipboard?.writeText(ta.value).then(done).catch(() => {
    document.execCommand("copy");
    done();
  });
}

function inBaoCaoThongKeKetQua() {
  document.body.classList.add("printing-results-report");
  const cleanup = () => {
    document.body.classList.remove("printing-results-report");
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  setTimeout(() => {
    window.print();
    setTimeout(cleanup, 1200);
  }, 60);
}

function locBangKetQuaTheoTen() {
  const input = document.getElementById("timKiemTenKetQua");
  const q = chuanHoaTimKiem(input ? input.value : "");
  const rows = document.querySelectorAll("#bangThongKeKetQua .results-table tbody tr");
  let visible = 0;
  rows.forEach((tr) => {
    const nameText = chuanHoaTimKiem(tr.dataset.studentName || "");
    const classText = chuanHoaTimKiem(tr.dataset.studentClass || "");
    const show = !q || nameText.includes(q) || classText.includes(q);
    tr.hidden = !show;
    if (show) visible += 1;
  });
  const countEl = document.getElementById("soDongKetQuaHienThi");
  if (countEl) {
    const total = Number(countEl.dataset.total || rows.length);
    const modeLabel = countEl.dataset.modeLabel || "";
    countEl.textContent = q
      ? `Tìm thấy ${visible}/${rows.length} dòng đang hiển thị${modeLabel ? ` (${modeLabel})` : ""}`
      : `Đang hiển thị ${rows.length}/${total} ${modeLabel ? `bản ghi (${modeLabel})` : "lượt nộp"}`;
  }
}

async function taiThongKeKetQua() {
  const panel = document.getElementById("bangThongKeKetQua");
  const status = document.getElementById("trangThaiLopKetQua");
  if (!panel) return;
  const tuKhoaTenCu = document.getElementById("timKiemTenKetQua")?.value || "";
  if (status) {
    status.classList.remove("error");
    status.textContent = "Đang tải thống kê kết quả...";
  }
  try {
    const result = await postAuthenticatedApi("getResults");
    const { rows, ngayIndex, hoTenIndex, lopIndex, baiHocIndex, diemIndex, chiTietIndex, elapsedIndex } = tachDuLieuKetQua(result.data);
    capNhatDropdownBoLocKetQua(rows, lopIndex, baiHocIndex);

    const lopDangChon = chuanHoaLopHocAdmin(document.getElementById("locLopKetQua")?.value || "");
    const baiDangChon = document.getElementById("locBaiHocKetQua")?.value.trim() || "";
    const ketQua = rows.filter((row) => {
      const matchLop = !lopDangChon
        || layLopTuDongKetQua(row, lopIndex) === lopDangChon;
      const matchBai = !baiDangChon
        || layBaiHocTuDongKetQua(row, baiHocIndex).toLocaleLowerCase() === baiDangChon.toLocaleLowerCase();
      return matchLop && matchBai;
    });
    if (ketQua.length === 0) {
      window._ketQuaThongKeCache = [];
      panel.hidden = true;
      const filterDesc = [
        lopDangChon ? `lớp ${lopDangChon}` : "",
        baiDangChon ? `bài "${baiDangChon}"` : ""
      ].filter(Boolean).join(" - ");
      if (status) status.textContent = filterDesc ? `Chưa có dữ liệu cho ${filterDesc}.` : "Chưa có kết quả học tập.";
      return;
    }

    window._ketQuaThongKeCache = rows.map((row, idx) => {
      const sheetRowNumber = result.data.indexOf(row) + 1;
      const ngay = layGiaTriCotKetQua(row, ngayIndex, ["Ngay", "ngay"]) || "";
      const hoTen = String(layGiaTriCotKetQua(row, hoTenIndex, ["HoTen", "hoTen"]) || "").trim();
      const lop = layLopTuDongKetQua(row, lopIndex);
      const baiHoc = layBaiHocTuDongKetQua(row, baiHocIndex);
      const diem = parseDiemAnToan(layGiaTriCotKetQua(row, diemIndex, ["Diem", "diem", "score"]));
      const chiTietJSON = layGiaTriCotKetQua(row, chiTietIndex, ["ChiTietJSON", "chiTietJSON"]) || "";
      const elapsedSecRaw = layGiaTriCotKetQua(row, elapsedIndex, ["ThoiGianLamGiay", "elapsedSec"]);
      const elapsedSec = elapsedSecRaw !== "" && elapsedSecRaw !== null && elapsedSecRaw !== undefined
        ? Math.max(0, Math.round(Number(String(elapsedSecRaw).replace(/,/g, ".")) || 0))
        : 0;
      return { idx, sheetRowNumber, ngay, hoTen, lop, baiHoc, diem, chiTietJSON, elapsedSec };
    });
    const parsedRaw = window._ketQuaThongKeCache.filter((r) => {
      const matchLop = !lopDangChon || chuanHoaLopHocAdmin(r.lop) === lopDangChon;
      const matchBai = !baiDangChon || r.baiHoc.toLocaleLowerCase() === baiDangChon.toLocaleLowerCase();
      return matchLop && matchBai;
    });
    const cheDoGop = document.getElementById("cheDoGopKetQua")?.value || "all";
    const laCheDoGop = cheDoGop !== "all";
    const nhanCheDoGop = layNhanCheDoGopKetQua(cheDoGop);
    const parsed = gopKetQuaTheoCheDo(parsedRaw, cheDoGop);

    const tong = parsed.length;
    const tongLuotGoc = parsedRaw.length;
    const stats = phanTichDuLieuThongKe(parsed);
    const tb = (parsed.reduce((s, r) => s + r.diem, 0) / tong).toFixed(2);
    const scores = parsed.map((r) => r.diem);
    const maxScore = Math.max(...scores).toFixed(2);
    const minScore = Math.min(...scores).toFixed(2);
    const dat = parsed.filter((r) => r.diem >= 5).length;
    const tyLeDat = ((dat / tong) * 100).toFixed(1);
    const baoCaoText = taoVanBanBaoCaoNhanXetLop({
      parsed,
      stats,
      lopDangChon,
      baiDangChon,
      tb,
      tyLeDat,
      maxScore,
      minScore
    }) + (laCheDoGop ? `\n\n(Chế độ tổng hợp: ${nhanCheDoGop} — từ ${tongLuotGoc} lượt nộp gốc)` : "");

    const hienThiList = (hienThiTatCaKetQuaThongKe ? parsed : parsed.slice(-100)).slice().reverse();
    const recentRows = hienThiList.map((r) => `
      <tr data-student-name="${maHoaHTML(String(r.hoTen || ""))}" data-student-class="${maHoaHTML(String(r.lop || ""))}">
        <td class="results-check-col"><input type="checkbox" class="chk-ket-qua-row" value="${r.idx}" aria-label="Chọn lượt nộp của ${maHoaHTML(String(r.hoTen || ""))}" onchange="capNhatNutXoaKetQua()"></td>
        <td>${maHoaHTML(String(r.ngay || "").slice(0, 16).replace("T", " "))}</td>
        <td>${maHoaHTML(String(r.hoTen || ""))}</td>
        <td>${maHoaHTML(String(r.lop || ""))}</td>
        <td>${maHoaHTML(String(r.baiHoc || ""))}</td>
        ${laCheDoGop ? `<td><span class="attempt-count-pill">${r.attemptCount || 1} lượt</span></td>` : ""}
        <td><strong>${r.diem.toFixed(2)}</strong></td>
        <td class="results-actions-col">
          <div class="results-row-actions">
            <button type="button" class="btn-secondary btn-sm" onclick="moChiTietKetQua(${r.idx})">Chi tiết / Sửa</button>
            <button type="button" class="btn-delete btn-sm" onclick="xoaMotKetQua(${r.idx})">Xóa</button>
          </div>
        </td>
      </tr>
    `).join("");

    const filterHeading = [
      lopDangChon ? `Lớp ${lopDangChon}` : "Tất cả lớp",
      baiDangChon ? baiDangChon : "Tất cả bài học",
      laCheDoGop ? nhanCheDoGop : ""
    ].filter(Boolean).join(" · ");

    panel.innerHTML = `
      <div class="print-report-header">
        <h4>Báo cáo thống kê kết quả học tập — ${maHoaHTML(filterHeading)}</h4>
        <p>Xuất lúc: ${new Date().toLocaleString("vi-VN")}</p>
      </div>
      <div class="stats-kpi-grid">
        <div class="stat-card"><span>${laCheDoGop ? "Bản ghi tổng hợp" : "Tổng lượt nộp"}</span><strong>${tong}</strong>${laCheDoGop ? `<small>từ ${tongLuotGoc} lượt gốc</small>` : ""}</div>
        <div class="stat-card"><span>Số HS tham gia</span><strong>${stats.uniqueStudents}</strong></div>
        <div class="stat-card"><span>Điểm trung bình</span><strong>${tb}</strong></div>
        <div class="stat-card"><span>Cao nhất / Thấp nhất</span><strong>${maxScore} / ${minScore}</strong></div>
        <div class="stat-card"><span>Tỷ lệ đạt (≥ 5.0)</span><strong>${tyLeDat}%</strong><small>${dat}/${tong} ${laCheDoGop ? "bản ghi" : "lượt"}</small></div>
      </div>
      ${taoHtmlPhoDiem5Muc(stats.bands, tong)}
      <div class="zalo-report-card">
        <div class="zalo-report-head">
          <h5>📋 Mẫu nhận xét nhanh gửi lớp / phụ huynh</h5>
          <div class="btn-group">
            <button type="button" class="btn-primary btn-sm" onclick="saoChepBaoCaoNhanXetLop()">📋 Sao chép gửi Zalo</button>
            <button type="button" class="btn-secondary btn-sm" onclick="inBaoCaoThongKeKetQua()">🖨️ In báo cáo thống kê</button>
          </div>
        </div>
        <textarea id="oBaoCaoNhanXetLop" rows="7" aria-label="Mẫu nhận xét gửi Zalo lớp">${maHoaHTML(baoCaoText)}</textarea>
        <p id="trangThaiSaoChepBaoCao" class="inline-status" role="status" aria-live="polite"></p>
      </div>
      <div class="results-toolbar">
        <div class="btn-group">
          <button type="button" id="btnXoaKetQuaDaChon" class="btn-delete btn-sm" onclick="xoaCacKetQuaDaChon()" disabled>🗑️ Xóa đã chọn (0)</button>
          ${tong > 100 ? `<button type="button" class="btn-outline btn-sm" onclick="chuyenCheDoHienThiTatCaKetQua()">${hienThiTatCaKetQuaThongKe ? "Thu gọn 100 dòng gần nhất" : `Xem tất cả ${tong} dòng`}</button>` : ""}
          <input type="search" id="timKiemTenKetQua" class="results-search-input" value="${maHoaHTML(tuKhoaTenCu)}" placeholder="🔍 Tìm nhanh tên HS / lớp..." aria-label="Tìm nhanh tên học sinh" oninput="locBangKetQuaTheoTen()">
        </div>
        <span id="soDongKetQuaHienThi" class="hint-text" data-total="${tong}" data-mode-label="${maHoaHTML(laCheDoGop ? nhanCheDoGop : "")}">Đang hiển thị ${hienThiList.length}/${tong} ${laCheDoGop ? `bản ghi (${nhanCheDoGop})` : "lượt nộp"}</span>
      </div>
      <div class="results-table-wrap">
        <table class="results-table">
          <thead>
            <tr>
              <th class="results-check-col"><input type="checkbox" id="chonTatCaKetQua" aria-label="Chọn tất cả lượt nộp" onchange="chonTatCaKetQuaTrongBang(this.checked)"></th>
              <th>Thời gian</th>
              <th>Họ tên</th>
              <th>Lớp</th>
              <th>Bài học</th>
              ${laCheDoGop ? "<th>Số lượt</th>" : ""}
              <th>Điểm</th>
              <th class="results-actions-col">Thao tác</th>
            </tr>
          </thead>
          <tbody>${recentRows}</tbody>
        </table>
      </div>
      ${taoHtmlThongKeNangCao(parsed, stats)}
    `;
    panel.hidden = false;
    capNhatNutXoaKetQua();
    if (tuKhoaTenCu.trim()) locBangKetQuaTheoTen();
    if (status) {
      const tag = [
        lopDangChon ? `Lớp ${lopDangChon}` : "",
        baiDangChon ? `Bài "${baiDangChon}"` : "",
        laCheDoGop ? nhanCheDoGop : ""
      ].filter(Boolean).join(" · ");
      status.textContent = laCheDoGop
        ? `Đang hiển thị ${tong} bản ghi tổng hợp từ ${tongLuotGoc} lượt nộp (${stats.uniqueStudents} HS)${tag ? ` — ${tag}` : ""}.`
        : `Đang hiển thị thống kê của ${tong} lượt nộp (${stats.uniqueStudents} HS)${tag ? ` — ${tag}` : ""}.`;
    }
  } catch (error) {
    console.error("Không thể tải thống kê:", error);
    if (status) {
      status.textContent = `Không thể tải thống kê: ${error.message}`;
      status.classList.add("error");
    }
  }
}

function chuyenCheDoHienThiTatCaKetQua() {
  hienThiTatCaKetQuaThongKe = !hienThiTatCaKetQuaThongKe;
  taiThongKeKetQua();
}

function chonTatCaKetQuaTrongBang(checked) {
  document.querySelectorAll(".chk-ket-qua-row").forEach((cb) => {
    cb.checked = Boolean(checked);
  });
  capNhatNutXoaKetQua();
}

function capNhatNutXoaKetQua() {
  const checkboxes = Array.from(document.querySelectorAll(".chk-ket-qua-row"));
  const checkedCount = checkboxes.filter((cb) => cb.checked).length;
  const btn = document.getElementById("btnXoaKetQuaDaChon");
  if (btn) {
    btn.disabled = checkedCount === 0;
    btn.textContent = `🗑️ Xóa đã chọn (${checkedCount})`;
  }
  const selectAll = document.getElementById("chonTatCaKetQua");
  if (selectAll) {
    selectAll.checked = checkboxes.length > 0 && checkedCount === checkboxes.length;
    selectAll.indeterminate = checkedCount > 0 && checkedCount < checkboxes.length;
  }
}

async function thucHienXoaKetQua(items) {
  if (!Array.isArray(items) || items.length === 0) return;
  const status = document.getElementById("trangThaiLopKetQua");
  if (status) {
    status.classList.remove("error");
    status.textContent = `Đang xóa ${items.length} lượt đã nộp...`;
  }
  try {
    const payloadItems = items.map((item) => ({
      rowNumber: item.sheetRowNumber,
      ngay: String(item.ngay || ""),
      hoTen: String(item.hoTen || ""),
      lop: String(item.lop || ""),
      baiHoc: String(item.baiHoc || "")
    }));
    const result = await postAuthenticatedApi("deleteResults", { items: payloadItems });
    const deletedCount = Number(result.deleted || items.length);
    await taiThongKeKetQua();
    taiDanhSachLopKetQua();
    if (status) {
      status.classList.remove("error");
      status.textContent = `Đã xóa ${deletedCount} lượt đã nộp bài khỏi bảng kết quả.`;
    }
  } catch (error) {
    console.error("Không thể xóa lượt nộp bài:", error);
    const msg = /Unknown action/i.test(error.message)
      ? "Apps Script chưa có chức năng xóa lượt nộp. Hãy cập nhật Code.gs từ lesson_backend.gs và triển khai New version."
      : error.message;
    if (status) {
      status.textContent = `Không thể xóa lượt nộp: ${msg}`;
      status.classList.add("error");
    }
    alert(`Không thể xóa lượt nộp: ${msg}`);
  }
}

async function xoaMotKetQua(cacheIdx) {
  const item = (window._ketQuaThongKeCache || []).find((r) => r.idx === cacheIdx);
  if (!item) return;
  if (!confirm(`Xóa vĩnh viễn lượt nộp của "${item.hoTen}" (Lớp ${item.lop} · Bài "${item.baiHoc}" · ${item.diem.toFixed(2)} điểm)?`)) {
    return;
  }
  await thucHienXoaKetQua([item]);
}

async function xoaCacKetQuaDaChon() {
  const selectedIds = new Set(
    Array.from(document.querySelectorAll(".chk-ket-qua-row:checked")).map((cb) => Number(cb.value))
  );
  const items = (window._ketQuaThongKeCache || []).filter((r) => selectedIds.has(r.idx));
  if (items.length === 0) return;
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn ${items.length} lượt đã nộp bài khỏi Google Sheet?`)) {
    return;
  }
  await thucHienXoaKetQua(items);
}


function taiFileMauExcelCauHoi() {
  if (typeof XLSX === "undefined") return alert("Thư viện Excel chưa tải.");
  const rows = [
    ["Loai", "CauHoi", "A", "B", "C", "D", "DapAn", "Diem", "MucDo", "GiaiThich"],
    ["multiple", "Thủ đô của Việt Nam là gì?", "TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Huế", "B", 0.25, "Nhận biết", "Hà Nội là thủ đô của Việt Nam."],
    ["trueFalse", "Các nhận định về Trái Đất:", "Trái Đất quay quanh Mặt Trời", "Mặt Trăng là ngôi sao", "Nước chiếm khoảng 71% bề mặt", "Trái Đất có 2 vệ tinh tự nhiên", "Đ,S,Đ,S", 1, "Thông hiểu", "Trái Đất chỉ có 1 vệ tinh tự nhiên là Mặt Trăng."]
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "MauCauHoi");
  XLSX.writeFile(wb, "Mau_Nhap_Cau_Hoi.xlsx");
}

function nhapCauHoiTuExcel() {
  const input = document.getElementById("fileExcelCauHoi");
  const status = document.getElementById("trangThaiNhapHangLoat");
  const file = input && input.files && input.files[0];
  if (!file) {
    if (status) { status.textContent = "Vui lòng chọn file Excel (.xlsx, .xls hoặc .csv)."; status.classList.add("error"); }
    return;
  }
  if (typeof XLSX === "undefined") {
    alert("Thư viện đọc Excel chưa sẵn sàng.");
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      const added = [];
      rows.forEach((r) => {
        const loai = String(r.Loai || r.loai || "multiple").trim();
        const q = maHoaHTML(String(r.CauHoi || r.cauHoi || "").trim());
        if (!q) return;
        const points = laDiemCauHoiHopLe(Number(r.Diem)) ? Number(r.Diem) : 0.25;
        const level = String(r.MucDo || r.mucDo || "").trim();
        const explanation = maHoaHTML(String(r.GiaiThich || r.giaiThich || "").trim());
        if (loai === "trueFalse") {
          const statements = [r.A, r.B, r.C, r.D].map((v) => maHoaHTML(String(v || "").trim()));
          const ansRaw = String(r.DapAn || "").split(",").map((s) => ["Đ", "D", "TRUE", "1"].includes(s.trim().toUpperCase()));
          if (statements.every(Boolean) && ansRaw.length === 4) {
            added.push({ type: "trueFalse", q, statements, answers: ansRaw, points, explanation, ...(level ? { level } : {}) });
          }
        } else {
          const opts = [r.A, r.B, r.C, r.D].map((v) => maHoaHTML(String(v || "").trim()));
          const ansIdx = "ABCD".indexOf(String(r.DapAn || "").trim().toUpperCase());
          if (opts.every(Boolean) && ansIdx >= 0) {
            added.push({ type: "multiple", q, opts, ans: ansIdx, points, explanation, ...(level ? { level } : {}) });
          }
        }
      });
      if (added.length === 0) {
        if (status) { status.textContent = "Không đọc được câu hỏi hợp lệ nào từ file Excel."; status.classList.add("error"); }
        return;
      }
      danhSachCauHoiTam = danhSachCauHoiTam.concat(added);
      hienThiDanhSachCauHoiTam();
      luuBanNhap();
      dongModal("modalNhapHangLoat");
      input.value = "";
      thongBaoBanNhap(`Đã nhập ${added.length} câu hỏi từ file Excel.`);
    } catch (err) {
      if (status) { status.textContent = `Lỗi đọc file Excel: ${err.message}`; status.classList.add("error"); }
    }
  };
  reader.readAsArrayBuffer(file);
}

function moNganHangCauHoi() {
  const modal = document.getElementById("modalNganHangCauHoi");
  if (!modal) return;
  const bank = [];
  duLieuBaiHocAdmin.forEach((row) => {
    try {
      const qs = JSON.parse(row[3] || "[]");
      if (Array.isArray(qs)) {
        qs.forEach((q) => {
          if (laCauHoiHopLe(q)) {
            bank.push({ monHoc: row[5] || "", hocKy: row[19] || "", tieuDe: row[1] || "", q });
          }
        });
      }
    } catch (_) {}
  });
  window._nganHangCauHoi = bank;
  locNganHangCauHoi();
  modal.hidden = false;
}

function locNganHangCauHoi() {
  const container = document.getElementById("danhSachNganHangCauHoi");
  if (!container) return;
  const monFilter = chuanHoaTimKiem(document.getElementById("locMonNganHang")?.value || "");
  const mucDoFilter = document.getElementById("locMucDoNganHang")?.value || "";
  const hocKyFilter = document.getElementById("locHocKyNganHang")?.value || "";
  const filtered = (window._nganHangCauHoi || []).filter((item) => {
    const monOk = !monFilter || chuanHoaTimKiem(item.monHoc).includes(monFilter);
    const levelOk = !mucDoFilter || (item.q.level || "") === mucDoFilter;
    const kyOk = !hocKyFilter || item.hocKy === hocKyFilter;
    return monOk && levelOk && kyOk;
  });
  window._nganHangDaLoc = filtered;
  if (filtered.length === 0) {
    container.innerHTML = "<p>Không tìm thấy câu hỏi phù hợp trong kho hiện có.</p>";
    return;
  }
  container.innerHTML = filtered.slice(0, 60).map((item, idx) => `
    <div class="preview-card">
      <div class="hint-text">${maHoaHTML(item.monHoc)} · ${maHoaHTML(item.tieuDe)}${item.q.level ? ` · ${maHoaHTML(item.q.level)}` : ""}</div>
      <div>${lamSachHTML(item.q.q)}</div>
      <div class="preview-actions">
        <button type="button" class="btn-primary btn-sm" onclick="themTuNganHang(${idx})">+ Thêm vào bài</button>
      </div>
    </div>
  `).join("");
  renderMathTrong(container);
}

function themTuNganHang(idx) {
  const item = (window._nganHangDaLoc || [])[idx];
  if (!item) return;
  danhSachCauHoiTam.push(JSON.parse(JSON.stringify(item.q)));
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
  thongBaoBanNhap("Đã thêm 1 câu hỏi từ ngân hàng vào bài.");
}

function bocNgauNhienTuNganHang() {
  const count = Number(document.getElementById("soCauBocNgauNhien")?.value || 5);
  const pool = (window._nganHangDaLoc || []).slice();
  if (pool.length === 0) return alert("Không có câu hỏi nào phù hợp để bốc đề.");
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, Math.min(count, pool.length)).map((item) => JSON.parse(JSON.stringify(item.q)));
  danhSachCauHoiTam = danhSachCauHoiTam.concat(picked);
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
  dongModal("modalNganHangCauHoi");
  thongBaoBanNhap(`Đã bốc ngẫu nhiên ${picked.length} câu hỏi vào bài.`);
}

function chiaSeBaiHoc(idBai, tenBai) {
  const modal = document.getElementById("modalChiaSeQR");
  if (!modal) return;
  const baseUrl = window.location.href.replace(/[^/]*$/, "");
  const encodedId = encodeURIComponent(String(idBai));
  const linkOnTap = `${baseUrl}index.html?bai=${encodedId}`;
  const linkLamBai = `${baseUrl}lam-bai.html?bai=${encodedId}`;
  document.getElementById("tenBaiChiaSeQR").querySelector("strong").textContent = tenBai;
  document.getElementById("linkOnTapChiaSe").value = linkOnTap;
  document.getElementById("linkLamBaiChiaSe").value = linkLamBai;
  const qrBox = document.getElementById("khungMaQR");
  qrBox.innerHTML = "";
  if (typeof QRCode === "function") {
    new QRCode(qrBox, { text: linkLamBai, width: 180, height: 180 });
  } else {
    qrBox.textContent = "Không tải được thư viện tạo QR (cần kết nối Internet). Bạn vẫn có thể sao chép link bên dưới.";
  }
  modal.hidden = false;
}

function saoChepLink(inputId) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.select();
  navigator.clipboard?.writeText(el.value).then(() => alert("Đã sao chép liên kết!")).catch(() => {
    document.execCommand("copy");
    alert("Đã sao chép liên kết!");
  });
}

function moChiTietKetQua(cacheIdx) {
  const item = (window._ketQuaThongKeCache || []).find((r) => r.idx === cacheIdx);
  const modal = document.getElementById("modalChiTietKetQua");
  const container = document.getElementById("noiDungChiTietKetQua");
  if (!item || !modal || !container) return;
  let detailsHtml = "<p class='hint-text'>Lượt nộp cũ chưa lưu chi tiết từng câu trả lời.</p>";
  if (item.chiTietJSON) {
    try {
      const list = JSON.parse(item.chiTietJSON);
      if (Array.isArray(list) && list.length > 0) {
        const nhan = ["A", "B", "C", "D"];
        detailsHtml = list.map((c, i) => {
          const essayBlock = c.essayResult
            ? `<div class="essay-admin-review">
                <div><strong>AI chấm:</strong> ${Number(c.essayResult.weightedScore || 0).toFixed(2)} / ${maHoaHTML(String(c.essayResult.questionPoints || ""))} điểm</div>
                ${c.essayResult.feedback ? `<div class="hint-text">${maHoaHTML(c.essayResult.feedback)}</div>` : ""}
              </div>`
            : "";
          return `
            <div class="preview-card">
              <div><strong>Câu ${i + 1}:</strong> ${lamSachHTML(c.q || "")}</div>
              <div>Trả lời: <code>${maHoaHTML(c.type === "multiple" && c.answer !== null ? (nhan[c.answer] || String(c.answer)) : c.type === "essay" ? String(c.answer || "") : JSON.stringify(c.answer))}</code></div>
              ${essayBlock}
            </div>
          `;
        }).join("");
      }
    } catch (_) {}
  }
  container.innerHTML = `
    <p><strong>Học sinh:</strong> ${maHoaHTML(item.hoTen)} — <strong>Lớp:</strong> ${maHoaHTML(item.lop)}</p>
    <p><strong>Bài học:</strong> ${maHoaHTML(item.baiHoc)}</p>
    <div class="input-group">
      <label for="diemPhucKhaoMoi">Điều chỉnh điểm (thang 10):</label>
      <div class="selector-row">
        <input type="number" id="diemPhucKhaoMoi" min="0" max="10" step="0.01" value="${item.diem}">
        <button type="button" class="btn-primary" onclick="luuDiemPhucKhao(${item.sheetRowNumber})">Lưu điểm mới</button>
        <button type="button" class="btn-delete" onclick="xoaKetQuaTuModal(${item.idx})">Xóa lượt nộp này</button>
      </div>
    </div>
    <hr>
    <h5>Chi tiết bài làm</h5>
    ${detailsHtml}
  `;
  modal.hidden = false;
  renderMathTrong(container);
}

async function xoaKetQuaTuModal(cacheIdx) {
  const item = (window._ketQuaThongKeCache || []).find((r) => r.idx === cacheIdx);
  if (!item) return;
  if (!confirm(`Xóa vĩnh viễn lượt nộp của "${item.hoTen}" (Lớp ${item.lop})?`)) return;
  dongModal("modalChiTietKetQua");
  await thucHienXoaKetQua([item]);
}

async function luuDiemPhucKhao(sheetRowNumber) {
  const val = Number(document.getElementById("diemPhucKhaoMoi")?.value);
  if (!Number.isFinite(val) || val < 0 || val > 10) {
    alert("Điểm phải nằm trong khoảng từ 0 đến 10.");
    return;
  }
  try {
    await postAuthenticatedApi("updateResultScore", { rowNumber: sheetRowNumber, newScore: val });
    alert("Đã cập nhật điểm số thành công!");
    dongModal("modalChiTietKetQua");
    taiThongKeKetQua();
  } catch (error) {
    alert(`Không thể cập nhật điểm: ${error.message}`);
  }
}

function taoDeTheoMaTran() {
  const counts = {
    "Nhận biết": Number(document.getElementById("maTranNhanBiet")?.value || 0),
    "Thông hiểu": Number(document.getElementById("maTranThongHieu")?.value || 0),
    "Vận dụng": Number(document.getElementById("maTranVanDung")?.value || 0),
    "Vận dụng cao": Number(document.getElementById("maTranVanDungCao")?.value || 0)
  };
  const pool = (window._nganHangDaLoc || []).slice();
  if (pool.length === 0) return alert("Không có câu hỏi phù hợp trong ngân hàng theo bộ lọc hiện tại.");

  const selected = [];
  Object.entries(counts).forEach(([level, need]) => {
    if (need <= 0) return;
    const matching = pool.filter((item) => (item.q.level || "") === level);
    for (let i = matching.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [matching[i], matching[j]] = [matching[j], matching[i]];
    }
    matching.slice(0, need).forEach((item) => selected.push(JSON.parse(JSON.stringify(item.q))));
  });

  if (selected.length === 0) {
    return alert("Không tìm thấy câu hỏi nào khớp mức độ nhận thức đã chọn. Hãy gắn mức độ cho câu hỏi hoặc dùng nút Bốc đề chung.");
  }
  danhSachCauHoiTam = danhSachCauHoiTam.concat(selected);
  hienThiDanhSachCauHoiTam();
  luuBanNhap();
  dongModal("modalNganHangCauHoi");
  thongBaoBanNhap(`Đã tạo đề theo ma trận và thêm ${selected.length} câu hỏi vào bài.`);
}

function taoHtmlThongKeNangCao(parsed, precomputedStats = null) {
  if (!Array.isArray(parsed) || parsed.length === 0) return "";
  const stats = precomputedStats || phanTichDuLieuThongKe(parsed);
  const topStudents = stats.topStudents.slice(0, 10);
  const topWrong = stats.topWrong.slice(0, 5);

  return `
    <div class="grid-2" style="margin-top:16px;">
      <div class="stat-card">
        <h5>🏆 Bảng vinh danh Top học sinh</h5>
        <ol class="leaderboard-list">
          ${topStudents.map((s) => `<li><strong>${maHoaHTML(s.hoTen)}</strong> (${maHoaHTML(s.lop)}) — Cao nhất: <strong>${s.max.toFixed(2)}</strong> (${s.count} lượt)</li>`).join("")}
        </ol>
      </div>
      <div class="stat-card">
        <h5>⚠️ Top câu hỏi hay làm sai</h5>
        ${topWrong.length ? `<ol class="leaderboard-list">${topWrong.map((w) => `<li>${maHoaHTML(w.q)} — Sai <strong>${Math.round((w.wrong / w.total) * 100)}%</strong> (${w.wrong}/${w.total})</li>`).join("")}</ol>` : "<p class='hint-text'>Chưa có dữ liệu chi tiết câu sai.</p>"}
      </div>
    </div>
  `;
}

// ==========================================================================
// TRỢ LÝ AI SOẠN BÀI NHANH & NHẮC ĐỔI TÊN HIỂN THỊ MẶC ĐỊNH
// ==========================================================================
let aiGenDraftData = null;
let aiGenMetaInput = null;
let aiGenAbortController = null;
let daDongCanhBaoTenAdmin = false;

function capNhatCanhBaoTenAdmin() {
  const banner = document.getElementById("canhBaoTenHienThiAdmin");
  if (!banner) return;
  const displayName = String((taiKhoanDangNhap && taiKhoanDangNhap.name) || "").trim().toLowerCase();
  const showBanner = Boolean(taiKhoanDangNhap && displayName === "admin" && !daDongCanhBaoTenAdmin);
  banner.hidden = !showBanner;
}

function dongCanhBaoTenAdmin() {
  daDongCanhBaoTenAdmin = true;
  const banner = document.getElementById("canhBaoTenHienThiAdmin");
  if (banner) banner.hidden = true;
}

function diToiQuanLyTaiKhoan() {
  const section = document.getElementById("quanLyTaiKhoan");
  if (!section || section.hidden) {
    alert("Chỉ tài khoản Quản trị viên mới có thể mở mục Quản lý tài khoản.");
    return;
  }
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  const inputName = document.getElementById("tenTaiKhoanForm");
  if (inputName) setTimeout(() => inputName.focus({ preventScroll: true }), 450);
}

function datTrangThaiAiGen(message, isError = false) {
  const statusEl = document.getElementById("aiGenTrangThai");
  if (!statusEl) return;
  statusEl.textContent = message || "";
  statusEl.classList.toggle("error", Boolean(isError));
}

function moModalAiSoanBai() {
  if (!taiKhoanDangNhap || !taiKhoanDangNhap.sessionToken) {
    alert("Vui lòng đăng nhập tài khoản giáo viên trước khi dùng AI soạn bài.");
    return;
  }
  const modal = document.getElementById("modalAiSoanBai");
  if (!modal) return;

  const monHocChinh = (document.getElementById("monHoc")?.value || "").trim();
  const lopChinh = (document.getElementById("lopHoc")?.value || "").trim();
  const chuDeChinh = (document.getElementById("chuDe")?.value || "").trim();
  const tieuDeChinh = (document.getElementById("tieuDe")?.value || "").trim();

  const oMon = document.getElementById("aiGenMonHoc");
  const oLop = document.getElementById("aiGenLop");
  const oChuDe = document.getElementById("aiGenChuDe");
  const oTieuDe = document.getElementById("aiGenTieuDe");

  if (oMon) oMon.value = monHocChinh || oMon.value.trim() || "Tin học";
  if (oLop && lopChinh) oLop.value = lopChinh;
  if (oChuDe && chuDeChinh) oChuDe.value = chuDeChinh;
  if (oTieuDe && tieuDeChinh) oTieuDe.value = tieuDeChinh;

  datTrangThaiAiGen("");
  modal.hidden = false;
  if (oTieuDe && !oTieuDe.value.trim()) oTieuDe.focus();
}

function huyHoacDongModalAiSoanBai() {
  if (aiGenAbortController) {
    aiGenAbortController.abort();
    aiGenAbortController = null;
    datTrangThaiAiGen("Đã hủy yêu cầu tạo bản nháp AI.");
    return;
  }
  dongModal("modalAiSoanBai");
}

function dinhDangLoiAiGen(error) {
  const raw = String((error && error.message) || "Không thể tạo bản nháp bằng AI.");
  if (/phiên đăng nhập|hết hạn|cần đăng nhập|unauthorized/i.test(raw)) {
    return "Phiên đăng nhập giáo viên đã hết hạn. Vui lòng đăng nhập lại rồi thử lại.";
  }
  if (/Unknown action/i.test(raw)) {
    return "Backend lesson_backend.gs chưa cập nhật phiên bản mới (thiếu action generateLessonWithAI). Hãy dán mã mới và triển khai New version.";
  }
  if (/giới hạn AI soạn bài|MAX_DAILY_LESSON_GEN|HTTP\s*\d{3}|ESSAY_API_URL|trần thời gian|GEMINI_API_KEY/i.test(raw)) {
    return raw;
  }
  return raw;
}

async function taoBanNhapBangAI() {
  if (aiGenAbortController) return;
  const monHoc = (document.getElementById("aiGenMonHoc")?.value || "").trim() || "Tin học";
  const lopHoc = (document.getElementById("aiGenLop")?.value || "").trim();
  const bookSeries = (document.getElementById("aiGenBoSach")?.value || "").trim();
  const chuDe = (document.getElementById("aiGenChuDe")?.value || "").trim();
  const tieuDe = (document.getElementById("aiGenTieuDe")?.value || "").trim();
  const sourceText = (document.getElementById("aiGenNguon")?.value || "").trim();
  const mcqCount = Number(document.getElementById("aiGenSoMcq")?.value ?? 10);
  const tfCount = Number(document.getElementById("aiGenSoTf")?.value ?? 2);
  const essayCount = Number(document.getElementById("aiGenSoEssay")?.value ?? 1);

  if (!tieuDe && !chuDe && !sourceText) {
    datTrangThaiAiGen("Vui lòng nhập Tên bài học, Chủ đề hoặc dán nội dung nguồn để AI soạn bài.", true);
    document.getElementById("aiGenTieuDe")?.focus();
    return;
  }
  if (!Number.isInteger(mcqCount) || mcqCount < 0 || mcqCount > 25) {
    datTrangThaiAiGen("Số câu trắc nghiệm phải là số nguyên từ 0 đến 25.", true);
    return;
  }
  if (!Number.isInteger(tfCount) || tfCount < 0 || tfCount > 6) {
    datTrangThaiAiGen("Số câu Đúng/Sai phải là số nguyên từ 0 đến 6.", true);
    return;
  }
  if (!Number.isInteger(essayCount) || essayCount < 0 || essayCount > 5) {
    datTrangThaiAiGen("Số câu tự luận phải là số nguyên từ 0 đến 5.", true);
    return;
  }
  if (mcqCount + tfCount + essayCount < 1) {
    datTrangThaiAiGen("Hãy chọn ít nhất 1 câu hỏi để AI soạn.", true);
    return;
  }

  const btnTao = document.getElementById("btnAiGenTao");
  const btnHuy = document.getElementById("btnAiGenHuy");
  const previewWrap = document.getElementById("aiGenPreviewWrap");
  aiGenAbortController = new AbortController();
  if (btnTao) {
    btnTao.disabled = true;
    btnTao.textContent = "⏳ AI đang soạn bài...";
  }
  if (btnHuy) btnHuy.textContent = "Hủy yêu cầu";
  if (previewWrap) previewWrap.hidden = true;
  const startTime = Date.now();
  datTrangThaiAiGen("Đang tạo bài bằng AI... (0s)");
  const timerId = setInterval(() => {
    const sec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
    datTrangThaiAiGen(`Đang tạo bài bằng AI... (${sec}s)`);
  }, 1000);

  try {
    const result = await postAuthenticatedApi(
      "generateLessonWithAI",
      {
        grade: lopHoc,
        subject: monHoc,
        bookSeries,
        topic: chuDe,
        title: tieuDe,
        sourceText,
        mcqCount,
        tfCount,
        essayCount
      },
      { signal: aiGenAbortController.signal, timeoutMs: 90000 }
    );
    const lesson = result && result.lesson;
    if (!lesson || !Array.isArray(lesson.questions)) {
      throw new Error("Dữ liệu bản nháp AI trả về không hợp lệ.");
    }
    const totalSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    aiGenDraftData = lesson;
    aiGenMetaInput = { monHoc, lopHoc, chuDe, tieuDe };
    hienThiXemTruocAiSoanBai(lesson);
    datTrangThaiAiGen(`Đã tạo xong bản nháp gồm ${lesson.questions.length} câu hỏi trong ${totalSec}s. Thầy kiểm tra bên dưới rồi chọn cách áp dụng.`);
  } catch (error) {
    if (error && error.name === "UserCancelledError") {
      datTrangThaiAiGen("Đã hủy yêu cầu tạo bản nháp AI.");
    } else {
      console.error("Lỗi AI soạn bài:", error);
      datTrangThaiAiGen(dinhDangLoiAiGen(error), true);
    }
  } finally {
    clearInterval(timerId);
    aiGenAbortController = null;
    if (btnTao) {
      btnTao.disabled = false;
      btnTao.textContent = "✨ Tạo bản nháp bằng AI";
    }
    if (btnHuy) btnHuy.textContent = "Hủy";
  }
}

function hienThiXemTruocAiSoanBai(lesson) {
  const wrap = document.getElementById("aiGenPreviewWrap");
  const statsEl = document.getElementById("aiGenPreviewStats");
  const summaryEl = document.getElementById("aiGenPreviewSummary");
  const listEl = document.getElementById("aiGenPreviewQuestions");
  if (!wrap || !summaryEl || !listEl) return;

  const questions = Array.isArray(lesson.questions) ? lesson.questions : [];
  const countMcq = questions.filter((q) => !q.type || q.type === "multiple").length;
  const countTf = questions.filter((q) => q.type === "trueFalse").length;
  const countEssay = questions.filter((q) => q.type === "essay").length;
  if (statsEl) {
    const parts = [];
    if (countMcq) parts.push(`${countMcq} TN`);
    if (countTf) parts.push(`${countTf} Đ/S`);
    if (countEssay) parts.push(`${countEssay} TL`);
    statsEl.textContent = `Tổng ${questions.length} câu (${parts.join(" · ") || "0"})`;
  }

  summaryEl.innerHTML = lesson.summaryHtml
    ? `<strong>Tóm tắt kiến thức:</strong>${lamSachHTML(lesson.summaryHtml)}`
    : "<em>AI không trả về phần tóm tắt kiến thức.</em>";

  const labels = ["A", "B", "C", "D"];
  listEl.innerHTML = questions.map((item, idx) => {
    const loai = item.type === "essay"
      ? "Tự luận"
      : item.type === "trueFalse" ? "Đúng/Sai" : "Trắc nghiệm";
    let bodyHtml = "";
    if (item.type === "essay") {
      const rubricItems = Array.isArray(item.rubric) ? item.rubric : [];
      bodyHtml = `<ul class="preview-options">${rubricItems.map((c) => (
        `<li><strong>${maHoaHTML(c.criterion)} (${c.maxPoints} điểm):</strong> ${maHoaHTML(c.description)}</li>`
      )).join("")}</ul>`;
    } else if (item.type === "trueFalse") {
      bodyHtml = `<ol type="a" class="preview-options">${(item.statements || []).map((st, sIdx) => (
        `<li>${lamSachHTML(st)} — <strong class="${item.answers && item.answers[sIdx] ? "ai-gen-correct-opt" : ""}">${item.answers && item.answers[sIdx] ? "Đúng" : "Sai"}</strong></li>`
      )).join("")}</ol>`;
    } else {
      bodyHtml = `<ul class="preview-options">${(item.opts || []).map((opt, oIdx) => (
        `<li class="${Number(item.ans) === oIdx ? "ai-gen-correct-opt" : ""}"><strong>${labels[oIdx]}.</strong> ${lamSachHTML(opt)}${Number(item.ans) === oIdx ? " ✓" : ""}</li>`
      )).join("")}</ul>`;
    }
    const levelBadge = item.level ? `<span class="ai-gen-level-badge">${maHoaHTML(item.level)}</span>` : "";
    return `
      <div class="preview-card">
        <div><strong>Câu ${idx + 1} (${loai}, ${layDiemToiDaCauHoi(item)} điểm):</strong>${levelBadge} ${lamSachHTML(item.q)}</div>
        ${bodyHtml}
        ${item.explanation ? `<div class="question-explanation"><strong>Giải thích:</strong> ${lamSachHTML(item.explanation)}</div>` : ""}
      </div>
    `;
  }).join("");

  wrap.hidden = false;
  renderMathTrong(summaryEl);
  renderMathTrong(listEl);
  wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function apDungAiSoanBai(mode) {
  if (!aiGenDraftData || !Array.isArray(aiGenDraftData.questions)) {
    datTrangThaiAiGen("Chưa có bản nháp AI để áp dụng.", true);
    return;
  }
  const clonedQuestions = JSON.parse(JSON.stringify(aiGenDraftData.questions));
  const summarySafe = lamSachHTML(aiGenDraftData.summaryHtml || "");
  const oMon = document.getElementById("monHoc");
  const oLop = document.getElementById("lopHoc");
  const oChuDe = document.getElementById("chuDe");
  const oTieuDe = document.getElementById("tieuDe");
  const oTomTat = document.getElementById("tomTat");
  const meta = aiGenMetaInput || {};

  if (mode === "replace") {
    if (
      danhSachCauHoiTam.length > 0
      && !confirm(`Thay thế toàn bộ ${danhSachCauHoiTam.length} câu hỏi và nội dung đang soạn bằng bản nháp AI này?`)
    ) {
      return;
    }
    if (oMon && meta.monHoc) oMon.value = meta.monHoc;
    if (oLop && meta.lopHoc) oLop.value = meta.lopHoc;
    if (oChuDe && meta.chuDe) oChuDe.value = meta.chuDe;
    if (oTieuDe && meta.tieuDe) oTieuDe.value = meta.tieuDe;
    if (oTomTat) oTomTat.innerHTML = summarySafe;
    danhSachCauHoiTam = clonedQuestions;
    viTriDangSua = -1;
  } else {
    if (oMon && !oMon.value.trim() && meta.monHoc) oMon.value = meta.monHoc;
    if (oLop && !oLop.value.trim() && meta.lopHoc) oLop.value = meta.lopHoc;
    if (oChuDe && !oChuDe.value.trim() && meta.chuDe) oChuDe.value = meta.chuDe;
    if (oTieuDe && !oTieuDe.value.trim() && meta.tieuDe) oTieuDe.value = meta.tieuDe;
    if (oTomTat && summarySafe) {
      const hasExistingSummary = (oTomTat.textContent || "").trim().length > 0;
      if (!hasExistingSummary) {
        oTomTat.innerHTML = summarySafe;
      } else if (confirm("Ô Tóm tắt bài học đang có nội dung. Bạn muốn thay thế bằng tóm tắt mới do AI tạo không? (Bấm Hủy để giữ tóm tắt cũ và vẫn gộp câu hỏi.)")) {
        oTomTat.innerHTML = summarySafe;
      }
    }
    danhSachCauHoiTam = danhSachCauHoiTam.concat(clonedQuestions);
  }

  hienThiDanhSachCauHoiTam();
  luuBanNhap();
  dongModal("modalAiSoanBai");
  const listTarget = document.getElementById("danhSachCauHoiDaThem");
  if (listTarget) listTarget.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const wdModal = document.getElementById("modalXemChamWord");
  if (wdModal && !wdModal.hidden) {
    dongModalChamWord();
    return;
  }
  const mmModal = document.getElementById("modalXemChamMindmap");
  if (mmModal && !mmModal.hidden) {
    dongModalChamMindmap();
    return;
  }
  const modal = document.getElementById("modalAiSoanBai");
  if (modal && !modal.hidden) {
    huyHoacDongModalAiSoanBai();
  }
});

/* ==========================================================================
   4. QUẢN LÝ, XEM SVG, CHẤM ĐIỂM & XUẤT EXCEL 2 SHEET SƠ ĐỒ TƯ DUY NHÓM
   ========================================================================== */
let danhSachMindmapAdmin = [];
let mmAdminDangXem = null;
let mmAdminTreeDangXem = null;
let mmAdminLayout = "radial";
let mmAdminZoom = 1;
let mmAdminPanX = 0;
let mmAdminPanY = 0;
let mmAdminBounds = null;

function escMmAdmin(val) {
  return String(val === undefined || val === null ? "" : val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function datTrangThaiMindmapAdmin(msg, isError) {
  const el = document.getElementById("trangThaiMindmapAdmin");
  if (!el) return;
  el.textContent = msg || "";
  el.classList.toggle("error-text", Boolean(isError));
}

function datTrangThaiChamMindmap(msg, isError) {
  const el = document.getElementById("trangThaiChamMindmap");
  if (!el) return;
  el.textContent = msg || "";
  el.classList.toggle("error-text", Boolean(isError));
}

function parseMembersMindmapAdmin(item) {
  if (item && Array.isArray(item.members)) return item.members;
  try {
    const arr = JSON.parse(item && item.danhSachHocSinh ? item.danhSachHocSinh : "[]");
    if (Array.isArray(arr)) return arr;
  } catch (_) {}
  return [];
}

function layDanhSachMindmapDaLoc() {
  const lopLoc = String(document.getElementById("locLopMindmapAdmin")?.value || "").trim().toLowerCase();
  const tuKhoa = String(document.getElementById("timKiemMindmapAdmin")?.value || "").trim().toLowerCase();
  return danhSachMindmapAdmin.filter((item) => {
    if (lopLoc && String(item.lop || "").trim().toLowerCase() !== lopLoc) return false;
    if (!tuKhoa) return true;
    const membersText = parseMembersMindmapAdmin(item).map((m) => `${m.hoTen || ""} ${m.vaiTro || ""}`).join(" ");
    const haystack = `${item.maBaiNop || ""} ${item.lop || ""} ${item.tenNhom || ""} ${item.chuDeBaiNop || ""} ${membersText}`.toLowerCase();
    return haystack.includes(tuKhoa);
  });
}

function capNhatDropdownLopMindmapAdmin() {
  const sel = document.getElementById("locLopMindmapAdmin");
  if (!sel) return;
  const oldVal = sel.value;
  const lopSet = new Set();
  danhSachMindmapAdmin.forEach((it) => {
    const l = String(it.lop || "").trim();
    if (l) lopSet.add(l);
  });
  const sorted = Array.from(lopSet).sort((a, b) => a.localeCompare(b, "vi"));
  sel.innerHTML = `<option value="">-- Tất cả lớp --</option>`
    + sorted.map((l) => `<option value="${escMmAdmin(l)}">${escMmAdmin(l)}</option>`).join("");
  if (oldVal && sorted.includes(oldVal)) sel.value = oldVal;
}

function locVaHienThiBaiNopMindmapAdmin() {
  const wrap = document.getElementById("danhSachBaiNopMindmap");
  if (!wrap) return;
  const rows = layDanhSachMindmapDaLoc();
  if (!rows.length) {
    wrap.innerHTML = `<p class="teacher-data-note">Chưa có bài nộp sơ đồ tư duy nào phù hợp bộ lọc.</p>`;
    return;
  }
  const laAdmin = Boolean(taiKhoanDangNhap && taiKhoanDangNhap.role === "admin");
  const bodyHtml = rows.map((item) => {
    const members = parseMembersMindmapAdmin(item);
    const memberNames = members.map((m) => escMmAdmin(m.hoTen || "") + (m.vaiTro ? ` <small>(${escMmAdmin(m.vaiTro)})</small>` : "")).join(", ");
    const diemStr = item.diem !== "" && item.diem !== undefined ? `<strong>${escMmAdmin(item.diem)}</strong>` : `<span class="mm-admin-ungraded">Chưa chấm</span>`;
    const delBtn = laAdmin
      ? `<button type="button" class="btn-outline btn-sm" onclick="xoaBaiNopMindmapAdmin(${item.rowNumber}, '${escMmAdmin(item.maBaiNop)}')">🗑️ Xóa</button>`
      : "";
    return `
      <tr>
        <td class="mm-col-time">${escMmAdmin(item.thoiGian)}</td>
        <td><code class="mm-code-badge">${escMmAdmin(item.maBaiNop)}</code></td>
        <td><strong>${escMmAdmin(item.lop)}</strong></td>
        <td>${escMmAdmin(item.tenNhom || "Cá nhân")}</td>
        <td class="mm-col-members"><span class="mm-count-pill">${members.length} HS</span> ${memberNames || "—"}</td>
        <td>${escMmAdmin(item.chuDeBaiNop)}</td>
        <td class="mm-col-score">${diemStr}</td>
        <td class="mm-col-note">${escMmAdmin(item.nhanXetGv || "—")}</td>
        <td class="mm-col-actions">
          <button type="button" class="btn-primary btn-sm" onclick="moModalChamMindmap(${item.rowNumber})">👁️ Xem &amp; Chấm</button>
          ${delBtn}
        </td>
      </tr>`;
  }).join("");

  wrap.innerHTML = `
    <table class="mm-admin-table">
      <thead>
        <tr>
          <th>Thời gian</th>
          <th>Mã bài</th>
          <th>Lớp</th>
          <th>Tên nhóm</th>
          <th>Thành viên</th>
          <th>Chủ đề</th>
          <th>Điểm</th>
          <th>Nhận xét</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>${bodyHtml}</tbody>
    </table>`;
}

async function taiBaiNopMindmapAdmin(silent) {
  if (!taiKhoanDangNhap || !taiKhoanDangNhap.sessionToken) return;
  if (!silent) datTrangThaiMindmapAdmin("⏳ Đang tải danh sách bài nộp sơ đồ tư duy...");
  try {
    const res = await postAuthenticatedApi("getMindmapSubmissions");
    danhSachMindmapAdmin = Array.isArray(res.data) ? res.data.slice().reverse() : [];
    capNhatDropdownLopMindmapAdmin();
    locVaHienThiBaiNopMindmapAdmin();
    datTrangThaiMindmapAdmin(`Đã tải ${danhSachMindmapAdmin.length} bài nộp sơ đồ tư duy.`);
  } catch (err) {
    if (!silent) datTrangThaiMindmapAdmin(`Không thể tải bài nộp sơ đồ tư duy: ${err.message}`, true);
  }
}

function apDungTransformMindmapAdmin() {
  const vp = document.getElementById("adminMindmapViewport");
  if (vp) vp.setAttribute("transform", `translate(${mmAdminPanX} ${mmAdminPanY}) scale(${mmAdminZoom})`);
  const lbl = document.getElementById("mmAdminZoomLbl");
  if (lbl) lbl.textContent = `${Math.round(mmAdminZoom * 100)}%`;
}

function fitMindmapAdmin() {
  const svg = document.getElementById("adminMindmapSvg");
  if (!svg || !mmAdminBounds) return;
  const rect = svg.getBoundingClientRect();
  const w = rect.width > 50 ? rect.width : 820;
  const h = rect.height > 50 ? rect.height : 420;
  const scale = Math.max(0.32, Math.min(1.3, Math.min(w / mmAdminBounds.w, h / mmAdminBounds.h) * 0.92));
  mmAdminZoom = scale;
  mmAdminPanX = w / 2 - (mmAdminBounds.x + mmAdminBounds.w / 2) * scale;
  mmAdminPanY = h / 2 - (mmAdminBounds.y + mmAdminBounds.h / 2) * scale;
  apDungTransformMindmapAdmin();
}

function zoomMindmapAdmin(factor) {
  mmAdminZoom = Math.max(0.3, Math.min(2.8, mmAdminZoom * factor));
  apDungTransformMindmapAdmin();
}

function vePreviewMindmapAdmin(shouldFit) {
  const svg = document.getElementById("adminMindmapSvg");
  if (!svg || !mmAdminTreeDangXem || typeof window.veSoDoTuDuyLenSvg !== "function") return;
  const rect = svg.getBoundingClientRect();
  const w = rect.width > 50 ? Math.round(rect.width) : 820;
  const h = rect.height > 50 ? Math.round(rect.height) : 420;
  const info = window.veSoDoTuDuyLenSvg(svg, mmAdminTreeDangXem, mmAdminLayout, {
    isDark: document.body.classList.contains("dark-mode"),
    viewportId: "adminMindmapViewport",
    gradientId: "mmAdminGrad",
    width: w,
    height: h,
    interactive: false
  });
  if (info) {
    mmAdminBounds = info.bounds;
    if (shouldFit) requestAnimationFrame(fitMindmapAdmin);
    else apDungTransformMindmapAdmin();
  }
}

function doiBoCucXemMindmapAdmin(layout) {
  mmAdminLayout = layout === "right" || layout === "topdown" ? layout : "radial";
  document.querySelectorAll("[data-adm-mm-layout]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-adm-mm-layout") === mmAdminLayout);
  });
  vePreviewMindmapAdmin(true);
}

function moModalChamMindmap(rowNumber) {
  const item = danhSachMindmapAdmin.find((r) => Number(r.rowNumber) === Number(rowNumber));
  if (!item) return;
  mmAdminDangXem = item;
  try {
    mmAdminTreeDangXem = JSON.parse(item.mindmapJson || "{}");
  } catch (_) {
    mmAdminTreeDangXem = null;
  }
  if (!mmAdminTreeDangXem || !Array.isArray(mmAdminTreeDangXem.branches)) {
    datTrangThaiMindmapAdmin("Dữ liệu sơ đồ (JSON) của bài nộp này không hợp lệ.", true);
    return;
  }
  mmAdminLayout = item.kieuBoCuc === "right" || item.kieuBoCuc === "topdown" ? item.kieuBoCuc : "radial";
  document.querySelectorAll("[data-adm-mm-layout]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-adm-mm-layout") === mmAdminLayout);
  });
  document.getElementById("tieuDeModalChamMindmap").textContent = `🧠 ${item.chuDeBaiNop || mmAdminTreeDangXem.title || "Sơ đồ tư duy"}`;
  document.getElementById("mmAdminModalSub").textContent = `Mã: ${item.maBaiNop} · Lớp: ${item.lop} · ${item.tenNhom || "Cá nhân"} · Nộp lúc: ${item.thoiGian}`;
  const members = parseMembersMindmapAdmin(item);
  document.getElementById("mmAdminMembersBadges").innerHTML = members.map((m) =>
    `<span class="mm-admin-member-badge">👤 ${escMmAdmin(m.hoTen || "")}${m.vaiTro ? ` · <em>${escMmAdmin(m.vaiTro)}</em>` : ""}</span>`
  ).join("");
  document.getElementById("mmAdminPromptText").textContent = item.promptDaDung || "(Học sinh dùng mẫu Offline hoặc không lưu prompt)";
  document.getElementById("mmGradeScoreInput").value = item.diem !== undefined ? item.diem : "";
  document.getElementById("mmGradeNoteInput").value = item.nhanXetGv || "";
  datTrangThaiChamMindmap("");

  const modal = document.getElementById("modalXemChamMindmap");
  if (modal) modal.hidden = false;
  requestAnimationFrame(() => vePreviewMindmapAdmin(true));
}

function dongModalChamMindmap() {
  const modal = document.getElementById("modalXemChamMindmap");
  if (modal) modal.hidden = true;
  mmAdminDangXem = null;
}

async function luuDiemMindmapAdmin() {
  if (!mmAdminDangXem) return;
  const rawScore = String(document.getElementById("mmGradeScoreInput")?.value || "").trim();
  if (rawScore !== "") {
    const n = Number(rawScore);
    if (!Number.isFinite(n) || n < 0 || n > 10) {
      datTrangThaiChamMindmap("Điểm phải nằm trong khoảng từ 0 đến 10 (hoặc để trống).", true);
      return;
    }
  }
  const nhanXet = String(document.getElementById("mmGradeNoteInput")?.value || "").trim();
  const btn = document.getElementById("btnLuuDiemMindmap");
  if (btn) btn.disabled = true;
  datTrangThaiChamMindmap("⏳ Đang lưu điểm & nhận xét...");
  try {
    const res = await postAuthenticatedApi("gradeMindmapSubmission", {
      rowNumber: mmAdminDangXem.rowNumber,
      maBaiNop: mmAdminDangXem.maBaiNop,
      diem: rawScore,
      nhanXet
    });
    mmAdminDangXem.diem = res.diem !== undefined ? String(res.diem) : rawScore;
    mmAdminDangXem.nhanXetGv = nhanXet;
    locVaHienThiBaiNopMindmapAdmin();
    datTrangThaiChamMindmap("✅ Đã lưu điểm & nhận xét thành công!");
  } catch (err) {
    datTrangThaiChamMindmap(`Không thể lưu điểm: ${err.message}`, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function xoaBaiNopMindmapAdmin(rowNumber, maBaiNop) {
  if (!taiKhoanDangNhap || taiKhoanDangNhap.role !== "admin") return;
  if (!window.confirm(`Xóa vĩnh viễn bài nộp Sơ đồ tư duy mã ${maBaiNop}?`)) return;
  datTrangThaiMindmapAdmin(`⏳ Đang xóa bài nộp ${maBaiNop}...`);
  try {
    await postAuthenticatedApi("deleteMindmapSubmission", { rowNumber, maBaiNop });
    danhSachMindmapAdmin = danhSachMindmapAdmin.filter((r) => !(Number(r.rowNumber) === Number(rowNumber) && r.maBaiNop === maBaiNop));
    capNhatDropdownLopMindmapAdmin();
    locVaHienThiBaiNopMindmapAdmin();
    datTrangThaiMindmapAdmin(`✅ Đã xóa bài nộp ${maBaiNop}.`);
  } catch (err) {
    datTrangThaiMindmapAdmin(`Không thể xóa: ${err.message}`, true);
  }
}

function taiAnhPngMindmapAdmin() {
  if (!mmAdminTreeDangXem || !mmAdminDangXem || typeof window.veSoDoTuDuyLenSvg !== "function") return;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const isDark = document.body.classList.contains("dark-mode");
  const temp = document.createElementNS(SVG_NS, "svg");
  const info = window.veSoDoTuDuyLenSvg(temp, mmAdminTreeDangXem, mmAdminLayout, {
    isDark,
    autoFitViewBox: true,
    gradientId: "mmAdmPngGrad",
    interactive: false
  });
  if (!info) return;
  const { bounds } = info;
  const footerH = 68;
  const exportW = Math.ceil(bounds.w + 48);
  const exportH = Math.ceil(bounds.h + 48 + footerH);
  const scale = 2;

  const clone = document.createElementNS(SVG_NS, "svg");
  clone.setAttribute("xmlns", SVG_NS);
  clone.setAttribute("width", String(exportW));
  clone.setAttribute("height", String(exportH));
  clone.setAttribute("viewBox", `${bounds.x - 24} ${bounds.y - 24} ${exportW} ${exportH}`);
  const bg = document.createElementNS(SVG_NS, "rect");
  bg.setAttribute("x", String(bounds.x - 24));
  bg.setAttribute("y", String(bounds.y - 24));
  bg.setAttribute("width", String(exportW));
  bg.setAttribute("height", String(exportH));
  bg.setAttribute("fill", isDark ? "#0b1120" : "#f8fafc");
  clone.appendChild(bg);
  Array.from(temp.childNodes).forEach((ch) => clone.appendChild(ch));

  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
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

    const members = parseMembersMindmapAdmin(mmAdminDangXem).map((m) => m.hoTen).filter(Boolean).join(", ");
    ctx.fillStyle = isDark ? "rgba(15,23,42,0.94)" : "rgba(255,255,255,0.96)";
    ctx.fillRect(0, exportH - footerH, exportW, footerH);
    ctx.fillStyle = isDark ? "#f1f5f9" : "#0f172a";
    ctx.font = "800 15px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`🧠 ${mmAdminDangXem.chuDeBaiNop} — Lớp ${mmAdminDangXem.lop} (${mmAdminDangXem.maBaiNop})`, 20, exportH - 40);
    ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
    ctx.font = "600 13px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`Thành viên: ${members}`, 20, exportH - 16);

    const a = document.createElement("a");
    a.download = `${mmAdminDangXem.maBaiNop || "so-do-tu-duy"}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
  img.src = url;
}

function xuatExcelMindmapAdmin() {
  if (typeof XLSX === "undefined") {
    datTrangThaiMindmapAdmin("Chưa nạp được thư viện xuất Excel (SheetJS). Hãy tải lại trang.", true);
    return;
  }
  const rows = layDanhSachMindmapDaLoc();
  if (!rows.length) {
    datTrangThaiMindmapAdmin("Chưa có bài nộp nào để xuất Excel.", true);
    return;
  }
  const lopLoc = String(document.getElementById("locLopMindmapAdmin")?.value || "").trim();

  // Sheet 1: Theo_Nhom
  const sheetGroupRows = rows.map((item) => {
    const members = parseMembersMindmapAdmin(item);
    return {
      "Thời gian": item.thoiGian || "",
      "Mã bài": item.maBaiNop || "",
      "Lớp": item.lop || "",
      "Tên nhóm": item.tenNhom || "Cá nhân",
      "Số TV": members.length,
      "Danh sách thành viên": members.map((m) => (m.vaiTro ? `${m.hoTen} (${m.vaiTro})` : m.hoTen)).join(", "),
      "Chủ đề": item.chuDeBaiNop || "",
      "Điểm": item.diem !== "" && item.diem !== undefined ? Number(item.diem) : "",
      "Nhận xét GV": item.nhanXetGv || ""
    };
  });

  // Sheet 2: Tung_Hoc_Sinh (tách mỗi học sinh trong nhóm thành 1 dòng riêng)
  let stt = 1;
  const sheetStudentRows = [];
  rows.forEach((item) => {
    const members = parseMembersMindmapAdmin(item);
    const diemVal = item.diem !== "" && item.diem !== undefined ? Number(item.diem) : "";
    if (!members.length) {
      sheetStudentRows.push({
        "STT": stt++,
        "Họ và tên": "",
        "Lớp": item.lop || "",
        "Tên nhóm": item.tenNhom || "Cá nhân",
        "Vai trò": "",
        "Chủ đề bài nộp": item.chuDeBaiNop || "",
        "Mã bài": item.maBaiNop || "",
        "Điểm": diemVal,
        "Nhận xét GV": item.nhanXetGv || ""
      });
    } else {
      members.forEach((m) => {
        sheetStudentRows.push({
          "STT": stt++,
          "Họ và tên": m.hoTen || "",
          "Lớp": item.lop || "",
          "Tên nhóm": item.tenNhom || "Cá nhân",
          "Vai trò": m.vaiTro || "",
          "Chủ đề bài nộp": item.chuDeBaiNop || "",
          "Mã bài": item.maBaiNop || "",
          "Điểm": diemVal,
          "Nhận xét GV": item.nhanXetGv || ""
        });
      });
    }
  });

  const wb = XLSX.utils.book_new();
  const wsGroup = XLSX.utils.json_to_sheet(sheetGroupRows);
  const wsStudent = XLSX.utils.json_to_sheet(sheetStudentRows);
  XLSX.utils.book_append_sheet(wb, wsGroup, "Theo_Nhom");
  XLSX.utils.book_append_sheet(wb, wsStudent, "Tung_Hoc_Sinh");
  const safeLop = lopLoc ? lopLoc.replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, "_") : "TatCa";
  XLSX.writeFile(wb, `BaiNop_SoDoTuDuy_${safeLop}.xlsx`);
  datTrangThaiMindmapAdmin(`✅ Đã xuất Excel 2 sheet (${sheetGroupRows.length} nhóm / ${sheetStudentRows.length} dòng học sinh)!`);
}

window.taiBaiNopMindmapAdmin = taiBaiNopMindmapAdmin;
window.locVaHienThiBaiNopMindmapAdmin = locVaHienThiBaiNopMindmapAdmin;
window.moModalChamMindmap = moModalChamMindmap;
window.dongModalChamMindmap = dongModalChamMindmap;
window.doiBoCucXemMindmapAdmin = doiBoCucXemMindmapAdmin;
window.zoomMindmapAdmin = zoomMindmapAdmin;
window.fitMindmapAdmin = fitMindmapAdmin;
window.luuDiemMindmapAdmin = luuDiemMindmapAdmin;
window.xoaBaiNopMindmapAdmin = xoaBaiNopMindmapAdmin;
window.taiAnhPngMindmapAdmin = taiAnhPngMindmapAdmin;
window.xuatExcelMindmapAdmin = xuatExcelMindmapAdmin;

/* ==========================================================================
   5. QUẢN LÝ, XEM TRỰC QUAN, CHẤM ĐIỂM & XUẤT CSV BÀI NỘP WORD MINI
   ========================================================================== */
function wdSvgUri(svg) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
}

const WORD_SAMPLE_SVG_MAP = {
  computer: wdSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#eff6ff"/><rect x="34" y="28" width="172" height="106" rx="10" fill="#1e3a8a"/><rect x="44" y="38" width="152" height="86" rx="6" fill="#38bdf8"/><path d="M58 62h54M58 76h88M58 90h68" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="102" y="134" width="36" height="16" fill="#64748b"/><rect x="76" y="148" width="88" height="10" rx="5" fill="#334155"/></svg>`),
  internet: wdSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#f5f3ff"/><circle cx="120" cy="90" r="56" fill="#ddd6fe" stroke="#6d28d9" stroke-width="6"/><ellipse cx="120" cy="90" rx="28" ry="56" fill="none" stroke="#6d28d9" stroke-width="4"/><line x1="64" y1="90" x2="176" y2="90" stroke="#6d28d9" stroke-width="4"/><path d="M74 62h92M74 118h92" stroke="#6d28d9" stroke-width="3.5"/><circle cx="164" cy="48" r="12" fill="#22c55e"/><circle cx="72" cy="130" r="10" fill="#f59e0b"/></svg>`),
  book: wdSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#fefce8"/><path d="M44 44c26 0 56 4 76 18 20-14 50-18 76-18v92c-26 0-56 4-76 18-20-14-50-18-76-18V44z" fill="#fff" stroke="#ca8a04" stroke-width="6" stroke-linejoin="round"/><line x1="120" y1="62" x2="120" y2="154" stroke="#ca8a04" stroke-width="5"/><path d="M62 74h38M62 92h38M62 110h30M140 74h38M140 92h38M140 110h30" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/></svg>`),
  env: wdSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#f0fdf4"/><circle cx="182" cy="42" r="18" fill="#fde047"/><path d="M20 144Q72 108 120 132T220 128V168H20z" fill="#4ade80"/><rect x="86" y="96" width="14" height="44" rx="4" fill="#92400e"/><circle cx="93" cy="76" r="28" fill="#16a34a"/><rect x="150" y="106" width="12" height="34" rx="3" fill="#78350f"/><circle cx="156" cy="88" r="22" fill="#22c55e"/></svg>`),
  science: wdSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#ecfeff"/><path d="M98 30h44v14h-8v34l38 62a10 10 0 01-8 15H76a10 10 0 01-8-15l38-62V44h-8V30z" fill="#fff" stroke="#0e7490" stroke-width="5" stroke-linejoin="round"/><path d="M88 118h64l18 28H70l18-28z" fill="#38bdf8"/><circle cx="108" cy="132" r="5" fill="#fff"/><circle cx="134" cy="126" r="4" fill="#fff"/><circle cx="118" cy="98" r="5" fill="#22d3ee"/></svg>`),
  calendar: wdSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="18" fill="#fff7ed"/><rect x="48" y="36" width="144" height="118" rx="12" fill="#fff" stroke="#ea580c" stroke-width="5"/><rect x="48" y="36" width="144" height="32" rx="10" fill="#ea580c"/><circle cx="84" cy="36" r="6" fill="#fff"/><circle cx="156" cy="36" r="6" fill="#fff"/><g fill="#fdba74"><rect x="68" y="84" width="22" height="18" rx="4"/><rect x="98" y="84" width="22" height="18" rx="4"/><rect x="128" y="84" width="22" height="18" rx="4"/><rect x="158" y="84" width="18" height="18" rx="4"/><rect x="68" y="112" width="22" height="18" rx="4"/><rect x="98" y="112" width="22" height="18" rx="4" fill="#fb923c"/><rect x="128" y="112" width="22" height="18" rx="4"/></g></svg>`)
};

const WORD_SKILL_META = [
  ["cover", "Trang bìa"],
  ["format", "Định dạng chữ"],
  ["align", "Căn lề đoạn"],
  ["pageSetup", "Hướng/Lề trang"],
  ["picture", "Chèn ảnh"],
  ["table", "Tạo & định dạng bảng"],
  ["findReplace", "Tìm & Thay thế"]
];

let danhSachWordAdmin = [];
let wdAdminDangXem = null;
let wdAdminZoom = 85;

function datTrangThaiWordAdmin(msg, isError) {
  const el = document.getElementById("trangThaiWordAdmin");
  if (!el) return;
  el.textContent = msg || "";
  el.classList.toggle("error-text", Boolean(isError));
}

function datTrangThaiChamWord(msg, isError) {
  const el = document.getElementById("trangThaiChamWord");
  if (!el) return;
  el.textContent = msg || "";
  el.classList.toggle("error-text", Boolean(isError));
}

function formatDiemWordAdmin(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return "";
  const s = String(raw).trim().replace(/\s+/g, "").replace(/,/g, ".");
  const n = Number(s);
  if (!Number.isFinite(n)) return "";
  return String(Math.round(Math.max(0, Math.min(10, n)) * 100) / 100);
}

function parseJsonSafeWord(str, fallback) {
  if (str && typeof str === "object") return str;
  try {
    const out = JSON.parse(String(str || ""));
    return out && typeof out === "object" ? out : fallback;
  } catch (_) {
    return fallback;
  }
}

function parseMembersWordAdmin(item) {
  if (item && Array.isArray(item.members)) return item.members;
  const arr = parseJsonSafeWord(item && item.danhSachHocSinh, []);
  return Array.isArray(arr) ? arr : [];
}

function sanitizeWordHtmlForAdmin(rawHtml) {
  let clean = String(rawHtml || "");
  if (typeof DOMPurify !== "undefined") {
    clean = DOMPurify.sanitize(clean, {
      FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input", "button", "textarea", "select", "link", "meta", "base"],
      FORBID_ATTR: ["srcdoc", "formaction"],
      ALLOW_DATA_ATTR: true
    });
  }
  const tpl = document.createElement("template");
  tpl.innerHTML = clean;
  tpl.content.querySelectorAll("script,style,iframe,object,embed,form,input,button,textarea,select,link,meta,base").forEach((n) => n.remove());
  tpl.content.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = String(attr.value || "").trim();
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
      } else if ((name === "href" || name === "src") && /^\s*javascript:/i.test(val)) {
        el.removeAttribute(attr.name);
      } else if (name === "src" && /^data:/i.test(val) && !/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(val)) {
        el.removeAttribute(attr.name);
      }
    });
    if (el.tagName === "IMG") {
      const sampleKey = el.getAttribute("data-sample-img") || "";
      if (sampleKey && WORD_SAMPLE_SVG_MAP[sampleKey]) {
        el.setAttribute("src", WORD_SAMPLE_SVG_MAP[sampleKey]);
      }
    }
  });
  return tpl.content;
}

function layDanhSachWordDaLoc() {
  const lopLoc = String(document.getElementById("locLopWordAdmin")?.value || "").trim().toLowerCase();
  const statusLoc = String(document.getElementById("locTrangThaiWordAdmin")?.value || "").trim();
  const tuKhoa = String(document.getElementById("timKiemWordAdmin")?.value || "").trim().toLowerCase();
  return danhSachWordAdmin.filter((item) => {
    if (lopLoc && String(item.lop || "").trim().toLowerCase() !== lopLoc) return false;
    const hasScore = formatDiemWordAdmin(item.diem) !== "";
    if (statusLoc === "graded" && !hasScore) return false;
    if (statusLoc === "ungraded" && hasScore) return false;
    if (!tuKhoa) return true;
    const membersText = parseMembersWordAdmin(item).map((m) => `${m.hoTen || ""} ${m.vaiTro || ""}`).join(" ");
    const hay = `${item.maBaiNop || ""} ${item.lop || ""} ${item.tenNhom || ""} ${item.tieuDeBai || ""} ${membersText}`.toLowerCase();
    return hay.includes(tuKhoa);
  });
}

function capNhatDropdownLopWordAdmin() {
  const sel = document.getElementById("locLopWordAdmin");
  if (!sel) return;
  const oldVal = sel.value;
  const lopSet = new Set();
  danhSachWordAdmin.forEach((it) => {
    const l = String(it.lop || "").trim();
    if (l) lopSet.add(l);
  });
  const sorted = Array.from(lopSet).sort((a, b) => a.localeCompare(b, "vi"));
  sel.innerHTML = `<option value="">-- Tất cả lớp --</option>`
    + sorted.map((l) => `<option value="${escMmAdmin(l)}">${escMmAdmin(l)}</option>`).join("");
  if (oldVal && sorted.includes(oldVal)) sel.value = oldVal;
}

function locVaHienThiBaiNopWordAdmin() {
  const wrap = document.getElementById("danhSachBaiNopWord");
  if (!wrap) return;
  const rows = layDanhSachWordDaLoc();
  if (!rows.length) {
    wrap.innerHTML = `<p class="teacher-data-note">Chưa có bài nộp Word Mini nào phù hợp bộ lọc.</p>`;
    return;
  }
  const bodyHtml = rows.map((item) => {
    const members = parseMembersWordAdmin(item);
    const memberNames = members.map((m) => escMmAdmin(m.hoTen || "") + (m.vaiTro ? ` <small>(${escMmAdmin(m.vaiTro)})</small>` : "")).join(", ");
    const who = item.tenNhom ? `<strong>${escMmAdmin(item.tenNhom)}</strong> <span class="mm-count-pill">${members.length} HS</span><br>${memberNames}` : (memberNames || "—");
    const sk = parseJsonSafeWord(item.thongKeKyNangJSON, {});
    const tasks = sk.tasks || {};
    const doneKeys = WORD_SKILL_META.filter(([k]) => Boolean(tasks[k]));
    const shortLabels = doneKeys.map(([, lbl]) => lbl.split(" ")[0]).slice(0, 4).join(", ");
    const diemClean = formatDiemWordAdmin(item.diem);
    const hasScore = diemClean !== "";
    const statusBadge = hasScore
      ? `<span class="wd-status-pill is-graded">Đã chấm</span>`
      : `<span class="wd-status-pill is-pending">Chưa chấm</span>`;
    const codeSafe = escMmAdmin(item.maBaiNop || item.submissionCode || "");
    return `
      <tr>
        <td class="mm-col-time">${escMmAdmin(item.thoiGian)}</td>
        <td><code class="mm-code-badge">${codeSafe}</code></td>
        <td><strong>${escMmAdmin(item.lop)}</strong></td>
        <td class="mm-col-members">${who}</td>
        <td>${escMmAdmin(item.tieuDeBai)}</td>
        <td class="wd-skill-summary-cell"><span class="wd-skill-ratio">${doneKeys.length}/7</span><span class="wd-mini-skill-text">${shortLabels ? escMmAdmin(shortLabels) : `${Number(sk.wordCount) || 0} từ`}</span></td>
        <td class="mm-col-score">${hasScore ? `<strong>${escMmAdmin(diemClean)}</strong>` : "—"}</td>
        <td>${statusBadge}</td>
        <td class="mm-col-actions">
          <button type="button" class="btn-primary btn-sm" onclick="moModalChamWord('${codeSafe}')">👁️ Xem &amp; Chấm</button>
          <button type="button" class="btn-outline btn-sm" onclick="xoaBaiNopWordAdmin('${codeSafe}', ${Number(item.rowNumber) || 0})">🗑️ Xóa</button>
        </td>
      </tr>`;
  }).join("");

  wrap.innerHTML = `
    <table class="mm-admin-table">
      <thead>
        <tr>
          <th>Thời gian</th>
          <th>Mã bài</th>
          <th>Lớp</th>
          <th>Học sinh / Nhóm</th>
          <th>Tiêu đề</th>
          <th>Kỹ năng đạt</th>
          <th>Điểm</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>${bodyHtml}</tbody>
    </table>`;
}

async function taiBaiNopWordAdmin(silent) {
  if (!taiKhoanDangNhap || !taiKhoanDangNhap.sessionToken) return;
  if (!silent) datTrangThaiWordAdmin("⏳ Đang tải danh sách bài nộp Word Mini...");
  try {
    const res = await postAuthenticatedApi("getWordSubmissions");
    danhSachWordAdmin = Array.isArray(res.data) ? res.data : [];
    capNhatDropdownLopWordAdmin();
    locVaHienThiBaiNopWordAdmin();
    datTrangThaiWordAdmin(`Đã tải ${danhSachWordAdmin.length} bài nộp Word Mini.`);
  } catch (err) {
    if (!silent) datTrangThaiWordAdmin(`Không thể tải bài nộp Word Mini: ${err.message}`, true);
  }
}

function apDungZoomWordAdmin() {
  const outer = document.getElementById("wdAdminZoomOuter");
  const stage = document.getElementById("wdAdminZoomStage");
  const paper = document.getElementById("wdAdminPreviewPaper");
  const lbl = document.getElementById("wdAdminZoomVal");
  const slider = document.getElementById("wdAdminZoomSlider");
  if (!outer || !stage || !paper) return;
  const scale = wdAdminZoom / 100;
  stage.style.transform = scale === 1 ? "" : `scale(${scale})`;
  const w = paper.offsetWidth || 794;
  const h = paper.offsetHeight || 900;
  outer.style.width = `${Math.ceil(w * scale)}px`;
  outer.style.height = scale === 1 ? "auto" : `${Math.ceil(h * scale)}px`;
  if (lbl) lbl.textContent = `${wdAdminZoom}%`;
  if (slider) slider.value = String(wdAdminZoom);
}

function datZoomWordAdmin(val) {
  wdAdminZoom = Math.max(70, Math.min(120, Number(val) || 85));
  apDungZoomWordAdmin();
}

function doiZoomWordAdmin(delta) {
  datZoomWordAdmin(wdAdminZoom + delta);
}

function renderWordPreviewInModal(item) {
  const paper = document.getElementById("wdAdminPreviewPaper");
  const coverEl = document.getElementById("wdAdminPreviewCover");
  const bodyEl = document.getElementById("wdAdminPreviewBody");
  if (!paper || !coverEl || !bodyEl) return;

  const cfg = parseJsonSafeWord(item.cauHinhTrangJSON, {});
  const size = cfg.paperSize === "A5" ? "A5" : "A4";
  const orient = cfg.orientation === "landscape" ? "landscape" : "portrait";
  const border = ["none", "single", "double", "art-blue"].includes(cfg.border) ? cfg.border : "none";
  const m = cfg.margins || {};
  const padT = Number(m.top) || 2.54;
  const padR = Number(m.right) || 2.54;
  const padB = Number(m.bottom) || 2.54;
  const padL = Number(m.left) || 2.54;

  paper.className = `we-paper is-${size} is-${orient} is-border-${border}`;
  paper.style.setProperty("--we-pad-t", `${padT}cm`);
  paper.style.setProperty("--we-pad-r", `${padR}cm`);
  paper.style.setProperty("--we-pad-b", `${padB}cm`);
  paper.style.setProperty("--we-pad-l", `${padL}cm`);

  const infoEl = document.getElementById("wdAdminPageInfo");
  if (infoEl) {
    infoEl.textContent = `Khổ ${size} ${orient === "landscape" ? "Ngang" : "Dọc"} · Lề (T/P/D/T): ${padT} / ${padR} / ${padB} / ${padL} cm · Viền: ${border}`;
  }

  const frag = sanitizeWordHtmlForAdmin(item.noiDungHTML || "");
  const coverNode = frag.querySelector(".we-sub-cover");
  const bodyNode = frag.querySelector(".we-sub-body");

  coverEl.innerHTML = "";
  bodyEl.innerHTML = "";
  if (coverNode && coverNode.innerHTML.trim()) {
    coverEl.innerHTML = coverNode.innerHTML;
    coverEl.hidden = false;
  } else {
    coverEl.hidden = true;
  }
  if (bodyNode) {
    bodyEl.innerHTML = bodyNode.innerHTML;
  } else {
    bodyEl.appendChild(frag);
  }
  requestAnimationFrame(apDungZoomWordAdmin);
}

async function ensureWordSubmissionDetailLoaded(item) {
  if (!item) return false;
  if (item.hasHtmlLoaded || (typeof item.noiDungHTML === "string" && item.noiDungHTML.trim() !== "")) {
    item.hasHtmlLoaded = true;
    return true;
  }
  const code = String(item.maBaiNop || item.submissionCode || "").trim().toUpperCase();
  const res = await postAuthenticatedApi("getWordSubmissionDetail", {
    submissionCode: code,
    rowNumber: Number(item.rowNumber) || 0
  });
  item.noiDungHTML = String(res.noiDungHTML || "");
  if (res.cauHinhTrangJSON) item.cauHinhTrangJSON = String(res.cauHinhTrangJSON);
  if (res.thongKeKyNangJSON) item.thongKeKyNangJSON = String(res.thongKeKyNangJSON);
  if (Number.isInteger(Number(res.rowNumber)) && Number(res.rowNumber) >= 2) {
    item.rowNumber = Number(res.rowNumber);
  }
  item.htmlLength = Number(res.htmlLength) || item.noiDungHTML.length;
  item.hasHtmlLoaded = true;
  return true;
}

async function moModalChamWord(maBaiNop) {
  const code = String(maBaiNop || "").trim().toUpperCase();
  const item = danhSachWordAdmin.find((r) => String(r.maBaiNop || r.submissionCode || "").toUpperCase() === code);
  if (!item) return;
  wdAdminDangXem = item;

  document.getElementById("tieuDeModalChamWord").textContent = `📝 ${item.tieuDeBai || "Bài nộp Word Mini"}`;
  document.getElementById("wdAdminModalSub").textContent = `Mã: ${item.maBaiNop} · Lớp: ${item.lop} · ${item.tenNhom || "Cá nhân"} · Nộp lúc: ${item.thoiGian}`;

  const members = parseMembersWordAdmin(item);
  document.getElementById("wdAdminMembersBadges").innerHTML = members.map((m) =>
    `<span class="mm-admin-member-badge">👤 ${escMmAdmin(m.hoTen || "")}${m.vaiTro ? ` · <em>${escMmAdmin(m.vaiTro)}</em>` : ""}</span>`
  ).join("");

  const sk = parseJsonSafeWord(item.thongKeKyNangJSON, {});
  const tasks = sk.tasks || {};
  let doneCount = 0;
  const chipsHtml = WORD_SKILL_META.map(([k, lbl]) => {
    const ok = Boolean(tasks[k]);
    if (ok) doneCount += 1;
    return `<span class="wd-adm-chip ${ok ? "is-done" : ""}">${ok ? "✅" : "○"} ${escMmAdmin(lbl)}</span>`;
  }).join("");
  document.getElementById("wdAdminSkillChecklist").innerHTML = chipsHtml;
  document.getElementById("wdAdminSkillScore").textContent = `${doneCount}/7 kỹ năng · ${Number(sk.wordCount) || 0} từ · ${Number(sk.pageCount) || 1} trang`;

  document.getElementById("wdGradeScoreInput").value = formatDiemWordAdmin(item.diem);
  document.getElementById("wdGradeNoteInput").value = item.nhanXetGV || item.nhanXetGv || "";
  datTrangThaiChamWord("");

  const list = layDanhSachWordDaLoc();
  const idx = list.findIndex((r) => String(r.maBaiNop || "").toUpperCase() === code);
  const prevBtn = document.getElementById("wdAdminPrevBtn");
  const nextBtn = document.getElementById("wdAdminNextBtn");
  if (prevBtn) prevBtn.disabled = idx <= 0;
  if (nextBtn) nextBtn.disabled = idx < 0 || idx >= list.length - 1;

  const modal = document.getElementById("modalXemChamWord");
  if (modal) modal.hidden = false;

  if (item.hasHtmlLoaded || (typeof item.noiDungHTML === "string" && item.noiDungHTML.trim() !== "")) {
    renderWordPreviewInModal(item);
    return;
  }

  // Chế độ tải lười: hiện trạng thái tải trong khung xem trước và gọi getWordSubmissionDetail
  const coverEl = document.getElementById("wdAdminPreviewCover");
  const bodyEl = document.getElementById("wdAdminPreviewBody");
  if (coverEl) {
    coverEl.innerHTML = "";
    coverEl.hidden = true;
  }
  if (bodyEl) {
    bodyEl.innerHTML = `<p style="text-align:center;color:#475569;padding:48px 16px;font-weight:700;">⏳ Đang tải nội dung bài làm...</p>`;
  }
  datTrangThaiChamWord("⏳ Đang tải nội dung bài làm...");
  try {
    await ensureWordSubmissionDetailLoaded(item);
    if (!wdAdminDangXem || String(wdAdminDangXem.maBaiNop || "").toUpperCase() !== code) return;
    datTrangThaiChamWord("");
    renderWordPreviewInModal(item);
  } catch (err) {
    if (!wdAdminDangXem || String(wdAdminDangXem.maBaiNop || "").toUpperCase() !== code) return;
    if (bodyEl) {
      bodyEl.innerHTML = `<p style="text-align:center;color:#dc2626;padding:48px 16px;font-weight:700;">❌ Không tải được nội dung bài làm: ${escMmAdmin(err.message || "Lỗi kết nối")}</p>`;
    }
    datTrangThaiChamWord(`Không thể tải nội dung bài làm: ${err.message}`, true);
  }
}

function dongModalChamWord() {
  const modal = document.getElementById("modalXemChamWord");
  if (modal) modal.hidden = true;
  wdAdminDangXem = null;
}

function chuyenBaiWordAdmin(offset) {
  if (!wdAdminDangXem) return;
  const list = layDanhSachWordDaLoc();
  const curCode = String(wdAdminDangXem.maBaiNop || "").toUpperCase();
  const idx = list.findIndex((r) => String(r.maBaiNop || "").toUpperCase() === curCode);
  const nextIdx = idx + offset;
  if (idx >= 0 && nextIdx >= 0 && nextIdx < list.length) {
    moModalChamWord(list[nextIdx].maBaiNop);
  }
}

function chenNhanXetNhanhWord(text) {
  const inp = document.getElementById("wdGradeNoteInput");
  if (!inp) return;
  const cur = inp.value.trim();
  inp.value = cur ? `${cur}; ${text}` : text;
  inp.focus();
}

async function luuDiemWordAdmin(goNext) {
  if (!wdAdminDangXem) return;
  const rawScore = String(document.getElementById("wdGradeScoreInput")?.value || "").trim();
  let normalizedScore = "";
  if (rawScore !== "") {
    const cleanStr = rawScore.replace(/\s+/g, "").replace(/,/g, ".");
    if (!/^-?\d+(?:\.\d+)?$/.test(cleanStr)) {
      datTrangThaiChamWord("Điểm không hợp lệ! Hãy nhập số từ 0 đến 10 (VD: 8.5 hoặc 8,5).", true);
      return;
    }
    const n = Number(cleanStr);
    if (!Number.isFinite(n) || n < 0 || n > 10) {
      datTrangThaiChamWord("Điểm phải nằm trong khoảng từ 0 đến 10 (hoặc để trống).", true);
      return;
    }
    normalizedScore = String(Math.round(n * 100) / 100);
  }
  const nhanXetGV = String(document.getElementById("wdGradeNoteInput")?.value || "").trim();
  const b1 = document.getElementById("btnLuuDiemWord");
  const b2 = document.getElementById("btnLuuVaTiepWord");
  if (b1) b1.disabled = true;
  if (b2) b2.disabled = true;
  datTrangThaiChamWord("⏳ Đang lưu điểm & nhận xét...");
  try {
    const res = await postAuthenticatedApi("gradeWordSubmission", {
      rowNumber: wdAdminDangXem.rowNumber,
      submissionCode: wdAdminDangXem.maBaiNop,
      diem: normalizedScore,
      nhanXetGV
    });
    wdAdminDangXem.diem = res.diem !== undefined ? String(res.diem) : normalizedScore;
    wdAdminDangXem.nhanXetGV = nhanXetGV;
    wdAdminDangXem.nhanXetGv = nhanXetGV;
    locVaHienThiBaiNopWordAdmin();
    datTrangThaiChamWord("✅ Đã lưu điểm & nhận xét thành công!");
    if (goNext) {
      const list = layDanhSachWordDaLoc();
      const idx = list.findIndex((r) => String(r.maBaiNop || "").toUpperCase() === String(wdAdminDangXem.maBaiNop || "").toUpperCase());
      if (idx >= 0 && idx < list.length - 1) {
        moModalChamWord(list[idx + 1].maBaiNop);
      } else {
        datTrangThaiChamWord("✅ Đã lưu điểm! Đây là bài cuối cùng trong danh sách hiện tại.");
      }
    }
  } catch (err) {
    datTrangThaiChamWord(`Không thể lưu điểm: ${err.message}`, true);
  } finally {
    if (b1) b1.disabled = false;
    if (b2) b2.disabled = false;
  }
}

async function xoaBaiNopWordAdmin(maBaiNop, rowNumber) {
  const code = String(maBaiNop || "").trim().toUpperCase();
  if (!code) return;
  if (!window.confirm(`Xóa vĩnh viễn bài nộp Word Mini mã ${code}?`)) return;
  datTrangThaiWordAdmin(`⏳ Đang xóa bài nộp ${code}...`);
  try {
    await postAuthenticatedApi("deleteWordSubmission", { submissionCode: code, rowNumber });
    danhSachWordAdmin = danhSachWordAdmin.filter((r) => String(r.maBaiNop || "").toUpperCase() !== code);
    capNhatDropdownLopWordAdmin();
    locVaHienThiBaiNopWordAdmin();
    datTrangThaiWordAdmin(`✅ Đã xóa bài nộp ${code}.`);
  } catch (err) {
    datTrangThaiWordAdmin(`Không thể xóa: ${err.message}`, true);
  }
}

function buildStandaloneWordDocHtml(item, forPrint) {
  const cfg = parseJsonSafeWord(item.cauHinhTrangJSON, {});
  const size = cfg.paperSize === "A5" ? "A5" : "A4";
  const orient = cfg.orientation === "landscape" ? "landscape" : "portrait";
  const pageW = size === "A5" ? (orient === "landscape" ? 21 : 14.8) : (orient === "landscape" ? 29.7 : 21);
  const pageH = size === "A5" ? (orient === "landscape" ? 14.8 : 21) : (orient === "landscape" ? 21 : 29.7);
  const m = cfg.margins || {};
  const padT = Number(m.top) || 2.54;
  const padR = Number(m.right) || 2.54;
  const padB = Number(m.bottom) || 2.54;
  const padL = Number(m.left) || 2.54;
  const borderCss = cfg.border === "double"
    ? "border: 4pt double #1e293b; padding: 14pt;"
    : cfg.border === "single"
      ? "border: 1.5pt solid #1e293b; padding: 14pt;"
      : cfg.border === "art-blue"
        ? "border: 3pt solid #2563eb; padding: 14pt;"
        : "";

  const frag = sanitizeWordHtmlForAdmin(item.noiDungHTML || "");
  const coverNode = frag.querySelector(".we-sub-cover");
  const bodyNode = frag.querySelector(".we-sub-body");
  const coverHtml = (coverNode && coverNode.innerHTML.trim())
    ? `<div>${coverNode.innerHTML}</div><br clear="all" style="page-break-before:always">`
    : "";
  const bodyWrap = document.createElement("div");
  if (bodyNode) bodyWrap.innerHTML = bodyNode.innerHTML;
  else bodyWrap.appendChild(frag);
  bodyWrap.querySelectorAll(".we-page-break").forEach((el) => {
    const br = document.createElement("br");
    br.setAttribute("clear", "all");
    br.setAttribute("style", "page-break-before:always");
    el.replaceWith(br);
  });
  const titleSafe = escMmAdmin(item.tieuDeBai || item.maBaiNop || "Bai_Lam");
  const printScript = forPrint ? `<script>window.onload=function(){setTimeout(function(){window.print();},180);};<\/script>` : "";
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${titleSafe}</title>
<style>
@page { size: ${pageW}cm ${pageH}cm; mso-page-orientation: ${orient}; margin: ${padT}cm ${padR}cm ${padB}cm ${padL}cm; }
body { font-family: "Be Vietnam Pro", Arial, sans-serif; font-size: 13pt; line-height: 1.5; color: #111827; margin: ${forPrint ? "0" : "auto"}; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #334155; padding: 5px 8px; vertical-align: top; }
.we-tbl-word-blue tr:first-child td, .we-tbl-word-blue th { background: #2563eb; color: #ffffff; }
.we-tbl-modern-purple tr:first-child td, .we-tbl-modern-purple th { background: #7c3aed; color: #ffffff; }
.we-tbl-fresh-green tr:first-child td, .we-tbl-fresh-green th { background: #16a34a; color: #ffffff; }
.we-tbl-stripe-orange tr:first-child td, .we-tbl-stripe-orange th { background: #ea580c; color: #ffffff; }
.we-doc-wrap { ${borderCss} }
.we-cover { min-height: 90vh; display: flex; flex-direction: column; justify-content: space-between; text-align: center; padding: 1.5cm; box-sizing: border-box; }
.we-cover-lab { border: 8px double #1d4ed8; }
.we-cover-magazine { border-left: 16px solid #ea580c; text-align: left; }
.we-cover-yearbook { border: 4px solid #7c3aed; border-radius: 18px; }
.we-cover-minimal { border-top: 10px solid #0f172a; border-bottom: 4px solid #2563eb; text-align: left; }
img { max-width: 100%; height: auto; }
.we-wrap-left { float: left; margin: 4px 12px 6px 0; }
.we-wrap-right { float: right; margin: 4px 0 6px 12px; }
</style></head><body>${coverHtml}<div class="we-doc-wrap">${bodyWrap.innerHTML}</div>${printScript}</body></html>`;
}

async function taiFileDocWordAdmin() {
  if (!wdAdminDangXem) return;
  const item = wdAdminDangXem;
  try {
    if (!item.hasHtmlLoaded && !(typeof item.noiDungHTML === "string" && item.noiDungHTML.trim())) {
      datTrangThaiChamWord("⏳ Đang tải nội dung bài làm để xuất file .doc...");
      await ensureWordSubmissionDetailLoaded(item);
      datTrangThaiChamWord("");
    }
    const html = buildStandaloneWordDocHtml(item, false);
    const name = `${item.maBaiNop || "Word"}_${(item.lop || "").replace(/\s+/g, "")}`.replace(/[^a-zA-Z0-9_-]/g, "_");
    const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (err) {
    datTrangThaiChamWord(`Không thể xuất file .doc: ${err.message}`, true);
  }
}

async function inBaiLamWordAdmin() {
  if (!wdAdminDangXem) return;
  const item = wdAdminDangXem;
  try {
    if (!item.hasHtmlLoaded && !(typeof item.noiDungHTML === "string" && item.noiDungHTML.trim())) {
      datTrangThaiChamWord("⏳ Đang tải nội dung bài làm để in...");
      await ensureWordSubmissionDetailLoaded(item);
      datTrangThaiChamWord("");
    }
    const html = buildStandaloneWordDocHtml(item, true);
    const w = window.open("", "_blank", "width=960,height=720");
    if (!w) {
      datTrangThaiChamWord("Trình duyệt đang chặn cửa sổ bật lên (Popup). Hãy cho phép mở cửa sổ để in!", true);
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
  } catch (err) {
    datTrangThaiChamWord(`Không thể in bài làm: ${err.message}`, true);
  }
}

function csvSafeCellWord(value) {
  let s = String(value === undefined || value === null ? "" : value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function xuatCsvWordAdmin() {
  const rows = layDanhSachWordDaLoc();
  if (!rows.length) {
    datTrangThaiWordAdmin("Chưa có bài nộp Word Mini nào để xuất CSV.", true);
    return;
  }
  const splitMembers = Boolean(document.getElementById("chkTachThanhVienWordCsv")?.checked);
  const lines = [];
  if (splitMembers) {
    lines.push(["STT", "Thời gian", "Mã bài", "Lớp", "Tên nhóm", "Họ và tên", "Vai trò", "Tiêu đề bài", "Kỹ năng đạt", "Số từ", "Điểm", "Nhận xét GV"].map(csvSafeCellWord).join(","));
    let stt = 1;
    rows.forEach((item) => {
      const members = parseMembersWordAdmin(item);
      const sk = parseJsonSafeWord(item.thongKeKyNangJSON, {});
      const doneCnt = WORD_SKILL_META.filter(([k]) => Boolean(sk.tasks && sk.tasks[k])).length;
      const diemStr = formatDiemWordAdmin(item.diem);
      const listMem = members.length ? members : [{ hoTen: "", vaiTro: "" }];
      listMem.forEach((m) => {
        lines.push([
          stt++,
          item.thoiGian || "",
          item.maBaiNop || "",
          item.lop || "",
          item.tenNhom || "Cá nhân",
          m.hoTen || "",
          m.vaiTro || "",
          item.tieuDeBai || "",
          `${doneCnt}/7`,
          Number(sk.wordCount) || 0,
          diemStr,
          item.nhanXetGV || item.nhanXetGv || ""
        ].map(csvSafeCellWord).join(","));
      });
    });
  } else {
    lines.push(["STT", "Thời gian", "Mã bài", "Lớp", "Tên nhóm", "Số TV", "Danh sách thành viên", "Tiêu đề bài", "Kỹ năng đạt", "Số từ", "Điểm", "Nhận xét GV"].map(csvSafeCellWord).join(","));
    rows.forEach((item, idx) => {
      const members = parseMembersWordAdmin(item);
      const sk = parseJsonSafeWord(item.thongKeKyNangJSON, {});
      const doneCnt = WORD_SKILL_META.filter(([k]) => Boolean(sk.tasks && sk.tasks[k])).length;
      const names = members.map((m) => (m.vaiTro ? `${m.hoTen} (${m.vaiTro})` : m.hoTen)).join("; ");
      lines.push([
        idx + 1,
        item.thoiGian || "",
        item.maBaiNop || "",
        item.lop || "",
        item.tenNhom || "Cá nhân",
        members.length,
        names,
        item.tieuDeBai || "",
        `${doneCnt}/7`,
        Number(sk.wordCount) || 0,
        formatDiemWordAdmin(item.diem),
        item.nhanXetGV || item.nhanXetGv || ""
      ].map(csvSafeCellWord).join(","));
    });
  }

  const csvContent = "\ufeff" + lines.join("\r\n");
  const lopLoc = String(document.getElementById("locLopWordAdmin")?.value || "").trim();
  const safeLop = lopLoc ? lopLoc.replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, "_") : "TatCa";
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `BaiNop_WordMini_${safeLop}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  datTrangThaiWordAdmin(`✅ Đã xuất CSV UTF-8 BOM (${lines.length - 1} dòng dữ liệu)!`);
}

window.taiBaiNopWordAdmin = taiBaiNopWordAdmin;
window.locVaHienThiBaiNopWordAdmin = locVaHienThiBaiNopWordAdmin;
window.moModalChamWord = moModalChamWord;
window.dongModalChamWord = dongModalChamWord;
window.chuyenBaiWordAdmin = chuyenBaiWordAdmin;
window.datZoomWordAdmin = datZoomWordAdmin;
window.doiZoomWordAdmin = doiZoomWordAdmin;
window.chenNhanXetNhanhWord = chenNhanXetNhanhWord;
window.luuDiemWordAdmin = luuDiemWordAdmin;
window.xoaBaiNopWordAdmin = xoaBaiNopWordAdmin;
window.taiFileDocWordAdmin = taiFileDocWordAdmin;
window.inBaiLamWordAdmin = inBaiLamWordAdmin;
window.inBaiWordAdmin = inBaiLamWordAdmin;
window.xuatCsvWordAdmin = xuatCsvWordAdmin;

if (document.getElementById("danhSachCauHoiDaThem")) {
  hienThiDanhSachCauHoiTam();
}
if (document.getElementById("danhSachBaiHocAdmin")) {
  const formBaiHoc = document.getElementById("soanBai");
  formBaiHoc.addEventListener("input", luuBanNhap);
  formBaiHoc.addEventListener("change", luuBanNhap);
  document.getElementById("teacherLoginForm").addEventListener("submit", xuLyDangNhapGiaoVien);
  document.getElementById("teacherAccountForm").addEventListener("submit", luuTaiKhoanGiaoVien);
  document.getElementById("btnHuySuaTaiKhoan").addEventListener("click", huySuaTaiKhoanGiaoVien);
  document.getElementById("btnNhapBaiHocCu").addEventListener("click", nhapBaiHocTuSheetCu);
  if (!khoiPhucPhienDangNhapGiaoVien()) {
    hienThiTrangThaiDangNhap("");
  }
}
