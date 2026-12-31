const LESSONS_SHEET = "Lessons";
const QUIZ_RESULTS_SHEET = "QuizResults";
const TEACHER_ACCOUNTS_SHEET = "TeacherAccounts";
const LESSON_HEADERS = [
  "ID",
  "TieuDe",
  "TomTat",
  "CauHoiJSON",
  "ChuDe",
  "MonHoc",
  "GiaoVien",
  "NgayTao",
  "NgayCapNhat",
  "GiaoVienTaiKhoan",
  "LopHoc",
  "ThoiLuongPhut",
  "TronCauHoi",
  "TronDapAn",
  "TrangThai",
  "MaTruyCap",
  "ThoiGianMo",
  "ThoiGianDong",
  "GioiHanLuotNop",
  "HocKy",
  "ChiKiemTra",
  "MetaJSON",
  "TaiLieuJSON"
];
const TEACHER_ACCOUNT_HEADERS = [
  "TenDangNhap",
  "TenHienThi",
  "VaiTro",
  "TrangThai",
  "NgayTao",
  "NgayCapNhat",
  "TenCuJSON",
  "MatKhauSalt",
  "MatKhauHash",
  "EmailCu",
  "PhienBanPhien",
  "MaTaiKhoan"
];
const PASSWORD_HASH_ITERATIONS = 100000;
const SESSION_LIFETIME_SECONDS = 8 * 60 * 60;
const LESSON_BACKEND_VERSION = "teacher-auth-v2.8";
const STUDENT_LESSONS_CACHE_KEY = "STUDENT_LESSONS_V28_JSON";
const STUDENT_LESSONS_CACHE_TTL_SECONDS = 480;
const SUBMISSION_DEDUP_CACHE_PREFIX = "SUBMIT_DEDUP_V1_";
const SUBMISSION_DEDUP_TTL_SECONDS = 300;
const MINDMAP_SUBMISSIONS_SHEET = "MindmapSubmissions";
const MINDMAP_SUBMISSION_HEADERS = [
  "ThoiGian",
  "MaBaiNop",
  "Lop",
  "TenNhom",
  "DanhSachHocSinh",
  "SoThanhVien",
  "ChuDeBaiNop",
  "PromptDaDung",
  "KieuBoCuc",
  "MindmapJSON",
  "Diem",
  "NhanXetGV"
];
const MINDMAP_DEDUP_CACHE_PREFIX = "MM_SUBMIT_DEDUP_V1_";
const WORD_SUBMISSIONS_SHEET = "WordSubmissions";
const WORD_SUBMISSION_HEADERS = [
  "ThoiGian",
  "MaBaiNop",
  "Lop",
  "TenNhom",
  "DanhSachHocSinh",
  "SoThanhVien",
  "TieuDeBai",
  "CauHinhTrangJSON",
  "ThongKeKyNangJSON",
  "NoiDungHTML",
  "Diem",
  "NhanXetGV"
];
const WORD_DEDUP_CACHE_PREFIX = "WD_SUBMIT_DEDUP_V1_";
const WORD_SUBMISSION_HTML_MAX = 46000;
const HONOR_ROLL_VER_KEY = "HONOR_ROLL_CACHE_VER";
const HONOR_ROLL_CACHE_PREFIX = "HONOR_ROLL_V1_";
const HONOR_ROLL_CACHE_TTL_SECONDS = 30;
const QUIZ_RESULT_HEADERS = [
  "Ngay",
  "HoTen",
  "Lop",
  "BaiHoc",
  "Diem",
  "MaBaiHoc",
  "ChiTietJSON",
  "ThoiGianLamGiay"
];

function clearHonorRollCache() {
  try {
    CacheService.getScriptCache().put(HONOR_ROLL_VER_KEY, String(Date.now()), 21600);
  } catch (_) {}
}

function parseScoreNumber(val) {
  if (typeof val === "number" && isFinite(val)) {
    return Math.round(Math.max(0, Math.min(10, val)) * 100) / 100;
  }
  const s = String(val === null || val === undefined ? "" : val).trim().replace(/\s+/g, "").replace(/,/g, ".");
  if (!s) return 0;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return 0;
  const n = Number(m[0]);
  if (!isFinite(n)) return 0;
  return Math.round(Math.max(0, Math.min(10, n)) * 100) / 100;
}

function normalizeStudentClass(raw) {
  let s = String(raw === null || raw === undefined ? "" : raw).trim();
  if (!s) return "";
  s = s.replace(/^(?:lớp|lop)\s+/i, "").replace(/\s+/g, "").toUpperCase().slice(0, 30);
  return s;
}

function parseElapsedSec(val) {
  if (val === "" || val === null || val === undefined) return "";
  const s = String(val).trim().replace(/,/g, ".");
  if (!s) return "";
  const n = Number(s);
  if (!isFinite(n) || n < 0) return "";
  return Math.min(28800, Math.round(n));
}

function parseSubmissionDateMs(rawVal, displayVal) {
  if (rawVal instanceof Date && !isNaN(rawVal.getTime())) {
    return rawVal.getTime();
  }
  const s = String(displayVal || rawVal || "").trim();
  if (!s) return 0;
  const parsed = Date.parse(s);
  if (isFinite(parsed)) return parsed;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    return new Date(
      Number(m[3]),
      Number(m[2]) - 1,
      Number(m[1]),
      Number(m[4] || 0),
      Number(m[5] || 0),
      Number(m[6] || 0)
    ).getTime();
  }
  return 0;
}

function clearStudentLessonsCache() {
  try {
    CacheService.getScriptCache().remove(STUDENT_LESSONS_CACHE_KEY);
  } catch (_) {}
}

function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : "";

    if (action === "health") {
      return jsonOutput({ success: true, version: LESSON_BACKEND_VERSION });
    }

    if (action === "getStudentLessons" || action === "getLessons" || action === "getLessonList") {
      return jsonOutput(getStudentLessonRows());
    }

    if (action === "getLessonDetail" || action === "getStudentLessonDetail") {
      return jsonOutput(getStudentLessonDetailById(
        e && e.parameter ? e.parameter.id : "",
        e && e.parameter ? (e.parameter.pin || "") : ""
      ));
    }

    if (action === "getHonorRoll") {
      return jsonOutput(getHonorRoll(e && e.parameter ? e.parameter : {}));
    }

    if (action === "lookupWordSubmission") {
      return jsonOutput(lookupWordSubmission(e && e.parameter ? e.parameter : {}));
    }

    if (action === "getResults" || action === "getAdminLessons" || action === "getWordSubmissions") {
      throw new Error("Cần đăng nhập giáo viên để truy cập dữ liệu quản trị");
    }

    return jsonOutput({ error: "Hành động không hợp lệ" });
  } catch (error) {
    return jsonOutput({
      success: false,
      error: error && error.message ? error.message : "Không thể xử lý yêu cầu"
    });
  }
}

function doPost(e) {
  let request = {};
  try {
    request = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : "{}");

    if (request.action === "login") {
      const login = loginTeacher(
        request.username,
        request.password,
        request.passwordProof,
        request.passwordSalt
      );
      const user = login.user;
      return jsonOutput({ success: true, user, sessionToken: login.sessionToken });
    }

    if (request.action === "getLoginSalt") {
      return jsonOutput({
        success: true,
        salt: getLoginSalt(request.username)
      });
    }

    if (request.action === "migrateLegacyLessonOwners") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      const migrated = migrateLegacyLessonOwnersOnce();
      clearStudentLessonsCache();
      return jsonOutput({
        success: true,
        migrated
      });
    }

    if (request.action === "importLegacyLessons") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      const result = withScriptLock(importLegacyLessonsFromConfiguredSheet);
      clearStudentLessonsCache();
      return jsonOutput({ success: true, ...result });
    }

    if (request.action === "listTeacherAccounts") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      return jsonOutput({ success: true, accounts: getTeacherAccounts() });
    }

    if (request.action === "saveTeacherAccount") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      const password = request.password === undefined || request.password === null
        ? ""
        : String(request.password);
      if (password && !isValidPassword(password)) {
        throw new Error("Mật khẩu phải có từ 12 đến 128 ký tự");
      }
      const passwordRecord = password ? createPasswordRecord(password) : null;
      return jsonOutput({
        success: true,
        account: withScriptLock(() => saveTeacherAccount(request, user, passwordRecord))
      });
    }

    if (request.action === "setTeacherAccountActive") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      withScriptLock(() => setTeacherAccountActive(request.username, request.active, user));
      return jsonOutput({ success: true });
    }

    if (request.action === "deleteTeacherAccount") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      withScriptLock(() => deleteTeacherAccount(request.username, user));
      return jsonOutput({ success: true });
    }

    if (request.action === "getResults") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      return jsonOutput({ success: true, data: getResultRows() });
    }

    if (request.action === "updateResultScore") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      withScriptLock(() => updateResultScore(request));
      return jsonOutput({ success: true });
    }

    if (request.action === "deleteResult" || request.action === "deleteResults") {
      const user = authenticateSession(request.sessionToken);
      requireAdmin(user);
      const items = request.action === "deleteResult"
        ? [{
          rowNumber: request.rowNumber,
          ngay: request.ngay,
          hoTen: request.hoTen,
          lop: request.lop,
          baiHoc: request.baiHoc
        }]
        : request.items;
      const deleted = withScriptLock(() => deleteResultRows(items));
      return jsonOutput({ success: true, deleted });
    }

    if (request.action === "getAdminLessons") {
      requireTeacher(request.sessionToken);
      return jsonOutput({ success: true, data: getLessonRows() });
    }

    if (request.action === "getStudentLessonDetail") {
      return jsonOutput(getStudentLessonDetailById(request.id, request.pin || ""));
    }

    if (request.action === "saveLesson") {
      const user = requireTeacher(request.sessionToken);
      withScriptLock(() => saveLesson(request, user));
      return textOutput("Updated");
    }

    if (request.action === "deleteLesson") {
      const user = requireTeacher(request.sessionToken);
      const deleted = withScriptLock(() => deleteLesson(request.id, user));
      return textOutput(deleted ? "Deleted" : "Not found");
    }

    if (request.action === "submitQuiz") {
      const result = submitQuiz(request);
      return jsonOutput(result);
    }

    if (request.action === "generateLessonWithAI") {
      const user = requireTeacher(request.sessionToken);
      const result = proxyGenerateLessonWithAI(request, user);
      return jsonOutput(result);
    }

    if (request.action === "submitMindmap") {
      const result = submitMindmap(request);
      return jsonOutput(result);
    }

    if (request.action === "getMindmapSubmissions") {
      requireTeacher(request.sessionToken);
      return jsonOutput(getMindmapSubmissions());
    }

    if (request.action === "gradeMindmapSubmission") {
      requireTeacher(request.sessionToken);
      const result = withScriptLock(() => gradeMindmapSubmission(request));
      return jsonOutput(result);
    }

    if (request.action === "deleteMindmapSubmission") {
      requireAdmin(authenticateSession(request.sessionToken));
      const result = withScriptLock(() => deleteMindmapSubmission(request));
      return jsonOutput(result);
    }

    if (request.action === "submitWordSubmission") {
      return jsonOutput(submitWordSubmission(request));
    }

    if (request.action === "lookupWordSubmission") {
      return jsonOutput(lookupWordSubmission(request));
    }

    if (request.action === "getWordSubmissions") {
      requireTeacher(request.sessionToken);
      return jsonOutput(getWordSubmissions(request));
    }

    if (request.action === "getWordSubmissionDetail") {
      requireTeacher(request.sessionToken);
      return jsonOutput(getWordSubmissionDetail(request));
    }

    if (request.action === "gradeWordSubmission") {
      requireTeacher(request.sessionToken);
      const result = withScriptLock(() => gradeWordSubmission(request), 15000);
      return jsonOutput(result);
    }

    if (request.action === "deleteWordSubmission") {
      requireTeacher(request.sessionToken);
      const result = withScriptLock(() => deleteWordSubmission(request), 15000);
      return jsonOutput(result);
    }

    return textOutput("Unknown action");
  } catch (error) {
    console.error("Lesson backend failed:", error);
    if ([
      "login",
      "getLoginSalt",
      "listTeacherAccounts",
      "saveTeacherAccount",
      "setTeacherAccountActive",
      "deleteTeacherAccount",
      "migrateLegacyLessonOwners",
      "importLegacyLessons",
      "getAdminLessons",
      "getStudentLessonDetail",
      "submitQuiz",
      "generateLessonWithAI",
      "getResults",
      "updateResultScore",
      "deleteResult",
      "deleteResults",
      "submitMindmap",
      "getMindmapSubmissions",
      "gradeMindmapSubmission",
      "deleteMindmapSubmission",
      "submitWordSubmission",
      "lookupWordSubmission",
      "getWordSubmissions",
      "getWordSubmissionDetail",
      "gradeWordSubmission",
      "deleteWordSubmission"
    ].includes(request.action)) {
      return jsonOutput({
        success: false,
        error: error && error.message ? error.message : "Không thể xử lý yêu cầu"
      });
    }
    return textOutput(`Error: ${error && error.message ? error.message : "Không thể xử lý yêu cầu"}`);
  }
}

