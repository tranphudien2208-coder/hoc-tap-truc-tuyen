# Triển khai đồng bộ bài học

Máy chủ này dùng Google Apps Script để lưu bài học chung trong Google Sheet.

## 1. Tạo Google Sheet

1. Tạo một Google Sheet mới.
2. Sao chép **Spreadsheet ID** từ URL:
   `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`

## 2. Tạo Apps Script

1. Mở Google Apps Script.
2. Tạo project mới.
3. Dán toàn bộ nội dung file `lesson_backend.gs` vào `Code.gs`.
4. Mở **Project Settings**.
5. Thêm Script Property:
   - Tên: `LESSON_SPREADSHEET_ID`
   - Giá trị: Spreadsheet ID ở bước 1.

## 3. Triển khai Web App

1. Chọn **Deploy > New deployment**.
2. Chọn loại **Web app**.
3. Mục **Execute as**: `Me`.
4. Mục **Who has access**: `Anyone`.
5. Nhấn **Deploy**.
6. Sao chép URL kết thúc bằng `/exec`.
7. Thay URL `SCRIPT_URL` ở đầu `app.js` bằng URL mới.
8. Tải lại trang GitHub Pages.

Sau khi lưu bài trên trang giáo viên, bài được ghi vào sheet và có thể mở trên máy tính, điện thoại hoặc thiết bị khác.
