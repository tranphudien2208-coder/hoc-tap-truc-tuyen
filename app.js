const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxSJ9aMYrXAobg-PN26Zae4uzIeErNzP7CikVZCiKdnZ7TUMDbMwZ4eJcfstmfbdRbBwg/exec";
const ESSAY_API_URL = "https://script.google.com/macros/s/AKfycbwyuJYw7w-clcvLnwO1fbDARWsvWVY05xgL8LI5jpICqRq_wdahMeYoE7km_RPuS0kTVw/exec";
const LESSON_BACKEND_VERSION = "teacher-auth-v2.8";
const SUPPORTED_BACKEND_VERSIONS = ["teacher-auth-v2.6", "teacher-auth-v2.7", "teacher-auth-v2.8"];
const KHOA_DANH_SACH_GIAO_VIEN = "schoolTeacherProfiles";
const KHOA_PHIEN_GIAO_VIEN = "schoolTeacherSession";
const KHOA_GIAO_DIEN = "hocTapTheme";
const KHOA_CAU_LAM_SAI = "hocTapCauLamSai";
const KHOA_TIEN_DO_ON_TAP = "hocTapTienDoOnTap";
let mediaDangChinhSua = null;
let cheDoLamBaiHienTai = "exam";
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

function laCauHoiHopLe(item, choPhepBanNhap = false, anDapAn = false) {
  if (!item || typeof item.q !== "string") return false;
  if (
    item.explanation !== undefined
    && (typeof item.explanation !== "string" || item.explanation.length > 20000)
  ) return false;
  if (item.points !== undefined && !laDiemCauHoiHopLe(item.points, choPhepBanNhap)) return false;
  if (item.type === "essay") {
    return laBaremHopLe(item.rubric, choPhepBanNhap, anDapAn);
  }
  if (item.type === "trueFalse") {
    const coCau = Array.isArray(item.statements)
      && item.statements.length === 4
      && item.statements.every((statement) => typeof statement === "string");
    if (!coCau) return false;
    if (anDapAn && item.answers === undefined) return true;
    return Array.isArray(item.answers)
      && item.answers.length === 4
      && item.answers.every((answer) => typeof answer === "boolean");
  }
  const coLuaChon = (!item.type || item.type === "multiple")
    && Array.isArray(item.opts)
    && item.opts.length === 4
    && item.opts.every((option) => typeof option === "string");
  if (!coLuaChon) return false;
  if (anDapAn && item.ans === undefined) return true;
  return Number.isInteger(Number(item.ans))
    && Number(item.ans) >= 0
    && Number(item.ans) <= 3;
}

function laBaremHopLe(rubric, choPhepDangNhap = false, anMoTa = false) {
  return Array.isArray(rubric)
    && rubric.length > 0
    && rubric.every((criterion) => (
      criterion
      && typeof criterion.criterion === "string"
      && (choPhepDangNhap || criterion.criterion.trim())
      && (anMoTa
        ? (criterion.description === undefined || typeof criterion.description === "string")
        : (typeof criterion.description === "string" && (choPhepDangNhap || criterion.description.trim())))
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
      bai.thoiGianMo || "",
      bai.thoiGianDong || "",
      bai.gioiHanLuotNop || 0,
      bai.hocKy || "",
      bai.chiKiemTra === true,
      "",
      bai.ngayTao || ""
    ])
  ));
}

function thongBaoTienDo(noiDung, laLoi = false) {
  ["thongBaoTienDo", "trangThaiNopBai"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = noiDung;
    el.classList.toggle("error", laLoi);
  });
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

function capNhatThanhStickyQuiz() {
  const bar = document.getElementById("quizStickyBar");
  if (!bar) return;
  const timer = document.getElementById("quizTimer");
  const stats = document.getElementById("thanhThongKe");
  const timerVisible = Boolean(timer && !timer.hidden);
  const statsVisible = Boolean(stats && stats.style.display !== "none");
  bar.hidden = !(timerVisible || statsVisible);
}

