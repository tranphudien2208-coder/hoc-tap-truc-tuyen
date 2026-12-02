const LESSONS_SHEET = "Lessons";
const QUIZ_RESULTS_SHEET = "QuizResults";

function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : "";

    if (action === "getLessons") {
      return jsonOutput(getLessonRows());
    }

    if (action === "getResults") {
      return jsonOutput(getResultRows());
    }

    return jsonOutput({ error: "Hành động không hợp lệ" });
  } catch (error) {
    return jsonOutput({ error: error && error.message ? error.message : "Không thể xử lý yêu cầu" });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);
    const request = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : "{}");

    if (request.action === "saveLesson") {
      saveLesson(request);
      return textOutput("Updated");
    }

    if (request.action === "deleteLesson") {
      const deleted = deleteLesson(request.id);
      return textOutput(deleted ? "Deleted" : "Not found");
    }

    if (request.action === "submitQuiz") {
      submitQuiz(request);
      return textOutput("Saved");
    }

    return textOutput("Unknown action");
  } catch (error) {
    console.error("Lesson backend failed:", error);
    return textOutput(`Error: ${error && error.message ? error.message : "Không thể xử lý yêu cầu"}`);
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

function getLessonSheet() {
  return getOrCreateSheet(LESSONS_SHEET, [
    "ID",
    "TieuDe",
    "TomTat",
    "CauHoiJSON",
    "ChuDe",
    "MonHoc",
    "GiaoVien",
    "NgayTao",
    "NgayCapNhat"
  ]);
}

function getResultSheet() {
  return getOrCreateSheet(QUIZ_RESULTS_SHEET, [
    "Ngay",
    "HoTen",
    "Lop",
    "BaiHoc",
    "Diem"
  ]);
}

function getLessonRows() {
  const sheet = getLessonSheet();
  if (sheet.getLastRow() < 1) return [];

  const values = sheet.getDataRange().getDisplayValues();
  const header = [
    "ID",
    "TieuDe",
    "TomTat",
    "CauHoiJSON",
    "ChuDe",
    "MonHoc",
    "GiaoVien",
    "NgayTao",
    "NgayCapNhat"
  ];

  if (values.length === 0 || values[0][0] !== "ID") {
    values.unshift(header);
  }

  return values;
}

function getResultRows() {
  const sheet = getResultSheet();
  const values = sheet.getDataRange().getDisplayValues();
  const header = ["Ngay", "HoTen", "Lop", "BaiHoc", "Diem"];

  if (values.length === 0) {
    return [header];
  }

  if (values[0][0] !== "Ngay") {
    values.unshift(header);
  }

  return values;
}

function saveLesson(request) {
  if (!request.lesson || typeof request.lesson !== "object") {
    throw new Error("Thiếu dữ liệu bài học");
  }

  const lesson = request.lesson;
  if (!lesson.id || !lesson.tieuDe || !lesson.cauHoi) {
    throw new Error("Dữ liệu bài học không hợp lệ");
  }

  const sheet = getLessonSheet();
  const rows = sheet.getDataRange().getValues();
  let targetRow = -1;

  for (let index = 1; index < rows.length; index += 1) {
    if (String(rows[index][0]) === String(lesson.id)) {
      targetRow = index + 1;
      break;
    }
  }

  const now = new Date();
  const values = [
    String(lesson.id),
    String(lesson.tieuDe || ""),
    String(lesson.tomTat || ""),
    JSON.stringify(Array.isArray(lesson.cauHoi) ? lesson.cauHoi : []),
    String(lesson.chuDe || "Chủ đề chung"),
    String(lesson.monHoc || ""),
    String(lesson.giaoVien || ""),
    String(lesson.ngayTao || now.toISOString()),
    now.toISOString()
  ];

  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, values.length).setValues([values]);
  } else {
    sheet.appendRow(values);
  }
}

function deleteLesson(id) {
  if (!id) return false;

  const sheet = getLessonSheet();
  const rows = sheet.getDataRange().getValues();

  for (let index = 1; index < rows.length; index += 1) {
    if (String(rows[index][0]) === String(id)) {
      sheet.deleteRow(index + 1);
      return true;
    }
  }

  return false;
}

function submitQuiz(request) {
  if (
    typeof request.hoTen !== "string" ||
    typeof request.lop !== "string" ||
    typeof request.baiHoc !== "string" ||
    !Number.isFinite(Number(request.diemSo))
  ) {
    throw new Error("Dữ liệu kết quả không hợp lệ");
  }

  getResultSheet().appendRow([
    new Date(),
    request.hoTen.trim().slice(0, 100),
    request.lop.trim().slice(0, 30),
    request.baiHoc.trim().slice(0, 200),
    Number(request.diemSo)
  ]);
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