function withScriptLock(callback, timeoutMs = 20000) {
  const lock = LockService.getScriptLock();
  lock.waitLock(timeoutMs);
  try {
    return callback();
  } finally {
    lock.releaseLock();
  }
}

function openSpreadsheet() {
  const properties = PropertiesService.getScriptProperties();
  const spreadsheetId =
    properties.getProperty("LESSON_SPREADSHEET_ID") ||
    properties.getProperty("ESSAY_SPREADSHEET_ID");

  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }

  const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (activeSpreadsheet) {
    return activeSpreadsheet;
  }

  throw new Error(
    "Chưa cấu hình Google Sheet. Hãy đặt LESSON_SPREADSHEET_ID trong Script Properties."
  );
}

function getOrCreateSheet(name, headers) {
  const spreadsheet = openSpreadsheet();
  let sheet = spreadsheet.getSheetByName(name);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }

  return sheet;
}

function getAuthConfiguration() {
  const properties = PropertiesService.getScriptProperties();
  const initialAdminUsername = normalizeUsername(
    properties.getProperty("INITIAL_ADMIN_USERNAME") || "admin"
  );
  const initialAdminPassword = properties.getProperty("INITIAL_ADMIN_PASSWORD") || "";

  if (!isValidUsername(initialAdminUsername)) {
    throw new Error("INITIAL_ADMIN_USERNAME không hợp lệ");
  }
  if (initialAdminPassword && !isValidPassword(initialAdminPassword)) {
    throw new Error("INITIAL_ADMIN_PASSWORD phải có từ 12 đến 128 ký tự");
  }
  return { initialAdminUsername, initialAdminPassword };
}

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

function isValidUsername(username) {
  return typeof username === "string"
    && username.length >= 3
    && username.length <= 30
    && /^[a-z0-9][a-z0-9._-]{2,29}$/.test(username);
}

function isValidPassword(password) {
  return typeof password === "string" && password.length >= 12 && password.length <= 128;
}

function isValidPasswordProof(passwordProof) {
  return typeof passwordProof === "string" && /^[A-Za-z0-9_-]{43}$/.test(passwordProof);
}

function isValidPasswordSalt(passwordSalt) {
  return typeof passwordSalt === "string" && /^[A-Za-z0-9_-]{43}$/.test(passwordSalt);
}

function getLoginSalt(usernameValue) {
  const username = normalizeUsername(usernameValue);
  if (!isValidUsername(username)) return null;

  const account = findTeacherAccountRow(getTeacherAccountSheet(), username);
  if (!account || !accountIsActive(account.values[3])) return null;
  const salt = String(account.values[7] || "");
  return salt || null;
}

function checkLoginRateLimit(username) {
  const cache = CacheService.getScriptCache();
  const cacheKey = `teacher-login:${username}`;
  const attempts = Number(cache.get(cacheKey) || 0);
  if (attempts >= 10) {
    throw new Error("Đăng nhập thất bại quá nhiều lần. Vui lòng thử lại sau một phút.");
  }
  cache.put(cacheKey, String(attempts + 1), 60);
}

function clearLoginRateLimit(username) {
  CacheService.getScriptCache().remove(`teacher-login:${username}`);
}

function createPasswordRecord(password) {
  const salt = `${Utilities.getUuid()}${Utilities.getUuid()}`;
  return { salt, hash: derivePasswordHash(password, salt) };
}

function derivePasswordHash(password, salt) {
  const passwordBytes = Utilities.newBlob(password).getBytes();
  const firstBlock = Utilities.newBlob(salt).getBytes().concat([0, 0, 0, 1]);
  let current = Utilities.computeHmacSha256Signature(firstBlock, passwordBytes);
  const derivedKey = current.slice();

  for (let iteration = 1; iteration < PASSWORD_HASH_ITERATIONS; iteration += 1) {
    current = Utilities.computeHmacSha256Signature(current, passwordBytes);
    for (let index = 0; index < derivedKey.length; index += 1) {
      derivedKey[index] ^= current[index];
    }
  }

  return Utilities.base64EncodeWebSafe(derivedKey).replace(/=+$/g, "");
}

function constantTimeEquals(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) {
    return false;
  }
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function initializeConfiguredAdmin(username, password, config, suppliedPasswordRecord) {
  if (
    username !== config.initialAdminUsername
    || !config.initialAdminPassword
    || password !== config.initialAdminPassword
  ) {
    return null;
  }

  const passwordRecord = suppliedPasswordRecord
    && isValidPasswordSalt(suppliedPasswordRecord.salt)
    && isValidPasswordProof(suppliedPasswordRecord.hash)
    ? suppliedPasswordRecord
    : createPasswordRecord(password);
  return withScriptLock(() => {
    const properties = PropertiesService.getScriptProperties();
    if (properties.getProperty("INITIAL_ADMIN_PASSWORD") !== password) return null;
    const sheet = getTeacherAccountSheet();
    const existing = findTeacherAccountRow(sheet, username);
    const now = new Date();
    let rowNumber;

    if (existing) {
      rowNumber = existing.rowNumber;
      const displayName = String(existing.values[1] || "").trim() || username;
      sheet.getRange(rowNumber, 2, 1, 3).setValues([[displayName, "admin", true]]);
      sheet.getRange(rowNumber, 6).setValue(now);
      sheet.getRange(rowNumber, 11).setValue(Number(existing.values[10] || 0) + 1);
    } else {
      sheet.appendRow([
        username,
        username,
        "admin",
        true,
        now,
        now,
        "[]",
        "",
        "",
        "",
        0,
        Utilities.getUuid()
      ]);
      rowNumber = sheet.getLastRow();
    }

    sheet.getRange(rowNumber, 8, 1, 2).setValues([[passwordRecord.salt, passwordRecord.hash]]);
    properties.deleteProperty("INITIAL_ADMIN_PASSWORD");
    return findTeacherAccountRow(sheet, username);
  });
}

function loginTeacher(usernameValue, password, passwordProof, passwordSalt) {
  const username = normalizeUsername(usernameValue);
  const hasPassword = isValidPassword(password);
  const hasPasswordProof = isValidPasswordProof(passwordProof);
  if (!isValidUsername(username) || (!hasPassword && !hasPasswordProof)) {
    throw new Error("Tên đăng nhập hoặc mật khẩu không đúng");
  }
  checkLoginRateLimit(username);

  const config = getAuthConfiguration();
  const sheet = getTeacherAccountSheet();
  let account = findTeacherAccountRow(sheet, username);
  let usedBootstrapPassword = false;
  const hasStoredPassword = account && account.values[7] && account.values[8];
  if (
    username === config.initialAdminUsername
    && config.initialAdminPassword
    && !hasStoredPassword
  ) {
    const suppliedPasswordRecord = isValidPasswordSalt(passwordSalt) && hasPasswordProof
      ? { salt: passwordSalt, hash: passwordProof }
      : null;
    const initialized = initializeConfiguredAdmin(
      username,
      password,
      config,
      suppliedPasswordRecord
    );
    if (initialized) {
      account = initialized;
      usedBootstrapPassword = true;
    } else account = findTeacherAccountRow(sheet, username);
  }

  if (
    username === config.initialAdminUsername
    && !config.initialAdminPassword
    && (!account || !account.values[7] || !account.values[8])
  ) {
    throw new Error(
      "Tài khoản quản trị chưa được khởi tạo. Hãy đặt INITIAL_ADMIN_PASSWORD trong Script Properties rồi thử lại."
    );
  }

  if (
    !account
    || !accountIsActive(account.values[3])
    || !account.values[7]
    || !account.values[8]
    || (!usedBootstrapPassword && !(hasPasswordProof
      ? constantTimeEquals(passwordProof, String(account.values[8]))
      : hasPassword && constantTimeEquals(
        derivePasswordHash(password, String(account.values[7])),
        String(account.values[8])
      )))
  ) {
    throw new Error("Tên đăng nhập hoặc mật khẩu không đúng");
  }

  const currentAccount = findTeacherAccountRow(sheet, username);
  if (
    !currentAccount
    || !accountIsActive(currentAccount.values[3])
    || !["admin", "teacher"].includes(String(currentAccount.values[2]))
  ) {
    throw new Error("Tên đăng nhập hoặc mật khẩu không đúng");
  }

  clearLoginRateLimit(username);
  if (
    username === config.initialAdminUsername
    && String(currentAccount.values[2]) === "admin"
    && config.initialAdminPassword
  ) {
    PropertiesService.getScriptProperties().deleteProperty("INITIAL_ADMIN_PASSWORD");
  }
  const user = {
    username,
    name: String(currentAccount.values[1] || "").trim() || username,
    role: String(currentAccount.values[2]),
    active: true,
    previousNames: parsePreviousTeacherNames(currentAccount.values[6])
  };
  return {
    user,
    sessionToken: createSessionToken(
      username,
      String(currentAccount.values[11]),
      Number(currentAccount.values[10] || 0)
    )
  };
}

function getSessionSecret() {
  const properties = PropertiesService.getScriptProperties();
  let secret = properties.getProperty("TEACHER_SESSION_SECRET");
  if (secret) return secret;

  return withScriptLock(() => {
    secret = properties.getProperty("TEACHER_SESSION_SECRET");
    if (!secret) {
      secret = `${Utilities.getUuid()}${Utilities.getUuid()}${Utilities.getUuid()}`;
      properties.setProperty("TEACHER_SESSION_SECRET", secret);
    }
    return secret;
  });
}

function createSessionToken(username, accountId, sessionVersion) {
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify({
    username,
    accountId,
    sessionVersion,
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_LIFETIME_SECONDS,
    nonce: Utilities.getUuid()
  })).replace(/=+$/g, "");
  const signature = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(payload, getSessionSecret())
  ).replace(/=+$/g, "");
  return `${payload}.${signature}`;
}

function authenticateSession(sessionToken) {
  if (typeof sessionToken !== "string" || sessionToken.length > 2048) {
    throw new Error("Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại.");
  }

  try {
    const parts = sessionToken.split(".");
    if (parts.length !== 2) throw new Error("Invalid session token");
    const expectedSignature = Utilities.base64EncodeWebSafe(
      Utilities.computeHmacSha256Signature(parts[0], getSessionSecret())
    ).replace(/=+$/g, "");
    if (!constantTimeEquals(parts[1], expectedSignature)) throw new Error("Invalid session signature");

    const payload = JSON.parse(
      Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString()
    );
    if (
      !isValidUsername(payload.username)
      || typeof payload.accountId !== "string"
      || !Number.isFinite(Number(payload.expiresAt))
      || Number(payload.expiresAt) <= Math.floor(Date.now() / 1000)
    ) {
      throw new Error("Expired session");
    }

    const account = findTeacherAccountRow(getTeacherAccountSheet(), payload.username);
    if (!account || !accountIsActive(account.values[3])) {
      throw new Error("Inactive account");
    }
    if (
      String(account.values[11] || "") !== payload.accountId
      || Number(account.values[10] || 0) !== Number(payload.sessionVersion)
    ) {
      throw new Error("Session revoked");
    }
    if (!["admin", "teacher"].includes(String(account.values[2]))) {
      throw new Error("Invalid account role");
    }
    return {
      username: normalizeUsername(payload.username),
      name: String(account.values[1] || "").trim() || normalizeUsername(payload.username),
      role: String(account.values[2]),
      active: true
    };
  } catch (error) {
    throw new Error("Phiên đăng nhập đã hết hoặc không hợp lệ. Hãy đăng nhập lại.");
  }
}

function getTeacherAccountSheet() {
  const sheet = getOrCreateSheet(TEACHER_ACCOUNTS_SHEET, TEACHER_ACCOUNT_HEADERS);
  const headers = sheet.getRange(1, 1, 1, TEACHER_ACCOUNT_HEADERS.length).getValues()[0];

  if (String(headers[0] || "").trim() === "Email") {
    headers[0] = "TenDangNhap";
    headers[9] = "EmailCu";
    sheet.getRange(1, 1, 1, TEACHER_ACCOUNT_HEADERS.length).setValues([headers]);
    migrateLegacyTeacherUsernames(sheet);
  }
  TEACHER_ACCOUNT_HEADERS.forEach((header, index) => {
    if (!headers[index]) sheet.getRange(1, index + 1).setValue(header);
  });
  ensureTeacherAccountSessionMetadata(sheet);
  return sheet;
}

function ensureTeacherAccountSessionMetadata(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const metadata = sheet.getRange(2, 11, lastRow - 1, 2).getValues();
  let changed = false;
  for (let index = 0; index < metadata.length; index += 1) {
    if (metadata[index][0] === "" || metadata[index][0] === null) {
      metadata[index][0] = 0;
      changed = true;
    }
    if (!metadata[index][1]) {
      metadata[index][1] = Utilities.getUuid();
      changed = true;
    }
  }
  if (changed) sheet.getRange(2, 11, metadata.length, 2).setValues(metadata);
}