function capNhatDongHoBaiLam() {
  const timer = document.getElementById("quizTimer");
  const value = document.getElementById("quizTimerValue");
  if (!timer || !value || !cauTrucBaiLamHienTai || !cauTrucBaiLamHienTai.durationMinutes) {
    if (timer) timer.hidden = true;
    if (boDemGioBaiLam) clearInterval(boDemGioBaiLam);
    boDemGioBaiLam = null;
    capNhatThanhStickyQuiz();
    return;
  }
  timer.hidden = false;
  capNhatThanhStickyQuiz();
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
    capNhatThanhStickyQuiz();
    return;
  }
  if (cauTrucBaiLamHienTai.submitted) {
    timer.hidden = true;
    capNhatThanhStickyQuiz();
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
  if (document.getElementById("thoiGianMo")) document.getElementById("thoiGianMo").value = "";
  if (document.getElementById("thoiGianDong")) document.getElementById("thoiGianDong").value = "";
  if (document.getElementById("gioiHanLuotNop")) document.getElementById("gioiHanLuotNop").value = "0";
  if (document.getElementById("hocKyBaiHoc")) document.getElementById("hocKyBaiHoc").value = "";
  if (document.getElementById("chiChoPhepKiemTra")) document.getElementById("chiChoPhepKiemTra").checked = false;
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
    thoiGianMo: document.getElementById("thoiGianMo")?.value || "",
    thoiGianDong: document.getElementById("thoiGianDong")?.value || "",
    gioiHanLuotNop: document.getElementById("gioiHanLuotNop")?.value || "0",
    hocKy: document.getElementById("hocKyBaiHoc")?.value || "",
    chiKiemTra: document.getElementById("chiChoPhepKiemTra")?.checked === true,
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

function laDeKiemTraKhoaCheDo(baiHoc) {
  if (!baiHoc) return false;
  if (baiHoc[20] === true || String(baiHoc[20] || "").trim().toLowerCase() === "true") return true;
  try {
    const meta = baiHoc[21] ? JSON.parse(baiHoc[21]) : null;
    if (meta && meta.examLocked === true) return true;
  } catch (_) {}
  const thoiLuong = Number(baiHoc[10] || 0);
  const coPin = Boolean(String(baiHoc[15] || "").trim());
  const gioiHanLuot = Number(baiHoc[18] || 0);
  return thoiLuong > 0 || coPin || gioiHanLuot > 0;
}

function layCauHoi(baiHoc) {
  try {
    const cauHoi = JSON.parse(baiHoc[3] || "[]");
    if (!Array.isArray(cauHoi)) throw new Error("Danh sách câu hỏi không hợp lệ");
    const anDapAn = laDeKiemTraKhoaCheDo(baiHoc);
    const duLieuHopLe = cauHoi.every((item) => laCauHoiHopLe(item, false, anDapAn));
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
  temp.innerHTML = lamSachHTML(html);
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

let daCauHinhDOMPurify = false;
function laNguonNhungAnToan(src) {
  const s = String(src || "").trim();
  return /^https:\/\/(?:www\.youtube\.com\/embed\/|www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/|drive\.google\.com\/file\/)/i.test(s);
}

function lamSachHTML(html) {
  const raw = String(html || "");
  if (!raw) return "";
  if (window.DOMPurify && typeof window.DOMPurify.sanitize === "function") {
    if (!daCauHinhDOMPurify && typeof window.DOMPurify.addHook === "function") {
      window.DOMPurify.addHook("uponSanitizeElement", (node, data) => {
        if (data.tagName === "iframe") {
          const src = node.getAttribute ? node.getAttribute("src") : "";
          if (!laNguonNhungAnToan(src) && node.parentNode) {
            node.parentNode.removeChild(node);
          }
        }
      });
      daCauHinhDOMPurify = true;
    }
    return window.DOMPurify.sanitize(raw, {
      ADD_TAGS: ["iframe"],
      ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "loading", "referrerpolicy", "scrolling", "target", "rel"],
      FORBID_TAGS: ["script", "style", "object", "embed", "form", "input", "button", "textarea", "select"],
      ALLOW_DATA_ATTR: false
    });
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "text/html");
    doc.querySelectorAll("script, style, object, embed, form, input, button, textarea, select, link, meta").forEach((el) => el.remove());
    doc.querySelectorAll("iframe").forEach((el) => {
      if (!laNguonNhungAnToan(el.getAttribute("src"))) el.remove();
    });
    doc.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = String(attr.value || "").trim();
        if (name.startsWith("on") || name === "srcdoc" || ((name === "href" || name === "src" || name === "xlink:href") && /^(?:javascript|vbscript|data:text\/html)/i.test(val))) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return doc.body.innerHTML;
  } catch (_) {
    return maHoaHTML(raw);
  }
}

function renderMathTrong(vung) {
  if (!vung || typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(vung, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false }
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
          row[22] = row[22] || row[7] || "";
          row[7] = "local";
          return row;
        });
      baiHocCucBoKhac = baiHocCucBo
        .filter((row) => String(row[6] || "").trim().toLowerCase() !== tenGiaoVien.toLowerCase())
        .map((row) => {
          row[22] = row[22] || row[7] || "";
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
        bai[22] = bai[7] || "";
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
  chiTiet[22] = row[22] || chiTiet[7] || "";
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
    ngayTao: String(row[22] || row[7] || new Date().toISOString()),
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
    chiKiemTra: row[20] === true || String(row[20] || "").trim().toLowerCase() === "true"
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

  const taiDanhSachCongKhai = async () => {
    const resV28 = await fetch(`${SCRIPT_URL}?action=getStudentLessons`, { cache: "no-store" });
    if (!resV28.ok) throw new Error(`HTTP ${resV28.status}`);
    const dataV28 = await resV28.json();
    if (Array.isArray(dataV28)) {
      return { data: dataV28, fromV28: true };
    }
    const resOld = await fetch(`${SCRIPT_URL}?action=getLessons`, { cache: "no-store" });
    if (!resOld.ok) throw new Error(`HTTP ${resOld.status}`);
    return { data: await resOld.json(), fromV28: false };
  };

  taiDanhSachCongKhai()
    .then(({ data, fromV28 }) => {
      if (!Array.isArray(data)) throw new Error("Dữ liệu bài học không hợp lệ");
      const dongTuServer = data.slice(1).map((row) => {
        if (fromV28 && Array.isArray(row)) row._fromServerV28 = true;
        return row;
      });
      duLieuBaiHoc = loaiBoBaiHocTrungLap(dongTuServer).filter(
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
  const monDangChon = selectMon ? selectMon.value : "";
  const chuDeDangChon = selectChuDe ? selectChuDe.value : "";
  const monHoc = [...new Set(duLieuBaiHoc.map((row) => (row[5] || "Chưa phân loại").trim()))];
  const chuDe = [...new Set(duLieuBaiHoc.map((row) => (row[4] || "Chủ đề chung").trim()))];

  [
    { select: selectMon, placeholder: "-- Tất cả môn học --", values: monHoc, prev: monDangChon },
    { select: selectChuDe, placeholder: "-- Tất cả chủ đề --", values: chuDe, prev: chuDeDangChon }
  ].forEach(({ select, placeholder, values, prev }) => {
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
    if (prev && values.includes(prev)) select.value = prev;
  });

  renderBoLocNhanhMonHoc(monHoc);
}

function renderBoLocNhanhMonHoc(monHocList) {
  const container = document.getElementById("boLocNhanhMonHoc");
  if (!container) return;
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const counts = new Map();
  duLieuBaiHoc.forEach((row) => {
    const mon = (row[5] || "Chưa phân loại").trim();
    counts.set(mon, (counts.get(mon) || 0) + 1);
  });
  const buttons = [
    `<button type="button" class="filter-chip${!monDangChon ? " is-active" : ""}" onclick="chonMonHocNhanh('')">Tất cả (${duLieuBaiHoc.length})</button>`
  ].concat(
    monHocList.map((mon) => (
      `<button type="button" class="filter-chip${monDangChon === mon ? " is-active" : ""}" onclick="chonMonHocNhanh('${encodeURIComponent(mon)}')">${maHoaHTML(mon)} (${counts.get(mon) || 0})</button>`
    ))
  );
  container.innerHTML = buttons.join("");
}

function chonMonHocNhanh(encodedMon) {
  const mon = encodedMon ? decodeURIComponent(encodedMon) : "";
  const selectMon = document.getElementById("chonMonHoc");
  if (selectMon) selectMon.value = mon;
  locBaiHocTheoChuDe();
}

function datLaiBoLocHocSinh() {
  ["chonLopHoc", "chonMonHoc", "chonChuDe", "chonHocKy", "chonTrangThaiOnTap", "timKiemBaiHoc"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  locBaiHocTheoChuDe();
}

function layThongTinNganBaiHoc(row) {
  let soCau = 0;
  let coTuLuan = false;
  let coDuLieuCauHoi = false;
  try {
    if (String(row[3] || "").trim()) {
      const qs = JSON.parse(row[3]);
      if (Array.isArray(qs)) {
        soCau = qs.length;
        coTuLuan = qs.some((q) => q && q.type === "essay");
        coDuLieuCauHoi = true;
      }
    }
  } catch (_) {}
  if (!coDuLieuCauHoi && row[21]) {
    try {
      const meta = typeof row[21] === "string" ? JSON.parse(row[21]) : row[21];
      if (meta && typeof meta === "object") {
        soCau = Number(meta.questionCount || 0);
        coTuLuan = meta.hasEssay === true;
      }
    } catch (_) {}
  }
  return {
    soCau,
    coTuLuan,
    thoiLuong: Number(row[11] || 0),
    coMa: Boolean(String(row[15] || "").trim()),
    moLuc: String(row[16] || "").trim(),
    dongLuc: String(row[17] || "").trim()
  };
}

function locBaiHocTheoChuDe() {
  const lopDangChon = document.getElementById("chonLopHoc")?.value || "";
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const chuDeDangChon = document.getElementById("chonChuDe")?.value || "";
  const hocKyDangChon = document.getElementById("chonHocKy")?.value || "";
  const trangThaiOnTap = document.getElementById("chonTrangThaiOnTap")?.value || "";
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;

  const tuKhoa = chuanHoaTimKiem(document.getElementById("timKiemBaiHoc")?.value);
  const progressMap = docTienDoOnTap();
  const baiDangChon = selectBai.value;
  const baiPhuHop = [];
  duLieuBaiHoc.forEach((row, index) => {
    const chuDeCuaBai = (row[4] || "Chủ đề chung").trim();
    const monHocCuaBai = (row[5] || "Chưa phân loại").trim();
    const lopCuaBai = String(row[10] || "").trim();
    const hocKyCuaBai = String(row[19] || "").trim();
    const thongTin = chuanHoaTimKiem(`${row[1] || ""} ${chuDeCuaBai} ${monHocCuaBai} ${row[6] || ""} ${hocKyCuaBai} ${lopCuaBai ? `Lớp ${lopCuaBai}` : ""}`);
    const idBai = String(row[0] || row[1] || "").trim();
    const rec = progressMap[idBai];
    const khopTrangThai = !trangThaiOnTap
      || (trangThaiOnTap === "unattempted" && !rec)
      || (trangThaiOnTap === "completed" && Boolean(rec))
      || (trangThaiOnTap === "review" && Boolean(rec) && Number(rec.bestScore || 0) < 7);
    if (
      (!lopDangChon || lopCuaBai === lopDangChon)
      && (!monDangChon || monHocCuaBai === monDangChon)
      && (!chuDeDangChon || chuDeCuaBai === chuDeDangChon)
      && (!hocKyDangChon || hocKyCuaBai === hocKyDangChon)
      && khopTrangThai
      && thongTin.includes(tuKhoa)
    ) {
      baiPhuHop.push({ row, index, rec });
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

  const coBoLoc = Boolean(lopDangChon || monDangChon || chuDeDangChon || hocKyDangChon || trangThaiOnTap || tuKhoa);
  const btnXoaLoc = document.getElementById("btnXoaLocHocSinh");
  if (btnXoaLoc) btnXoaLoc.hidden = !coBoLoc;

  const monList = [...new Set(duLieuBaiHoc.map((row) => (row[5] || "Chưa phân loại").trim()))];
  renderBoLocNhanhMonHoc(monList);

  const trangThai = document.getElementById("trangThaiBaiHoc");
  if (trangThai) {
    trangThai.classList.remove("error");
    trangThai.textContent = baiPhuHop.length === 0
      ? duLieuBaiHoc.length === 0 ? "Kho dùng chung hiện chưa có bài học." : "Không tìm thấy bài học phù hợp."
      : `Tìm thấy ${baiPhuHop.length} bài học${coBoLoc ? ` (trên tổng ${duLieuBaiHoc.length} bài)` : ""}.`;
  }

  renderDanhSachTheBaiHoc(baiPhuHop, giuBaiDangChon ? baiDangChon : "");

  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung && !giuBaiDangChon) noiDung.style.display = "none";
  capNhatTienDo();
  capNhatTienDoOnTapUI(baiPhuHop.map((item) => item.row));
}

function renderDanhSachTheBaiHoc(baiPhuHop, activeIndex) {
  const grid = document.getElementById("danhSachTheBaiHoc");
  if (!grid) return;

  if (baiPhuHop.length === 0) {
    grid.innerHTML = `<div class="student-empty-state">🔍 Không có bài học nào khớp với điều kiện tìm kiếm. Hãy thử xóa bộ lọc hoặc đổi từ khóa khác.</div>`;
    return;
  }

  const nowTime = Date.now();
  grid.innerHTML = baiPhuHop.map(({ row, index, rec }) => {
    const info = layThongTinNganBaiHoc(row);
    const idBai = encodeURIComponent(String(row[0] || row[1]));
    const isActive = String(index) === String(activeIndex);
    const sapMo = info.moLuc && Number.isFinite(Date.parse(info.moLuc)) && nowTime < Date.parse(info.moLuc);
    const daDong = info.dongLuc && Number.isFinite(Date.parse(info.dongLuc)) && nowTime > Date.parse(info.dongLuc);
    const statusPill = rec
      ? `<span class="student-progress-pill is-done">✅ Đã làm (${Number(rec.bestScore || 0).toFixed(1)}đ)</span>`
      : `<span class="student-progress-pill is-new">🆕 Chưa làm</span>`;
    const schedulePill = sapMo
      ? `<span class="student-lock-pill">⏰ Sắp mở</span>`
      : daDong
        ? `<span class="student-lock-pill is-closed">🔒 Đã đóng</span>`
        : info.coMa
          ? `<span class="student-lock-pill">🔑 Có mã</span>`
          : "";
    return `
      <article class="student-lesson-card${isActive ? " is-active" : ""}" data-lesson-index="${index}">
        <div class="student-lesson-card-top">
          <div class="student-lesson-badges">
            <span class="grade-tag">${row[10] ? `Lớp ${maHoaHTML(row[10])}` : "Chưa phân lớp"}</span>
            <span class="subject-tag">${maHoaHTML(row[5] || "Chưa phân loại")}</span>
            ${row[19] ? `<span class="lesson-tag">${maHoaHTML(row[19])}</span>` : ""}
          </div>
          ${statusPill}
        </div>
        <h3 class="student-lesson-title">${maHoaHTML(row[1] || "Bài học chưa có tiêu đề")}</h3>
        <p class="student-lesson-topic">${maHoaHTML(row[4] || "Chủ đề chung")}${row[6] ? ` · GV: ${maHoaHTML(row[6])}` : ""}</p>
        <div class="student-lesson-meta">
          <span>📝 ${info.soCau} câu hỏi</span>
          <span>⏱️ ${info.thoiLuong > 0 ? `${info.thoiLuong} phút` : "Tự do"}</span>
          ${info.coTuLuan ? `<span>🤖 Chấm tự luận AI</span>` : ""}
          ${schedulePill}
        </div>
        <div class="student-lesson-actions">
          <button type="button" class="btn-secondary btn-sm" onclick="chonVaXemBaiHoc(${index})">📖 Xem tóm tắt</button>
          <a class="btn-primary btn-sm button-link" href="lam-bai.html?bai=${idBai}">✏️ Làm bài ngay</a>
        </div>
      </article>
    `;
  }).join("");
}

function chonVaXemBaiHoc(index) {
  const selectBai = document.getElementById("chonBaiHoc");
  if (!selectBai) return;
  selectBai.value = String(index);
  hienThiBaiHoc();
  const noiDung = document.getElementById("noiDungBaiHoc");
  if (noiDung && noiDung.style.display !== "none") {
    noiDung.scrollIntoView({ behavior: "smooth", block: "start" });
  }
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
    capNhatThanhStickyQuiz();
    return;
  }

  const baiHoc = duLieuBaiHoc[idx];
  const cauHoi = layCauHoi(baiHoc);
  if (!cauHoi) {
    thanhThongKe.style.display = "none";
    capNhatThanhStickyQuiz();
    return;
  }

  let daLam = 0;

  cauHoi.forEach((item, i) => {
    const dapAn = layDapAnHocSinh(item, i);
    if (daTraLoiCauHoi(item, dapAn)) daLam++;
    const cauHoiEl = document.querySelector(`.question-item[data-question-index="${i}"]`);
    const daLamCau = daTraLoiCauHoi(item, dapAn);
    if (cauHoiEl) {
      cauHoiEl.querySelectorAll('input[type="radio"]').forEach((radio) => {
        const lbl = radio.closest(".option-label");
        if (lbl) lbl.classList.toggle("selected", radio.checked);
      });
      if (item.type === "essay") {
        const counter = cauHoiEl.querySelector(".essay-char-counter");
        if (counter) {
          const text = typeof dapAn === "string" ? dapAn.trim() : "";
          const words = text ? text.split(/\s+/).length : 0;
          counter.textContent = `${words} từ · ${typeof dapAn === "string" ? dapAn.length : 0}/10.000 ký tự`;
        }
      }
    }
    const navBtn = document.querySelector(`.q-nav-pill[data-question-index="${i}"]`);
    if (navBtn) navBtn.classList.toggle("is-answered", daLamCau);
  });

  thanhThongKe.style.display = "flex";
  soCauDaLamEl.innerText = `${daLam}/${cauHoi.length}`;
  thanhTienDoBai.setAttribute("aria-valuemax", String(cauHoi.length));
  thanhTienDoBai.setAttribute("aria-valuenow", String(daLam));
  vungTienDoBai.style.width = `${cauHoi.length ? (daLam / cauHoi.length) * 100 : 0}%`;
  capNhatThanhStickyQuiz();
  if (luuTienDo) luuTienDoBaiHoc(baiHoc, cauHoi);
}

function layPinDaLuu(baiHoc) {
  if (!baiHoc) return "";
  try {
    return (sessionStorage.getItem(`hocTapPin:${encodeURIComponent(String(baiHoc[0] || baiHoc[1]))}`) || "").trim();
  } catch (_) {
    return "";
  }
}

function coDuLieuDapAn(cauHoi) {
  return Array.isArray(cauHoi) && cauHoi.length > 0 && cauHoi.every((q) => {
    if (!q) return false;
    if (q.type === "essay") return Array.isArray(q.rubric) && q.rubric.every((c) => typeof c.description === "string");
    if (q.type === "trueFalse") return Array.isArray(q.answers);
    return q.ans !== undefined && q.ans !== null;
  });
}

function capNhatKhoaCheDoLamBai(bai, cauHoi) {
  const khoaCheDo = (laDeKiemTraKhoaCheDo(bai) && !daNopBai) || !coDuLieuDapAn(cauHoi);
  const selectCheDo = document.getElementById("cheDoLamBai");
  if (selectCheDo) {
    const practiceOpt = selectCheDo.querySelector('option[value="practice"]');
    if (practiceOpt) practiceOpt.disabled = khoaCheDo;
    if (khoaCheDo) {
      selectCheDo.value = "exam";
      cheDoLamBaiHienTai = "exam";
      selectCheDo.disabled = true;
      selectCheDo.title = "Bài kiểm tra khóa chế độ Luyện tập cho đến khi nộp bài.";
    } else {
      selectCheDo.disabled = false;
      selectCheDo.title = "";
      cheDoLamBaiHienTai = selectCheDo.value || "exam";
    }
  }
  const btnFlashcard = document.querySelector('button[onclick="moFlashcard()"]');
  if (btnFlashcard) {
    btnFlashcard.hidden = khoaCheDo;
    btnFlashcard.disabled = khoaCheDo;
  }
}

function hienThiHopPinBaiKiemTra(thongBaoLoi = "") {
  const wrap = document.getElementById("noiDungBaiHoc");
  if (wrap) wrap.style.display = "block";
  const hopPin = document.getElementById("hopMaTruyCap");
  const khuVucLamBai = document.getElementById("khuVucNoiDungLamBai");
  if (hopPin && khuVucLamBai) {
    hopPin.hidden = false;
    khuVucLamBai.hidden = true;
    const inp = document.getElementById("nhapMaTruyCap");
    const msg = document.getElementById("trangThaiMaTruyCap");
    if (inp && !thongBaoLoi) inp.value = "";
    if (msg) msg.textContent = thongBaoLoi;
  }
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

  const moLuc = String(bai[16] || "").trim();
  const dongLuc = String(bai[17] || "").trim();
  const nowTime = Date.now();
  const lichMsgEl = document.getElementById(laTrangLamBai ? "trangThaiLichMoQuiz" : "trangThaiLichMo");
  let biKhoaLich = false;
  let thongBaoLich = "";
  if (moLuc && Number.isFinite(Date.parse(moLuc)) && nowTime < Date.parse(moLuc)) {
    biKhoaLich = true;
    thongBaoLich = `Bài học/đề kiểm tra sẽ mở vào lúc ${new Date(moLuc).toLocaleString("vi-VN")}.`;
  } else if (dongLuc && Number.isFinite(Date.parse(dongLuc)) && nowTime > Date.parse(dongLuc)) {
    biKhoaLich = true;
    thongBaoLich = `Bài học/đề kiểm tra đã đóng lúc ${new Date(dongLuc).toLocaleString("vi-VN")}.`;
  }
  if (lichMsgEl) {
    lichMsgEl.hidden = !thongBaoLich;
    lichMsgEl.textContent = thongBaoLich;
  }
  if (laTrangLamBai && biKhoaLich) {
    document.getElementById("noiDungBaiHoc").style.display = "block";
    const hopPinAn = document.getElementById("hopMaTruyCap");
    if (hopPinAn) hopPinAn.hidden = true;
    const khuVucWrap = document.getElementById("khuVucNoiDungLamBai");
    if (khuVucWrap) khuVucWrap.hidden = true;
    return;
  } else if (laTrangLamBai) {
    const khuVucWrap = document.getElementById("khuVucNoiDungLamBai");
    if (khuVucWrap) khuVucWrap.hidden = false;
  }

  const maTruyCap = String(bai[15] || "").trim();
  const pinDaLuu = layPinDaLuu(bai);
  const daNhapPinHopLe = !maTruyCap || (maTruyCap === "1" ? Boolean(pinDaLuu) : pinDaLuu === maTruyCap);
  if (laTrangLamBai && !daNhapPinHopLe) {
    document.getElementById("hienThiMonHocTag").textContent = bai[5] || "Chưa phân loại";
    if (document.getElementById("hienThiLopHocTag")) {
      document.getElementById("hienThiLopHocTag").textContent = bai[10] ? `Lớp ${bai[10]}` : "Chưa phân lớp";
    }
    document.getElementById("hienThiChuDeTag").innerText = bai[4] || "Tóm tắt bài học";
    document.getElementById("hienThiTieuDe").innerText = bai[1] || "Bài học";
    document.getElementById("hienThiGiaoVien").textContent = bai[6] ? `Giáo viên: ${bai[6]}` : "";
    hienThiHopPinBaiKiemTra("");
    return;
  }

  if (!String(bai[3] || "").trim() && bai[0] && !bai._dangTaiChiTiet) {
    bai._dangTaiChiTiet = true;
    const trangThai = document.getElementById("trangThaiBaiHoc");
    if (trangThai) trangThai.textContent = "Đang tải nội dung câu hỏi...";
    const taiChiTiet = async () => {
      try {
        const postRes = await fetch(SCRIPT_URL, {
          method: "POST",
          body: JSON.stringify({
            action: "getStudentLessonDetail",
            id: String(bai[0]),
            pin: pinDaLuu
          })
        });
        const postJson = await postRes.json();
        if (postJson && !/Unknown action/i.test(String(postJson.error || ""))) {
          return { res: postJson, fromV28: true };
        }
      } catch (_) {}
      const getRes = await fetch(`${SCRIPT_URL}?action=getLessonDetail&id=${encodeURIComponent(String(bai[0]))}`, { cache: "no-store" });
      return { res: await getRes.json(), fromV28: false };
    };
    taiChiTiet()
      .then(({ res, fromV28 }) => {
        bai._dangTaiChiTiet = false;
        if (res && res.pinRequired) {
          try {
            sessionStorage.removeItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`);
          } catch (_) {}
          hienThiHopPinBaiKiemTra(res.error || "Vui lòng nhập mã truy cập.");
          return;
        }
        if (res && res.success && Array.isArray(res.lesson)) {
          res.lesson._fromServerV28 = Boolean(bai._fromServerV28 || fromV28);
          if (bai[21] && !res.lesson[21]) res.lesson[21] = bai[21];
          duLieuBaiHoc[idx] = res.lesson;
          hienThiBaiHoc();
          return;
        }
        if (lichMsgEl && res && res.error) {
          lichMsgEl.hidden = false;
          lichMsgEl.textContent = res.error;
        } else if (trangThai && res && res.error) {
          trangThai.textContent = res.error;
          trangThai.classList.add("error");
        }
      })
      .catch((err) => {
        bai._dangTaiChiTiet = false;
        console.error("Không tải được chi tiết bài học:", err);
      });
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
  document.querySelectorAll(".student-lesson-card").forEach((card) => {
    card.classList.toggle("is-active", card.dataset.lessonIndex === String(idx));
  });
  const thongTinBaiEl = document.getElementById("hienThiThongTinBai");
  if (thongTinBaiEl) {
    const info = layThongTinNganBaiHoc(bai);
    thongTinBaiEl.innerHTML = [
      `<span>📝 ${info.soCau} câu hỏi</span>`,
      `<span>⏱️ ${info.thoiLuong > 0 ? `${info.thoiLuong} phút` : "Không giới hạn thời gian"}</span>`,
      info.coTuLuan ? `<span>🤖 Có phần tự luận chấm AI</span>` : ""
    ].filter(Boolean).join("");
    thongTinBaiEl.hidden = false;
  }
  if (!laTrangLamBai) {
    document.getElementById("hienThiTomTat").innerHTML = lamSachHTML(bai[2]);
    renderMathTrong(document.getElementById("hienThiTomTat"));
    document.getElementById("btnLamBai").href = `lam-bai.html?bai=${encodeURIComponent(String(bai[0] || bai[1]))}`;
    return;
  }

  const quizMetaBar = document.getElementById("quizMetaBar");
  if (quizMetaBar) {
    const info = layThongTinNganBaiHoc(bai);
    quizMetaBar.innerHTML = [
      `<span>📝 ${cauHoi.length} câu hỏi</span>`,
      `<span>⏱️ ${info.thoiLuong > 0 ? `${info.thoiLuong} phút` : "Không giới hạn"}</span>`,
      info.coTuLuan ? `<span>🤖 Chấm tự luận AI theo barem</span>` : ""
    ].filter(Boolean).join("");
    quizMetaBar.hidden = false;
  }

  const hopPin = document.getElementById("hopMaTruyCap");
  const khuVucLamBai = document.getElementById("khuVucNoiDungLamBai");
  if (hopPin && khuVucLamBai) {
    hopPin.hidden = true;
    khuVucLamBai.hidden = false;
  }

  capNhatKhoaCheDoLamBai(bai, cauHoi);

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

  const navStrip = document.getElementById("thanhDieuHuongCauHoi");
  if (navStrip) {
    navStrip.innerHTML = cauTrucBaiLamHienTai.questionOrder.map((originalIndex, displayIndex) => (
      `<button type="button" class="q-nav-pill" data-question-index="${originalIndex}" onclick="cuonDenCauHoi(${originalIndex})">${displayIndex + 1}</button>`
    )).join("");
    navStrip.hidden = cauTrucBaiLamHienTai.questionOrder.length <= 1;
  }

  cauTrucBaiLamHienTai.questionOrder.forEach((originalIndex, displayIndex) => {
    const item = cauHoi[originalIndex];
    const optionOrder = cauTrucBaiLamHienTai.optionOrders[originalIndex];
    let html = `<div class="question-item" data-question-index="${originalIndex}"><div class="q-title" id="tieuDeCauHoi${originalIndex}"><span class="q-badge">Câu ${displayIndex + 1}</span> ${lamSachHTML(item.q)} <button type="button" class="btn-tts-inline" onclick="docVanBanTrong('tieuDeCauHoi${originalIndex}', this)" title="Nghe đọc câu hỏi">🔊</button></div>`;
    if (item.type === "essay") {
      const rubricHtml = Array.isArray(item.rubric) && item.rubric.length > 0
        ? `<details class="essay-rubric-preview" ${cheDoLamBaiHienTai === "practice" ? "" : "hidden"}>
            <summary>📋 Xem tiêu chí chấm điểm (${item.rubric.length} tiêu chí · tối đa ${layDiemToiDaCauHoi(item)} điểm)</summary>
            <ul class="essay-rubric-list">${item.rubric.map((c) => `<li><strong>${maHoaHTML(c.criterion)}</strong> (${c.maxPoints} điểm)${c.description ? `: ${maHoaHTML(c.description)}` : ""}</li>`).join("")}</ul>
          </details>`
        : "";
      html += `
        <div class="essay-question">
          ${rubricHtml}
          <label for="essayAnswer${originalIndex}">Câu trả lời của bạn:</label>
          <textarea id="essayAnswer${originalIndex}" name="q${originalIndex}" class="essay-answer" rows="7" maxlength="10000" oninput="capNhatTienDo()" placeholder="Nhập câu trả lời rõ ý theo từng tiêu chí (tối đa 10.000 ký tự)..."></textarea>
          <div class="essay-char-counter">0 từ · 0/10.000 ký tự</div>
        </div>
      `;
    } else if (item.type === "trueFalse") {
      html += '<div class="tf-question">';
      item.statements.forEach((statement, j) => {
        const answerSaved = Array.isArray(dapAnLuu[originalIndex]) ? dapAnLuu[originalIndex][j] : null;
        html += `
          <div class="tf-statement" role="group" aria-label="Ý ${nhanY[j]}">
            <div class="tf-statement-text"><strong>${nhanY[j]}.</strong> ${lamSachHTML(statement)}</div>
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
            <span><strong>${nhanDapAn[displayOptionIndex]}.</strong> ${lamSachHTML(opt)}</span>
          </label>
        `;
      });
      html += `
        </div>
        <div class="question-feedback" id="phanHoiCau${originalIndex}" aria-live="polite"></div>
      `;
    }
    html += item.explanation
      ? `<div class="question-explanation" hidden><strong>Lời giải chi tiết:</strong> ${lamSachHTML(item.explanation)}</div>`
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
    if (savedResult && Array.isArray(savedResult.questionReview)) {
      apDungKetQuaChamLenGiaoDien(cauHoi, dapAnLuu, savedResult.questionReview);
      bai[3] = JSON.stringify(cauHoi);
    } else {
      khuVuc.querySelectorAll(".question-explanation, .essay-rubric-preview").forEach((el) => {
        el.hidden = false;
      });
    }
    capNhatKhoaCheDoLamBai(bai, cauHoi);
    khoaCacDapAnHocSinh();
    if (savedResult) {
      document.getElementById("hoTenHS").value = savedResult.hoTen;
      document.getElementById("lopHS").value = savedResult.lop;
      document.getElementById("ketQuaThongTin").textContent =
        `Hoàn thành bài làm cho ${savedResult.hoTen} (Lớp ${savedResult.lop})`;
      document.getElementById("ketQuaDiem").textContent = `Điểm số: ${savedResult.diemSo} / 10`;
      document.getElementById("ketQuaSoCau").textContent = savedResult.tomTatDiem || "";
      if (Array.isArray(savedResult.essayResults) && savedResult.essayResults.length > 0) {
        hienThiKetQuaTuLuan(savedResult.essayResults, cauTrucBaiLamHienTai.questionOrder);
      }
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
  } else {
    capNhatKhoaCheDoLamBai(bai, cauHoi);
  }
  capNhatTienDo();
  batDauDongHoBaiLam();
}

function cuonDenCauHoi(originalIndex) {
  const el = document.querySelector(`.question-item[data-question-index="${originalIndex}"]`);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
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
        || points < -0.001
        || points > maxPoints + 0.001
        || typeof graded.feedback !== "string"
      ) {
        throw new Error("Điểm AI trả về nằm ngoài barem hoặc thiếu nhận xét");
      }
      const normalizedPoints = Math.round(Math.min(maxPoints, Math.max(0, points)) * 100) / 100;
      score = Math.round((score + normalizedPoints) * 100) / 100;
      return {
        criterion: criterion.criterion,
        score: normalizedPoints,
        maxPoints,
        feedback: graded.feedback
      };
    });
    const maxPoints = question.rubric.reduce((sum, criterion) => sum + Number(criterion.maxPoints), 0);
    const questionPoints = layDiemToiDaCauHoi(question);
    if (
      !Number.isFinite(Number(result.score))
      || Math.abs(Number(result.score) - score) > 0.05
      || !Number.isFinite(Number(result.maxPoints))
      || Math.abs(Number(result.maxPoints) - maxPoints) > 0.05
    ) {
      throw new Error("Tổng điểm AI trả về không khớp điểm từng tiêu chí");
    }
    const strengths = Array.isArray(result.strengths)
      ? result.strengths.map((s) => String(s || "").trim()).filter(Boolean)
      : [];
    const improvements = Array.isArray(result.improvements)
      ? result.improvements.map((s) => String(s || "").trim()).filter(Boolean)
      : [];
    return {
      questionIndex: index,
      question: question.q,
      score,
      maxPoints,
      questionPoints,
      weightedScore: maxPoints > 0 ? (score / maxPoints) * questionPoints : 0,
      criteria,
      strengths,
      improvements,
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
    section.className = "essay-result essay-result-card";

    const ratio = item.questionPoints > 0 ? item.weightedScore / item.questionPoints : 0;
    const levelInfo = ratio >= 0.85
      ? { text: "Xuất sắc", cls: "is-excellent" }
      : ratio >= 0.65
        ? { text: "Khá tốt", cls: "is-good" }
        : ratio >= 0.45
          ? { text: "Đạt yêu cầu", cls: "is-average" }
          : { text: "Cần cố gắng", cls: "is-low" };

    const header = document.createElement("div");
    header.className = "essay-result-header";
    const heading = document.createElement("h4");
    const questionPoints = item.questionPoints.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
    const displayIndex = displayIndexByOriginal.get(item.questionIndex);
    heading.textContent = `🤖 Câu ${(displayIndex === undefined ? item.questionIndex : displayIndex) + 1} (Tự luận AI)`;

    const scoreWrap = document.createElement("div");
    scoreWrap.className = "essay-score-badges";
    const scoreBadge = document.createElement("span");
    scoreBadge.className = "essay-score-pill";
    scoreBadge.textContent = `${item.weightedScore.toFixed(2)} / ${questionPoints} điểm`;
    const levelBadge = document.createElement("span");
    levelBadge.className = `essay-level-pill ${levelInfo.cls}`;
    levelBadge.textContent = levelInfo.text;
    scoreWrap.append(scoreBadge, levelBadge);
    header.append(heading, scoreWrap);
    section.appendChild(header);

    const list = document.createElement("div");
    list.className = "essay-criteria-list";
    item.criteria.forEach((criterion) => {
      const pct = criterion.maxPoints > 0 ? Math.min(100, Math.round((criterion.score / criterion.maxPoints) * 100)) : 0;
      const row = document.createElement("div");
      row.className = "essay-criterion-item";
      const top = document.createElement("div");
      top.className = "essay-criterion-top";
      const nameEl = document.createElement("strong");
      nameEl.textContent = criterion.criterion;
      const ptsEl = document.createElement("span");
      ptsEl.className = "essay-criterion-pts";
      ptsEl.textContent = `${criterion.score} / ${criterion.maxPoints} đ`;
      top.append(nameEl, ptsEl);

      const bar = document.createElement("div");
      bar.className = "essay-criterion-bar";
      const fill = document.createElement("span");
      fill.style.width = `${pct}%`;
      bar.appendChild(fill);

      const fb = document.createElement("p");
      fb.className = "essay-criterion-feedback";
      fb.textContent = criterion.feedback;

      row.append(top, bar, fb);
      list.appendChild(row);
    });
    section.appendChild(list);

    if (Array.isArray(item.strengths) && item.strengths.length > 0) {
      const box = document.createElement("div");
      box.className = "essay-insight-box is-strength";
      const title = document.createElement("strong");
      title.textContent = "✅ Điểm làm tốt:";
      const ul = document.createElement("ul");
      item.strengths.forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        ul.appendChild(li);
      });
      box.append(title, ul);
      section.appendChild(box);
    }

    if (Array.isArray(item.improvements) && item.improvements.length > 0) {
      const box = document.createElement("div");
      box.className = "essay-insight-box is-improve";
      const title = document.createElement("strong");
      title.textContent = "💡 Gợi ý cải thiện:";
      const ul = document.createElement("ul");
      item.improvements.forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        ul.appendChild(li);
      });
      box.append(title, ul);
      section.appendChild(box);
    }

    if (item.feedback) {
      const feedback = document.createElement("div");
      feedback.className = "essay-overall-feedback";
      const label = document.createElement("strong");
      label.textContent = "Nhận xét chung của AI: ";
      const text = document.createElement("span");
      text.textContent = item.feedback;
      feedback.append(label, text);
      section.appendChild(feedback);
    }
    vungKetQua.appendChild(section);
  });
}

function apDungKetQuaChamLenGiaoDien(cauHoi, dapAnDaChon, questionReview) {
  let diemDat = 0;
  let soYDung = 0;
  let tongSoY = 0;
  cauHoi.forEach((item, i) => {
    const rev = Array.isArray(questionReview) ? questionReview[i] : null;
    if (rev) {
      if (rev.explanation && !item.explanation) item.explanation = rev.explanation;
      if (item.type === "essay" && Array.isArray(rev.rubric)) {
        item.rubric = rev.rubric;
      } else if (item.type === "trueFalse" && Array.isArray(rev.correct)) {
        item.answers = rev.correct;
      } else if ((item.type === "multiple" || !item.type) && rev.correct !== null && rev.correct !== undefined) {
        item.ans = Number(rev.correct);
      }
    }
    const cauHoiEl = document.querySelector(`.question-item[data-question-index="${i}"]`);
    if (cauHoiEl && item.explanation && !cauHoiEl.querySelector(".question-explanation")) {
      const expEl = document.createElement("div");
      expEl.className = "question-explanation";
      expEl.innerHTML = `<strong>Lời giải chi tiết:</strong> ${lamSachHTML(item.explanation)}`;
      cauHoiEl.appendChild(expEl);
    }
    if (item.type === "essay") {
      if (cauHoiEl) {
        const rubricBox = cauHoiEl.querySelector(".essay-rubric-preview");
        if (rubricBox && Array.isArray(item.rubric)) {
          const listEl = rubricBox.querySelector(".essay-rubric-list");
          if (listEl) {
            listEl.innerHTML = item.rubric.map((c) => (
              `<li><strong>${maHoaHTML(c.criterion)}</strong> (${c.maxPoints} điểm)${c.description ? `: ${maHoaHTML(c.description)}` : ""}</li>`
            )).join("");
          }
          rubricBox.hidden = false;
        }
        const explanation = cauHoiEl.querySelector(".question-explanation");
        if (explanation) explanation.hidden = false;
      }
      return;
    }
    if (item.type === "trueFalse") {
      const diemMoiY = layDiemToiDaCauHoi(item) / item.answers.length;
      item.answers.forEach((dapAnDung, statementIndex) => {
        const dungY = Array.isArray(dapAnDaChon[i]) && dapAnDaChon[i][statementIndex] === dapAnDung;
        if (dungY) {
          diemDat += diemMoiY;
          soYDung++;
        }
        tongSoY++;
        if (cauHoiEl) {
          cauHoiEl.querySelectorAll(`input[name="q${i}_${statementIndex}"]`).forEach((radio) => {
            const label = radio.closest(".option-label");
            if (radio.value === String(dapAnDung)) label.classList.add("answer-correct");
            if (radio.checked && !dungY) label.classList.add("answer-incorrect");
          });
          const phanHoi = cauHoiEl.querySelector(`#phanHoiCau${i}_${statementIndex}`);
          if (phanHoi) {
            phanHoi.textContent = dungY
              ? "Chính xác!"
              : `Chưa chính xác. Đáp án đúng: ${dapAnDung ? "Đúng" : "Sai"}.`;
            phanHoi.classList.toggle("incorrect", !dungY);
          }
        }
      });
      if (cauHoiEl) {
        const explanation = cauHoiEl.querySelector(".question-explanation");
        if (explanation) explanation.hidden = false;
      }
      return;
    }

    const dapAnDung = Number(item.ans);
    const dungCauNay = dapAnDaChon[i] === dapAnDung;
    if (dungCauNay) {
      diemDat += layDiemToiDaCauHoi(item);
      soYDung++;
    }
    tongSoY++;
    if (cauHoiEl) {
      cauHoiEl.querySelectorAll(".option-label").forEach((label) => {
        const luaChon = label.querySelector("input");
        if (Number(luaChon.value) === dapAnDung) label.classList.add("answer-correct");
        if (luaChon.checked && !dungCauNay) label.classList.add("answer-incorrect");
      });
      const phanHoi = cauHoiEl.querySelector(".question-feedback");
      if (phanHoi) {
        const correctDisplayIndex = cauTrucBaiLamHienTai.optionOrders[i].indexOf(dapAnDung);
        phanHoi.textContent = dungCauNay
          ? "Chính xác!"
          : `Chưa chính xác. Đáp án đúng: ${["A", "B", "C", "D"][correctDisplayIndex] || "không xác định"}.`;
        phanHoi.classList.toggle("incorrect", !dungCauNay);
      }
      const explanation = cauHoiEl.querySelector(".question-explanation");
      if (explanation) explanation.hidden = false;
    }
  });
  renderMathTrong(document.getElementById("khuVucCauHoi"));
  return { diemDat, soYDung, tongSoY };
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
    nutNopBai.textContent = cauHoiTuLuan.length ? "Đang chấm bài..." : "Đang nộp & chấm điểm...";
  }
  thongBaoTienDo(cauHoiTuLuan.length ? "AI đang chấm theo barem; vui lòng chờ." : "");

  try {
    const dungServerCham = Boolean(bai._fromServerV28) || !coDuLieuDapAn(cauHoi);
    if (dungServerCham) {
      const serverPayload = JSON.stringify({
        action: "submitQuiz",
        maBaiHoc: String(bai[0] || ""),
        baiHoc: bai[1],
        pin: layPinDaLuu(bai),
        hoTen,
        lop,
        answers: dapAnDaChon,
        consent: Boolean(document.getElementById("dongYChamAI")?.checked),
        essayApiUrl: ESSAY_API_URL
      });
      let serverData = null;
      const maxAttempts = cauHoiTuLuan.length > 0 ? 2 : 1;
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const controller = new AbortController();
        const timeoutMs = cauHoiTuLuan.length > 0 ? 60000 : 30000;
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
        let response;
        try {
          response = await fetch(SCRIPT_URL, {
            method: "POST",
            body: serverPayload,
            signal: controller.signal
          });
        } catch (fetchErr) {
          clearTimeout(timeoutId);
          if (fetchErr && fetchErr.name === "AbortError") {
            throw new Error(cauHoiTuLuan.length > 0
              ? "Quá thời gian chờ chấm tự luận. Hãy bấm nộp lại để thử lại."
              : "Quá thời gian kết nối máy chủ. Hãy bấm nộp lại để thử lại.");
          }
          throw fetchErr;
        } finally {
          clearTimeout(timeoutId);
        }
        const rawText = await response.text();
        if (!response.ok) {
          if ((response.status === 503 || response.status === 429) && attempt + 1 < maxAttempts) {
            thongBaoTienDo("Máy chủ chấm AI đang bận, hệ thống đang tự thử lại...");
            await new Promise((resolve) => setTimeout(resolve, 1500));
            continue;
          }
          throw new Error(`HTTP ${response.status}`);
        }
        try {
          serverData = JSON.parse(rawText);
        } catch (_) {
          throw new Error(rawText.replace(/^Error:\s*/, "") || "Máy chủ trả về phản hồi không hợp lệ.");
        }
        if (
          serverData
          && serverData.success === false
          && typeof serverData.error === "string"
          && /(?:503|429|quá tải)/i.test(serverData.error)
          && attempt + 1 < maxAttempts
        ) {
          thongBaoTienDo("Dịch vụ AI đang bận, hệ thống đang tự thử lại...");
          await new Promise((resolve) => setTimeout(resolve, 1500));
          continue;
        }
        break;
      }
      if (!serverData || serverData.success !== true) {
        throw new Error((serverData && serverData.error) || "Không thể chấm hoặc lưu bài làm.");
      }

      const ketQuaTuLuan = Array.isArray(serverData.essayResults) ? serverData.essayResults : [];
      const soYDung = Number(serverData.soYDung || 0);
      const tongSoY = Number(serverData.tongSoY || 0);
      const diem = Number(serverData.diemSo).toFixed(2);
      apDungKetQuaChamLenGiaoDien(cauHoi, dapAnDaChon, serverData.questionReview);
      bai[3] = JSON.stringify(cauHoi);
      if (ketQuaTuLuan.length > 0) {
        hienThiKetQuaTuLuan(ketQuaTuLuan, cauTrucBaiLamHienTai.questionOrder);
      }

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
      khoaCacDapAnHocSinh();
      capNhatKhoaCheDoLamBai(bai, cauHoi);
      ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

      luuCauLamSaiVaoSoTay(bai, cauHoi, dapAnDaChon);
      luuTienDoOnTap(bai, Number(diem));
      ganNutAiGiaiThichCauSai(cauHoi, dapAnDaChon);

      ketQuaChoLuu = null;
      cauTrucBaiLamHienTai.submitted = true;
      cauTrucBaiLamHienTai.result = {
        hoTen,
        lop,
        diemSo: diem,
        tomTatDiem: tomTatDiemText,
        essayResults: ketQuaTuLuan,
        questionReview: Array.isArray(serverData.questionReview) ? serverData.questionReview : null
      };
      cauTrucBaiLamHienTai.resultToSave = null;
      luuCauTrucBaiLam(bai, cauTrucBaiLamHienTai);
      thongBaoTienDo("Bài làm đã được chấm và lưu kết quả lên hệ thống.");
      return;
    }

    const { diemDat: diemTracNghiem, soYDung, tongSoY } = apDungKetQuaChamLenGiaoDien(cauHoi, dapAnDaChon, null);
    let diemDat = diemTracNghiem;

    let ketQuaTuLuan = [];
    if (cauHoiTuLuan.length > 0) {
      const submissionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const essayPayload = JSON.stringify({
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
          guide: question.explanation || "",
          rubric: question.rubric
        }))
      });
      let data = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);
        let response;
        try {
          response = await fetch(ESSAY_API_URL, {
            method: "POST",
            body: essayPayload,
            signal: controller.signal
          });
        } catch (fetchErr) {
          clearTimeout(timeoutId);
          if (fetchErr && fetchErr.name === "AbortError") {
            throw new Error("Quá thời gian chờ chấm tự luận (45 giây). Hãy bấm nộp lại để thử lại.");
          }
          throw fetchErr;
        } finally {
          clearTimeout(timeoutId);
        }
        const rawText = await response.text();
        if (!response.ok) {
          if ((response.status === 503 || response.status === 429) && attempt === 0) {
            thongBaoTienDo("Máy chủ chấm AI đang bận, hệ thống đang tự thử lại...");
            await new Promise((resolve) => setTimeout(resolve, 1500));
            continue;
          }
          throw new Error(`HTTP ${response.status}`);
        }
        try {
          data = JSON.parse(rawText);
        } catch (_) {
          throw new Error("Máy chủ chấm AI trả về phản hồi không hợp lệ; hãy kiểm tra Apps Script và thử lại.");
        }
        if (
          data
          && data.success === false
          && typeof data.error === "string"
          && /(?:503|429|quá tải)/i.test(data.error)
          && attempt === 0
        ) {
          thongBaoTienDo("Dịch vụ AI đang bận, hệ thống đang tự thử lại...");
          await new Promise((resolve) => setTimeout(resolve, 1500));
          continue;
        }
        break;
      }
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
    khoaCacDapAnHocSinh();
    capNhatKhoaCheDoLamBai(bai, cauHoi);
    ketQuaBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    luuCauLamSaiVaoSoTay(bai, cauHoi, dapAnDaChon);
    luuTienDoOnTap(bai, Number(diem));
    ganNutAiGiaiThichCauSai(cauHoi, dapAnDaChon);
    const essayResultByIdx = new Map(ketQuaTuLuan.map((r) => [r.questionIndex, r]));
    const chiTietBaiLam = cauHoi.map((q, qIdx) => {
      const essayRes = essayResultByIdx.get(qIdx);
      return {
        q: q.q,
        type: q.type || "multiple",
        answer: dapAnDaChon[qIdx],
        correct: q.type === "multiple" || !q.type ? q.ans : q.type === "trueFalse" ? q.answers : null,
        ...(essayRes ? {
          essayResult: {
            weightedScore: Number(essayRes.weightedScore.toFixed(2)),
            questionPoints: essayRes.questionPoints,
            feedback: essayRes.feedback,
            criteria: essayRes.criteria
          }
        } : {})
      };
    });
    ketQuaChoLuu = {
      hoTen,
      lop,
      baiHoc: bai[1],
      maBaiHoc: String(bai[0] || ""),
      diemSo: diem,
      chiTietJSON: JSON.stringify(chiTietBaiLam)
    };
    cauTrucBaiLamHienTai.submitted = true;
    cauTrucBaiLamHienTai.result = {
      hoTen,
      lop,
      diemSo: diem,
      tomTatDiem: tomTatDiemText,
      essayResults: ketQuaTuLuan
    };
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
        : `Chưa lưu được kết quả lên hệ thống: ${error.message}`,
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

async function moKhoaBaiKiemTra() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  if (!bai) return;
  const maDung = String(bai[15] || "").trim();
  const nhap = (document.getElementById("nhapMaTruyCap")?.value || "").trim();
  const msg = document.getElementById("trangThaiMaTruyCap");
  if (!nhap) {
    if (msg) msg.textContent = "Vui lòng nhập mã truy cập.";
    return;
  }
  if (maDung && maDung !== "1") {
    if (nhap !== maDung) {
      if (msg) msg.textContent = "Mã truy cập chưa đúng. Vui lòng kiểm tra lại.";
      return;
    }
    try {
      sessionStorage.setItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`, maDung);
    } catch (_) {}
    hienThiBaiHoc();
    return;
  }
  if (msg) msg.textContent = "Đang kiểm tra mã truy cập...";
  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "getStudentLessonDetail",
        id: String(bai[0] || ""),
        pin: nhap
      })
    });
    const res = await response.json();
    if (!response.ok || !res || res.success !== true || !Array.isArray(res.lesson)) {
      if (msg) msg.textContent = (res && res.error) || "Mã truy cập chưa đúng. Vui lòng kiểm tra lại.";
      return;
    }
    res.lesson._fromServerV28 = true;
    if (bai[21] && !res.lesson[21]) res.lesson[21] = bai[21];
    duLieuBaiHoc[idx] = res.lesson;
    try {
      sessionStorage.setItem(`hocTapPin:${encodeURIComponent(String(bai[0] || bai[1]))}`, nhap);
    } catch (_) {}
    hienThiBaiHoc();
  } catch (error) {
    if (msg) msg.textContent = `Không kiểm tra được mã truy cập: ${error.message}`;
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
    <h4>Danh sách câu hỏi (${danhSachCauHoiTam.length} câu)</h4>
    ${cauHoiHtml}
  `;
  modal.hidden = false;
  renderMathTrong(container);
}

let hienThiTatCaKetQuaThongKe = false;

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
      window._ketQuaThongKeCache = [];
      panel.hidden = true;
      if (status) status.textContent = lopDangChon ? `Chưa có dữ liệu cho lớp ${lopDangChon}.` : "Chưa có kết quả học tập.";
      return;
    }

    window._ketQuaThongKeCache = rows.map((row, idx) => {
      const sheetRowNumber = result.data.indexOf(row) + 1;
      const ngay = Array.isArray(row) ? row[0] : (row.Ngay || row.ngay || "");
      const hoTen = Array.isArray(row) ? row[1] : (row.HoTen || row.hoTen || "");
      const lop = layLopTuDongKetQua(row, lopIndex);
      const baiHoc = Array.isArray(row) ? row[3] : (row.BaiHoc || row.baiHoc || "");
      const diem = Number(Array.isArray(row) ? row[4] : (row.Diem ?? row.diem ?? 0));
      const chiTietJSON = Array.isArray(row) ? (row[6] || "") : (row.ChiTietJSON || "");
      return { idx, sheetRowNumber, ngay, hoTen, lop, baiHoc, diem: Number.isFinite(diem) ? diem : 0, chiTietJSON };
    });
    const parsed = lopDangChon
      ? window._ketQuaThongKeCache.filter((r) => r.lop.toLocaleLowerCase() === lopDangChon.toLocaleLowerCase())
      : window._ketQuaThongKeCache;

    const tong = parsed.length;
    const tb = (parsed.reduce((s, r) => s + r.diem, 0) / tong).toFixed(2);
    const maxScore = Math.max(...parsed.map((r) => r.diem)).toFixed(2);
    const dat = parsed.filter((r) => r.diem >= 5).length;
    const tyLeDat = ((dat / tong) * 100).toFixed(1);

    const hienThiList = (hienThiTatCaKetQuaThongKe ? parsed : parsed.slice(-30)).slice().reverse();
    const recentRows = hienThiList.map((r) => `
      <tr>
        <td class="results-check-col"><input type="checkbox" class="chk-ket-qua-row" value="${r.idx}" aria-label="Chọn lượt nộp của ${maHoaHTML(String(r.hoTen || ""))}" onchange="capNhatNutXoaKetQua()"></td>
        <td>${maHoaHTML(String(r.ngay || "").slice(0, 16).replace("T", " "))}</td>
        <td>${maHoaHTML(String(r.hoTen || ""))}</td>
        <td>${maHoaHTML(String(r.lop || ""))}</td>
        <td>${maHoaHTML(String(r.baiHoc || ""))}</td>
        <td><strong>${r.diem.toFixed(2)}</strong></td>
        <td>
          <div class="results-row-actions">
            <button type="button" class="btn-secondary btn-sm" onclick="moChiTietKetQua(${r.idx})">Chi tiết / Sửa</button>
            <button type="button" class="btn-delete btn-sm" onclick="xoaMotKetQua(${r.idx})">Xóa</button>
          </div>
        </td>
      </tr>
    `).join("");

    panel.innerHTML = `
      <div class="stats-summary-grid">
        <div class="stat-card"><span>Tổng lượt nộp</span><strong>${tong}</strong></div>
        <div class="stat-card"><span>Điểm trung bình</span><strong>${tb}</strong></div>
        <div class="stat-card"><span>Điểm cao nhất</span><strong>${maxScore}</strong></div>
        <div class="stat-card"><span>Tỷ lệ đạt (≥ 5.0)</span><strong>${tyLeDat}%</strong></div>
      </div>
      <div class="results-toolbar">
        <div class="btn-group">
          <button type="button" id="btnXoaKetQuaDaChon" class="btn-delete btn-sm" onclick="xoaCacKetQuaDaChon()" disabled>🗑️ Xóa đã chọn (0)</button>
          ${tong > 30 ? `<button type="button" class="btn-outline btn-sm" onclick="chuyenCheDoHienThiTatCaKetQua()">${hienThiTatCaKetQuaThongKe ? "Thu gọn 30 lượt gần nhất" : `Xem tất cả ${tong} lượt`}</button>` : ""}
        </div>
        <span class="hint-text">Đang hiển thị ${hienThiList.length}/${tong} lượt nộp</span>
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
              <th>Điểm</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${recentRows}</tbody>
        </table>
      </div>
      ${taoHtmlThongKeNangCao(parsed)}
    `;
    panel.hidden = false;
    capNhatNutXoaKetQua();
    if (status) status.textContent = `Đang hiển thị thống kê của ${tong} lượt nộp${lopDangChon ? ` (Lớp ${lopDangChon})` : ""}.`;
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


// --- GIAO DIỆN TỐI (DARK MODE) & ĐỌC VĂN BẢN (TTS) ---
function apDungGiaoDienDaLuu() {
  let dark = false;
  try {
    dark = localStorage.getItem(KHOA_GIAO_DIEN) === "dark";
  } catch (_) {}
  document.body.classList.toggle("dark-mode", dark);
  document.querySelectorAll(".btn-theme-toggle").forEach((btn) => {
    btn.textContent = dark ? "☀️ Sáng" : "🌙 Tối";
  });
  const boLocChiTiet = document.getElementById("boLocNangCaoChiTiet");
  if (boLocChiTiet && !boLocChiTiet.dataset.initialized && window.innerWidth <= 650) {
    boLocChiTiet.open = false;
    boLocChiTiet.dataset.initialized = "1";
  }
}

function chuyenDoiGiaoDien() {
  const isDark = !document.body.classList.contains("dark-mode");
  try {
    localStorage.setItem(KHOA_GIAO_DIEN, isDark ? "dark" : "light");
  } catch (_) {}
  apDungGiaoDienDaLuu();
}

let nutDocDangHoatDong = null;
let phienDocVanBanId = 0;
let ttsUtteranceHienTai = null;
let danhSachGiongDoc = [];
let ttsAudioElement = null;
let ttsWatchdogTimer = null;
const ttsAudioCache = new Map();
const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function taiDanhSachGiongDoc() {
  if (!("speechSynthesis" in window) || typeof window.speechSynthesis.getVoices !== "function") return [];
  const voices = window.speechSynthesis.getVoices();
  if (Array.isArray(voices) && voices.length > 0) {
    danhSachGiongDoc = voices;
  }
  return danhSachGiongDoc;
}

if ("speechSynthesis" in window) {
  taiDanhSachGiongDoc();
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", taiDanhSachGiongDoc);
  } else {
    window.speechSynthesis.onvoiceschanged = taiDanhSachGiongDoc;
  }
}

function khoiPhucNutDocVanBan(btn) {
  if (!btn) return;
  btn.dataset.speaking = "0";
  btn.classList.remove("is-speaking");
  if (btn.dataset.originalLabel) {
    btn.textContent = btn.dataset.originalLabel;
  }
  if (btn.dataset.originalTitle !== undefined) {
    btn.title = btn.dataset.originalTitle;
  }
  if (nutDocDangHoatDong === btn) {
    nutDocDangHoatDong = null;
  }
}

function datTrangThaiNutDoc(btn, state) {
  if (!btn) return;
  if (!btn.dataset.originalLabel) btn.dataset.originalLabel = btn.textContent.trim();
  if (btn.dataset.originalTitle === undefined) btn.dataset.originalTitle = btn.title || "";
  const isCompact = btn.dataset.originalLabel === "🔊";
  btn.dataset.speaking = "1";
  btn.classList.add("is-speaking");
  if (state === "loading") {
    btn.textContent = isCompact ? "⏳" : "⏳ Đang tải giọng...";
    btn.title = "Đang tải giọng đọc";
  } else {
    btn.textContent = isCompact ? "⏹️" : "⏹️ Dừng đọc";
    btn.title = "Dừng đọc";
  }
  nutDocDangHoatDong = btn;
}

function layVanBanDeDoc(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll(".btn-tts-inline, .katex-mathml, script, style").forEach((node) => node.remove());
  return (clone.innerText || clone.textContent || "")
    .replace(/[🔊⏹️⏳]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tachDoanDocVanBan(text, maxLen = 180) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const parts = clean.match(/[^.!?;:\n]+[.!?;:\n]*/g) || [clean];
  const chunks = [];
  let current = "";
  parts.forEach((part) => {
    const trimmed = part.trim();
    if (!trimmed) return;
    if (trimmed.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const words = trimmed.split(/\s+/);
      words.forEach((w) => {
        if (!current) {
          current = w;
        } else if (current.length + 1 + w.length <= maxLen) {
          current += ` ${w}`;
        } else {
          chunks.push(current);
          current = w;
        }
      });
      return;
    }
    if (!current) {
      current = trimmed;
    } else if (current.length + 1 + trimmed.length <= maxLen) {
      current += ` ${trimmed}`;
    } else {
      chunks.push(current);
      current = trimmed;
    }
  });
  if (current) chunks.push(current);
  return chunks;
}

function chonGiongDocPhuHop(targetLang) {
  const voices = taiDanhSachGiongDoc();
  if (!voices.length) return null;
  const langLower = String(targetLang || "vi-VN").toLowerCase();
  const shortLang = langLower.split("-")[0];
  return voices.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-") === langLower)
    || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(shortLang))
    || null;
}

function thongBaoLoiDocVanBan(noiDung) {
  if (document.body.dataset.page === "quiz") {
    thongBaoTienDo(noiDung, true);
  } else {
    const el = document.getElementById("trangThaiBaiHoc");
    if (el) {
      el.textContent = noiDung;
      el.classList.add("error");
    } else {
      alert(noiDung);
    }
  }
}

function moKhoaAudioTrenDienThoai() {
  if (typeof Audio !== "function") return;
  if (!ttsAudioElement) {
    ttsAudioElement = new Audio();
  }
  try {
    ttsAudioElement.src = SILENT_WAV_DATA_URI;
    const p = ttsAudioElement.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (_) {}
}

function dungAudioTTS() {
  if (ttsWatchdogTimer) {
    clearTimeout(ttsWatchdogTimer);
    ttsWatchdogTimer = null;
  }
  if (ttsAudioElement) {
    try {
      ttsAudioElement.onended = null;
      ttsAudioElement.onerror = null;
      ttsAudioElement.pause();
      ttsAudioElement.removeAttribute("src");
    } catch (_) {}
  }
}

async function phatAudioTTSDuPhong(text, targetLang, btn, sessionId) {
  if (!ESSAY_API_URL) {
    khoiPhucNutDocVanBan(btn);
    thongBaoLoiDocVanBan("Thiết bị chưa có giọng đọc tiếng Việt và chưa cấu hình máy chủ phát âm thanh.");
    return;
  }
  const cacheKey = `${targetLang}:${text.slice(0, 1500)}`;
  let payload = ttsAudioCache.get(cacheKey);
  if (!payload) {
    datTrangThaiNutDoc(btn, "loading");
    try {
      const response = await fetch(ESSAY_API_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "tts",
          text: text.slice(0, 1500),
          lang: targetLang
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data || !data.success || !Array.isArray(data.audioChunks) || data.audioChunks.length === 0) {
        throw new Error((data && data.error) || "Không tạo được âm thanh đọc.");
      }
      payload = { mimeType: data.mimeType || "audio/mpeg", chunks: data.audioChunks };
      ttsAudioCache.set(cacheKey, payload);
    } catch (error) {
      if (sessionId !== phienDocVanBanId) return;
      khoiPhucNutDocVanBan(btn);
      const msg = /Hành động không hợp lệ/i.test(error.message || "")
        ? "Apps Script chấm tự luận chưa cập nhật chức năng đọc giọng nói (tts). Hãy dán essay_backend.gs mới và Deploy New version."
        : `Không phát được giọng nói trên điện thoại: ${error.message}`;
      thongBaoLoiDocVanBan(msg);
      return;
    }
  }

  if (sessionId !== phienDocVanBanId) return;
  datTrangThaiNutDoc(btn, "speaking");
  if (!ttsAudioElement) ttsAudioElement = new Audio();

  const playChunk = (idx) => {
    if (sessionId !== phienDocVanBanId) return;
    if (idx >= payload.chunks.length) {
      khoiPhucNutDocVanBan(btn);
      return;
    }
    ttsAudioElement.onended = () => {
      if (sessionId !== phienDocVanBanId) return;
      playChunk(idx + 1);
    };
    ttsAudioElement.onerror = () => {
      if (sessionId !== phienDocVanBanId) return;
      khoiPhucNutDocVanBan(btn);
      thongBaoLoiDocVanBan("Không thể phát tệp âm thanh trên trình duyệt này (kiểm tra âm lượng / chế độ im lặng).");
    };
    ttsAudioElement.src = `data:${payload.mimeType};base64,${payload.chunks[idx]}`;
    const playPromise = ttsAudioElement.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (sessionId !== phienDocVanBanId) return;
        khoiPhucNutDocVanBan(btn);
        thongBaoLoiDocVanBan("Trình duyệt chặn tự phát âm thanh; hãy bấm lại nút nghe.");
      });
    }
  };
  playChunk(0);
}

