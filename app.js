const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyTH0S0KtMZlwL4Iqt-K8-Esx_gch3V4vpkO0OdPFpxi1d69yQ9hxOHWhBMUgDjXE0aAg/exec";
const ESSAY_API_URL = "https://script.google.com/macros/s/AKfycbwyuJYw7w-clcvLnwO1fbDARWsvWVY05xgL8LI5jpICqRq_wdahMeYoE7km_RPuS0kTVw/exec";
const LESSON_BACKEND_VERSION = "teacher-auth-v2.4";
const KHOA_DANH_SACH_GIAO_VIEN = "schoolTeacherProfiles";
const KHOA_PHIEN_GIAO_VIEN = "schoolTeacherSession";
const TIEN_TO_KHO_BAI = "schoolTeacherLessons:";
const TIEN_TO_BAN_NHAP = "teacherLessonDraft:";
let danhSachCauHoiTam = [];
let duLieuBaiHoc = [];
let duLieuBaiHocAdmin = [];
let tenGiaoVienHienTai = "";
let lanTaiDanhSachBaiHocAdmin = 0;
let viTriDangSua = -1;
let idBaiHocDangSua = null;
let idBaiHocChoLuu = null;
let dangLuuBaiHoc = false;
let oDangChon = "qText";
let dangNopBai = false;
let daNopBai = false;
let ketQuaChoLuu = null;
let cauTrucBaiLamHienTai = null;
let boDemGioBaiLam = null;
let daHetGioBaiLam = false;
let taiKhoanDangNhap = null;
let danhSachTaiKhoanGiaoVien = [];
let tenDangNhapTaiKhoanDangSua = null;

function moTrangAdmin() {
  window.location.href = "admin.html";
}