function migrateLegacyTeacherUsernames(sheet) {
  const rows = sheet.getDataRange().getValues();
  const usedUsernames = new Set();
  const usernames = [];
  const legacyEmails = [];

  for (let index = 1; index < rows.length; index += 1) {
    const legacyEmail = String(rows[index][0] || "").trim().toLowerCase();
    if (!legacyEmail) {
      usernames.push([""]);
      legacyEmails.push([""]);
      continue;
    }
    const localPart = legacyEmail.split("@")[0];
    let base = localPart.replace(/[^a-z0-9._-]/g, "_").replace(/^[._-]+/, "");
    if (base.length < 3) base = `gv${base}`.padEnd(3, "0");
    base = base.slice(0, 30);
    let username = base;
    let suffix = 2;
    while (usedUsernames.has(username)) {
      const ending = `-${suffix}`;
      username = `${base.slice(0, 30 - ending.length)}${ending}`;
      suffix += 1;
    }
    usedUsernames.add(username);
    usernames.push([username]);
    legacyEmails.push([legacyEmail]);
  }

  if (usernames.length) {
    sheet.getRange(2, 1, usernames.length, 1).setValues(usernames);
    sheet.getRange(2, 10, legacyEmails.length, 1).setValues(legacyEmails);
  }
}

function findTeacherAccountRow(sheet, username) {
  const normalizedUsername = normalizeUsername(username);
  const rows = sheet.getDataRange().getValues();
  for (let index = 1; index < rows.length; index += 1) {
    if (normalizeUsername(rows[index][0]) === normalizedUsername) {
      return { rowNumber: index + 1, values: rows[index] };
    }
  }
  return null;
}

function accountIsActive(value) {
  return value === true || String(value).trim().toLowerCase() === "true";
}

function parsePreviousTeacherNames(value) {
  if (!value) return [];
  try {
    const names = JSON.parse(String(value));
    return Array.isArray(names)
      ? names.filter((name) => typeof name === "string" && name.trim()).slice(0, 20)
      : [];
  } catch (error) {
    console.error("Teacher account name history is invalid:", error);
    return [];
  }
}

function requireTeacher(sessionToken) {
  const user = authenticateSession(sessionToken);
  if (!["admin", "teacher"].includes(user.role)) throw new Error("Tài khoản không có quyền giáo viên");
  return user;
}

function requireAdmin(user) {
  if (!user || user.role !== "admin") throw new Error("Chỉ quản trị viên mới được thực hiện thao tác này");
}

function getTeacherAccounts() {
  const sheet = getTeacherAccountSheet();
  const rows = sheet.getDataRange().getValues();
  return rows.slice(1).filter((row) => row[0]).map((row) => ({
    username: normalizeUsername(row[0]),
    name: String(row[1] || ""),
    role: String(row[2] || ""),
    active: accountIsActive(row[3]),
    passwordSet: Boolean(row[8]),
    createdAt: row[4] instanceof Date ? row[4].toISOString() : String(row[4] || ""),
    updatedAt: row[5] instanceof Date ? row[5].toISOString() : String(row[5] || ""),
    previousNames: parsePreviousTeacherNames(row[6])
  }));
}

function migrateLegacyLessonOwners() {
  const usernameByTeacherName = new Map();
  const ambiguousNames = new Set();
  const accounts = getTeacherAccounts();
  accounts.forEach((account) => {
    [account.name].concat(account.previousNames).forEach((name) => {
      const key = String(name || "").trim().toLowerCase();
      if (!key || ambiguousNames.has(key)) return;
      const currentUsername = usernameByTeacherName.get(key);
      if (currentUsername && currentUsername !== account.username) {
        usernameByTeacherName.delete(key);
        ambiguousNames.add(key);
        return;
      }
      usernameByTeacherName.set(key, account.username);
    });
  });

  const accountRows = getTeacherAccountSheet().getDataRange().getValues();
  const usernameByLegacyEmail = new Map();
  accountRows.slice(1).forEach((row) => {
    const legacyEmail = String(row[9] || "").trim().toLowerCase();
    if (legacyEmail) usernameByLegacyEmail.set(legacyEmail, normalizeUsername(row[0]));
  });

  const sheet = getLessonSheet();
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return;

  const ownerValues = rows.slice(1).map((row) => [row[9] || ""]);
  let hasChanges = false;
  for (let index = 1; index < rows.length; index += 1) {
    const currentOwner = String(rows[index][9] || "").trim().toLowerCase();
    if (currentOwner) {
      const migratedOwner = usernameByLegacyEmail.get(currentOwner);
      if (migratedOwner && migratedOwner !== currentOwner) {
        ownerValues[index - 1][0] = migratedOwner;
        hasChanges = true;
      }
      continue;
    }
    const teacherName = String(rows[index][6] || "").trim().toLowerCase();
    const username = usernameByTeacherName.get(teacherName);
    if (username) {
      ownerValues[index - 1][0] = username;
      hasChanges = true;
    }
  }
  if (hasChanges) sheet.getRange(2, 10, ownerValues.length, 1).setValues(ownerValues);
}

function migrateLegacyLessonOwnersOnce() {
  const properties = PropertiesService.getScriptProperties();
  const migrationKey = "LESSON_OWNER_MIGRATION_VERSION";
  if (properties.getProperty(migrationKey) === "1") return false;

  return withScriptLock(() => {
    if (properties.getProperty(migrationKey) === "1") return false;
    migrateLegacyLessonOwners();
    properties.setProperty(migrationKey, "1");
    return true;
  });
}

function importLegacyLessonsFromConfiguredSheet() {
  const legacySpreadsheetId = String(
    PropertiesService.getScriptProperties().getProperty("LEGACY_LESSON_SPREADSHEET_ID") || ""
  ).trim();
  if (!legacySpreadsheetId) {
    throw new Error("Chưa cấu hình LEGACY_LESSON_SPREADSHEET_ID trong Script Properties");
  }

  const destinationSpreadsheet = openSpreadsheet();
  if (legacySpreadsheetId === destinationSpreadsheet.getId()) {
    throw new Error("Sheet cũ phải khác LESSON_SPREADSHEET_ID hiện tại");
  }

  const legacySpreadsheet = SpreadsheetApp.openById(legacySpreadsheetId);
  const legacySheet = legacySpreadsheet.getSheets().find(
    (sheet) => sheet.getName().trim().toLowerCase() === LESSONS_SHEET.toLowerCase()
  );
  if (!legacySheet) {
    throw new Error("Không tìm thấy tab Lessons trong Google Sheet cũ");
  }

  const legacyRows = legacySheet.getDataRange().getValues();
  if (!legacyRows.length || String(legacyRows[0][0] || "").trim().toLowerCase() !== "id") {
    throw new Error("Tab Lessons cũ không có cột ID ở vị trí đầu tiên");
  }

  const destinationSheet = getLessonSheet();
  const destinationRows = destinationSheet.getDataRange().getValues();
  const knownIds = new Set(destinationRows.slice(1).map((row) => String(row[0] || "").trim()));
  const rowsToImport = [];
  let skipped = 0;
  legacyRows.slice(1).forEach((row) => {
    const id = String(row[0] || "").trim();
    if (!id) return;
    if (knownIds.has(id)) {
      skipped += 1;
      return;
    }

    const lessonRow = Array(LESSON_HEADERS.length).fill("");
    row.slice(0, LESSON_HEADERS.length).forEach((value, index) => {
      lessonRow[index] = value;
    });
    lessonRow[0] = id;
    rowsToImport.push(lessonRow);
    knownIds.add(id);
  });

  if (rowsToImport.length) {
    destinationSheet.getRange(
      destinationSheet.getLastRow() + 1,
      1,
      rowsToImport.length,
      LESSON_HEADERS.length
    ).setValues(rowsToImport);
    migrateLegacyLessonOwners();
  }

  return { imported: rowsToImport.length, skipped };
}

function ensureAnotherActiveAdmin(sheet, username) {
  const rows = sheet.getDataRange().getValues();
  const otherAdminExists = rows.slice(1).some((row) => (
    normalizeUsername(row[0]) !== username
    && row[2] === "admin"
    && accountIsActive(row[3])
  ));
  if (!otherAdminExists) throw new Error("Không thể khóa, xóa hoặc hạ quyền quản trị viên cuối cùng");
}

function saveTeacherAccount(request, currentUser, passwordRecord) {
  const config = getAuthConfiguration();
  const username = normalizeUsername(request.username);
  const name = String(request.name || "").trim();
  const role = String(request.role || "");
  const password = request.password === undefined || request.password === null
    ? ""
    : String(request.password);
  if (!isValidUsername(username)) throw new Error("Tên đăng nhập phải có 3-30 ký tự: chữ, số, dấu chấm, gạch ngang hoặc gạch dưới");
  if (!name || name.length > 100) throw new Error("Tên hiển thị phải có từ 1 đến 100 ký tự");
  if (!["admin", "teacher"].includes(role)) throw new Error("Vai trò tài khoản không hợp lệ");
  if (password && !isValidPassword(password)) throw new Error("Mật khẩu phải có từ 12 đến 128 ký tự");
  if (password && !passwordRecord) throw new Error("Không thể tạo mã bảo vệ mật khẩu");
  if (username === config.initialAdminUsername && role !== "admin") {
    throw new Error("Không thể hạ quyền quản trị viên khởi tạo");
  }

  const sheet = getTeacherAccountSheet();
  const existing = findTeacherAccountRow(sheet, username);
  const now = new Date();
  if (existing) {
    if (username === currentUser.username && role !== String(existing.values[2])) {
      throw new Error("Không thể thay đổi vai trò của tài khoản đang đăng nhập");
    }
    const wasActiveAdmin = existing.values[2] === "admin" && accountIsActive(existing.values[3]);
    if (wasActiveAdmin && role !== "admin") ensureAnotherActiveAdmin(sheet, username);
    if (!existing.values[8] && !password) {
      throw new Error("Hãy đặt mật khẩu mới cho tài khoản chưa có mật khẩu");
    }
    const previousNames = parsePreviousTeacherNames(existing.values[6]);
    const oldName = String(existing.values[1] || "").trim();
    if (oldName && oldName !== name && !previousNames.some((value) => value.toLowerCase() === oldName.toLowerCase())) {
      previousNames.push(oldName);
    }
    sheet.getRange(existing.rowNumber, 2, 1, 2).setValues([[name, role]]);
    sheet.getRange(existing.rowNumber, 6).setValue(now);
    sheet.getRange(existing.rowNumber, 7).setValue(JSON.stringify(previousNames.slice(-20)));
    if (password) {
      sheet.getRange(existing.rowNumber, 8, 1, 2).setValues([[passwordRecord.salt, passwordRecord.hash]]);
      sheet.getRange(existing.rowNumber, 11).setValue(Number(existing.values[10] || 0) + 1);
    }
    return {
      username,
      name,
      role,
      active: accountIsActive(existing.values[3]),
      previousNames
    };
  }

  if (!password) throw new Error("Cần đặt mật khẩu cho tài khoản mới");
  sheet.appendRow([
    username,
    name,
    role,
    true,
    now,
    now,
    "[]",
    passwordRecord.salt,
    passwordRecord.hash,
    "",
    0,
    Utilities.getUuid()
  ]);
  return { username, name, role, active: true, previousNames: [] };
}

function setTeacherAccountActive(usernameValue, active, currentUser) {
  if (typeof active !== "boolean") throw new Error("Trạng thái tài khoản không hợp lệ");
  const username = normalizeUsername(usernameValue);
  const config = getAuthConfiguration();
  if (username === config.initialAdminUsername && !active) {
    throw new Error("Không thể khóa tài khoản quản trị viên khởi tạo");
  }
  if (username === currentUser.username && !active) throw new Error("Không thể tự khóa tài khoản đang đăng nhập");

  const sheet = getTeacherAccountSheet();
  const account = findTeacherAccountRow(sheet, username);
  if (!account) throw new Error("Không tìm thấy tài khoản giáo viên");
  if (!active && account.values[2] === "admin" && accountIsActive(account.values[3])) {
    ensureAnotherActiveAdmin(sheet, username);
  }
  if (accountIsActive(account.values[3]) !== active) {
    sheet.getRange(account.rowNumber, 4, 1, 1).setValue(active);
    sheet.getRange(account.rowNumber, 11).setValue(Number(account.values[10] || 0) + 1);
  }
  sheet.getRange(account.rowNumber, 6).setValue(new Date());
}

function deleteTeacherAccount(usernameValue, currentUser) {
  const username = normalizeUsername(usernameValue);
  const config = getAuthConfiguration();
  if (username === config.initialAdminUsername) throw new Error("Không thể xóa quản trị viên khởi tạo");
  if (username === currentUser.username) throw new Error("Không thể tự xóa tài khoản đang đăng nhập");

  const sheet = getTeacherAccountSheet();
  const account = findTeacherAccountRow(sheet, username);
  if (!account) throw new Error("Không tìm thấy tài khoản giáo viên");
  if (account.values[2] === "admin" && accountIsActive(account.values[3])) {
    ensureAnotherActiveAdmin(sheet, username);
  }
  sheet.deleteRow(account.rowNumber);
}

function getLessonSheet() {
  const sheet = getOrCreateSheet(LESSONS_SHEET, LESSON_HEADERS);
  LESSON_HEADERS.forEach((header, index) => {
    sheet.getRange(1, index + 1).setValue(header);
  });
  const ownerHeader = sheet.getRange(1, 10);
  if (!ownerHeader.getValue() || ownerHeader.getValue() === "GiaoVienEmail") {
    sheet.getRange(1, 10).setValue("GiaoVienTaiKhoan");
  }
  return sheet;
}