function docVanBanTrong(elementId, btn) {
  const dangDocChinhNutNay = Boolean(btn && btn.dataset.speaking === "1");
  const coHoTroSpeech = Boolean("speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function");
  const canHuyTruoc = Boolean(
    (coHoTroSpeech && (window.speechSynthesis.speaking || window.speechSynthesis.pending))
    || ttsAudioElement
    || nutDocDangHoatDong
  );

  phienDocVanBanId += 1;
  const sessionId = phienDocVanBanId;
  ttsUtteranceHienTai = null;
  dungAudioTTS();

  if (canHuyTruoc) {
    if (coHoTroSpeech) window.speechSynthesis.cancel();
    khoiPhucNutDocVanBan(nutDocDangHoatDong);
    if (dangDocChinhNutNay) {
      khoiPhucNutDocVanBan(btn);
      return;
    }
  }

  const el = document.getElementById(elementId);
  if (!el) return;
  const text = layVanBanDeDoc(el);
  if (!text) return;

  const mon = (document.getElementById("hienThiMonHocTag")?.textContent || "").toLowerCase();
  const targetLang = mon.includes("anh") || mon.includes("english") ? "en-US" : "vi-VN";
  const matchedVoice = coHoTroSpeech ? chonGiongDocPhuHop(targetLang) : null;
  const laThietBiDiDong = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

  if (ESSAY_API_URL) {
    moKhoaAudioTrenDienThoai();
  }

  if (!coHoTroSpeech || (laThietBiDiDong && ESSAY_API_URL)) {
    if (ESSAY_API_URL) {
      phatAudioTTSDuPhong(text, targetLang, btn, sessionId);
    } else {
      alert("Trình duyệt trên điện thoại chưa hỗ trợ giọng đọc tiếng Việt.");
    }
    return;
  }

  const chunks = tachDoanDocVanBan(text, 180);
  if (chunks.length === 0) return;

  datTrangThaiNutDoc(btn, "speaking");
  let daBatDauDoc = false;

  const chuyenSangDuPhongNeuThatBai = () => {
    if (sessionId !== phienDocVanBanId) return;
    if (ttsWatchdogTimer) {
      clearTimeout(ttsWatchdogTimer);
      ttsWatchdogTimer = null;
    }
    window.speechSynthesis.cancel();
    ttsUtteranceHienTai = null;
    if (ESSAY_API_URL) {
      phatAudioTTSDuPhong(text, targetLang, btn, sessionId);
    } else {
      khoiPhucNutDocVanBan(btn);
      thongBaoLoiDocVanBan("Điện thoại chưa có gói giọng đọc tiếng Việt hoặc trình duyệt không hỗ trợ phát tiếng.");
    }
  };

  const docDoanTiepTheo = (chunkIndex) => {
    if (sessionId !== phienDocVanBanId) return;
    if (chunkIndex >= chunks.length) {
      if (ttsWatchdogTimer) {
        clearTimeout(ttsWatchdogTimer);
        ttsWatchdogTimer = null;
      }
      ttsUtteranceHienTai = null;
      khoiPhucNutDocVanBan(btn);
      return;
    }

    const utter = new SpeechSynthesisUtterance(chunks[chunkIndex]);
    utter.lang = targetLang;
    if (matchedVoice) utter.voice = matchedVoice;
    utter.rate = 1;
    utter.pitch = 1;
    ttsUtteranceHienTai = utter;

    utter.onstart = () => {
      if (sessionId !== phienDocVanBanId) return;
      daBatDauDoc = true;
      if (ttsWatchdogTimer) {
        clearTimeout(ttsWatchdogTimer);
        ttsWatchdogTimer = null;
      }
    };
    utter.onend = () => {
      if (sessionId !== phienDocVanBanId) return;
      docDoanTiepTheo(chunkIndex + 1);
    };
    utter.onerror = (ev) => {
      if (sessionId !== phienDocVanBanId) return;
      const errCode = ev && ev.error ? String(ev.error) : "";
      if (errCode && ["canceled", "interrupted"].includes(errCode)) {
        return;
      }
      if (!daBatDauDoc && ESSAY_API_URL) {
        chuyenSangDuPhongNeuThatBai();
        return;
      }
      ttsUtteranceHienTai = null;
      khoiPhucNutDocVanBan(btn);
      thongBaoLoiDocVanBan("Không phát được giọng đọc trên trình duyệt này.");
    };

    if (chunkIndex === 0 && !daBatDauDoc) {
      if (ttsWatchdogTimer) clearTimeout(ttsWatchdogTimer);
      ttsWatchdogTimer = setTimeout(() => {
        if (sessionId === phienDocVanBanId && !daBatDauDoc) {
          chuyenSangDuPhongNeuThatBai();
        }
      }, 1400);
    }

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utter);
    } catch (_) {
      chuyenSangDuPhongNeuThatBai();
    }
  };

  if (canHuyTruoc) {
    setTimeout(() => docDoanTiepTheo(0), 60);
  } else {
    docDoanTiepTheo(0);
  }
}

