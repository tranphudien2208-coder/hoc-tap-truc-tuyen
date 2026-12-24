# Cấu hình chấm tự luận bằng AI

`essay_backend.gs` là backend Apps Script riêng cho chấm tự luận; không thay thế endpoint đang xử lý bài học và trắc nghiệm.

1. Tạo một Apps Script project mới và dán nội dung `essay_backend.gs`.
2. Tạo hoặc chọn Google Sheet cho kết quả. Trong **Project Settings → Script Properties**, cấu hình:
   - `GEMINI_API_KEY`: khóa Gemini mới (chỉ lưu ở Script Properties, không đưa vào `app.js` hoặc repository). Nếu khóa từng được chia sẻ qua chat, ảnh chụp hoặc mã nguồn, thu hồi khóa đó và tạo khóa mới.
   - `ESSAY_SPREADSHEET_ID`: ID của Google Sheet nhận kết quả.
   - Có thể đặt `GEMINI_MODEL` (mặc định khuyến nghị **`gemini-3.5-flash-lite`**), `MAX_DAILY_GRADES` (mặc định 100 câu tự luận/ngày), `MAX_DAILY_EXPLAINS` (mặc định 200 lượt giải thích/ngày), `MAX_DAILY_LESSON_GEN` (mặc định 30 lượt AI soạn bài/ngày), `MAX_DAILY_CHAT_TURNS` (mặc định **250** lượt hỏi Gia sư AI/ngày), `MAX_DAILY_MINDMAP` (mặc định **150** lượt tạo Sơ đồ tư duy AI/ngày — các lượt tạo mới trùng nhau được cache dùng chung 6 giờ không trừ quota).
   - Tùy chọn bảo mật nội bộ: đặt `INTERNAL_LESSON_GEN_SECRET` (chuỗi bí mật dài bất kỳ) giống nhau ở cả `essay_backend.gs` và `lesson_backend.gs` để chỉ proxy đã xác thực giáo viên từ `lesson_backend.gs` mới gọi được `action: "generateLesson"`.
3. Triển khai Apps Script dưới dạng **Web app**, chạy với quyền chủ sở hữu và cho phép người dùng truy cập ứng dụng. Backend chỉ nhận bài sau khi học sinh đồng ý trên trang.
4. Sao chép URL triển khai có đuôi `/exec` vào hằng `ESSAY_API_URL` ở đầu `app.js`, rồi cập nhật lại trang web.

Backend từ chối yêu cầu nếu chưa có xác nhận đồng ý chấm AI. Google Sheet lưu xác nhận này cùng bài làm, tên/lớp và kết quả để giáo viên rà soát. Backend chỉ gửi Gemini nội dung câu hỏi, bài làm và barem, không gửi tên/lớp. Endpoint công khai có giới hạn chấm toàn cục mỗi ngày; hãy giới hạn quyền truy cập Google Sheet và theo dõi mức sử dụng/quota Gemini.