async function postAuthenticatedApi(action, payload = {}) {
  const sessionToken = taiKhoanDangNhap && taiKhoanDangNhap.sessionToken;
  if (!["login", "getLoginSalt"].includes(action) && !sessionToken) {
    throw new Error("Phiên đăng nhập đã hết. Hãy đăng nhập lại.");
  }

  const controller = new AbortController();
  const timeoutMs = action === "login" && !payload.passwordProof ? 300000 : 30000;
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
      if (action === "login") {
        const waitLimit = payload.passwordProof ? "30 giây" : "5 phút";
        throw new Error(`Đăng nhập chưa hoàn tất sau ${waitLimit}. Kiểm tra Apps Script → Executions trước khi thử lại.`);
      }
      throw new Error("Máy chủ xác thực phản hồi quá lâu. Hãy kiểm tra Apps Script đã được triển khai và thử lại.");
    }
    if (error instanceof TypeError) {
      throw new Error("Không kết nối được Apps Script. Hãy kiểm tra URL triển khai, quyền truy cập và kết nối mạng.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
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
    if (data.version !== LESSON_BACKEND_VERSION) {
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
  datLaiFormBaiHoc();
  khoiPhucBanNhap();
  taiDanhSachBaiHocAdmin();
  if (laQuanTriVien) {
    taiDanhSachTaiKhoanGiaoVien();
    taiDanhSachLopKetQua();
    capNhatQuyenSoHuuBaiHocCu();
  }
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
  document.getElementById("linkQuanLyTaiKhoan").hidden = true;
  document.getElementById("quanLyTaiKhoan").hidden = true;
  document.getElementById("linkKetQuaHocTap").hidden = true;
  document.getElementById("ketQuaHocTap").hidden = true;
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

function chuanHoaTimKiem(giaTri) {
  return String(giaTri || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .trim();
}

function khoaTheoTenGiaoVien(tenGiaoVien) {
  return encodeURIComponent(String(tenGiaoVien || "").trim().toLowerCase());
}

function diemMacDinhCuaLoaiCauHoi(loai) {
  if (loai === "trueFalse" || loai === "essay") return 1;
  return 0.25;
}

function laDiemCauHoiHopLe(diem, choPhepBanNhap = false) {
  const giaTri = Number(diem);
  return Number.isFinite(giaTri)
    && giaTri <= 100
    && (choPhepBanNhap ? giaTri >= 0 : giaTri > 0);
}

function layDiemToiDaCauHoi(cauHoi) {
  if (cauHoi && cauHoi.points !== undefined) return Number(cauHoi.points);
  return diemMacDinhCuaLoaiCauHoi(cauHoi && cauHoi.type);
}

function layKhoaBanNhap() {
  return `${TIEN_TO_BAN_NHAP}${khoaTheoTenGiaoVien(tenGiaoVienHienTai)}`;
}

function layKhoaKhoBai(tenGiaoVien) {
  return `${TIEN_TO_KHO_BAI}${khoaTheoTenGiaoVien(tenGiaoVien)}`;
}

function docDanhSachHoSoGiaoVien() {
  const raw = localStorage.getItem(KHOA_DANH_SACH_GIAO_VIEN);
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (data.version !== 1 || !Array.isArray(data.names) || !data.names.every((name) => typeof name === "string")) {
    throw new Error("Danh sách hồ sơ giáo viên không hợp lệ");
  }
  return data.names;
}

function laCauHoiHopLe(item, choPhepBanNhap = false) {
  if (!item || typeof item.q !== "string") return false;
  if (
    item.explanation !== undefined
    && (typeof item.explanation !== "string" || item.explanation.length > 20000)
  ) return false;
  if (item.points !== undefined && !laDiemCauHoiHopLe(item.points, choPhepBanNhap)) return false;
  if (item.type === "essay") {
    return laBaremHopLe(item.rubric);
  }
  if (item.type === "trueFalse") {
    return Array.isArray(item.statements)
      && item.statements.length === 4
      && item.statements.every((statement) => typeof statement === "string")
      && Array.isArray(item.answers)
      && item.answers.length === 4
      && item.answers.every((answer) => typeof answer === "boolean");
  }
  return (!item.type || item.type === "multiple")
    && Array.isArray(item.opts)
    && item.opts.length === 4
    && item.opts.every((option) => typeof option === "string")
    && Number.isInteger(Number(item.ans))
    && Number(item.ans) >= 0
    && Number(item.ans) <= 3;
}

function laBaremHopLe(rubric, choPhepDangNhap = false) {
  return Array.isArray(rubric)
    && rubric.length > 0
    && rubric.every((criterion) => (
      criterion
      && typeof criterion.criterion === "string"
      && (choPhepDangNhap || criterion.criterion.trim())
      && typeof criterion.description === "string"
      && (choPhepDangNhap || criterion.description.trim())
      && Number.isFinite(Number(criterion.maxPoints))
      && (choPhepDangNhap ? Number(criterion.maxPoints) >= 0 : Number(criterion.maxPoints) > 0)
    ))
    && rubric.reduce((sum, criterion) => sum + Number(criterion.maxPoints), 0) <= 100;
}

function docKhoBaiGiaoVien(tenGiaoVien) {
  const raw = localStorage.getItem(layKhoaKhoBai(tenGiaoVien));
  if (!raw) return [];
  const data = JSON.parse(raw);
  const baiHopLe = (bai) => (
    bai
    && typeof bai.id === "string"
    && typeof bai.tieuDe === "string"
    && typeof bai.monHoc === "string"
    && typeof bai.chuDe === "string"
    && typeof bai.tomTat === "string"
    && typeof bai.giaoVien === "string"
    && (bai.lopHoc === undefined || (typeof bai.lopHoc === "string" && /^(?:[1-9]|1[0-2])?$/.test(bai.lopHoc)))
    && (bai.thoiLuongPhut === undefined
      || (Number.isInteger(Number(bai.thoiLuongPhut)) && Number(bai.thoiLuongPhut) >= 0 && Number(bai.thoiLuongPhut) <= 480))
    && (bai.tronCauHoi === undefined || typeof bai.tronCauHoi === "boolean")
    && (bai.tronDapAn === undefined || typeof bai.tronDapAn === "boolean")
    && Array.isArray(bai.cauHoi)
    && bai.cauHoi.every(laCauHoiHopLe)
  );
  if (data.version !== 1 || !Array.isArray(data.lessons) || !data.lessons.every(baiHopLe)) {
    throw new Error(`Kho bài của ${tenGiaoVien} không hợp lệ`);
  }
  return data.lessons.map((bai) => ({ ...bai, lopHoc: bai.lopHoc || "" }));
}

function luuKhoBaiGiaoVien(tenGiaoVien, danhSachBai) {
  localStorage.setItem(layKhoaKhoBai(tenGiaoVien), JSON.stringify({ version: 1, lessons: danhSachBai }));
}

function layTatCaBaiHocDiaPhuong() {
  const danhSachGiaoVien = docDanhSachHoSoGiaoVien();
  const daCoHoSo = new Set(danhSachGiaoVien.map((name) => khoaTheoTenGiaoVien(name)));
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || !key.startsWith(TIEN_TO_KHO_BAI)) continue;
    try {
      const name = decodeURIComponent(key.slice(TIEN_TO_KHO_BAI.length)).trim();
      const normalizedName = khoaTheoTenGiaoVien(name);
      if (name && !daCoHoSo.has(normalizedName)) {
        daCoHoSo.add(normalizedName);
        danhSachGiaoVien.push(name);
      }
    } catch (error) {
      console.warn("Bỏ qua khóa kho bài cục bộ không hợp lệ:", error);
    }
  }
  return danhSachGiaoVien.flatMap((tenGiaoVien) => (
    docKhoBaiGiaoVien(tenGiaoVien).map((bai) => [
      bai.id,
      bai.tieuDe,
      bai.tomTat,
      JSON.stringify(bai.cauHoi),
      bai.chuDe,
      bai.monHoc,
      bai.giaoVien,
      "",
      "",
      "",
      bai.lopHoc || "",
      Number(bai.thoiLuongPhut || 0),
      bai.tronCauHoi === true,
      bai.tronDapAn === true,
      bai.trangThai || "published",
      bai.maTruyCap || "",
      bai.ngayTao || ""
    ])
  ));
}

function thongBaoTienDo(noiDung, laLoi = false) {
  const thongBao = document.getElementById("thongBaoTienDo");
  if (!thongBao) return;
  thongBao.textContent = noiDung;
  thongBao.classList.toggle("error", laLoi);
}

function khoaCacDapAnHocSinh() {
  document.querySelectorAll("#khuVucCauHoi input, #khuVucCauHoi textarea").forEach((input) => {
    input.disabled = true;
  });
}

function xuLyHetGioBaiLam() {
  if (daHetGioBaiLam || daNopBai) return;
  daHetGioBaiLam = true;
  if (cauTrucBaiLamHienTai) {
    cauTrucBaiLamHienTai.expired = true;
    const idx = document.getElementById("chonBaiHoc")?.value;
    if (idx !== undefined && duLieuBaiHoc[idx]) {
      luuCauTrucBaiLam(duLieuBaiHoc[idx], cauTrucBaiLamHienTai);
    }
  }
  khoaCacDapAnHocSinh();
  thongBaoTienDo("Đã hết giờ. Bài làm đã khóa; hệ thống sẽ tự nộp phần đã trả lời khi đủ thông tin cần thiết.");
  nopBai(true);
}

function capNhatDongHoBaiLam() {
  const timer = document.getElementById("quizTimer");
  const value = document.getElementById("quizTimerValue");
  if (!timer || !value || !cauTrucBaiLamHienTai || !cauTrucBaiLamHienTai.durationMinutes) {
    if (timer) timer.hidden = true;
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    return;
  }
  timer.hidden = false;
  const deadline = Number(cauTrucBaiLamHienTai.startedAt)
    + cauTrucBaiLamHienTai.durationMinutes * 60 * 1000;
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  value.textContent = hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  timer.classList.toggle("is-low-time", remaining > 0 && remaining <= 60);
  if (remaining === 0) {
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    xuLyHetGioBaiLam();
  }
}

function batDauDongHoBaiLam() {
  if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
  boDemGioBaiLam = null;
  daHetGioBaiLam = false;
  const timer = document.getElementById("quizTimer");
  if (!timer) return;
  if (!cauTrucBaiLamHienTai || !cauTrucBaiLamHienTai.durationMinutes) {
    timer.hidden = true;
    return;
  }
  if (cauTrucBaiLamHienTai.submitted) {
    timer.hidden = true;
    return;
  }
  capNhatDongHoBaiLam();
  if (!daHetGioBaiLam) boDemGioBaiLam = setInterval(capNhatDongHoBaiLam, 1000);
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

function layCauHoi(baiHoc) {
  try {
    const cauHoi = JSON.parse(baiHoc[3] || "[]");
    if (!Array.isArray(cauHoi)) throw new Error("Danh sách câu hỏi không hợp lệ");
    const duLieuHopLe = cauHoi.every(laCauHoiHopLe);
    if (!duLieuHopLe) throw new Error("Nội dung câu hỏi không hợp lệ");
    return cauHoi;
  } catch (error) {
    console.error("Không đọc được dữ liệu câu hỏi:", error);
    thongBaoTienDo("Không tải được câu hỏi của bài học này. Vui lòng tải lại trang hoặc báo giáo viên.", true);
    return null;
  }
}

function layKhoaTienDo(baiHoc) {
  const khoaBai = baiHoc[6]
    ? `${baiHoc[6]}:${baiHoc[5] || ""}:${baiHoc[0] || baiHoc[1]}`
    : String(baiHoc[0] || baiHoc[1]);
  return `hocTapTienDo:${encodeURIComponent(khoaBai)}`;
}

function layKhoaCauTrucBaiLam(baiHoc) {
  return `${layKhoaTienDo(baiHoc)}:attempt`;
}

function taoHoanVi(soLuong) {
  const indices = Array.from({ length: soLuong }, (_, index) => index);
  for (let index = indices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
  }
  return indices;
}

function laHoanVi(values, length) {
  return Array.isArray(values)
    && values.length === length
    && new Set(values).size === length
    && values.every((value) => Number.isInteger(value) && value >= 0 && value < length);
}

function docHoacTaoCauTrucBaiLam(baiHoc, cauHoi) {
  const thoiLuongPhut = Number(baiHoc[11] || 0);
  const tronCauHoi = baiHoc[12] === true || String(baiHoc[12]).toLowerCase() === "true";
  const tronDapAn = baiHoc[13] === true || String(baiHoc[13]).toLowerCase() === "true";
  if (!Number.isInteger(thoiLuongPhut) || thoiLuongPhut < 0 || thoiLuongPhut > 480) {
    throw new Error("Cấu hình thời lượng của bài học không hợp lệ.");
  }
  const questionCount = cauHoi.length;
  const revision = String(baiHoc[8] || "");
  const storageKey = layKhoaCauTrucBaiLam(baiHoc);
  let state = null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) state = JSON.parse(raw);
  } catch (error) {
    console.error("Không thể đọc lượt làm bài đã lưu:", error);
    thongBaoTienDo("Không đọc được lượt trước; sẽ tạo lượt mới trên thiết bị này.", true);
  }

  const stateMatches = state
    && state.version === 1
    && state.questionCount === questionCount
    && state.revision === revision
    && state.durationMinutes === thoiLuongPhut
    && state.shuffleQuestions === tronCauHoi
    && state.shuffleOptions === tronDapAn
    && Number.isFinite(Number(state.startedAt))
    && laHoanVi(state.questionOrder, questionCount)
    && Array.isArray(state.optionOrders)
    && state.optionOrders.length === questionCount
    && state.optionOrders.every((order, index) => (
      laHoanVi(order, cauHoi[index].type === "essay" || cauHoi[index].type === "trueFalse" ? 0 : 4)
    ));
  if (!stateMatches) {
    state = {
      version: 1,
      questionCount,
      revision,
      durationMinutes: thoiLuongPhut,
      shuffleQuestions: tronCauHoi,
      shuffleOptions: tronDapAn,
      startedAt: Date.now(),
      questionOrder: tronCauHoi ? taoHoanVi(questionCount) : Array.from({ length: questionCount }, (_, index) => index),
      optionOrders: cauHoi.map((item) => (
        tronDapAn && item.type !== "essay" && item.type !== "trueFalse"
          ? taoHoanVi(4)
          : item.type === "essay" || item.type === "trueFalse" ? [] : [0, 1, 2, 3]
      )),
      submitted: false,
      resultToSave: null
    };
    luuCauTrucBaiLam(baiHoc, state);
  }
  return state;
}

function luuCauTrucBaiLam(baiHoc, state) {
  try {
    localStorage.setItem(layKhoaCauTrucBaiLam(baiHoc), JSON.stringify(state));
  } catch (error) {
    console.error("Không thể lưu lượt làm bài:", error);
    thongBaoTienDo("Không thể lưu lượt làm bài trên thiết bị này. Tải lại trang có thể tạo lượt mới.", true);
  }
}

function layDapAnHocSinh(cauHoi, index) {
  if (cauHoi.type === "essay") {
    const essayInput = document.querySelector(`textarea[name="q${index}"]`);
    return essayInput ? essayInput.value : "";
  }
  if (cauHoi.type === "trueFalse") {
    return cauHoi.statements.map((_, statementIndex) => {
      const selected = document.querySelector(`input[name="q${index}_${statementIndex}"]:checked`);
      return selected ? selected.value === "true" : null;
    });
  }
  const selected = document.querySelector(`input[name="q${index}"]:checked`);
  return selected ? Number(selected.value) : null;
}

function daTraLoiCauHoi(cauHoi, dapAn) {
  if (cauHoi.type === "essay") return typeof dapAn === "string" && dapAn.trim().length > 0;
  return cauHoi.type === "trueFalse"
    ? Array.isArray(dapAn) && dapAn.length === 4 && dapAn.every((answer) => answer !== null)
    : dapAn !== null;
}

function dapAnTienDoHopLe(dapAn, cauHoi) {
  if (cauHoi.type === "essay") return typeof dapAn === "string" && dapAn.length <= 10000;
  if (cauHoi.type === "trueFalse") {
    return Array.isArray(dapAn)
      && dapAn.length === 4
      && dapAn.every((answer) => answer === null || typeof answer === "boolean");
  }
  return dapAn === null
    || (Number.isInteger(Number(dapAn)) && Number(dapAn) >= 0 && Number(dapAn) <= 3);
}

function docTienDoBaiHoc(baiHoc, cauHoi) {
  try {
    const duLieu = localStorage.getItem(layKhoaTienDo(baiHoc));
    if (!duLieu) return [];
    const tienDo = JSON.parse(duLieu);
    if (
      !Array.isArray(tienDo)
      || tienDo.length !== cauHoi.length
      || tienDo.some((dapAn, index) => !dapAnTienDoHopLe(dapAn, cauHoi[index]))
    ) {
      throw new Error("Tiến độ đã lưu không hợp lệ");
    }
    return tienDo;
  } catch (error) {
    console.error("Không thể khôi phục tiến độ học:", error);
    thongBaoTienDo("Không thể khôi phục tiến độ đã lưu trên thiết bị này.", true);
    return null;
  }
}

// Theo dõi ô câu hỏi hoặc đáp án đang được chọn
document.addEventListener("focusin", (e) => {
  const editor = e.target.closest(".q-editor, .opt-editor");
  if (editor) {
    oDangChon = editor.id;
  }
});

// Kiểm tra vùng soạn thảo có chữ thực sự hay không
function coNoiDung(html) {
  if (!html) return false;
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return temp.textContent.trim().length > 0;
}

function maHoaHTML(giaTri) {
  return String(giaTri).replace(/[&<>"']/g, (kyTu) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[kyTu]);
}

function renderMathTrong(vung) {
  if (!vung || typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(vung, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false,
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
    });
  } catch (error) {
    console.error("Không thể hiển thị công thức:", error);
  }
}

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

function taoIframeVideo(url) {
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
  }
  return embedUrl
    ? `<div class="media-frame"><iframe src="${maHoaHTML(embedUrl)}" title="Video bài học" loading="lazy" allow="fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
    : "";
}

function chenMediaVaoEditor(editorId, type) {
  const rawUrl = prompt(
    type === "image" ? "Nhập URL HTTPS của ảnh:" : type === "audio"
      ? "Nhập URL HTTPS trực tiếp của tệp âm thanh:"
      : "Nhập URL HTTPS của video (YouTube, Vimeo hoặc tệp video trực tiếp):"
  );
  if (rawUrl === null) return;
  const url = layUrlMediaHttps(rawUrl);
  if (!url) {
    alert("URL media phải hợp lệ và bắt đầu bằng HTTPS.");
    return;
  }

  let html = "";
  if (type === "image") {
    html = `<img src="${maHoaHTML(url.href)}" alt="Ảnh minh họa" loading="lazy">`;
  } else if (type === "audio") {
    html = `<audio controls preload="none" src="${maHoaHTML(url.href)}">Trình duyệt không hỗ trợ phát âm thanh.</audio>`;
  } else {
    html = taoIframeVideo(url)
      || `<video controls preload="none" src="${maHoaHTML(url.href)}">Trình duyệt không hỗ trợ phát video.</video>`;
  }
  chenHtmlTaiConTro(editorId, html);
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
  const loaiCauHoi = document.getElementById("loaiCauHoi").value;
  if (loaiCauHoi === "essay") {
    const rubric = docBaremTuForm();
    if (!laBaremHopLe(rubric)) {
      return alert("Vui lòng nhập tên, mô tả và điểm tối đa hợp lệ cho từng tiêu chí; tổng điểm không vượt quá 100.");
    }
    cauHoiMoi = { type: "essay", q, rubric, points, explanation };
  } else if (loaiCauHoi === "trueFalse") {
    const statements = ["tfA", "tfB", "tfC", "tfD"]
      .map((id) => document.getElementById(id).innerHTML.trim());
    if (statements.some((statement) => !coNoiDung(statement))) {
      return alert("Vui lòng nhập đủ nội dung cho cả 4 ý đúng/sai.");
    }
    const answers = ["tfAnsA", "tfAnsB", "tfAnsC", "tfAnsD"]
      .map((id) => document.getElementById(id).value === "true");
    cauHoiMoi = { type: "trueFalse", q, statements, answers, points, explanation };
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
      explanation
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

  const nhanDapAn = ["A", "B", "C", "D"];
  vungHienThi.innerHTML = danhSachCauHoiTam
    .map((item, idx) => {
      const noiDungDapAn = item.type === "essay"
        ? `<ul>${item.rubric.map((criterion) => (
          `<li>${maHoaHTML(criterion.criterion)} (${criterion.maxPoints} điểm): ${maHoaHTML(criterion.description)}</li>`
        )).join("")}</ul>`
        : item.type === "trueFalse"
        ? `<ol type="a">${item.statements.map((statement, answerIndex) => (
          `<li>${statement} — <strong>${item.answers[answerIndex] ? "Đúng" : "Sai"}</strong></li>`
        )).join("")}</ol>`
        : `<div><strong>Đáp án đúng:</strong> ${nhanDapAn[item.ans]}</div>`;
      const loaiHienThi = item.type === "essay"
        ? "Tự luận"
        : item.type === "trueFalse" ? "Đúng/Sai" : "Trắc nghiệm";
      return `
        <div class="preview-card">
          <div><strong>Câu ${idx + 1} (${loaiHienThi}, tối đa ${layDiemToiDaCauHoi(item)} điểm):</strong> ${item.q}</div>
          ${noiDungDapAn}
        ${item.explanation ? `<div class="question-explanation"><strong>Lời giải:</strong> ${item.explanation}</div>` : ""}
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
      baiCu = timBaiHocChoSua(idBaiHocDangSua);
      if (!baiCu) {
        throw new Error("Không tìm thấy bản gốc đang sửa trong kho của thiết bị này.");
      }
    } else if (!idBaiHocChoLuu) {
      idBaiHocChoLuu = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    }

    const thoiGianHienTai = new Date().toISOString();
    baiMoi = {
      id: baiCu ? baiCu.id : idBaiHocChoLuu,
      giaoVien: baiCu ? baiCu.giaoVien : tenGiaoVienHienTai,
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

// --- QUẢN LÝ & XÓA BÀI HỌC TRÊN ADMIN ---
function loaiBoBaiHocTrungLap(danhSachBai) {
  const daCo = new Set();
  return danhSachBai.filter((bai) => {
    const khoa = String(bai && (bai[0] || bai[1]) ? (bai[0] || bai[1]) : "").trim();
    if (!khoa) return true;
    if (daCo.has(khoa)) return false;
    daCo.add(khoa);
    return true;
  });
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
          row[16] = row[16] || row[7];
          row[7] = "local";
          return row;
        });
      baiHocCucBoKhac = baiHocCucBo
        .filter((row) => String(row[6] || "").trim().toLowerCase() !== tenGiaoVien.toLowerCase())
        .map((row) => {
          row[16] = row[16] || row[7];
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
        bai.ngayTao || ""
      ]);
    }
  } catch (error) {
    console.error("Không thể đọc kho bài của giáo viên:", error);
    loiKhoCuaGiaoVien = error;
  }
  duLieuBaiHocAdmin = baiHocCuaGiaoVien;
  locDanhSachBaiHocAdmin();

  fetch(`${SCRIPT_URL}?action=getLessons`, { cache: "no-store" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (requestId !== lanTaiDanhSachBaiHocAdmin || tenGiaoVien !== tenGiaoVienHienTai) return;
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học chung không hợp lệ");
      const baiHocDungChung = data.slice(1).map((row) => {
        const bai = row.slice();
        bai[5] = bai[5] || "Chưa phân loại";
        bai[6] = bai[6] || "Dữ liệu chung";
        bai[16] = bai[7] || "";
        bai[14] = bai[14] || "published";
        bai[15] = bai[15] || "";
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

function suaBaiHoc(idBai) {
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
    ngayTao: String(row[16] || row[7] || new Date().toISOString()),
    lopHoc: String(row[10] || ""),
    thoiLuongPhut: Number(row[11] || 0),
    tronCauHoi: row[12] === true || String(row[12]).toLowerCase() === "true",
    tronDapAn: row[13] === true || String(row[13]).toLowerCase() === "true",
    trangThai: String(row[14] || "published").trim().toLowerCase() === "hidden" ? "hidden" : "published",
    maTruyCap: String(row[15] || "").trim()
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
    card.className = "preview-card admin-lesson-row";
    const details = document.createElement("div");
    details.className = "admin-lesson-details";

    const gradeTag = document.createElement("span");
    gradeTag.className = "grade-tag";
    gradeTag.textContent = row[10] ? `Lớp ${row[10]}` : "Chưa phân lớp";
    const subjectTag = document.createElement("span");
    subjectTag.className = "subject-tag";
    subjectTag.textContent = row[5] || "Chưa phân loại";
    const title = document.createElement("strong");
    title.textContent = tenBai;
    const meta = document.createElement("div");
    meta.className = "admin-question-count";
    meta.textContent = [
      row[4] || "Chủ đề chung",
      row[10] ? `Lớp ${row[10]}` : "Chưa phân lớp",
      soCau,
      row[6] || "",
      String(row[14] || "").trim().toLowerCase() === "hidden" ? "Đang ẩn" : "",
      String(row[15] || "").trim() ? "Có mã truy cập" : "",
      row[7] === "shared"
        ? "Bài dùng chung cũ"
        : row[7] === "local-other"
          ? `Kho cục bộ của ${row[8] || row[6] || "giáo viên khác"}`
          : ""
    ].filter(Boolean).join(" · ");

    details.append(gradeTag, subjectTag, title, meta);
    const actions = document.createElement("div");
    actions.className = "preview-actions";
    if (
      (row[7] || "local") === "local"
      || row[7] === "owned"
      || (row[7] === "shared" && taiKhoanDangNhap && taiKhoanDangNhap.role === "admin")
    ) {
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "btn-edit";
      editButton.textContent = "Sửa bài";
      editButton.addEventListener("click", () => suaBaiHoc(idBai));
      actions.appendChild(editButton);
    }
    if ((row[7] || "local") !== "local-other") {
      const cloneButton = document.createElement("button");
      cloneButton.type = "button";
      cloneButton.className = "btn-secondary";
      cloneButton.textContent = "Nhân bản";
      cloneButton.addEventListener("click", () => nhanBanBaiHoc(idBai));
      actions.appendChild(cloneButton);
    }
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

function layLopTuDongKetQua(row, lopIndex = 2) {
  if (Array.isArray(row)) return String(row[lopIndex] || "").trim();
  if (!row || typeof row !== "object") return "";
  const key = Object.keys(row).find((name) => (
    ["lop", "class", "studentclass"].includes(chuanHoaTimKiem(name).replace(/[\s_-]/g, ""))
  ));
  return key ? String(row[key] || "").trim() : "";
}

function tachDuLieuKetQua(data) {
  if (!Array.isArray(data)) throw new Error("Dữ liệu kết quả không hợp lệ");
  const dongTieuDe = Array.isArray(data[0]) ? data[0] : null;
  const lopIndex = dongTieuDe
    ? dongTieuDe.findIndex((cell) => chuanHoaTimKiem(cell) === "lop")
    : 2;
  const coTieuDe = lopIndex >= 0;
  return {
    rows: coTieuDe ? data.slice(1) : data,
    lopIndex: coTieuDe ? lopIndex : 2
  };
}

async function taiDanhSachLopKetQua() {
  const select = document.getElementById("locLopKetQua");
  const status = document.getElementById("trangThaiLopKetQua");
  if (!select) return;

  select.disabled = true;
  try {
    const result = await postAuthenticatedApi("getResults");
    const { rows, lopIndex } = tachDuLieuKetQua(result.data);
    const lopHienTai = select.value;
    const danhSachLop = [...new Set(
      rows.map((row) => layLopTuDongKetQua(row, lopIndex)).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "vi", { numeric: true, sensitivity: "base" }));

    select.replaceChildren(new Option("-- Tất cả lớp --", ""));
    danhSachLop.forEach((lop) => select.add(new Option(lop, lop)));
    if (danhSachLop.includes(lopHienTai)) select.value = lopHienTai;
    if (status) {
      status.classList.remove("error");
      status.textContent = danhSachLop.length
        ? `Đã tải danh sách ${danhSachLop.length} lớp có kết quả.`
        : "Chưa có kết quả học tập để tải.";
    }
  } catch (error) {
    console.error("Không thể tải danh sách lớp kết quả:", error);
    if (status) {
      status.textContent = `Không thể tải danh sách lớp: ${error.message}`;
      status.classList.add("error");
    }
  } finally {
    select.disabled = false;
  }
}

async function xuatExcel() {
  try {
    const result = await postAuthenticatedApi("getResults");
    const data = result.data;
    if (typeof XLSX === "undefined") throw new Error("Thư viện xuất Excel chưa tải");
    const { rows, lopIndex } = tachDuLieuKetQua(data);
    const selectLop = document.getElementById("locLopKetQua");
    const lopDangChon = selectLop ? selectLop.value.trim() : "";
    const ketQua = lopDangChon
      ? rows.filter((row) => layLopTuDongKetQua(row, lopIndex).toLocaleLowerCase() === lopDangChon.toLocaleLowerCase())
      : rows;
    if (ketQua.length === 0) {
      alert(lopDangChon
        ? `Không có kết quả học tập của lớp ${lopDangChon} để xuất.`
        : "Chưa có kết quả học tập để xuất.");
      return;
    }

    const ws = Array.isArray(ketQua[0])
      ? XLSX.utils.aoa_to_sheet(data.slice(0, data.length - rows.length).concat(ketQua))
      : ketQua[0] && typeof ketQua[0] === "object"
        ? XLSX.utils.json_to_sheet(ketQua)
        : null;
    if (!ws) throw new Error("Định dạng dữ liệu kết quả không hợp lệ");
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "KetQuaHocSinh");
    const tenFileLop = lopDangChon
      ? `_Lop_${lopDangChon.replace(/[^a-zA-Z0-9_-]+/g, "_")}`
      : "";
    XLSX.writeFile(wb, `KetQua_TracNghiem${tenFileLop}.xlsx`);
  } catch (error) {
    console.error("Không thể xuất kết quả:", error);
    alert(`Không thể tải kết quả: ${error.message}`);
  }
}

// --- PHẦN HỌC SINH ---
function taiDanhSachBaiHoc() {
  let baiHocDiaPhuong = [];
  let loiKhoDiaPhuong = null;
  try {
    baiHocDiaPhuong = layTatCaBaiHocDiaPhuong();
  } catch (error) {
    console.error("Không thể đọc bài học lưu trên trình duyệt:", error);
    loiKhoDiaPhuong = error;
  }

  fetch(`${SCRIPT_URL}?action=getLessons`, { cache: "no-store" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
      duLieuBaiHoc = loaiBoBaiHocTrungLap(data.slice(1)).filter(
        (row) => String(row[14] || "published").trim().toLowerCase() !== "hidden"
      );
      capNhatBoLocBaiHoc();
      locBaiHocTheoChuDe();
      chonBaiHocTuUrl();
      if (loiKhoDiaPhuong) {
        const trangThai = document.getElementById("trangThaiBaiHoc");
        if (trangThai) {
          trangThai.textContent = "Kho chung đã tải; kho bài cục bộ trên thiết bị này không đọc được.";
          trangThai.classList.add("error");
        }
      } else if (baiHocDiaPhuong.length > 0) {
        const trangThai = document.getElementById("trangThaiBaiHoc");
        if (trangThai && !new URLSearchParams(window.location.search).has("bai")) {
          trangThai.textContent = `Đang hiển thị dữ liệu chung. Có ${baiHocDiaPhuong.length} bài khác chỉ lưu trên thiết bị này và chưa được chia sẻ.`;
          trangThai.classList.add("error");
        }
      }
    })
    .catch((error) => {
      console.error("Không tải được danh sách bài học:", error);
      duLieuBaiHoc = baiHocDiaPhuong.filter(
        (row) => String(row[14] || "published").trim().toLowerCase() !== "hidden"
      );
      capNhatBoLocBaiHoc();
      locBaiHocTheoChuDe();
      chonBaiHocTuUrl();
      const trangThai = document.getElementById("trangThaiBaiHoc");
      if (trangThai) {
        trangThai.textContent = loiKhoDiaPhuong
          ? "Không tải được bài học chung hoặc kho bài cục bộ."
          : `Không tải được bài học chung; đang hiển thị ${baiHocDiaPhuong.length} bài lưu trên trình duyệt này.`;
        trangThai.classList.add("error");
      }
    });
}

function chonBaiHocTuUrl() {
  const khoaBai = new URLSearchParams(window.location.search).get("bai");
  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (!khoaBai) {
    if (document.body.dataset.page === "quiz" && trangThai) {
      trangThai.classList.remove("error");
      trangThai.textContent = "Hãy chọn một bài học ở trang ôn tập để bắt đầu làm bài.";
    }
    return;
  }

  const index = duLieuBaiHoc.findIndex((bai) => String(bai[0] || bai[1]) === khoaBai);
  if (index < 0) {
    if (trangThai) {
      trangThai.textContent = "Không tìm thấy bài học. Hãy quay lại trang ôn tập và chọn lại bài.";
      trangThai.classList.add("error");
    }
    return;
  }

  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;
  selectBai.value = String(index);
  if (selectBai.value !== String(index)) {
    if (trangThai) {
      trangThai.textContent = "Không thể mở bài học đã chọn. Hãy quay lại trang ôn tập và chọn lại bài.";
      trangThai.classList.add("error");
    }
    return;
  }

  hienThiBaiHoc();
  if (trangThai && document.body.dataset.page === "quiz") {
    trangThai.classList.remove("error");
    trangThai.textContent = `Đang làm bài: ${duLieuBaiHoc[index][1] || "Bài học"}`;
  }
}

function capNhatBoLocBaiHoc() {
  const selectMon = document.getElementById("chonMonHoc");
  const selectChuDe = document.getElementById("chonChuDe");
  const monHoc = [...new Set(duLieuBaiHoc.map((row) => (row[5] || "Chưa phân loại").trim()))];
  const chuDe = [...new Set(duLieuBaiHoc.map((row) => (row[4] || "Chủ đề chung").trim()))];

  [
    { select: selectMon, placeholder: "-- Tất cả môn học --", values: monHoc },
    { select: selectChuDe, placeholder: "-- Tất cả chủ đề --", values: chuDe }
  ].forEach(({ select, placeholder, values }) => {
    if (!select) return;
    select.innerHTML = "";
    const optionTatCa = document.createElement("option");
    optionTatCa.value = "";
    optionTatCa.textContent = placeholder;
    select.appendChild(optionTatCa);
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  });
}

function locBaiHocTheoChuDe() {
  const lopDangChon = document.getElementById("chonLopHoc")?.value || "";
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const chuDeDangChon = document.getElementById("chonChuDe")?.value || "";
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;

  const tuKhoa = chuanHoaTimKiem(document.getElementById("timKiemBaiHoc")?.value);
  const baiDangChon = selectBai.value;
  const baiPhuHop = [];
  duLieuBaiHoc.forEach((row, index) => {
    const chuDeCuaBai = (row[4] || "Chủ đề chung").trim();
    const monHocCuaBai = (row[5] || "Chưa phân loại").trim();
    const lopCuaBai = String(row[10] || "").trim();
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${chuDeCuaBai} ${monHocCuaBai} ${row[6] || ""} ${lopCuaBai ? `Lớp ${lopCuaBai}` : ""}`);
    if (
      (!lopDangChon || lopCuaBai === lopDangChon)
      && (!monDangChon || monHocCuaBai === monDangChon)
      && (!chuDeDangChon || chuDeCuaBai === chuDeDangChon)
      && thongTin.includes(tuKhoa)
    ) {
      baiPhuHop.push({ row, index });
    }
  });

  selectBai.innerHTML = "";
  const chonBai = document.createElement("option");
  chonBai.value = "";
  chonBai.textContent = "-- Chọn bài học --";
  selectBai.appendChild(chonBai);
  baiPhuHop.forEach(({ row, index }) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = row[1] || "Bài học chưa có tiêu đề";
    selectBai.appendChild(option);
  });

  const giuBaiDangChon = baiPhuHop.some(({ index }) => String(index) === baiDangChon);
  if (giuBaiDangChon) selectBai.value = baiDangChon;

  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = baiPhuHop.length === 0
      ? duLieuBaiHoc.length === 0 ? "Kho dùng chung hiện chưa có bài học." : "Không tìm thấy bài học phù hợp."
      : `Tìm thấy ${baiPhuHop.length} bài học.`;
  }

  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung && !giuBaiDangChon) noiDung.style.display = "none";
  capNhatTienDo();
}

function luuTienDoBaiHoc(baiHoc, cauHoi) {
  const dapAn = cauHoi.map((item, index) => layDapAnHocSinh(item, index));

  try {
    localStorage.setItem(layKhoaTienDo(baiHoc), JSON.stringify(dapAn));
    const coDapAn = dapAn.some((dapAnDaChon) => (
      Array.isArray(dapAnDaChon)
        ? dapAnDaChon.some((answer) => answer !== null)
        : typeof dapAnDaChon === "string"
          ? dapAnDaChon.trim().length > 0
        : dapAnDaChon !== null
    ));
    if (coDapAn) {
      thongBaoTienDo("Đáp án được tự lưu trên thiết bị này.");
    }
  } catch (error) {
    console.error("Không thể lưu tiến độ học:", error);
    thongBaoTienDo("Không thể lưu tiến độ trên thiết bị này.", true);
  }
}

function capNhatTienDo(luuTienDo = true) {
  const thanhThongKe = document.getElementById("thanhThongKe");
  const soCauDaLamEl = document.getElementById("soCauDaLam");
  const thanhTienDoBai = document.getElementById("thanhTienDoBai");
  const vungTienDoBai = document.getElementById("vungTienDoBai");
  const idx = document.getElementById("chonBaiHoc")?.value;

  if (!thanhThongKe || !soCauDaLamEl || !thanhTienDoBai || !vungTienDoBai || idx === "" || !duLieuBaiHoc[idx]) {
    if (thanhThongKe) thanhThongKe.style.display = "none";
    return;
  }

  const baiHoc = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(baiHoc);
  if (!cauHoi) {
    thanhThongKe.style.display = "none";
    return;
  }

  let daLam = 0;

  cauHoi.forEach((item, i) => {
    const dapAn = layDapAnHocSinh(item, i);
    if (daTraLoiCauHoi(item, dapAn)) daLam++;
    const cauHoiEl = document.querySelector(`.question-item[data-question-index="${i}"]`);
    if (cauHoiEl) {
      cauHoiEl.querySelectorAll('input[type="radio"]').forEach((radio) => {
        const lbl = radio.closest(".option-label");
        if (lbl) lbl.classList.toggle("selected", radio.checked);
      });
    }
  });

  thanhThongKe.style.display = "flex";
  soCauDaLamEl.innerText = `${daLam}/${cauHoi.length}`;
  thanhTienDoBai.setAttribute("aria-valuemax", String(cauHoi.length));
  thanhTienDoBai.setAttribute("aria-valuenow", String(daLam));
  vungTienDoBai.style.width = `${cauHoi.length ? (daLam / cauHoi.length) * 100 : 0}%`;
  if (luuTienDo) luuTienDoBaiHoc(baiHoc, cauHoi);
}

function hienThiBaiHoc() {
  if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
  boDemGioBaiLam = null;
  cauTrucBaiLamHienTai = null;
  daHetGioBaiLam = false;
  daNopBai = false;
  ketQuaChoLuu = null;
  const laTrangLamBai = document.body.dataset.page === "quiz";
  const idx = document.getElementById("chonBaiHoc").value;
  const ketQuaBox = document.getElementById("ketQuaThi");
  if (ketQuaBox) {
    ketQuaBox.style.display = "none";
    document.getElementById("ketQuaThongTin").textContent = "";
    document.getElementById("ketQuaDiem").textContent = "";
    document.getElementById("ketQuaSoCau").textContent = "";
    document.getElementById("ketQuaTuLuan").replaceChildren();
  }

  if (idx === "") {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    const timer = document.getElementById("quizTimer");
    if (timer) timer.hidden = true;
    if (laTrangLamBai) capNhatTienDo();
    return;
  }

  const bai = duLieuBaiHoc[idx];
  if (!bai) {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    return;
  }

  const cauHoi = layCauHoi(bai);
  if (!cauHoi || cauHoi.length === 0) {
    document.getElementById("noiDungBaiHoc").style.display = "none";
    const khuVuc = document.getElementById("khuVucCauHoi");
    if (khuVuc) khuVuc.innerHTML = "";
    return;
  }

  document.getElementById("noiDungBaiHoc").style.display = "block";
  document.getElementById("hienThiMonHocTag").textContent = bai[5] || "Chưa phân loại";
  if (document.getElementById("hienThiLopHocTag")) {
    document.getElementById("hienThiLopHocTag").textContent = bai[10] ? `Lớp ${bai[10]}` : "Chưa phân lớp";
  }
  document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
  document.getElementById("hienThiTieuDe").innerText = bai[1];
  document.getElementById("hienThiGiaoVien").textContent = bai[6] ? `Giáo viên: ${bai[6]}` : "";
  if (!laTrangLamBai) {
    document.getElementById("hienThiTomTat").innerHTML = bai[2];
    renderMathTrong(document.getElementById("hienThiTomTat"));
    document.getElementById("btnLamBai").href = `lam-bai.html?bai=${encodeURIComponent(String(bai[0] || bai[1]))}`;
    return;
  }

  const maTruyCap = String(bai[15] || "").trim();
  const khoaMoKhoa = `hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`;
  let daMoKhoa = !maTruyCap;
  if (maTruyCap) {
    try {
      daMoKhoa = sessionStorage.getItem(khoaMoKhoa) === maTruyCap;
    } catch (_) {
      daMoKhoa = false;
    }
  }
  const hopPin = document.getElementById("hopMaTruyCap");
  const khuVucLamBai = document.getElementById("khuVucNoiDungLamBai");
  if (hopPin && khuVucLamBai) {
    hopPin.hidden = daMoKhoa;
    khuVucLamBai.hidden = !daMoKhoa;
    if (!daMoKhoa) {
      const inp = document.getElementById("nhapMaTruyCap");
      const msg = document.getElementById("trangThaiMaTruyCap");
      if (inp) inp.value = "";
      if (msg) msg.textContent = "";
      return;
    }
  }

  try {
    cauTrucBaiLamHienTai = docHoacTaoCauTrucBaiLam(bai, cauHoi);
  } catch (error) {
    console.error("Không thể khởi tạo lượt làm bài:", error);
    thongBaoTienDo(error.message, true);
    document.getElementById("noiDungBaiHoc").style.display = "none";
    return;
  }
  const tienDo = docTienDoBaiHoc(bai, cauHoi);
  const dapAnLuu = tienDo || [];
  const khuVuc = document.getElementById("khuVucCauHoi");
  const nhanDapAn = ["A", "B", "C", "D"];
  const nhanY = ["a", "b", "c", "d"];
  khuVuc.innerHTML = "";

  cauTrucBaiLamHienTai.questionOrder.forEach((originalIndex, displayIndex) => {
    const item = cauHoi[originalIndex];
    const optionOrder = cauTrucBaiLamHienTai.optionOrders[originalIndex];
    let html = `<div class="question-item" data-question-index="${originalIndex}"><div class="q-title" id="tieuDeCauHoi${originalIndex}"><span class="q-badge">Câu ${displayIndex + 1}</span> ${item.q}</div>`;
    if (item.type === "essay") {
      html += `
        <div class="essay-question">
          <label for="essayAnswer${originalIndex}">Câu trả lời:</label>
          <textarea id="essayAnswer${originalIndex}" name="q${originalIndex}" class="essay-answer" rows="7" maxlength="10000" oninput="capNhatTienDo()" placeholder="Nhập câu trả lời của bạn (tối đa 10.000 ký tự)"></textarea>
        </div>
      `;
    } else if (item.type === "trueFalse") {
      html += '<div class="tf-question">';
      item.statements.forEach((statement, j) => {
        const answerSaved = Array.isArray(dapAnLuu[originalIndex]) ? dapAnLuu[originalIndex][j] : null;
        html += `
          <div class="tf-statement" role="group" aria-label="Ý ${nhanY[j]}">
            <div class="tf-statement-text"><strong>${nhanY[j]}.</strong> ${statement}</div>
            <div class="tf-choice-row">
              <label class="option-label tf-choice">
                <input type="radio" name="q${originalIndex}_${j}" value="true" ${answerSaved === true ? "checked" : ""} onchange="capNhatTienDo()">
                <span>Đúng</span>
              </label>
              <label class="option-label tf-choice">
                <input type="radio" name="q${originalIndex}_${j}" value="false" ${answerSaved === false ? "checked" : ""} onchange="capNhatTienDo()">
                <span>Sai</span>
              </label>
            </div>
            <div class="question-feedback" id="phanHoiCau${originalIndex}_${j}" aria-live="polite"></div>
          </div>
        `;
      });
      html += "</div>";
    } else {
      html += '<div class="question-group" role="group">';
      optionOrder.forEach((originalOptionIndex, displayOptionIndex) => {
        const opt = item.opts[originalOptionIndex];
        html += `
          <label class="option-label">
            <input type="radio" name="q${originalIndex}" value="${originalOptionIndex}" ${dapAnLuu[originalIndex] !== null && Number(dapAnLuu[originalIndex]) === originalOptionIndex ? "checked" : ""} onchange="capNhatTienDo()">
            <span><strong>${nhanDapAn[displayOptionIndex]}.</strong> ${opt}</span>
          </label>
        `;
      });
      html += `
        </div>
        <div class="question-feedback" id="phanHoiCau${originalIndex}" aria-live="polite"></div>
      `;
    }
    html += item.explanation
      ? `<div class="question-explanation" hidden><strong>Lời giải chi tiết:</strong> ${item.explanation}</div>`
      : "";
    html += "</div>";
    khuVuc.innerHTML += html;
  });

  cauHoi.forEach((item, originalIndex) => {
    if (item.type !== "essay") return;
    const essayInput = document.getElementById(`essayAnswer${originalIndex}`);
    essayInput.value = typeof dapAnLuu[originalIndex] === "string" ? dapAnLuu[originalIndex] : "";
  });
  renderMathTrong(khuVuc);
  const coCauTuLuan = cauHoi.some((item) => item.type === "essay");
  const khuVucDongYAI = document.getElementById("aiEssayConsent");
  khuVucDongYAI.hidden = !coCauTuLuan;
  document.getElementById("dongYChamAI").checked = false;
  const maBai = encodeURIComponent(String(bai[0] || bai[1]));
  document.getElementById("linkOnTap").href = `index.html?bai=${maBai}`;
  document.getElementById("trangThaiChamAI").textContent = ESSAY_API_URL
    ? ""
    : "Chưa cấu hình backend chấm AI; bài có câu tự luận chưa thể nộp.";

  if (tienDo) {
    thongBaoTienDo(tienDo.some((dapAn) => (
      Array.isArray(dapAn)
        ? dapAn.some((answer) => answer !== null)
        : typeof dapAn === "string"
          ? dapAn.trim().length > 0
        : dapAn !== null && dapAn !== undefined
    ))
      ? "Đã khôi phục tiến độ trên thiết bị này."
      : "");
  }
  if (cauTrucBaiLamHienTai.submitted) {
    const savedResult = cauTrucBaiLamHienTai.result;
    daNopBai = true;
    ketQuaChoLuu = cauTrucBaiLamHienTai.resultToSave || null;
    khoaCacDapAnHocSinh();
    khuVuc.querySelectorAll(".question-explanation").forEach((explanation) => {
      explanation.hidden = false;
    });
    if (savedResult) {
      document.getElementById("hoTenHS").value = savedResult.hoTen;
      document.getElementById("lopHS").value = savedResult.lop;
      document.getElementById("ketQuaThongTin").textContent =
        `Hoàn thành bài làm cho ${savedResult.hoTen} (Lớp ${savedResult.lop})`;
      document.getElementById("ketQuaDiem").textContent = `Điểm số: ${savedResult.diemSo} / 10`;
      document.getElementById("ketQuaSoCau").textContent = savedResult.tomTatDiem || "";
      document.getElementById("ketQuaThi").style.display = "block";
    }
    const nutNopBai = document.querySelector(".quiz-actions .btn-primary");
    if (nutNopBai) {
      nutNopBai.disabled = !ketQuaChoLuu;
      nutNopBai.textContent = ketQuaChoLuu ? "Thử lưu kết quả lại" : "Đã nộp bài";
    }
    thongBaoTienDo(ketQuaChoLuu
      ? "Lượt này đã chấm xong nhưng chưa lưu được kết quả. Hãy thử lưu lại."
      : "Lượt này đã được nộp. Chọn “Chọn lại đáp án” nếu muốn bắt đầu lượt mới.");
  }
  capNhatTienDo();
  batDauDongHoBaiLam();
}

function lamLaiBai() {
  if (!document.getElementById("khuVucCauHoi")) return;
  if (ketQuaChoLuu && !confirm("Kết quả đã chấm nhưng chưa lưu. Bạn có muốn bỏ kết quả này và làm lại không?")) {
    return;
  }
  const idx = document.getElementById("chonBaiHoc").value;
  const baiHoc = duLieuBaiHoc[idx];
  try {
    if (baiHoc) {
      localStorage.removeItem(layKhoaTienDo(baiHoc));
      localStorage.removeItem(layKhoaCauTrucBaiLam(baiHoc));
    }
  } catch (error) {
    console.error("Không thể xóa lượt làm bài đã lưu:", error);
    thongBaoTienDo("Không thể xóa tiến độ trên thiết bị này; lượt hiện tại chưa được đặt lại.", true);
    return;
  }
  hienThiBaiHoc();
  thongBaoTienDo("Đã bắt đầu lượt làm bài mới.");
}

function taoChiTietChamTuLuan(data, cauHoiTuLuan) {
  if (!data || data.success !== true || !Array.isArray(data.results) || data.results.length !== cauHoiTuLuan.length) {
    throw new Error(data && typeof data.error === "string" ? data.error : "Phản hồi chấm tự luận không hợp lệ");
  }
  return cauHoiTuLuan.map(({ index, question }) => {
    const result = data.results.find((item) => Number(item.questionIndex) === index);
    if (!result || !Array.isArray(result.criteria) || result.criteria.length !== question.rubric.length) {
      throw new Error("Thiếu kết quả chấm cho một tiêu chí trong barem");
    }
    let score = 0;
    const criteria = question.rubric.map((criterion, criterionIndex) => {
      const graded = result.criteria.find((item) => Number(item.criterionIndex) === criterionIndex);
      const maxPoints = Number(criterion.maxPoints);
      const points = graded && Number(graded.score);
      if (
        !graded
        || !Number.isFinite(points)
        || points < 0
        || points > maxPoints
        || typeof graded.feedback !== "string"
      ) {
        throw new Error("Điểm AI trả về nằm ngoài barem hoặc thiếu nhận xét");
      }
      score += points;
      return {
        criterion: criterion.criterion,
        score: points,
        maxPoints,
        feedback: graded.feedback
      };
    });
    const maxPoints = question.rubric.reduce((sum, criterion) => sum + Number(criterion.maxPoints), 0);
    const questionPoints = layDiemToiDaCauHoi(question);
    if (
      !Number.isFinite(Number(result.score))
      || Math.abs(Number(result.score) - score) > 0.01
      || !Number.isFinite(Number(result.maxPoints))
      || Math.abs(Number(result.maxPoints) - maxPoints) > 0.01
    ) {
      throw new Error("Tổng điểm AI trả về không khớp điểm từng tiêu chí");
    }
    return {
      questionIndex: index,
      question: question.q,
      score,
      maxPoints,
      questionPoints,
      weightedScore: score / maxPoints * questionPoints,
      criteria,
      feedback: typeof result.feedback === "string" ? result.feedback : ""
    };
  });
}

function hienThiKetQuaTuLuan(ketQua, questionOrder) {
  const vungKetQua = document.getElementById("ketQuaTuLuan");
  vungKetQua.replaceChildren();
  const displayIndexByOriginal = new Map(
    questionOrder.map((originalIndex, displayIndex) => [originalIndex, displayIndex])
  );
  ketQua.forEach((item) => {
    const section = document.createElement("section");
    section.className = "essay-result";
    const heading = document.createElement("h4");
    const questionPoints = item.questionPoints.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
    const displayIndex = displayIndexByOriginal.get(item.questionIndex);
    heading.textContent = `Câu ${(displayIndex === undefined ? item.questionIndex : displayIndex) + 1} — ${item.weightedScore.toFixed(2)} / ${questionPoints} điểm`;
    section.appendChild(heading);
    const list = document.createElement("ul");
    item.criteria.forEach((criterion) => {
      const row = document.createElement("li");
      row.textContent = `${criterion.criterion}: ${criterion.score} / ${criterion.maxPoints} — ${criterion.feedback}`;
      list.appendChild(row);
    });
    section.appendChild(list);
    if (item.feedback) {
      const feedback = document.createElement("p");
      feedback.textContent = item.feedback;
      section.appendChild(feedback);
    }
    vungKetQua.appendChild(section);
  });
}

async function luuKetQuaLamBai(ketQua) {
  const response = await fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({ action: "submitQuiz", ...ketQua })
  });
  const saveResult = (await response.text()).trim();
  if (!response.ok || saveResult !== "Saved") {
    throw new Error(saveResult.replace(/^Error:\s*/, "") || `HTTP ${response.status}`);
  }
}

async function nopBai(tuDong = daHetGioBaiLam) {
  if (dangNopBai || (daNopBai && !ketQuaChoLuu)) return;
  if (ketQuaChoLuu) {
    const nutNopBai = document.querySelector(".quiz-actions .btn-primary");
    dangNopBai = true;
    if (nutNopBai) {
      nutNopBai.disabled = true;
      nutNopBai.textContent = "Đang lưu lại kết quả...";
    }
    thongBaoTienDo("Đang thử lưu lại kết quả đã chấm...");
    try {
      await luuKetQuaLamBai(ketQuaChoLuu);
      ketQuaChoLuu = null;
      if (cauTrucBaiLamHienTai) {
        cauTrucBaiLamHienTai.resultToSave = null;
        const idx = document.getElementById("chonBaiHoc")?.value;
        if (idx !== undefined && duLieuBaiHoc[idx]) {
          luuCauTrucBaiLam(duLieuBaiHoc[idx], cauTrucBaiLamHienTai);
        }
      }
      thongBaoTienDo("Kết quả đã được lưu lên hệ thống.");
    } catch (error) {
      console.error("Không thể lưu lại kết quả bài làm:", error);
      thongBaoTienDo(`Kết quả đã chấm nhưng chưa lưu được. Hãy thử lại: ${error.message}`, true);
    } finally {
      dangNopBai = false;
      if (nutNopBai) {
        nutNopBai.disabled = !ketQuaChoLuu;
        nutNopBai.textContent = ketQuaChoLuu ? "Thử lưu kết quả lại" : "Đã nộp bài";
      }
    }
    return;
  }

  const oHoTen = document.getElementById("hoTenHS");
  const oLop = document.getElementById("lopHS");
  const hoTen = oHoTen.value.trim();
  const lop = oLop.value.trim();
  const idx = document.getElementById("chonBaiHoc").value;
  if (!hoTen) {
    if (tuDong) {
      thongBaoTienDo("Đã hết giờ. Hãy nhập họ tên để hệ thống tự nộp phần đã làm.", true);
      return;
    }
    alert("Vui lòng nhập Họ tên!");
    oHoTen.focus();
    return;
  }
  if (!lop) {
    if (tuDong) {
      thongBaoTienDo("Đã hết giờ. Hãy nhập lớp để hệ thống tự nộp phần đã làm.", true);
      return;
    }
    alert("Vui lòng nhập Lớp!");
    oLop.focus();
    return;
  }
  if (idx === "" || !duLieuBaiHoc[idx]) {
    alert("Vui lòng chọn bài học trước khi nộp bài.");
    document.getElementById("chonBaiHoc").focus();
    return;
  }

  const bai = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(bai);
  if (!cauHoi || cauHoi.length === 0) {
    alert("Bài học chưa có câu hỏi để nộp.");
    return;
  }

  const dapAnDaChon = cauHoi.map((item, i) => layDapAnHocSinh(item, i));
  const cauChuaTraLoi = dapAnDaChon.findIndex((dapAn, i) => !daTraLoiCauHoi(cauHoi[i], dapAn));
  if (!tuDong && cauChuaTraLoi >= 0) {
    const soCauChuaTraLoi = dapAnDaChon.filter((dapAn, i) => !daTraLoiCauHoi(cauHoi[i], dapAn)).length;
    alert(`Vui lòng trả lời đủ câu hỏi. Bạn còn ${soCauChuaTraLoi} câu chưa hoàn thành.`);
    const cauHoiChuaTraLoi = cauHoi[cauChuaTraLoi];
    const dapAnChuaTraLoi = dapAnDaChon[cauChuaTraLoi];
    const oCanTraLoi = cauHoiChuaTraLoi.type === "trueFalse"
      ? dapAnChuaTraLoi.findIndex((answer) => answer === null)
      : -1;
    const selector = cauHoiChuaTraLoi.type === "trueFalse"
      ? `input[name="q${cauChuaTraLoi}_${oCanTraLoi}"]`
      : cauHoiChuaTraLoi.type === "essay"
        ? `textarea[name="q${cauChuaTraLoi}"]`
        : `input[name="q${cauChuaTraLoi}"]`;
    document.querySelector(selector).focus();
    return;
  }

  const cauHoiTuLuan = cauHoi
    .map((question, index) => ({ question, index }))
    .filter(({ question, index }) => (
      question.type === "essay"
      && typeof dapAnDaChon[index] === "string"
      && dapAnDaChon[index].trim().length > 0
    ));
  if (cauHoiTuLuan.length > 0) {
    if (!ESSAY_API_URL) {
      thongBaoTienDo("Backend chấm tự luận chưa được cấu hình.", true);
      return;
    }
    const dongYChamAI = document.getElementById("dongYChamAI");
    if (!dongYChamAI.checked) {
      if (tuDong) {
        thongBaoTienDo("Đã hết giờ. Hãy xác nhận đồng ý chấm AI để gửi các câu tự luận đã trả lời.", true);
        dongYChamAI.focus();
        return;
      }
      alert("Bạn cần đồng ý gửi bài tự luận đến AI để tiếp tục nộp bài.");
      dongYChamAI.focus();
      return;
    }
  }

  const nutNopBai = document.querySelector(".quiz-actions .btn-primary");
  dangNopBai = true;
  if (nutNopBai) {
    nutNopBai.disabled = true;
    nutNopBai.textContent = cauHoiTuLuan.length ? "Đang chấm bài..." : "Đang lưu kết quả...";
  }
  thongBaoTienDo(cauHoiTuLuan.length ? "AI đang chấm theo barem; vui lòng chờ." : "");

  try {
    let diemDat = 0;
    let soYDung = 0;
    let tongSoY = 0;
    cauHoi.forEach((item, i) => {
      const cauHoiEl = document.querySelector(`.question-item[data-question-index="${i}"]`);
      if (item.type === "essay") {
        const explanation = cauHoiEl.querySelector(".question-explanation");
        if (explanation) explanation.hidden = false;
        return;
      }
      if (item.type === "trueFalse") {
        const diemMoiY = layDiemToiDaCauHoi(item) / item.answers.length;
        item.answers.forEach((dapAnDung, statementIndex) => {
          const dungY = dapAnDaChon[i][statementIndex] === dapAnDung;
          if (dungY) {
            diemDat += diemMoiY;
            soYDung++;
          }
          tongSoY++;
          cauHoiEl.querySelectorAll(`input[name="q${i}_${statementIndex}"]`).forEach((radio) => {
            const label = radio.closest(".option-label");
            if (radio.value === String(dapAnDung)) label.classList.add("answer-correct");
            if (radio.checked && !dungY) label.classList.add("answer-incorrect");
          });
          const phanHoi = cauHoiEl.querySelector(`#phanHoiCau${i}_${statementIndex}`);
          phanHoi.textContent = dungY
            ? "Chính xác!"
            : `Chưa chính xác. Đáp án đúng: ${dapAnDung ? "Đúng" : "Sai"}.`;
          phanHoi.classList.toggle("incorrect", !dungY);
        });
        const explanation = cauHoiEl.querySelector(".question-explanation");
        if (explanation) explanation.hidden = false;
        return;
      }

      const dapAnDung = Number(item.ans);
      const dungCauNay = dapAnDaChon[i] === dapAnDung;
      if (dungCauNay) {
        diemDat += layDiemToiDaCauHoi(item);
        soYDung++;
      }
      tongSoY++;
      cauHoiEl.querySelectorAll(".option-label").forEach((label) => {
        const luaChon = label.querySelector("input");
        if (Number(luaChon.value) === dapAnDung) label.classList.add("answer-correct");
        if (luaChon.checked && !dungCauNay) label.classList.add("answer-incorrect");
      });

      const phanHoi = cauHoiEl.querySelector(".question-feedback");
      const correctDisplayIndex = cauTrucBaiLamHienTai.optionOrders[i].indexOf(dapAnDung);
      phanHoi.textContent = dungCauNay
        ? "Chính xác!"
        : `Chưa chính xác. Đáp án đúng: ${["A", "B", "C", "D"][correctDisplayIndex] || "không xác định"}.`;
      phanHoi.classList.toggle("incorrect", !dungCauNay);
      const explanation = cauHoiEl.querySelector(".question-explanation");
      if (explanation) explanation.hidden = false;
    });
    renderMathTrong(document.getElementById("khuVucCauHoi"));

    let ketQuaTuLuan = [];
    if (cauHoiTuLuan.length > 0) {
      const submissionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const response = await fetch(ESSAY_API_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "gradeEssays",
          submissionId,
          studentName: hoTen,
          studentClass: lop,
          lessonTitle: bai[1],
          consent: document.getElementById("dongYChamAI").checked,
          essays: cauHoiTuLuan.map(({ question, index }) => ({
            questionIndex: index,
            question: question.q,
            answer: dapAnDaChon[index],
            rubric: question.rubric
          }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      ketQuaTuLuan = taoChiTietChamTuLuan(data, cauHoiTuLuan);
      diemDat += ketQuaTuLuan.reduce((sum, result) => sum + result.weightedScore, 0);
      hienThiKetQuaTuLuan(ketQuaTuLuan, cauTrucBaiLamHienTai.questionOrder);
    }

    const tongDiemToiDa = cauHoi.reduce((sum, item) => sum + layDiemToiDaCauHoi(item), 0);
    const diem = ((diemDat / tongDiemToiDa) * 10).toFixed(2);
    daNopBai = true;
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    const timer = document.getElementById("quizTimer");
    if (timer) timer.hidden = true;
    const ketQuaBox = document.getElementById("ketQuaThi");
    document.getElementById("ketQuaThongTin").textContent = `Hoàn thành bài làm cho ${hoTen} (Lớp ${lop})`;
    document.getElementById("ketQuaDiem").textContent = `Điểm số: ${diem} / 10`;
    const tomTatDiem = [];
    if (tongSoY > 0) tomTatDiem.push(`Số câu/ý trắc nghiệm đúng: ${soYDung}/${tongSoY}`);
    if (ketQuaTuLuan.length > 0) tomTatDiem.push(`Đã chấm ${ketQuaTuLuan.length} câu tự luận`);
    const tomTatDiemText = tomTatDiem.join("; ");
    document.getElementById("ketQuaSoCau").textContent = tomTatDiemText;
    ketQuaBox.style.display = "block";
    document.querySelectorAll('#khuVucCauHoi input[type="radio"], #khuVucCauHoi textarea').forEach((answer) => {
      answer.disabled = true;
    });
    ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    ketQuaChoLuu = { hoTen, lop, baiHoc: bai[1], diemSo: diem };
    cauTrucBaiLamHienTai.submitted = true;
    cauTrucBaiLamHienTai.result = { hoTen, lop, diemSo: diem, tomTatDiem: tomTatDiemText };
    cauTrucBaiLamHienTai.resultToSave = ketQuaChoLuu;
    luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
    try {
      await luuKetQuaLamBai(ketQuaChoLuu);
      ketQuaChoLuu = null;
      cauTrucBaiLamHienTai.resultToSave = null;
      luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
      thongBaoTienDo("Kết quả đã được lưu lên hệ thống.");
    } catch (error) {
      console.error("Không thể lưu tổng điểm bài làm:", error);
      thongBaoTienDo(
        `Bài đã được chấm nhưng chưa lưu được kết quả. Hãy nhấn thử lưu lại: ${error.message}`,
        true
      );
    }
  } catch (error) {
    console.error("Không thể chấm hoặc lưu kết quả bài làm:", error);
    thongBaoTienDo(
      cauHoiTuLuan.length
        ? `Chưa chấm/lưu được bài tự luận: ${error.message}`
        : "Chưa lưu được kết quả lên hệ thống. Vui lòng kiểm tra kết nối rồi thử lại.",
      true
    );
  } finally {
    dangNopBai = false;
    if (nutNopBai) {
      nutNopBai.disabled = daNopBai && !ketQuaChoLuu;
      nutNopBai.textContent = ketQuaChoLuu
        ? "Thử lưu kết quả lại"
        : daNopBai ? "Đã nộp bài" : "Nộp bài & Xem điểm";
    }
  }
}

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
    hienThiTrangThaiDangNhap("Đăng nhập bằng tài khoản do quản trị viên cấp.");
  }
}
if (document.body.dataset.page === "quiz") {
  ["hoTenHS", "lopHS"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      if (daHetGioBaiLam && !daNopBai) nopBai(true);
    });
  });
  document.getElementById("dongYChamAI").addEventListener("change", () => {
    if (daHetGioBaiLam && !daNopBai && document.getElementById("dongYChamAI").checked) {
      nopBai(true);
    }
  });
}