// --- CHẾ ĐỘ LUYỆN TẬP, FLASHCARD & SỔ TAY CÂU LÀM SAI ---
function layChuCaiHienThi(qIdx, originalOptIdx) {
  const nhan = ["A", "B", "C", "D"];
  const idxNum = Number(originalOptIdx);
  if (!Number.isInteger(idxNum) || idxNum < 0) return "";
  const optionOrder = cauTrucBaiLamHienTai && cauTrucBaiLamHienTai.optionOrders
    ? cauTrucBaiLamHienTai.optionOrders[qIdx]
    : null;
  const displayIndex = Array.isArray(optionOrder) ? optionOrder.indexOf(idxNum) : idxNum;
  return nhan[displayIndex >= 0 ? displayIndex : idxNum] || "";
}

function doiCheDoLamBai() {
  const select = document.getElementById("cheDoLamBai");
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = idx !== undefined && idx !== "" ? duLieuBaiHoc[idx] : null;
  const cauHoi = bai ? layCauHoi(bai) : null;
  if (select && select.value === "practice" && bai && ((laDeKiemTraKhoaCheDo(bai) && !daNopBai) || !coDuLieuDapAn(cauHoi))) {
    select.value = "exam";
    cheDoLamBaiHienTai = "exam";
    thongBaoTienDo("Bài kiểm tra chỉ cho phép chế độ Kiểm tra trước khi nộp bài.", true);
    return;
  }
  cheDoLamBaiHienTai = select ? select.value : "exam";
  const nutNop = document.querySelector(".quiz-actions .btn-primary");
  if (nutNop) {
    nutNop.style.display = cheDoLamBaiHienTai === "practice" ? "none" : "inline-block";
  }
  document.querySelectorAll("#khuVucCauHoi .essay-rubric-preview").forEach((el) => {
    el.hidden = !(cheDoLamBaiHienTai === "practice" || daNopBai);
  });
  if (cheDoLamBaiHienTai === "practice") {
    thongBaoTienDo("Đang ở chế độ Luyện tập: chọn đáp án để xem đúng/sai và lời giải ngay.");
  } else if (!daNopBai) {
    document.querySelectorAll("#khuVucCauHoi .practice-feedback").forEach((el) => el.remove());
    document.querySelectorAll("#khuVucCauHoi .tf-statement .question-feedback").forEach((el) => {
      el.textContent = "";
      el.classList.remove("incorrect");
    });
    document.querySelectorAll("#khuVucCauHoi .question-explanation").forEach((el) => {
      el.hidden = true;
    });
    thongBaoTienDo("");
  }
}