function getResultSheet() {
  const sheet = getOrCreateSheet(QUIZ_RESULTS_SHEET, QUIZ_RESULT_HEADERS);
  if (sheet.getLastRow() >= 1) {
    QUIZ_RESULT_HEADERS.forEach((h, i) => {
      if (!sheet.getRange(1, i + 1).getValue()) {
        sheet.getRange(1, i + 1).setValue(h);
      }
    });
  }
  return sheet;
}

function isLessonExamLocked(row) {
  const thoiLuong = Number(row[11] || 0);
  const hasPin = Boolean(String(row[15] || "").trim());
  const gioiHan = Number(row[18] || 0);
  const chiKiemTra = row[20] === true || String(row[20] || "").trim().toLowerCase() === "true";
  return thoiLuong > 0 || hasPin || gioiHan > 0 || chiKiemTra;
}

function checkLessonSchedule(row) {
  const moLuc = String(row[16] || "").trim();
  const dongLuc = String(row[17] || "").trim();
  const nowTime = Date.now();
  if (moLuc && Number.isFinite(Date.parse(moLuc)) && nowTime < Date.parse(moLuc)) {
    throw new Error(`Bài học/đề kiểm tra sẽ mở vào lúc ${new Date(moLuc).toLocaleString("vi-VN")}.`);
  }
  if (dongLuc && Number.isFinite(Date.parse(dongLuc)) && nowTime > Date.parse(dongLuc)) {
    throw new Error(`Bài học/đề kiểm tra đã đóng lúc ${new Date(dongLuc).toLocaleString("vi-VN")}.`);
  }
}

function sanitizeQuestionsForStudent(cauHoi, examLocked) {
  if (!Array.isArray(cauHoi)) return [];
  return cauHoi.map((q) => {
    if (!q || typeof q !== "object") return q;
    const copy = {};
    Object.keys(q).forEach((k) => {
      if (examLocked && ["ans", "answers", "explanation"].indexOf(k) !== -1) return;
      copy[k] = q[k];
    });
    if (examLocked && copy.type === "essay" && Array.isArray(copy.rubric)) {
      copy.rubric = copy.rubric.map((c) => ({
        criterion: c.criterion,
        maxPoints: c.maxPoints
      }));
    }
    return copy;
  });
}

function getStudentLessonRows() {
  const cache = CacheService.getScriptCache();
  try {
    const cached = cache.get(STUDENT_LESSONS_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}

  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    locked = lock.tryLock(2000);
    if (locked) {
      const cachedAfterLock = cache.get(STUDENT_LESSONS_CACHE_KEY);
      if (cachedAfterLock) {
        const parsedAfterLock = JSON.parse(cachedAfterLock);
        if (Array.isArray(parsedAfterLock)) return parsedAfterLock;
      }
    }
  } catch (_) {}

  try {
    const rows = getLessonRows();
    if (rows.length <= 1) return rows;
    const header = rows[0].slice();
    header[21] = "MetaJSON";
    header[22] = "TaiLieuJSON";
    const result = [header];
    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i];
      if (String(row[14] || "published").trim().toLowerCase() === "hidden") continue;
      const copy = row.slice();
      let questionCount = 0;
      let hasEssay = false;
      try {
        const qs = JSON.parse(copy[3] || "[]");
        if (Array.isArray(qs)) {
          questionCount = qs.length;
          hasEssay = qs.some((q) => q && q.type === "essay");
        }
      } catch (_) {}
      copy[3] = "";
      copy[15] = String(row[15] || "").trim() ? "1" : "";
      copy[20] = isLessonExamLocked(row) ? "true" : "false";
      copy[21] = JSON.stringify({
        questionCount,
        hasEssay,
        examLocked: isLessonExamLocked(row)
      });
      result.push(copy);
    }
    try {
      const serialized = JSON.stringify(result);
      if (serialized.length < 95000) {
        cache.put(STUDENT_LESSONS_CACHE_KEY, serialized, STUDENT_LESSONS_CACHE_TTL_SECONDS);
      }
    } catch (_) {}
    return result;
  } finally {
    if (locked) {
      try {
        lock.releaseLock();
      } catch (_) {}
    }
  }
}

function getStudentLessonDetailById(id, pin) {
  const targetId = String(id || "").trim();
  if (!targetId) throw new Error("Thiếu mã bài học");
  const rows = getLessonRows();
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    if (String(row[0] || "").trim() !== targetId) continue;
    if (String(row[14] || "published").trim().toLowerCase() === "hidden") {
      throw new Error("Bài học hiện đang được giáo viên ẩn");
    }
    checkLessonSchedule(row);
    const actualPin = String(row[15] || "").trim();
    if (actualPin) {
      const providedPin = String(pin || "").trim();
      if (!providedPin || providedPin !== actualPin) {
        return {
          success: false,
          pinRequired: true,
          error: providedPin ? "Mã truy cập chưa đúng. Vui lòng kiểm tra lại." : "Bài kiểm tra yêu cầu mã truy cập."
        };
      }
    }
    const examLocked = isLessonExamLocked(row);
    const copy = row.slice();
    let cauHoi = [];
    try {
      cauHoi = JSON.parse(copy[3] || "[]");
    } catch (_) {
      cauHoi = [];
    }
    copy[3] = JSON.stringify(sanitizeQuestionsForStudent(cauHoi, examLocked));
    copy[15] = actualPin ? "1" : "";
    copy[20] = examLocked ? "true" : "false";
    return { success: true, lesson: copy, examLocked };
  }
  throw new Error("Không tìm thấy bài học");
}

function getLessonListRows() {
  return getStudentLessonRows();
}

function getLessonDetailById(id) {
  return getStudentLessonDetailById(id, "");
}

function getLessonRows() {
  const sheet = getLessonSheet();
  if (sheet.getLastRow() < 1) return [];

  const values = sheet.getDataRange().getDisplayValues();
  if (values.length === 0 || values[0][0] !== "ID") {
    values.unshift(LESSON_HEADERS);
  }

  return values;
}

function getResultRows() {
  const sheet = getResultSheet();
  const range = sheet.getDataRange();
  const displayValues = range.getDisplayValues();
  const rawValues = range.getValues();
  const header = QUIZ_RESULT_HEADERS.slice();

  if (displayValues.length === 0) {
    return [header];
  }

  const hasHeader = displayValues[0][0] === "Ngay";
  const rows = displayValues.map((row, r) => {
    const copy = row.slice();
    if (hasHeader && r === 0) return copy;
    const rawScore = rawValues[r] && rawValues[r].length > 4 ? rawValues[r][4] : "";
    const scoreSource = (rawScore !== "" && rawScore !== null && rawScore !== undefined) ? rawScore : copy[4];
    if (copy.length > 4) {
      copy[4] = String(parseScoreNumber(scoreSource));
    }
    return copy;
  });

  if (!hasHeader) {
    rows.unshift(header);
  }

  return rows;
}