function moKhoaBaiKiemTra() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  if (!bai) return;
  const maDung = String(bai[15] || "").trim();
  const nhap = (document.getElementById("nhapMaTruyCap")?.value || "").trim();
  const msg = document.getElementById("trangThaiMaTruyCap");
  if (!nhap || nhap !== maDung) {
    if (msg) msg.textContent = "Mã truy cập chưa đúng. Vui lòng kiểm tra lại.";
    return;
  }
  try {
    sessionStorage.setItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`, maDung);
  } catch (_) {}
  hienThiBaiHoc();
}

function nhanBanBaiHoc(idBai) {
  if (!tenGiaoVienHienTai) {
    return alert("Vui lòng đăng nhập bằng tài khoản giáo viên trước khi nhân bản bài.");
  }
  const id = String(idBai);
  const dong = duLieuBaiHocAdmin.find((row) => String(row[0]) === id);
  let baiGoc = null;
  try {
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

function dongModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.hidden = true;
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
        body = `<ol type="a">${item.statements.map((s) => `<li>${s}</li>`).join("")}</ol>`;
      } else {
        body = `<ul class="preview-options">${item.opts.map((o, idx) => `<li><strong>${nhan[idx]}.</strong> ${o}</li>`).join("")}</ul>`;
      }
      return `<div class="preview-card"><div><strong>Câu ${i + 1}:</strong> ${item.q}</div>${body}</div>`;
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
    <div class="summary-box"><div class="summary-content">${tomTat || "<em>Chưa có tóm tắt.</em>"}</div></div>
    <h4>Danh sách câu hỏi (${danhSachCauHoiTam.length} câu)</h4>
    ${cauHoiHtml}
  `;
  modal.hidden = false;
  renderMathTrong(container);
}