document.addEventListener("change", (event) => {
  if (cheDoLamBaiHienTai !== "practice") return;
  const input = event.target;
  if (!input || input.tagName !== "INPUT" || input.type !== "radio") return;
  const qItem = input.closest(".question-item");
  if (!qItem) return;
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  const cauHoi = bai ? layCauHoi(bai) : null;
  const qIdx = Number(qItem.dataset.questionIndex);
  if (!cauHoi || !cauHoi[qIdx]) return;
  const q = cauHoi[qIdx];
  if (q.type === "trueFalse") {
    const match = String(input.name || "").match(/^q\d+_(\d+)$/);
    if (!match) return;
    const stmtIdx = Number(match[1]);
    if (!Array.isArray(q.answers) || stmtIdx < 0 || stmtIdx >= q.answers.length) return;
    const chosenBool = input.value === "true";
    const correctBool = q.answers[stmtIdx] === true;
    const dungY = chosenBool === correctBool;
    const phanHoi = qItem.querySelector(`#phanHoiCau${qIdx}_${stmtIdx}`);
    if (phanHoi) {
      phanHoi.textContent = dungY
        ? "Chính xác!"
        : `Chưa chính xác. Đáp án đúng: ${correctBool ? "Đúng" : "Sai"}.`;
      phanHoi.classList.toggle("incorrect", !dungY);
    }
    const daChonDu4Y = q.answers.every((_, j) => (
      Boolean(qItem.querySelector(`input[name="q${qIdx}_${j}"]:checked`))
    ));
    const explanation = qItem.querySelector(".question-explanation");
    if (explanation && daChonDu4Y) {
      explanation.hidden = false;
      renderMathTrong(explanation);
    }
    return;
  }
  if (q.type === "multiple" || !q.type) {
    const chosen = Number(input.value);
    const dung = chosen === Number(q.ans);
    let fb = qItem.querySelector(".practice-feedback");
    if (!fb) {
      fb = document.createElement("div");
      fb.className = "practice-feedback";
      qItem.appendChild(fb);
    }
    const chuCaiDung = layChuCaiHienThi(qIdx, q.ans);
    fb.className = `practice-feedback ${dung ? "correct" : "wrong"}`;
    fb.innerHTML = `${dung ? "Chính xác!" : `Chưa đúng. Đáp án đúng là ${chuCaiDung}.`}${q.explanation ? `<div class="question-explanation"><strong>Lời giải:</strong> ${lamSachHTML(q.explanation)}</div>` : ""}`;
    renderMathTrong(fb);
  }
});