function getHonorRoll(params) {
  const lessonId = String(params && params.lessonId ? params.lessonId : "").trim().slice(0, 120);
  const rawPeriod = String(params && params.period ? params.period : "all").trim().toLowerCase();
  const period = (rawPeriod === "today" || rawPeriod === "week") ? rawPeriod : "all";
  const rawMinScore = (params && params.minScore !== undefined && params.minScore !== "") ? params.minScore : 8;
  const minScore = parseScoreNumber(rawMinScore);
  const rawLimit = Number(params && params.limit ? params.limit : 15);
  const limit = isFinite(rawLimit) ? Math.max(1, Math.min(30, Math.round(rawLimit))) : 15;

  const cache = CacheService.getScriptCache();
  let ver = "1";
  try {
    ver = cache.get(HONOR_ROLL_VER_KEY) || "1";
  } catch (_) {}
  let lessonHash = "AUTO";
  if (lessonId) {
    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, lessonId, Utilities.Charset.UTF_8);
    lessonHash = Utilities.base64EncodeWebSafe(digest).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 20);
  }
  const cacheKey = `${HONOR_ROLL_CACHE_PREFIX}${ver}_${lessonHash}_${period}_${minScore}_${limit}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.success === true) return parsed;
    }
  } catch (_) {}

  const sheet = getResultSheet();
  const lastRow = sheet.getLastRow();
  const nowMs = Date.now();
  const serverTime = new Date(nowMs).toISOString();
  if (lastRow <= 1) {
    const emptyPayload = {
      success: true,
      serverTime,
      selectedLessonId: lessonId,
      selectedLessonTitle: "",
      period,
      minScore,
      totalParticipants: 0,
      totalHighScorers: 0,
      lessons: [],
      entries: [],
      recentHighlights: []
    };
    try { cache.put(cacheKey, JSON.stringify(emptyPayload), HONOR_ROLL_CACHE_TTL_SECONDS); } catch (_) {}
    return emptyPayload;
  }

  const range = sheet.getDataRange();
  const displayValues = range.getDisplayValues();
  const rawValues = range.getValues();
  const startRow = displayValues[0] && displayValues[0][0] === "Ngay" ? 1 : 0;

  const lessonsMap = {};
  const allRecords = [];
  for (let r = startRow; r < displayValues.length; r += 1) {
    const dRow = displayValues[r];
    const rRow = rawValues[r] || [];
    const hoTen = String(dRow[1] || "").trim().slice(0, 100);
    const lop = normalizeStudentClass(dRow[2]);
    const baiHoc = String(dRow[3] || "").trim().slice(0, 200);
    const maBaiHoc = String(dRow[5] || "").trim().slice(0, 100);
    const canonicalId = maBaiHoc || baiHoc;
    if (!canonicalId) continue;

    const rawScore = rRow.length > 4 ? rRow[4] : "";
    const diem = parseScoreNumber(rawScore !== "" && rawScore !== null && rawScore !== undefined ? rawScore : dRow[4]);
    const elapsedRaw = rRow.length > 7 && rRow[7] !== "" && rRow[7] !== null && rRow[7] !== undefined
      ? rRow[7]
      : (dRow.length > 7 ? dRow[7] : "");
    const elapsedVal = parseElapsedSec(elapsedRaw);
    const elapsedSec = elapsedVal === "" ? 0 : Number(elapsedVal);
    const tsMs = parseSubmissionDateMs(rRow[0], dRow[0]);
    const submittedAt = tsMs > 0 ? new Date(tsMs).toISOString() : "";

    if (!lessonsMap[canonicalId]) {
      lessonsMap[canonicalId] = {
        id: canonicalId,
        title: baiHoc || maBaiHoc,
        highScoreCount: 0,
        latestAtMs: 0,
        latestAt: ""
      };
    }
    const lessonMeta = lessonsMap[canonicalId];
    if (!lessonMeta.title && baiHoc) lessonMeta.title = baiHoc;
    if (hoTen.length >= 2 && diem >= minScore) {
      lessonMeta.highScoreCount += 1;
    }
    if (tsMs > lessonMeta.latestAtMs) {
      lessonMeta.latestAtMs = tsMs;
      lessonMeta.latestAt = submittedAt;
    }

    allRecords.push({
      canonicalId,
      baiHoc,
      maBaiHoc,
      hoTen,
      lop,
      diem,
      elapsedSec,
      tsMs,
      submittedAt
    });
  }

  const lessons = Object.keys(lessonsMap)
    .map((k) => lessonsMap[k])
    .sort((a, b) => b.latestAtMs - a.latestAtMs)
    .map((l) => ({
      id: l.id,
      title: l.title,
      highScoreCount: l.highScoreCount,
      latestAt: l.latestAt
    }));

  let selectedLesson = null;
  if (lessonId) {
    const targetLower = lessonId.toLowerCase();
    selectedLesson = lessons.find((l) => l.id === lessonId || l.title === lessonId)
      || lessons.find((l) => l.id.toLowerCase() === targetLower || l.title.toLowerCase() === targetLower)
      || null;
  } else if (lessons.length > 0) {
    selectedLesson = lessons[0];
  }

  const selectedLessonId = selectedLesson ? selectedLesson.id : lessonId;
  const selectedLessonTitle = selectedLesson ? selectedLesson.title : "";

  const todayStr = Utilities.formatDate(new Date(nowMs), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  const weekCutoffMs = nowMs - 7 * 24 * 60 * 60 * 1000;

  const participantSet = {};
  const attemptsByStudent = {};
  const highRows = [];
  const bestHighByStudent = {};

  if (selectedLesson) {
    const selIdLower = selectedLesson.id.toLowerCase();
    const selTitleLower = selectedLesson.title.toLowerCase();
    for (let i = 0; i < allRecords.length; i += 1) {
      const rec = allRecords[i];
      const matchesLesson = rec.canonicalId === selectedLesson.id
        || rec.maBaiHoc.toLowerCase() === selIdLower
        || (selTitleLower && rec.baiHoc.toLowerCase() === selTitleLower);
      if (!matchesLesson) continue;

      if (period === "today") {
        if (!(rec.tsMs > 0)) continue;
        const recDay = Utilities.formatDate(new Date(rec.tsMs), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
        if (recDay !== todayStr) continue;
      } else if (period === "week") {
        if (rec.tsMs < weekCutoffMs) continue;
      }

      if (rec.hoTen.length < 2) continue;
      const studentKey = `${rec.hoTen.toLowerCase()}|${rec.lop.toLowerCase()}`;
      participantSet[studentKey] = true;
      attemptsByStudent[studentKey] = (attemptsByStudent[studentKey] || 0) + 1;

      if (rec.diem >= minScore) {
        highRows.push(rec);
        const curBest = bestHighByStudent[studentKey];
        if (!curBest) {
          bestHighByStudent[studentKey] = rec;
        } else {
          let replace = false;
          if (rec.diem > curBest.diem) {
            replace = true;
          } else if (rec.diem === curBest.diem) {
            const recHasElapsed = rec.elapsedSec > 0;
            const bestHasElapsed = curBest.elapsedSec > 0;
            if (recHasElapsed && (!bestHasElapsed || rec.elapsedSec < curBest.elapsedSec)) {
              replace = true;
            } else if (recHasElapsed === bestHasElapsed && rec.tsMs > 0 && (curBest.tsMs === 0 || rec.tsMs < curBest.tsMs)) {
              replace = true;
            }
          }
          if (replace) bestHighByStudent[studentKey] = rec;
        }
      }
    }
  }

  const groupedHigh = Object.keys(bestHighByStudent).map((key) => ({
    ...bestHighByStudent[key],
    attemptCount: attemptsByStudent[key] || 1
  }));
  groupedHigh.sort((a, b) => {
    if (b.diem !== a.diem) return b.diem - a.diem;
    const aHas = a.elapsedSec > 0;
    const bHas = b.elapsedSec > 0;
    if (aHas && bHas && a.elapsedSec !== b.elapsedSec) return a.elapsedSec - b.elapsedSec;
    if (aHas !== bHas) return aHas ? -1 : 1;
    const aTs = a.tsMs > 0 ? a.tsMs : Number.MAX_SAFE_INTEGER;
    const bTs = b.tsMs > 0 ? b.tsMs : Number.MAX_SAFE_INTEGER;
    return aTs - bTs;
  });

  const entries = groupedHigh.slice(0, limit).map((rec, idx) => ({
    rank: idx + 1,
    hoTen: rec.hoTen,
    lop: rec.lop,
    diem: rec.diem,
    elapsedSec: rec.elapsedSec > 0 ? rec.elapsedSec : null,
    attemptCount: rec.attemptCount,
    submittedAt: rec.submittedAt
  }));

  const recentHighlights = highRows
    .slice()
    .sort((a, b) => b.tsMs - a.tsMs)
    .slice(0, 5)
    .map((rec) => ({
      hoTen: rec.hoTen,
      lop: rec.lop,
      diem: rec.diem,
      elapsedSec: rec.elapsedSec > 0 ? rec.elapsedSec : null,
      submittedAt: rec.submittedAt
    }));

  const payload = {
    success: true,
    serverTime,
    selectedLessonId,
    selectedLessonTitle,
    period,
    minScore,
    totalParticipants: Object.keys(participantSet).length,
    totalHighScorers: groupedHigh.length,
    lessons,
    entries,
    recentHighlights
  };

  try {
    const serialized = JSON.stringify(payload);
    if (serialized.length < 95000) {
      cache.put(cacheKey, serialized, HONOR_ROLL_CACHE_TTL_SECONDS);
    }
  } catch (_) {}

  return payload;
}

function saveLesson(request, user) {
  if (!request.lesson || typeof request.lesson !== "object") {
    throw new Error("Thiếu dữ liệu bài học");
  }

  const lesson = request.lesson;
  if (!lesson.id || !lesson.tieuDe || !lesson.cauHoi) {
    throw new Error("Dữ liệu bài học không hợp lệ");
  }
  if (
    user.role !== "admin"
    && String(lesson.giaoVien || "").trim() !== user.name
  ) {
    throw new Error("Bài học phải được lưu dưới hồ sơ giáo viên đang đăng nhập");
  }
  const thoiLuongPhut = lesson.thoiLuongPhut === undefined ? 0 : Number(lesson.thoiLuongPhut);
  if (!Number.isInteger(thoiLuongPhut) || thoiLuongPhut < 0 || thoiLuongPhut > 480) {
    throw new Error("Thời lượng bài kiểm tra phải là số nguyên từ 0 đến 480 phút");
  }
  if (
    (lesson.tronCauHoi !== undefined && typeof lesson.tronCauHoi !== "boolean")
    || (lesson.tronDapAn !== undefined && typeof lesson.tronDapAn !== "boolean")
  ) {
    throw new Error("Cấu hình trộn câu hỏi hoặc đáp án không hợp lệ");
  }

  const sheet = getLessonSheet();
  const rows = sheet.getDataRange().getValues();
  let targetRow = -1;
  let ownerUsername = user.username;
  let teacherName = user.name;

  for (let index = 1; index < rows.length; index += 1) {
    if (String(rows[index][0]) === String(lesson.id)) {
      targetRow = index + 1;
      const existingOwnerUsername = String(rows[index][9] || "").trim().toLowerCase();
      const existingTeacher = String(rows[index][6] || "").trim();
      if (user.role === "admin" && existingTeacher) {
        teacherName = existingTeacher;
      }
      if (
        existingOwnerUsername
        && existingOwnerUsername !== user.username
        && user.role !== "admin"
      ) {
        throw new Error("Bạn không có quyền sửa bài học của giáo viên khác");
      }
      if (
        !existingOwnerUsername
        && existingTeacher
        && existingTeacher !== user.name
        && user.role !== "admin"
      ) {
        throw new Error("Bài học cũ chưa được gán cho tài khoản giáo viên này");
      }
      ownerUsername = existingOwnerUsername || user.username;
      break;
    }
  }

  const trangThai = String(lesson.trangThai || "published").trim().toLowerCase() === "hidden"
    ? "hidden"
    : "published";
  const maTruyCap = String(lesson.maTruyCap || "").trim().slice(0, 30);
  const thoiGianMo = String(lesson.thoiGianMo || "").trim().slice(0, 40);
  const thoiGianDong = String(lesson.thoiGianDong || "").trim().slice(0, 40);
  const gioiHanLuotNop = Math.max(0, Math.min(100, Number.isInteger(Number(lesson.gioiHanLuotNop)) ? Number(lesson.gioiHanLuotNop) : 0));
  const hocKy = String(lesson.hocKy || "").trim().slice(0, 40);
  const chiKiemTra = lesson.chiKiemTra === true;
  const rawTaiLieu = lesson.taiLieu && typeof lesson.taiLieu === "object" ? lesson.taiLieu : {};
  const videoUrl = String(rawTaiLieu.videoUrl || "").trim().slice(0, 500);
  const safeVideoUrl = /^https:\/\//i.test(videoUrl) ? videoUrl : "";
  const materials = Array.isArray(rawTaiLieu.materials)
    ? rawTaiLieu.materials
        .filter((m) => m && typeof m.url === "string" && /^https:\/\//i.test(m.url.trim()))
        .slice(0, 12)
        .map((m) => ({
          title: String(m.title || "Tài liệu PDF").trim().slice(0, 120) || "Tài liệu PDF",
          url: String(m.url || "").trim().slice(0, 500)
        }))
    : [];
  const taiLieuJSON = safeVideoUrl || materials.length > 0
    ? JSON.stringify({ videoUrl: safeVideoUrl, materials })
    : "";
  const now = new Date();
  const values = [
    String(lesson.id),
    String(lesson.tieuDe || ""),
    String(lesson.tomTat || ""),
    JSON.stringify(Array.isArray(lesson.cauHoi) ? lesson.cauHoi : []),
    String(lesson.chuDe || "Chủ đề chung"),
    String(lesson.monHoc || ""),
    teacherName,
    String(lesson.ngayTao || now.toISOString()),
    now.toISOString(),
    ownerUsername,
    String(lesson.lopHoc || ""),
    thoiLuongPhut,
    lesson.tronCauHoi === true,
    lesson.tronDapAn === true,
    trangThai,
    maTruyCap,
    thoiGianMo,
    thoiGianDong,
    gioiHanLuotNop,
    hocKy,
    chiKiemTra,
    "",
    taiLieuJSON
  ];

  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, values.length).setValues([values]);
  } else {
    sheet.appendRow(values);
  }
  clearStudentLessonsCache();
}

function deleteLesson(id, user) {
  if (!id) return false;

  const sheet = getLessonSheet();
  const rows = sheet.getDataRange().getValues();

  for (let index = 1; index < rows.length; index += 1) {
    if (String(rows[index][0]) === String(id)) {
      const ownerUsername = String(rows[index][9] || "").trim().toLowerCase();
      const teacherName = String(rows[index][6] || "").trim();
      if (
        user.role !== "admin"
        && ownerUsername !== user.username
        && !(ownerUsername === "" && teacherName === user.name)
      ) {
        throw new Error("Bạn không có quyền xóa bài học của giáo viên khác");
      }
      sheet.deleteRow(index + 1);
      clearStudentLessonsCache();
      return true;
    }
  }

  return false;
}

function getQuestionMaxPointsBackend(q) {
  if (q && q.points !== undefined && Number.isFinite(Number(q.points)) && Number(q.points) > 0) {
    return Number(q.points);
  }
  return q && (q.type === "trueFalse" || q.type === "essay") ? 1 : 0.25;
}

function normalizeClientSubmissionId(raw) {
  const cleaned = typeof raw === "string" ? raw.trim() : "";
  if (!cleaned || cleaned.length < 6 || cleaned.length > 120) return "";
  return cleaned.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 100);
}

function getCachedSubmissionResponse(dedupKey) {
  if (!dedupKey) return null;
  try {
    const raw = CacheService.getScriptCache().get(dedupKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.success === true ? parsed : null;
  } catch (_) {
    return null;
  }
}

function saveCachedSubmissionResponse(dedupKey, payload) {
  if (!dedupKey || !payload) return;
  try {
    const serialized = JSON.stringify(payload);
    if (serialized.length <= 90000) {
      CacheService.getScriptCache().put(dedupKey, serialized, SUBMISSION_DEDUP_TTL_SECONDS);
    } else {
      const compact = {
        success: true,
        diemSo: payload.diemSo,
        soYDung: payload.soYDung,
        tongSoY: payload.tongSoY,
        essayResults: payload.essayResults || [],
        questionReview: []
      };
      const compactStr = JSON.stringify(compact);
      if (compactStr.length <= 90000) {
        CacheService.getScriptCache().put(dedupKey, compactStr, SUBMISSION_DEDUP_TTL_SECONDS);
      } else {
        CacheService.getScriptCache().put(
          dedupKey,
          JSON.stringify({
            success: true,
            duplicate: true,
            diemSo: payload.diemSo,
            soYDung: payload.soYDung,
            tongSoY: payload.tongSoY,
            essayResults: [],
            questionReview: []
          }),
          SUBMISSION_DEDUP_TTL_SECONDS
        );
      }
    }
  } catch (_) {}
}

function assertSubmissionLimit(hoTen, lop, resolvedId, lessonTitle, gioiHan) {
  if (!(gioiHan > 0)) return;
  const resultRows = getResultSheet().getDataRange().getDisplayValues();
  let count = 0;
  const targetHoTen = hoTen.toLowerCase();
  const targetLop = normalizeStudentClass(lop).toLowerCase();
  for (let r = 1; r < resultRows.length; r += 1) {
    const rHoTen = String(resultRows[r][1] || "").trim().toLowerCase();
    const rLop = normalizeStudentClass(resultRows[r][2]).toLowerCase();
    const rBai = String(resultRows[r][5] || resultRows[r][3] || "").trim();
    if (rHoTen === targetHoTen && rLop === targetLop && (rBai === resolvedId || rBai === lessonTitle)) {
      count += 1;
    }
  }
  if (count >= gioiHan) {
    throw new Error(`Bạn đã vượt quá giới hạn ${gioiHan} lượt nộp cho bài kiểm tra này`);
  }
}

function proxyGenerateLessonWithAI(request, user) {
  const properties = PropertiesService.getScriptProperties();
  const essayApiUrl = String(properties.getProperty("ESSAY_API_URL") || "").trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(essayApiUrl)) {
    throw new Error("Quản trị viên chưa cấu hình khóa ESSAY_API_URL hợp lệ trong Script Properties của lesson_backend.gs");
  }
  const internalSecret = String(properties.getProperty("INTERNAL_LESSON_GEN_SECRET") || "").trim();
  const forwardPayload = {
    action: "generateLesson",
    grade: request.grade,
    subject: request.subject,
    bookSeries: request.bookSeries,
    topic: request.topic,
    title: request.title,
    sourceText: request.sourceText,
    mcqCount: request.mcqCount,
    tfCount: request.tfCount,
    essayCount: request.essayCount,
    requestedBy: user && user.username ? String(user.username) : ""
  };
  if (internalSecret) {
    forwardPayload.internalSecret = internalSecret;
  }

  // Không bọc UrlFetchApp trong LockService để không làm nghẽn học sinh đang nộp bài
  const response = UrlFetchApp.fetch(essayApiUrl, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(forwardPayload),
    muteHttpExceptions: true
  });
  const status = response.getResponseCode();
  const rawText = response.getContentText() || "";
  if (status < 200 || status >= 300) {
    throw new Error(`Máy chủ AI soạn bài trả về HTTP ${status}`);
  }
  let data;
  try {
    data = JSON.parse(rawText || "{}");
  } catch (_) {
    throw new Error("Máy chủ AI soạn bài trả về dữ liệu không hợp lệ");
  }
  if (!data || typeof data !== "object") {
    throw new Error("Máy chủ AI soạn bài không trả về phản hồi hợp lệ");
  }
  return data;
}

function submitQuiz(request) {
  if (
    typeof request.hoTen !== "string" ||
    typeof request.lop !== "string" ||
    typeof request.baiHoc !== "string"
  ) {
    throw new Error("Dữ liệu kết quả không hợp lệ");
  }

  const hoTen = request.hoTen.trim().slice(0, 100);
  const lop = normalizeStudentClass(request.lop);
  const baiHoc = request.baiHoc.trim().slice(0, 200);
  const maBaiHoc = typeof request.maBaiHoc === "string" ? request.maBaiHoc.trim().slice(0, 100) : "";
  const elapsedSec = parseElapsedSec(request.elapsedSec);
  if (!hoTen || !lop) {
    throw new Error("Thiếu họ tên hoặc lớp học sinh");
  }

  const clientSubmissionId = normalizeClientSubmissionId(request.clientSubmissionId);
  const dedupKey = clientSubmissionId ? `${SUBMISSION_DEDUP_CACHE_PREFIX}${clientSubmissionId}` : "";
  const cachedResponse = getCachedSubmissionResponse(dedupKey);
  if (cachedResponse) {
    return cachedResponse;
  }

  const lessonRows = getLessonRows();
  let lessonRow = null;
  for (let i = 1; i < lessonRows.length; i += 1) {
    const rowId = String(lessonRows[i][0] || "").trim();
    const rowTitle = String(lessonRows[i][1] || "").trim();
    if ((maBaiHoc && rowId === maBaiHoc) || (!maBaiHoc && rowTitle === baiHoc)) {
      lessonRow = lessonRows[i];
      break;
    }
  }
  if (!lessonRow) {
    throw new Error("Không tìm thấy bài học trên hệ thống để chấm điểm");
  }
  if (String(lessonRow[14] || "published").trim().toLowerCase() === "hidden") {
    throw new Error("Bài học hiện đang ẩn, không thể nộp bài");
  }
  checkLessonSchedule(lessonRow);

  const actualPin = String(lessonRow[15] || "").trim();
  if (actualPin) {
    const providedPin = String(request.pin || "").trim();
    if (!providedPin || providedPin !== actualPin) {
      throw new Error("Mã truy cập bài kiểm tra không hợp lệ");
    }
  }

  const lessonTitle = String(lessonRow[1] || baiHoc).trim().slice(0, 200);
  const resolvedId = String(lessonRow[0] || maBaiHoc).trim().slice(0, 100);
  const gioiHan = Number(lessonRow[18] || 0);

  const cauHoi = JSON.parse(lessonRow[3] || "[]");
  if (!Array.isArray(cauHoi) || cauHoi.length === 0) {
    throw new Error("Bài học không có dữ liệu câu hỏi hợp lệ");
  }
  const answers = Array.isArray(request.answers) ? request.answers : null;
  if (!answers || answers.length !== cauHoi.length) {
    throw new Error("Danh sách câu trả lời không khớp cấu trúc đề bài");
  }

  let diemDat = 0;
  let soYDung = 0;
  let tongSoY = 0;
  let tongDiemToiDa = 0;
  const essayPayloads = [];
  const essayMetaByIdx = {};

  cauHoi.forEach((q, idx) => {
    const qPoints = getQuestionMaxPointsBackend(q);
    tongDiemToiDa += qPoints;
    const ans = answers[idx];

    if (q.type === "essay") {
      if (typeof ans === "string" && ans.trim().length > 0) {
        essayPayloads.push({
          questionIndex: idx,
          question: q.q,
          answer: ans,
          guide: q.explanation || "",
          rubric: q.rubric
        });
        essayMetaByIdx[idx] = { question: q, questionPoints: qPoints };
      }
      return;
    }

    if (q.type === "trueFalse") {
      const diemMoiY = qPoints / q.answers.length;
      q.answers.forEach((correctBool, stmtIdx) => {
        tongSoY += 1;
        if (Array.isArray(ans) && ans[stmtIdx] === (correctBool === true)) {
          diemDat += diemMoiY;
          soYDung += 1;
        }
      });
      return;
    }

    tongSoY += 1;
    if (ans !== null && ans !== undefined && Number(ans) === Number(q.ans)) {
      diemDat += qPoints;
      soYDung += 1;
    }
  });

  // Kiểm tra sớm giới hạn lượt nộp trước khi gọi AI để tránh tốn quota vô ích
  if (gioiHan > 0 && essayPayloads.length > 0) {
    assertSubmissionLimit(hoTen, lop, resolvedId, lessonTitle, gioiHan);
  }

  let essayResults = [];
  const essayResultByIdx = {};
  if (essayPayloads.length > 0) {
    if (request.consent !== true) {
      throw new Error("Cần xác nhận đồng ý gửi bài tự luận đến AI để chấm điểm");
    }
    const essayApiUrl = String(
      PropertiesService.getScriptProperties().getProperty("ESSAY_API_URL") || ""
    ).trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(essayApiUrl)) {
      throw new Error("Quản trị viên chưa cấu hình khóa ESSAY_API_URL hợp lệ trong Script Properties của lesson_backend.gs");
    }
    const submissionId = clientSubmissionId || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const essayResponse = UrlFetchApp.fetch(essayApiUrl, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({
        action: "gradeEssays",
        submissionId,
        studentName: hoTen,
        studentClass: lop,
        lessonTitle,
        consent: true,
        essays: essayPayloads
      }),
      muteHttpExceptions: true
    });
    if (essayResponse.getResponseCode() < 200 || essayResponse.getResponseCode() >= 300) {
      throw new Error(`Máy chủ chấm tự luận trả về HTTP ${essayResponse.getResponseCode()}`);
    }
    const essayData = JSON.parse(essayResponse.getContentText() || "{}");
    if (!essayData || essayData.success !== true || !Array.isArray(essayData.results)) {
      throw new Error((essayData && essayData.error) || "Không thể chấm bài tự luận");
    }
    essayResults = essayPayloads.map((item) => {
      const res = essayData.results.find((r) => Number(r.questionIndex) === item.questionIndex);
      if (!res) throw new Error("Thiếu kết quả chấm cho một câu tự luận");
      const meta = essayMetaByIdx[item.questionIndex];
      const maxPoints = Number(res.maxPoints) || meta.question.rubric.reduce((s, c) => s + Number(c.maxPoints), 0);
      const score = Number(res.score) || 0;
      const weightedScore = maxPoints > 0 ? (score / maxPoints) * meta.questionPoints : 0;
      diemDat += weightedScore;
      const fullRes = {
        questionIndex: item.questionIndex,
        question: meta.question.q,
        score,
        maxPoints,
        questionPoints: meta.questionPoints,
        weightedScore,
        criteria: Array.isArray(res.criteria) ? res.criteria : [],
        strengths: Array.isArray(res.strengths) ? res.strengths : [],
        improvements: Array.isArray(res.improvements) ? res.improvements : [],
        feedback: typeof res.feedback === "string" ? res.feedback : ""
      };
      essayResultByIdx[item.questionIndex] = fullRes;
      return fullRes;
    });
  }

  const diemSo = tongDiemToiDa > 0 ? Number(((diemDat / tongDiemToiDa) * 10).toFixed(2)) : 0;
  const chiTietBaiLam = cauHoi.map((q, qIdx) => {
    const essayRes = essayResultByIdx[qIdx];
    return {
      q: q.q,
      type: q.type || "multiple",
      answer: answers[qIdx],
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
  const chiTietJSON = JSON.stringify(chiTietBaiLam).slice(0, 45000);

  const questionReview = cauHoi.map((q) => ({
    type: q.type || "multiple",
    correct: q.type === "multiple" || !q.type ? Number(q.ans) : q.type === "trueFalse" ? q.answers : null,
    explanation: q.explanation || "",
    rubric: q.type === "essay" ? (q.rubric || []) : null
  }));

  const responsePayload = {
    success: true,
    diemSo: diemSo.toFixed(2),
    soYDung,
    tongSoY,
    essayResults,
    questionReview
  };

  // Chỉ giữ ScriptLock trong đoạn ngắn kiểm tra trùng/giới hạn và ghi dòng mới (~100–200ms)
  return withScriptLock(() => {
    const dedupAfterLock = getCachedSubmissionResponse(dedupKey);
    if (dedupAfterLock) {
      return dedupAfterLock;
    }
    if (gioiHan > 0) {
      assertSubmissionLimit(hoTen, lop, resolvedId, lessonTitle, gioiHan);
    }
    getResultSheet().appendRow([
      new Date(),
      hoTen,
      lop,
      lessonTitle,
      diemSo,
      resolvedId,
      chiTietJSON,
      elapsedSec
    ]);
    clearHonorRollCache();
    saveCachedSubmissionResponse(dedupKey, responsePayload);
    return responsePayload;
  }, 25000);
}

function updateResultScore(request) {
  const rowNumber = Number(request.rowNumber);
  const newScore = Number(request.newScore);
  if (!Number.isInteger(rowNumber) || rowNumber < 2) {
    throw new Error("Vị trí dòng kết quả không hợp lệ");
  }
  if (!Number.isFinite(newScore) || newScore < 0 || newScore > 10) {
    throw new Error("Điểm số phải nằm trong khoảng từ 0 đến 10");
  }
  const sheet = getResultSheet();
  if (rowNumber > sheet.getLastRow()) {
    throw new Error("Không tìm thấy dòng kết quả cần cập nhật");
  }
  sheet.getRange(rowNumber, 5).setValue(Number(newScore.toFixed(2)));
  clearHonorRollCache();
}

function deleteResultRows(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Chưa chọn lượt nộp bài nào để xóa");
  }
  if (items.length > 200) {
    throw new Error("Mỗi lần chỉ có thể xóa tối đa 200 lượt nộp bài");
  }

  const sheet = getResultSheet();
  const values = sheet.getDataRange().getDisplayValues();
  const verifiedRows = new Set();

  items.forEach((item) => {
    const rowNumber = Number(item && item.rowNumber);
    if (!Number.isInteger(rowNumber) || rowNumber < 2 || rowNumber > values.length) {
      throw new Error("Không tìm thấy dòng kết quả cần xóa; hãy làm mới danh sách rồi thử lại");
    }
    const row = values[rowNumber - 1];
    const rowDate = String(row[0] || "").trim();
    const rowName = String(row[1] || "").trim();
    const rowClass = String(row[2] || "").trim();
    const rowLesson = String(row[3] || "").trim();
    if (
      (item.ngay !== undefined && String(item.ngay || "").trim() !== rowDate)
      || (item.hoTen !== undefined && String(item.hoTen || "").trim() !== rowName)
      || (item.lop !== undefined && String(item.lop || "").trim() !== rowClass)
      || (item.baiHoc !== undefined && String(item.baiHoc || "").trim() !== rowLesson)
    ) {
      throw new Error("Dữ liệu kết quả đã thay đổi; hãy làm mới thống kê trước khi xóa");
    }
    verifiedRows.add(rowNumber);
  });

  const sortedDescending = Array.from(verifiedRows).sort((a, b) => b - a);
  sortedDescending.forEach((rowNumber) => {
    sheet.deleteRow(rowNumber);
  });
  clearHonorRollCache();
  return sortedDescending.length;
}

function getMindmapSubmissionsSheet() {
  const sheet = getOrCreateSheet(MINDMAP_SUBMISSIONS_SHEET, MINDMAP_SUBMISSION_HEADERS);
  if (sheet.getLastRow() >= 1) {
    MINDMAP_SUBMISSION_HEADERS.forEach((h, i) => {
      if (!sheet.getRange(1, i + 1).getValue()) {
        sheet.getRange(1, i + 1).setValue(h);
      }
    });
  }
  return sheet;
}

function safeMindmapCellText(value) {
  const str = String(value === undefined || value === null ? "" : value);
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}

function generateMindmapSubmissionCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "MM-";
  for (let i = 0; i < 6; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function normalizeMindmapLayoutKey(raw) {
  const val = String(raw || "radial").trim().toLowerCase();
  if (val === "right" || val === "horizontal") return "right";
  if (val === "topdown" || val === "vertical") return "topdown";
  if (val === "radial") return "radial";
  return "radial";
}

function validateMindmapSubmissionPayload(request) {
  if (!request || typeof request !== "object") {
    throw new Error("Dữ liệu nộp sơ đồ tư duy không hợp lệ");
  }
  const lop = String(request.lop || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!lop || lop.length > 30) {
    throw new Error("Lớp học phải từ 1 đến 30 ký tự");
  }
  const tenNhom = String(request.tenNhom || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (tenNhom.length > 60) {
    throw new Error("Tên nhóm không được vượt quá 60 ký tự");
  }
  const chuDe = String(request.chuDe || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!chuDe || chuDe.length > 200) {
    throw new Error("Chủ đề bài nộp phải từ 1 đến 200 ký tự");
  }
  if (!Array.isArray(request.members) || request.members.length < 1 || request.members.length > 8) {
    throw new Error("Danh sách học sinh nộp bài phải có từ 1 đến 8 thành viên");
  }
  const members = request.members.map((m, idx) => {
    if (!m || typeof m !== "object") {
      throw new Error(`Thông tin thành viên thứ ${idx + 1} không hợp lệ`);
    }
    const hoTen = String(m.hoTen || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (!hoTen || hoTen.length > 80) {
      throw new Error(`Họ tên thành viên thứ ${idx + 1} phải từ 1 đến 80 ký tự`);
    }
    const vaiTro = String(m.vaiTro || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (vaiTro.length > 40) {
      throw new Error(`Vai trò thành viên thứ ${idx + 1} không được vượt quá 40 ký tự`);
    }
    return vaiTro ? { hoTen, vaiTro } : { hoTen };
  });

  const prompt = String(request.prompt || "").replace(/<[^>]*>/g, " ").trim().slice(0, 4000);
  const layout = normalizeMindmapLayoutKey(request.layout);

  let rawJsonStr = "";
  if (typeof request.mindmapJson === "string") {
    rawJsonStr = request.mindmapJson.trim();
  } else if (request.mindmapJson && typeof request.mindmapJson === "object") {
    rawJsonStr = JSON.stringify(request.mindmapJson);
  }
  if (!rawJsonStr || rawJsonStr.length > 45000) {
    throw new Error("Dữ liệu sơ đồ tư duy (JSON) trống hoặc vượt quá 45.000 ký tự");
  }
  let parsedTree;
  try {
    parsedTree = JSON.parse(rawJsonStr);
  } catch (_) {
    throw new Error("Dữ liệu sơ đồ tư duy (JSON) không đúng định dạng");
  }
  if (!parsedTree || typeof parsedTree !== "object" || Array.isArray(parsedTree) || !Array.isArray(parsedTree.branches)) {
    throw new Error("Cấu trúc sơ đồ tư duy (JSON) không hợp lệ");
  }

  const clientSubmissionId = typeof request.clientSubmissionId === "string"
    ? request.clientSubmissionId.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80)
    : "";

  return {
    lop,
    tenNhom,
    chuDe,
    members,
    memberCount: members.length,
    prompt,
    layout,
    mindmapJson: JSON.stringify(parsedTree),
    clientSubmissionId
  };
}

function submitMindmap(request) {
  const payload = validateMindmapSubmissionPayload(request);
  const dedupKey = payload.clientSubmissionId
    ? `${MINDMAP_DEDUP_CACHE_PREFIX}${payload.clientSubmissionId}`
    : "";

  if (dedupKey) {
    try {
      const cached = CacheService.getScriptCache().get(dedupKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.success && parsed.submissionCode) {
          return { ...parsed, deduplicated: true };
        }
      }
    } catch (_) {}
  }

  const thoiGian = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");
  const membersJson = JSON.stringify(payload.members);

  const responsePayload = withScriptLock(() => {
    const sheet = getMindmapSubmissionsSheet();
    const submissionCode = generateMindmapSubmissionCode();
    sheet.appendRow([
      thoiGian,
      submissionCode,
      safeMindmapCellText(payload.lop),
      safeMindmapCellText(payload.tenNhom),
      membersJson,
      payload.memberCount,
      safeMindmapCellText(payload.chuDe),
      safeMindmapCellText(payload.prompt),
      payload.layout,
      payload.mindmapJson,
      "",
      ""
    ]);
    return {
      success: true,
      submissionCode,
      memberCount: payload.memberCount
    };
  });

  if (dedupKey) {
    try {
      CacheService.getScriptCache().put(dedupKey, JSON.stringify(responsePayload), SUBMISSION_DEDUP_TTL_SECONDS);
    } catch (_) {}
  }

  return responsePayload;
}

function getMindmapSubmissions() {
  const sheet = getMindmapSubmissionsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { success: true, data: [] };
  }
  const values = sheet.getRange(2, 1, lastRow - 1, MINDMAP_SUBMISSION_HEADERS.length).getDisplayValues();
  const data = values.map((row, idx) => {
    const rawMembers = String(row[4] || "[]");
    let members = [];
    try {
      const parsed = JSON.parse(rawMembers);
      if (Array.isArray(parsed)) members = parsed;
    } catch (_) {}
    return {
      rowNumber: idx + 2,
      thoiGian: String(row[0] || "").trim(),
      maBaiNop: String(row[1] || "").trim(),
      lop: String(row[2] || "").trim(),
      tenNhom: String(row[3] || "").trim(),
      danhSachHocSinh: rawMembers,
      members,
      soThanhVien: Number(row[5] || members.length || 0),
      chuDeBaiNop: String(row[6] || "").trim(),
      promptDaDung: String(row[7] || "").trim(),
      kieuBoCuc: String(row[8] || "radial").trim(),
      mindmapJson: String(row[9] || ""),
      diem: String(row[10] || "").trim(),
      nhanXetGv: String(row[11] || "").trim()
    };
  });
  return { success: true, data };
}

function gradeMindmapSubmission(request) {
  const rowNumber = Number(request && request.rowNumber);
  const maBaiNop = String(request && request.maBaiNop ? request.maBaiNop : "").trim();
  if (!Number.isInteger(rowNumber) || rowNumber < 2) {
    throw new Error("Số dòng bài nộp không hợp lệ");
  }
  if (!maBaiNop) {
    throw new Error("Thiếu mã bài nộp để xác minh");
  }

  let diemCell = "";
  const rawDiem = request.diem;
  if (rawDiem !== undefined && rawDiem !== null && String(rawDiem).trim() !== "") {
    const num = Number(String(rawDiem).trim().replace(",", "."));
    if (!Number.isFinite(num) || num < 0 || num > 10) {
      throw new Error("Điểm phải nằm trong khoảng từ 0 đến 10 (hoặc để trống)");
    }
    diemCell = Number(num.toFixed(2));
  }

  const nhanXet = String(request && request.nhanXet !== undefined ? request.nhanXet : "").trim();
  if (nhanXet.length > 1000) {
    throw new Error("Nhận xét giáo viên không được vượt quá 1.000 ký tự");
  }

  const sheet = getMindmapSubmissionsSheet();
  if (rowNumber > sheet.getLastRow()) {
    throw new Error("Không tìm thấy bài nộp sơ đồ tư duy cần chấm");
  }
  const actualCode = String(sheet.getRange(rowNumber, 2).getDisplayValue() || "").trim();
  if (actualCode !== maBaiNop) {
    throw new Error("Dữ liệu bài nộp đã thay đổi; vui lòng tải lại danh sách trước khi lưu điểm");
  }

  sheet.getRange(rowNumber, 11, 1, 2).setValues([[diemCell, safeMindmapCellText(nhanXet)]]);
  return {
    success: true,
    rowNumber,
    maBaiNop,
    diem: diemCell,
    nhanXet
  };
}

function deleteMindmapSubmission(request) {
  const rowNumber = Number(request && request.rowNumber);
  const maBaiNop = String(request && request.maBaiNop ? request.maBaiNop : "").trim();
  if (!Number.isInteger(rowNumber) || rowNumber < 2) {
    throw new Error("Số dòng bài nộp cần xóa không hợp lệ");
  }
  if (!maBaiNop) {
    throw new Error("Thiếu mã bài nộp để xác minh trước khi xóa");
  }

  const sheet = getMindmapSubmissionsSheet();
  if (rowNumber > sheet.getLastRow()) {
    throw new Error("Không tìm thấy bài nộp sơ đồ tư duy cần xóa");
  }
  const actualCode = String(sheet.getRange(rowNumber, 2).getDisplayValue() || "").trim();
  if (actualCode !== maBaiNop) {
    throw new Error("Dữ liệu bài nộp đã thay đổi; vui lòng làm mới danh sách trước khi xóa");
  }

  sheet.deleteRow(rowNumber);
  return {
    success: true,
    deleted: 1,
    maBaiNop
  };
}

/* ==========================================================================
   WORD MINI SUBMISSIONS (Cá nhân & Nhóm — Sheet WordSubmissions)
   ========================================================================== */
let __wordSubmissionsSheetCache = null;

function getWordSubmissionsSheet() {
  if (__wordSubmissionsSheetCache) return __wordSubmissionsSheetCache;
  const sheet = getOrCreateSheet(WORD_SUBMISSIONS_SHEET, WORD_SUBMISSION_HEADERS);
  if (sheet.getLastRow() >= 1) {
    const curHeaders = sheet.getRange(1, 1, 1, WORD_SUBMISSION_HEADERS.length).getValues()[0];
    let needsUpdate = false;
    const nextHeaders = WORD_SUBMISSION_HEADERS.map((h, i) => {
      const existing = curHeaders[i];
      if (!existing || String(existing).trim() === "") {
        needsUpdate = true;
        return h;
      }
      return existing;
    });
    if (needsUpdate) {
      sheet.getRange(1, 1, 1, WORD_SUBMISSION_HEADERS.length).setValues([nextHeaders]);
    }
  }
  __wordSubmissionsSheetCache = sheet;
  return sheet;
}

function generateWordSubmissionCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "WD-";
  for (let i = 0; i < 6; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function sanitizeWordHtmlServer(raw) {
  let html = String(raw === undefined || raw === null ? "" : raw);
  html = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<style\b[\s\S]*?<\/style>/gi, "");
  html = html.replace(/<(iframe|object|embed|form|input|button|textarea|select|link|meta|base)\b[\s\S]*?(?:<\/\1>|\/?>)/gi, "");
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  html = html.replace(/\s+src\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]+)/gi, "");
  html = html.replace(/\s+href\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]+)/gi, "");
  html = html.replace(/\s+src\s*=\s*(?:"\s*data:text\/[^"]*"|'\s*data:text\/[^']*')/gi, "");
  html = html.replace(/\s+src\s*=\s*(?:"\s*data:image\/svg\+xml[^"]*"|'\s*data:image\/svg\+xml[^']*')/gi, "");
  return html.trim();
}

function normalizeWordCode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
}

function parseWordScoreOrEmpty(rawDiem) {
  if (rawDiem === undefined || rawDiem === null || String(rawDiem).trim() === "") {
    return "";
  }
  const s = String(rawDiem).trim().replace(/\s+/g, "").replace(/,/g, ".");
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) {
    throw new Error("Điểm phải là số hợp lệ trong khoảng từ 0 đến 10 (hoặc để trống)");
  }
  const num = Number(s);
  if (!Number.isFinite(num) || num < 0 || num > 10) {
    throw new Error("Điểm phải nằm trong khoảng từ 0 đến 10 (hoặc để trống)");
  }
  return Math.round(num * 100) / 100;
}

function validateWordSubmissionPayload(request) {
  if (!request || typeof request !== "object") {
    throw new Error("Dữ liệu nộp bài Word Mini không hợp lệ");
  }
  const lop = String(request.lop || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!lop || lop.length > 30) {
    throw new Error("Lớp học phải từ 1 đến 30 ký tự");
  }
  const tenNhom = String(request.tenNhom || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (tenNhom.length > 60) {
    throw new Error("Tên nhóm không được vượt quá 60 ký tự");
  }
  const tieuDeBai = String(request.tieuDeBai || request.tieuDe || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!tieuDeBai || tieuDeBai.length > 200) {
    throw new Error("Tiêu đề bài làm phải từ 1 đến 200 ký tự");
  }

  let rawMembers = request.members;
  if (!Array.isArray(rawMembers) && Array.isArray(request.danhSachHocSinh)) {
    rawMembers = request.danhSachHocSinh;
  }
  if (!Array.isArray(rawMembers) || rawMembers.length < 1 || rawMembers.length > 8) {
    throw new Error("Danh sách học sinh nộp bài phải có từ 1 đến 8 thành viên");
  }
  const members = rawMembers.map((m, idx) => {
    const hoTenRaw = typeof m === "string" ? m : (m && m.hoTen ? m.hoTen : "");
    const vaiTroRaw = m && typeof m === "object" && m.vaiTro ? m.vaiTro : "";
    const hoTen = String(hoTenRaw).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (!hoTen || hoTen.length > 80) {
      throw new Error(`Họ tên thành viên thứ ${idx + 1} phải từ 1 đến 80 ký tự`);
    }
    const vaiTro = String(vaiTroRaw).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
    return vaiTro ? { hoTen, vaiTro } : { hoTen };
  });

  let pageConfigStr = "{}";
  try {
    const cfgObj = typeof request.cauHinhTrangJSON === "string"
      ? JSON.parse(request.cauHinhTrangJSON)
      : (request.cauHinhTrangJSON && typeof request.cauHinhTrangJSON === "object" ? request.cauHinhTrangJSON : {});
    pageConfigStr = JSON.stringify({
      paperSize: cfgObj.paperSize === "A5" ? "A5" : "A4",
      orientation: cfgObj.orientation === "landscape" ? "landscape" : "portrait",
      margins: {
        top: Number(cfgObj.margins && cfgObj.margins.top) || 2.54,
        right: Number(cfgObj.margins && cfgObj.margins.right) || 2.54,
        bottom: Number(cfgObj.margins && cfgObj.margins.bottom) || 2.54,
        left: Number(cfgObj.margins && cfgObj.margins.left) || 2.54
      },
      border: ["none", "single", "double", "art-blue"].includes(cfgObj.border) ? cfgObj.border : "none"
    });
  } catch (_) {
    pageConfigStr = "{}";
  }

  let skillStatsStr = "{}";
  try {
    const skObj = typeof request.thongKeKyNangJSON === "string"
      ? JSON.parse(request.thongKeKyNangJSON)
      : (request.thongKeKyNangJSON && typeof request.thongKeKyNangJSON === "object" ? request.thongKeKyNangJSON : {});
    skillStatsStr = JSON.stringify({
      wordCount: Math.max(0, Number(skObj.wordCount) || 0),
      charCount: Math.max(0, Number(skObj.charCount) || 0),
      pageCount: Math.max(1, Number(skObj.pageCount) || 1),
      doneCount: Math.max(0, Math.min(7, Number(skObj.doneCount) || 0)),
      tasks: {
        format: Boolean(skObj.tasks && skObj.tasks.format),
        align: Boolean(skObj.tasks && skObj.tasks.align),
        pageSetup: Boolean(skObj.tasks && skObj.tasks.pageSetup),
        picture: Boolean(skObj.tasks && skObj.tasks.picture),
        table: Boolean(skObj.tasks && skObj.tasks.table),
        findReplace: Boolean(skObj.tasks && skObj.tasks.findReplace),
        cover: Boolean(skObj.tasks && skObj.tasks.cover)
      }
    });
  } catch (_) {
    skillStatsStr = "{}";
  }

  const rawHtml = typeof request.noiDungHTML === "string"
    ? request.noiDungHTML
    : (typeof request.noiDungHtml === "string" ? request.noiDungHtml : "");
  const cleanHtml = sanitizeWordHtmlServer(rawHtml);
  if (!cleanHtml) {
    throw new Error("Nội dung bài Word Mini đang trống");
  }
  if (cleanHtml.length > WORD_SUBMISSION_HTML_MAX) {
    throw new Error(`Nội dung bài làm quá lớn (${cleanHtml.length} ký tự, tối đa ${WORD_SUBMISSION_HTML_MAX}). Em hãy xóa bớt ảnh nặng rồi nộp lại nhé!`);
  }

  const clientSubmissionId = typeof request.clientSubmissionId === "string"
    ? request.clientSubmissionId.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80)
    : "";

  return {
    lop: normalizeStudentClass(lop) || lop,
    tenNhom,
    tieuDeBai,
    members,
    memberCount: members.length,
    cauHinhTrangJSON: pageConfigStr.slice(0, 2000),
    thongKeKyNangJSON: skillStatsStr.slice(0, 2000),
    noiDungHTML: cleanHtml,
    clientSubmissionId
  };
}

function submitWordSubmission(request) {
  const payload = validateWordSubmissionPayload(request);
  const dedupKey = payload.clientSubmissionId
    ? `${WORD_DEDUP_CACHE_PREFIX}${payload.clientSubmissionId}`
    : "";

  if (dedupKey) {
    try {
      const cached = CacheService.getScriptCache().get(dedupKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && (parsed.ok || parsed.success) && parsed.submissionCode) {
          return { ...parsed, deduplicated: true };
        }
      }
    } catch (_) {}
  }

  const thoiGian = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");
  const membersJson = JSON.stringify(payload.members);

  const responsePayload = withScriptLock(() => {
    // Kiểm tra lại dedup CacheService ngay đầu khóa để chống ghi trùng khi 2 request cùng chờ khóa
    if (dedupKey) {
      try {
        const cachedInLock = CacheService.getScriptCache().get(dedupKey);
        if (cachedInLock) {
          const parsedInLock = JSON.parse(cachedInLock);
          if (parsedInLock && (parsedInLock.ok || parsedInLock.success) && parsedInLock.submissionCode) {
            return { ...parsedInLock, deduplicated: true };
          }
        }
      } catch (_) {}
    }

    const sheet = getWordSubmissionsSheet();
    const submissionCode = generateWordSubmissionCode();
    sheet.appendRow([
      thoiGian,
      submissionCode,
      safeMindmapCellText(payload.lop),
      safeMindmapCellText(payload.tenNhom),
      membersJson,
      payload.memberCount,
      safeMindmapCellText(payload.tieuDeBai),
      payload.cauHinhTrangJSON,
      payload.thongKeKyNangJSON,
      safeMindmapCellText(payload.noiDungHTML),
      "",
      ""
    ]);
    const savedResp = {
      ok: true,
      success: true,
      submissionCode,
      submittedAt: thoiGian,
      memberCount: payload.memberCount
    };
    if (dedupKey) {
      try {
        CacheService.getScriptCache().put(dedupKey, JSON.stringify(savedResp), SUBMISSION_DEDUP_TTL_SECONDS);
      } catch (_) {}
    }
    return savedResp;
  }, 28000);

  return responsePayload;
}

function lookupWordSubmission(request) {
  const code = normalizeWordCode(request && (request.submissionCode || request.maBaiNop));
  if (!/^WD-[A-Z0-9]{4,10}$/.test(code)) {
    throw new Error("Mã bài nộp không hợp lệ (ví dụ: WD-AB12CD)");
  }

  const sheet = getWordSubmissionsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    throw new Error(`Không tìm thấy bài nộp mã ${code}`);
  }
  const codes = sheet.getRange(2, 2, lastRow - 1, 1).getDisplayValues();
  let foundRowIdx = -1;
  for (let i = codes.length - 1; i >= 0; i -= 1) {
    if (String(codes[i][0] || "").trim().toUpperCase() === code) {
      foundRowIdx = i + 2;
      break;
    }
  }
  if (foundRowIdx < 2) {
    throw new Error(`Không tìm thấy bài nộp mã ${code}`);
  }

  const row = sheet.getRange(foundRowIdx, 1, 1, WORD_SUBMISSION_HEADERS.length).getDisplayValues()[0];
  let members = [];
  try {
    const parsed = JSON.parse(String(row[4] || "[]"));
    if (Array.isArray(parsed)) members = parsed;
  } catch (_) {}

  const rawDiem = String(row[10] || "").trim();
  const diemClean = rawDiem === "" ? "" : String(parseScoreNumber(rawDiem));

  return {
    ok: true,
    success: true,
    submissionCode: String(row[1] || "").trim(),
    thoiGian: String(row[0] || "").trim(),
    lop: String(row[2] || "").trim(),
    tenNhom: String(row[3] || "").trim(),
    danhSachHocSinh: members.map((m) => (m && m.hoTen ? m.hoTen : "")).filter(Boolean),
    members,
    soThanhVien: Number(row[5] || members.length || 0),
    tieuDeBai: String(row[6] || "").trim(),
    diem: rawDiem === "" ? "" : diemClean,
    nhanXetGV: String(row[11] || "").trim()
  };
}

function getWordSubmissions(request) {
  const sheet = getWordSubmissionsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { ok: true, success: true, data: [] };
  }
  const includeHtml = Boolean(request && (request.includeHtml === true || request.includeHtml === "true"));
  const lopFilter = request && request.lop ? normalizeStudentClass(request.lop).toLowerCase() : "";
  const rowCount = lastRow - 1;
  const metaValues = sheet.getRange(2, 1, rowCount, 9).getDisplayValues();
  const gradeValues = sheet.getRange(2, 11, rowCount, 2).getDisplayValues();
  const htmlValues = includeHtml ? sheet.getRange(2, 10, rowCount, 1).getDisplayValues() : null;
  const data = [];
  for (let i = rowCount - 1; i >= 0; i -= 1) {
    const row = metaValues[i];
    const gRow = gradeValues[i];
    const lop = String(row[2] || "").trim();
    if (lopFilter && normalizeStudentClass(lop).toLowerCase() !== lopFilter) continue;

    const rawMembers = String(row[4] || "[]");
    let members = [];
    try {
      const parsed = JSON.parse(rawMembers);
      if (Array.isArray(parsed)) members = parsed;
    } catch (_) {}

    const rawDiem = String(gRow[0] || "").trim();
    const htmlStr = htmlValues ? String(htmlValues[i][0] || "") : "";
    const entry = {
      rowNumber: i + 2,
      thoiGian: String(row[0] || "").trim(),
      maBaiNop: String(row[1] || "").trim(),
      submissionCode: String(row[1] || "").trim(),
      lop,
      tenNhom: String(row[3] || "").trim(),
      danhSachHocSinh: rawMembers,
      members,
      soThanhVien: Number(row[5] || members.length || 0),
      tieuDeBai: String(row[6] || "").trim(),
      cauHinhTrangJSON: String(row[7] || "{}"),
      thongKeKyNangJSON: String(row[8] || "{}"),
      hasHtmlLoaded: Boolean(includeHtml),
      diem: rawDiem === "" ? "" : String(parseScoreNumber(rawDiem)),
      nhanXetGV: String(gRow[1] || "").trim(),
      nhanXetGv: String(gRow[1] || "").trim()
    };
    if (includeHtml) {
      entry.noiDungHTML = htmlStr;
      entry.htmlLength = htmlStr.length;
    }
    data.push(entry);
  }
  return { ok: true, success: true, data };
}

function getWordSubmissionDetail(request) {
  const code = normalizeWordCode(request && (request.submissionCode || request.maBaiNop));
  const rowHint = Number(request && request.rowNumber);
  const sheet = getWordSubmissionsSheet();
  const targetRow = findWordSubmissionRowByCode(sheet, code, rowHint);
  const detailCols = sheet.getRange(targetRow, 8, 1, 3).getDisplayValues()[0];
  const noiDungHTML = String(detailCols[2] || "");
  return {
    ok: true,
    success: true,
    rowNumber: targetRow,
    submissionCode: code,
    maBaiNop: code,
    cauHinhTrangJSON: String(detailCols[0] || "{}"),
    thongKeKyNangJSON: String(detailCols[1] || "{}"),
    noiDungHTML,
    htmlLength: noiDungHTML.length
  };
}

function findWordSubmissionRowByCode(sheet, submissionCode, expectedRowNumber) {
  const code = normalizeWordCode(submissionCode);
  if (!code) {
    throw new Error("Thiếu mã bài nộp để xác minh");
  }
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    throw new Error(`Không tìm thấy bài nộp mã ${code}`);
  }
  if (Number.isInteger(expectedRowNumber) && expectedRowNumber >= 2 && expectedRowNumber <= lastRow) {
    const actualAtRow = String(sheet.getRange(expectedRowNumber, 2).getDisplayValue() || "").trim().toUpperCase();
    if (actualAtRow === code) return expectedRowNumber;
  }
  const codes = sheet.getRange(2, 2, lastRow - 1, 1).getDisplayValues();
  for (let i = codes.length - 1; i >= 0; i -= 1) {
    if (String(codes[i][0] || "").trim().toUpperCase() === code) {
      return i + 2;
    }
  }
  throw new Error(`Không tìm thấy bài nộp mã ${code} (có thể đã bị xóa)`);
}

function gradeWordSubmission(request) {
  const code = normalizeWordCode(request && (request.submissionCode || request.maBaiNop));
  const rowHint = Number(request && request.rowNumber);
  const diemCell = parseWordScoreOrEmpty(request && request.diem);
  const nhanXet = String(request && (request.nhanXetGV !== undefined ? request.nhanXetGV : (request.nhanXet !== undefined ? request.nhanXet : ""))).trim();
  if (nhanXet.length > 1000) {
    throw new Error("Nhận xét giáo viên không được vượt quá 1.000 ký tự");
  }

  const sheet = getWordSubmissionsSheet();
  const targetRow = findWordSubmissionRowByCode(sheet, code, rowHint);
  sheet.getRange(targetRow, 11, 1, 2).setValues([[diemCell, safeMindmapCellText(nhanXet)]]);
  return {
    ok: true,
    success: true,
    rowNumber: targetRow,
    submissionCode: code,
    maBaiNop: code,
    diem: diemCell === "" ? "" : String(diemCell),
    nhanXetGV: nhanXet
  };
}

function deleteWordSubmission(request) {
  const code = normalizeWordCode(request && (request.submissionCode || request.maBaiNop));
  const rowHint = Number(request && request.rowNumber);
  const sheet = getWordSubmissionsSheet();
  const targetRow = findWordSubmissionRowByCode(sheet, code, rowHint);
  sheet.deleteRow(targetRow);
  return {
    ok: true,
    success: true,
    deleted: 1,
    submissionCode: code,
    maBaiNop: code
  };
}

function capQuyenKetNoiAI() {
  const res = UrlFetchApp.fetch("https://www.google.com/generate_204", { muteHttpExceptions: true });
  Logger.log(`External request OK: HTTP ${res.getResponseCode()}`);
}

function jsonOutput(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function textOutput(value) {
  return ContentService
    .createTextOutput(String(value))
    .setMimeType(ContentService.MimeType.TEXT);
}