async function taiThongKeKetQua() {
  const panel = document.getElementById("bangThongKeKetQua");
  const status = document.getElementById("trangThaiLopKetQua");
  if (!panel) return;
  if (status) {
    status.classList.remove("error");
    status.textContent = "Đang tải thống kê kết quả...";
  }
  try {
    const result = await postAuthenticatedApi("getResults");
    const { rows, lopIndex } = tachDuLieuKetQua(result.data);
    const lopDangChon = document.getElementById("locLopKetQua")?.value.trim() || "";
    const ketQua = lopDangChon
      ? rows.filter((row) => layLopTuDongKetQua(row, lopIndex).toLocaleLowerCase() === lopDangChon.toLocaleLowerCase())
      : rows;
    if (ketQua.length === 0) {
      panel.hidden = true;
      if (status) status.textContent = lopDangChon ? `Chưa có dữ liệu cho lớp ${lopDangChon}.` : "Chưa có kết quả học tập.";
      return;
    }

    const parsed = ketQua.map((row) => {
      const ngay = Array.isArray(row) ? row[0] : (row.Ngay || row.ngay || "");
      const hoTen = Array.isArray(row) ? row[1] : (row.HoTen || row.hoTen || "");
      const lop = layLopTuDongKetQua(row, lopIndex);
      const baiHoc = Array.isArray(row) ? row[3] : (row.BaiHoc || row.baiHoc || "");
      const diem = Number(Array.isArray(row) ? row[4] : (row.Diem ?? row.diem ?? 0));
      return { ngay, hoTen, lop, baiHoc, diem: Number.isFinite(diem) ? diem : 0 };
    });

    const tong = parsed.length;
    const tb = (parsed.reduce((s, r) => s + r.diem, 0) / tong).toFixed(2);
    const maxScore = Math.max(...parsed.map((r) => r.diem)).toFixed(2);
    const dat = parsed.filter((r) => r.diem >= 5).length;
    const tyLeDat = ((dat / tong) * 100).toFixed(1);

    const recentRows = parsed.slice(-30).reverse().map((r) => `
      <tr>
        <td>${maHoaHTML(String(r.ngay || "").slice(0, 16).replace("T", " "))}</td>
        <td>${maHoaHTML(String(r.hoTen || ""))}</td>
        <td>${maHoaHTML(String(r.lop || ""))}</td>
        <td>${maHoaHTML(String(r.baiHoc || ""))}</td>
        <td><strong>${r.diem.toFixed(2)}</strong></td>
      </tr>
    `).join("");

    panel.innerHTML = `
      <div class="stats-summary-grid">
        <div class="stat-card"><span>Tổng lượt nộp</span><strong>${tong}</strong></div>
        <div class="stat-card"><span>Điểm trung bình</span><strong>${tb}</strong></div>
        <div class="stat-card"><span>Điểm cao nhất</span><strong>${maxScore}</strong></div>
        <div class="stat-card"><span>Tỷ lệ đạt (≥ 5.0)</span><strong>${tyLeDat}%</strong></div>
      </div>
      <div class="results-table-wrap">
        <table class="results-table">
          <thead><tr><th>Thời gian</th><th>Họ tên</th><th>Lớp</th><th>Bài học</th><th>Điểm</th></tr></thead>
          <tbody>${recentRows}</tbody>
        </table>
      </div>
    `;
    panel.hidden = false;
    if (status) status.textContent = `Đang hiển thị thống kê của ${tong} lượt nộp${lopDangChon ? ` (Lớp ${lopDangChon})` : ""}.`;
  } catch (error) {
    console.error("Không thể tải thống kê:", error);
    if (status) {
      status.textContent = `Không thể tải thống kê: ${error.message}`;
      status.classList.add("error");
    }
  }
}