function moFlashcard() {
  const idx = document.getElementById("chonBaiHoc")?.value;
  const bai = duLieuBaiHoc[idx];
  const cauHoi = bai ? layCauHoi(bai) : null;
  if (!cauHoi || cauHoi.length === 0) return;
  if ((laDeKiemTraKhoaCheDo(bai) && !daNopBai) || !coDuLieuDapAn(cauHoi)) {
    alert("Thẻ ghi nhớ bị khóa trong khi làm bài kiểm tra. Hãy nộp bài trước khi ôn tập thẻ ghi nhớ.");
    return;
  }
  window._flashcards = cauHoi;
  window._flashcardIdx = 0;
  window._flashcardFlipped = false;
  hienThiFlashcard();
  document.getElementById("modalFlashcard").hidden = false;
}

function hienThiFlashcard() {
  const container = document.getElementById("noiDungFlashcard");
  const list = window._flashcards || [];
  const i = window._flashcardIdx || 0;
  const q = list[i];
  if (!container || !q) return;
  const nhan = ["A", "B", "C", "D"];
  let backHtml = "";
  if (q.type === "essay") {
    backHtml = q.rubric.map((r) => `<p><strong>${maHoaHTML(r.criterion)}:</strong> ${maHoaHTML(r.description || "")}</p>`).join("");
  } else if (q.type === "trueFalse") {
    backHtml = `<ol type="a">${q.statements.map((s, idx) => `<li>${lamSachHTML(s)} — <strong>${q.answers[idx] ? "Đúng" : "Sai"}</strong></li>`).join("")}</ol>`;
  } else {
    backHtml = `<p><strong>Đáp án đúng (${nhan[q.ans]}):</strong> ${lamSachHTML(q.opts[q.ans])}</p>`;
  }
  if (q.explanation) backHtml += `<div class="question-explanation"><strong>Giải thích:</strong> ${lamSachHTML(q.explanation)}</div>`;

  container.innerHTML = `
    <p class="hint-text">Thẻ ${i + 1} / ${list.length} (bấm vào thẻ để lật xem đáp án)</p>
    <div class="flashcard-box" onclick="window._flashcardFlipped=!window._flashcardFlipped; hienThiFlashcard()">
      ${window._flashcardFlipped ? backHtml : `<div><strong>Câu hỏi:</strong> ${lamSachHTML(q.q)}</div>`}
    </div>
    <div class="btn-group">
      <button type="button" class="btn-secondary" onclick="window._flashcardIdx=Math.max(0,window._flashcardIdx-1); window._flashcardFlipped=false; hienThiFlashcard()">← Trước</button>
      <button type="button" class="btn-primary" onclick="window._flashcardFlipped=!window._flashcardFlipped; hienThiFlashcard()">Lật thẻ</button>
      <button type="button" class="btn-secondary" onclick="window._flashcardIdx=Math.min(window._flashcards.length-1,window._flashcardIdx+1); window._flashcardFlipped=false; hienThiFlashcard()">Sau →</button>
    </div>
  `;
  renderMathTrong(container);
}

