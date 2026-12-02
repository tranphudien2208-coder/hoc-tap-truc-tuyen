# Cấu hình chấm tự luận bằng AI

`essay_backend.gs` là backend Apps Script riêng cho chấm tự luận; không thay thế endpoint đang xử lý bài học và trắc nghiệm.

1. Tạo một Apps Script project mới và dán nội dung `essay_backend.gs`.
2. Tạo hoặc chọn Google Sheet cho kết quả. Trong **Project Settings → Script Properties**, cấu hình:
   - `GEMINI_API_KEY`: khóa Gemini mới (chỉ lưu ở Script Properties, không đưa vào `app.js` hoặc repository). Nếu khóa từng được chia sẻ qua chat, ảnh chụp hoặc mã nguồn, thu hồi khóa đó và tạo khóa mới.
   - `ESSAY_SPREADSHEET_ID`: ID của Google Sheet nhận kết quả.
   - Có thể đặt `GEMINI_MODEL` (mặc định `gemini-3.5-flash-lite`) và `MAX_DAILY_GRADES` (mặc định 100 câu tự luận/ngày).
3. Triển khai Apps Script dưới dạng **Web app**, chạy với quyền chủ sở hữu và cho phép người dùng truy cập ứng dụng. Backend chỉ nhận bài sau khi học sinh đồng ý trên trang.
4. Sao chép URL triển khai có đuôi `/exec` vào hằng `ESSAY_API_URL` ở đầu `app.js`, rồi cập nhật lại trang web.

Backend từ chối yêu cầu nếu chưa có xác nhận đồng ý chấm AI. Google Sheet lưu xác nhận này cùng bài làm, tên/lớp và kết quả để giáo viên rà soát. Backend chỉ gửi Gemini nội dung câu hỏi, bài làm và barem, không gửi tên/lớp. Endpoint công khai có giới hạn chấm toàn cục mỗi ngày; hãy giới hạn quyền truy cập Google Sheet và theo dõi mức sử dụng/quota Gemini.