function docDanhSachCauLamSai() {
  try {
    const raw = localStorage.getItem(KHOA_CAU_LAM_SAI);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function capNhatNutCauLamSai() {
  const btn = document.getElementById("btnOnCauSai");
  if (!btn) return;
  const list = docDanhSachCauLamSai();
  btn.hidden = list.length === 0;
  btn.textContent = `Ôn câu hay sai (${list.length})`;
}

function luuCauLamSaiVaoSoTay(bai, cauHoi, dapAnDaChon) {
  const wrong = docDanhSachCauLamSai();
  const seen = new Set(wrong.map((w) => w.q));
  cauHoi.forEach((q, idx) => {
    if ((q.type === "multiple" || !q.type) && Number(dapAnDaChon[idx]) !== Number(q.ans)) {
      if (!seen.has(q.q)) {
        seen.add(q.q);
        wrong.push({ bai: bai[1] || "Bài học", q: q.q, opts: q.opts, ans: q.ans, explanation: q.explanation || "" });
      }
    }
  });
  try {
    localStorage.setItem(KHOA_CAU_LAM_SAI, JSON.stringify(wrong.slice(-50)));
  } catch (_) {}
  capNhatNutCauLamSai();
}

function moModalCauLamSai() {
  const modal = document.getElementById("modalOnCauSai");
  const container = document.getElementById("noiDungOnCauSai");
  if (!modal || !container) return;
  const list = docDanhSachCauLamSai();
  const nhan = ["A", "B", "C", "D"];
  if (list.length === 0) {
    container.innerHTML = "<p>Bạn chưa có câu làm sai nào được lưu.</p>";
  } else {
    container.innerHTML = `
      <div class="btn-group" style="margin-bottom:12px;">
        <button type="button" class="btn-delete btn-sm" onclick="xoaTatCaCauLamSai()">Xóa toàn bộ sổ tay</button>
      </div>
      ${list.map((item, i) => `
        <div class="preview-card">
          <div class="hint-text">${maHoaHTML(item.bai || "")}</div>
          <div><strong>Câu ${i + 1}:</strong> ${lamSachHTML(item.q)}</div>
          <div><strong>Đáp án đúng:</strong> ${nhan[item.ans]}. ${lamSachHTML(item.opts[item.ans] || "")}</div>
          ${item.explanation ? `<div class="question-explanation"><strong>Giải thích:</strong> ${lamSachHTML(item.explanation)}</div>` : ""}
        </div>
      `).join("")}
    `;
  }
  modal.hidden = false;
  renderMathTrong(container);
}

function xoaTatCaCauLamSai() {
  try { localStorage.removeItem(KHOA_CAU_LAM_SAI); } catch (_) {}
  capNhatNutCauLamSai();
  dongModal("modalOnCauSai");
}

// --- NHẬP EXCEL, NGÂN HÀNG CÂU HỎI, CHIA SẺ QR & PHÚC KHẢO ĐIỂM ---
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

apDungGiaoDienDaLuu();
capNhatNutCauLamSai();


// --- TÍNH NĂNG ÔN TẬP CUỐI KỲ 1 ---
function docTienDoOnTap() {
  try {
    const raw = localStorage.getItem(KHOA_TIEN_DO_ON_TAP);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch (_) {
    return {};
  }
}

function luuTienDoOnTap(bai, diem) {
  const id = String(bai[0] || bai[1] || "").trim();
  if (!id || !Number.isFinite(diem)) return;
  const map = docTienDoOnTap();
  const prev = map[id] || {
    id,
    title: String(bai[1] || ""),
    subject: String(bai[5] || ""),
    grade: String(bai[10] || ""),
    hocKy: String(bai[19] || ""),
    bestScore: 0,
    attempts: 0
  };
  prev.bestScore = Math.max(Number(prev.bestScore || 0), diem);
  prev.lastScore = diem;
  prev.attempts = Number(prev.attempts || 0) + 1;
  prev.updatedAt = new Date().toISOString();
  map[id] = prev;
  try {
    localStorage.setItem(KHOA_TIEN_DO_ON_TAP, JSON.stringify(map));
  } catch (_) {}
}

function capNhatTienDoOnTapUI(danhSachLoc) {
  const panel = document.getElementById("khungTienDoOnTap");
  if (!panel) return;
  if (!Array.isArray(danhSachLoc) || danhSachLoc.length === 0) {
    panel.hidden = true;
    return;
  }
  const map = docTienDoOnTap();
  let daLam = 0;
  let tongDiem = 0;
  const canOnLai = [];
  danhSachLoc.forEach((row) => {
    const id = String(row[0] || row[1] || "").trim();
    const rec = map[id];
    if (rec) {
      daLam += 1;
      tongDiem += Number(rec.bestScore || 0);
      if (Number(rec.bestScore || 0) < 7) canOnLai.push(rec.title || row[1]);
    }
  });
  const tb = daLam > 0 ? (tongDiem / daLam).toFixed(2) : "—";
  panel.innerHTML = `
    <div class="checklist-summary">
      <strong>Tiến độ ôn tập:</strong> Đã hoàn thành <strong>${daLam}/${danhSachLoc.length}</strong> bài · Điểm TB cao nhất: <strong>${tb}</strong>
      ${canOnLai.length ? `<div class="hint-text">Gợi ý ôn lại (dưới 7.0 điểm): ${maHoaHTML(canOnLai.slice(0, 4).join(", "))}</div>` : ""}
    </div>
  `;
  panel.hidden = false;
}

function moDeCuongTongHop() {
  const modal = document.getElementById("modalDeCuong");
  const container = document.getElementById("noiDungDeCuong");
  if (!modal || !container) return;

  const lopDangChon = document.getElementById("chonLopHoc")?.value || "";
  const monDangChon = document.getElementById("chonMonHoc")?.value || "";
  const hocKyDangChon = document.getElementById("chonHocKy")?.value || "";
  const matched = duLieuBaiHoc.filter((row) => (
    (!lopDangChon || String(row[10] || "").trim() === lopDangChon)
    && (!monDangChon || (row[5] || "Chưa phân loại").trim() === monDangChon)
    && (!hocKyDangChon || String(row[19] || "").trim() === hocKyDangChon)
  ));

  if (matched.length === 0) {
    container.innerHTML = "<p>Không có bài học nào khớp bộ lọc hiện tại để ghép đề cương.</p>";
  } else {
    container.innerHTML = `
      <div class="study-guide-header">
        <h3>Đề cương ôn tập${hocKyDangChon ? ` — ${maHoaHTML(hocKyDangChon)}` : ""}</h3>
        <p class="hint-text">${monDangChon ? `Môn: ${maHoaHTML(monDangChon)} · ` : ""}${lopDangChon ? `Lớp ${maHoaHTML(lopDangChon)} · ` : ""}Tổng hợp ${matched.length} bài học</p>
      </div>
      ${matched.map((row, i) => `
        <article class="study-guide-item">
          <h4>${i + 1}. ${maHoaHTML(row[1] || "Bài học")}</h4>
          <p class="hint-text">${maHoaHTML(row[4] || "")}</p>
          <div class="summary-content">${row[2] ? lamSachHTML(row[2]) : "<em>Chưa có nội dung tóm tắt.</em>"}</div>
        </article>
      `).join("")}
    `;
  }
  modal.hidden = false;
  renderMathTrong(container);
}

function moPhieuTongKet() {
  const modal = document.getElementById("modalPhieuTongKet");
  const container = document.getElementById("noiDungPhieuTongKet");
  if (!modal || !container) return;
  const map = docTienDoOnTap();
  const list = Object.values(map);
  if (list.length === 0) {
    container.innerHTML = "<p>Bạn chưa hoàn thành bài luyện tập nào trên thiết bị này.</p>";
  } else {
    const tb = (list.reduce((s, r) => s + Number(r.bestScore || 0), 0) / list.length).toFixed(2);
    container.innerHTML = `
      <div class="study-guide-header">
        <h3>Phiếu tổng kết ôn tập cá nhân</h3>
        <p class="hint-text">Ngày xuất: ${new Date().toLocaleString("vi-VN")} · Số bài đã ôn: <strong>${list.length}</strong> · Điểm trung bình: <strong>${tb}</strong></p>
      </div>
      <div class="results-table-wrap">
        <table class="results-table">
          <thead><tr><th>Bài học</th><th>Môn</th><th>Học kỳ</th><th>Số lượt</th><th>Điểm cao nhất</th></tr></thead>
          <tbody>
            ${list.map((r) => `
              <tr>
                <td>${maHoaHTML(r.title)}</td>
                <td>${maHoaHTML(r.subject || "")}</td>
                <td>${maHoaHTML(r.hocKy || "—")}</td>
                <td>${r.attempts}</td>
                <td><strong>${Number(r.bestScore || 0).toFixed(2)}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }
  modal.hidden = false;
}

function inVungModal(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  document.body.classList.add("printing-modal");
  el.closest(".app-modal")?.classList.add("print-target");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("printing-modal");
    el.closest(".app-modal")?.classList.remove("print-target");
  }, 300);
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

function taoHtmlThongKeNangCao(parsed) {
  if (!Array.isArray(parsed) || parsed.length === 0) return "";
  // 1. Top học sinh (theo điểm cao nhất / trung bình)
  const byStudent = new Map();
  const wrongStats = new Map();

  parsed.forEach((r) => {
    const key = `${r.hoTen}__${r.lop}`;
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
              const qKey = String(c.q).replace(/<[^>]*>/g, " ").trim().slice(0, 120);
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
    .sort((a, b) => b.max - a.max || (b.total / b.count) - (a.total / a.count))
    .slice(0, 10);
  const topWrong = [...wrongStats.values()]
    .filter((w) => w.wrong > 0)
    .sort((a, b) => (b.wrong / b.total) - (a.wrong / a.total))
    .slice(0, 5);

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

function ganNutAiGiaiThichCauSai(cauHoi, dapAnDaChon) {
  if (!ESSAY_API_URL) return;
  cauHoi.forEach((q, idx) => {
    if ((q.type === "multiple" || !q.type) && Number(dapAnDaChon[idx]) !== Number(q.ans)) {
      const qEl = document.querySelector(`.question-item[data-question-index="${idx}"]`);
      if (!qEl || qEl.querySelector(".btn-ai-explain")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary btn-sm btn-ai-explain";
      btn.textContent = "🤖 Nhờ AI giải thích câu sai";
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Đang hỏi AI...";
        try {
          const chuCaiDung = layChuCaiHienThi(idx, q.ans);
          const chuCaiChon = Number.isInteger(dapAnDaChon[idx]) ? layChuCaiHienThi(idx, dapAnDaChon[idx]) : "";
          const res = await fetch(ESSAY_API_URL, {
            method: "POST",
            body: JSON.stringify({
              action: "explainQuestion",
              question: q.q,
              correctAnswer: `${chuCaiDung ? `${chuCaiDung}. ` : ""}${q.opts[q.ans] || ""}`,
              studentAnswer: Number.isInteger(dapAnDaChon[idx])
                ? `${chuCaiChon ? `${chuCaiChon}. ` : ""}${q.opts[dapAnDaChon[idx]] || ""}`
                : ""
            })
          });
          const data = await res.json();
          if (!data.success) throw new Error(data.error || "Không thể giải thích");
          const box = document.createElement("div");
          box.className = "question-explanation";
          box.innerHTML = `<strong>AI giải thích:</strong> ${maHoaHTML(data.explanation)}`;
          renderMathTrong(box);
          qEl.appendChild(box);
          btn.remove();
        } catch (err) {
          alert(`Không thể gọi AI giải thích: ${err.message}`);
          btn.disabled = false;
          btn.textContent = "🤖 Nhờ AI giải thích câu sai";
        }
      });
      qEl.appendChild(btn);
    }
  });
}
