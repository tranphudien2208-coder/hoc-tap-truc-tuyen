# Hướng dẫn cài đặt tài khoản giáo viên

Trang giáo viên dùng tên đăng nhập và mật khẩu riêng của website. Không cần Google Workspace, OAuth Client ID hay Google Cloud Console. Apps Script xác thực tài khoản và Google Sheet lưu dữ liệu.

Mật khẩu quản trị cũ từng xuất hiện trong mã giao diện phải được xem là đã lộ. Không tái sử dụng mật khẩu đó cho `INITIAL_ADMIN_PASSWORD`; nếu đã dùng lại, hãy đổi mật khẩu quản trị. Xóa khỏi mã hiện tại không xóa được lịch sử Git hoặc bản website đã phát hành, nên cần phát hành lại giao diện sau khi cập nhật.

## Trước khi bắt đầu

Bạn cần:

- Quyền chỉnh sửa mã website và quyền quản lý project Google Apps Script.
- Quyền chỉnh sửa Google Sheet mà website đang dùng.
- Một mật khẩu mạnh để đăng nhập quản trị lần đầu.

Nếu website đã có Sheet và Apps Script, hãy dùng lại chúng. Không tạo Sheet mới nếu muốn giữ bài học và kết quả hiện tại. Không gửi mật khẩu quản trị qua chat, email công khai hoặc đưa mật khẩu vào mã nguồn.

## 1. Xác định Google Sheet đang dùng

1. Mở Google Sheet hiện tại của website.
2. Trong URL có dạng `https://docs.google.com/spreadsheets/d/ID_CUA_SHEET/edit`, sao chép phần nằm giữa `/d/` và `/edit`.
3. Đây là giá trị `LESSON_SPREADSHEET_ID`. Nếu Script Properties của backend hiện tại đã có giá trị này, giữ nguyên, không cần tạo lại.

## 2. Cập nhật mã Apps Script

1. Mở [script.google.com](https://script.google.com/) và mở project Apps Script đang kết nối với website.
2. Trong danh sách tệp bên trái, mở `Code.gs`.
3. Trong VS Code, mở [lesson_backend.gs](./lesson_backend.gs), sao chép toàn bộ nội dung, rồi thay toàn bộ nội dung `Code.gs` bằng phần vừa sao chép.
4. Nhấn **Save project** (biểu tượng lưu). Không dán mật khẩu vào `Code.gs`.

Nếu chưa có backend Apps Script, tạo project mới rồi làm các bước trên. Khi dùng project mới, cần cập nhật URL Web App ở bước 4.

## 3. Cấu hình Script Properties

Trong Apps Script:

1. Nhấn **Project Settings** (biểu tượng bánh răng bên trái).
2. Tìm mục **Script Properties**, chọn **Edit script properties**.
3. Giữ nguyên các thuộc tính đang dùng. Thêm các thuộc tính sau nếu chưa có:

| Property | Giá trị |
|---|---|
| `LESSON_SPREADSHEET_ID` | ID Google Sheet ở bước 1 |
| `ESSAY_API_URL` | **Bắt buộc nếu có câu tự luận chấm AI hoặc AI soạn bài**; URL Web App `/exec` của backend chấm tự luận (`essay_backend.gs`). Vì lý do bảo mật, `lesson_backend.gs` chỉ đọc URL này từ Script Properties và **không nhận** từ trình duyệt học sinh. |
| `INTERNAL_LESSON_GEN_SECRET` | Không bắt buộc; chuỗi bí mật nội bộ trùng khớp với `INTERNAL_LESSON_GEN_SECRET` trong `essay_backend.gs` để khóa chặt action `generateLesson` (chỉ cho phép gọi qua proxy `generateLessonWithAI` sau khi giáo viên đã đăng nhập). |
| `LEGACY_LESSON_SPREADSHEET_ID` | Không bắt buộc; ID Sheet cũ có tab `Lessons` cần nhập dữ liệu |
| `INITIAL_ADMIN_USERNAME` | Không bắt buộc; mặc định là `admin` |
| `INITIAL_ADMIN_PASSWORD` | Mật khẩu khởi tạo bí mật, dài từ 12 ký tự trở lên |

4. Nhấn **Save script properties**.

Đặt một mật khẩu mạnh mà bạn chưa dùng ở nơi khác. `INITIAL_ADMIN_USERNAME` phải giữ nguyên sau khi khởi tạo. Lần đăng nhập quản trị đầu tiên sẽ tạo tài khoản trong Sheet `TeacherAccounts`, lưu mật khẩu dạng hash có muối, rồi tự xóa thuộc tính `INITIAL_ADMIN_PASSWORD`. Biến ký phiên `TEACHER_SESSION_SECRET` được tạo tự động; không cần tự thêm.

Nếu thuộc tính mật khẩu chưa được xóa sau lần đăng nhập đầu tiên, không chia sẻ hoặc chụp màn hình trang Script Properties. Hãy kiểm tra **Executions** trong Apps Script để biết lần đăng nhập có hoàn tất hay không.

Khi cần khôi phục bài học từ Sheet cũ, giữ nguyên `LESSON_SPREADSHEET_ID` hiện tại để không chuyển tài khoản/kết quả sang nơi khác. Thêm `LEGACY_LESSON_SPREADSHEET_ID` bằng ID của Sheet cũ; sau khi triển khai backend mới, đăng nhập trang quản trị và chọn **Nhập bài từ Sheet cũ**. Hệ thống chỉ sao chép hàng có ID, bỏ qua ID trùng và không sửa/xóa Sheet nguồn.

## 4. Triển khai Web App

Apps Script cần được triển khai để website gọi được backend:

1. Nhấn **Deploy → Manage deployments**.
2. Nếu đã có Web App deployment, nhấn biểu tượng bút chì **Edit**. Ở mục **Version**, chọn **New version**.
3. Nếu chưa có deployment, nhấn **Deploy → New deployment**, chọn loại **Web app**.
4. Đặt:
   - **Execute as:** `Me`.
   - **Who has access:** `Anyone`.
5. Nhấn **Deploy**. Nếu Google yêu cầu cấp quyền truy cập Sheet, chọn tài khoản chủ sở hữu Apps Script và chấp thuận.
6. Sao chép URL Web App kết thúc bằng `/exec`.

`Anyone` là cần thiết để trang học sinh tải bài công khai. Các thao tác quản trị và lưu/sửa/xóa bài giáo viên vẫn cần phiên đăng nhập hợp lệ được kiểm tra ở máy chủ. Hạn chế quyền chỉnh sửa Apps Script và Sheet cho người quản trị tin cậy.

### Kho bài dùng chung giữa các thiết bị

- Bài đã đăng được lưu trong tab `Lessons` của Google Sheet mà `SCRIPT_URL` đang kết nối. Trang học sinh tải danh sách này từ máy chủ; dữ liệu bài cũ chỉ có trong `localStorage` không tự xuất hiện trên điện thoại khác.
- Chỉ báo lưu thành công sau khi Apps Script xác nhận ghi bài. Nếu mất kết nối hoặc máy chủ từ chối, nội dung vẫn ở biểu mẫu/bản nháp trên thiết bị hiện tại và chưa được chia sẻ.
- Bản nháp vẫn lưu riêng trên trình duyệt. Nếu trang quản trị hiện bài ghi rõ chỉ có trên thiết bị này, bài đó chưa nằm trong kho chung.
- Để các thiết bị thấy cùng dữ liệu, chúng phải mở cùng website đã phát hành và website phải trỏ đến cùng một URL Apps Script và cùng `LESSON_SPREADSHEET_ID`.
- Bài đang ở Sheet cũ cần được nhập một lần bằng `LEGACY_LESSON_SPREADSHEET_ID` và nút **Nhập bài từ Sheet cũ**. Việc nhập sao chép hàng có ID, bỏ qua ID trùng, không xóa hoặc sửa Sheet nguồn.
- Giáo viên có thể đặt thời lượng (0 là không giới hạn), bật trộn câu hỏi/đáp án, thêm lời giải cho từng câu và nhúng media bằng URL HTTPS. Các cấu hình bài kiểm tra được lưu ở các cột mới trong tab `Lessons`; backend tự bổ sung tiêu đề cột khi đọc/ghi.
- Đồng hồ của lượt có giới hạn được lưu cùng thứ tự câu hỏi/đáp án trên thiết bị. Tải lại trang tiếp tục cùng lượt; **Chọn lại đáp án** xóa lượt cũ và bắt đầu lượt mới. Khi hết giờ, đáp án bị khóa và phần đã làm được tự nộp sau khi đủ họ tên/lớp và xác nhận chấm AI nếu có câu tự luận đã trả lời.
- Công thức LaTeX hiển thị bằng KaTeX và media được tải từ URL bên ngoài; các trang cần truy cập Internet để tải KaTeX và phát media.

Để xác nhận đúng phiên bản backend, mở URL Web App trong trình duyệt và thêm `?action=health`. Phản hồi cần có `"version":"teacher-auth-v2.4"`. Nếu không có trường `version` hoặc phiên bản khác, hãy kiểm tra đúng project/deployment và chọn **New version**.

### Cập nhật `SCRIPT_URL`

- Nếu bạn sửa deployment hiện tại bằng **Manage deployments → Edit → New version**, URL thường được giữ nguyên; giữ nguyên `SCRIPT_URL` trong `app.js`.
- Nếu tạo project hoặc deployment mới và nhận URL khác, mở [app.js](./app.js), thay giá trị `SCRIPT_URL` ở dòng đầu bằng URL mới. Giữ dấu ngoặc kép và phần `/exec`; không thay `ESSAY_API_URL`.

## 5. Phát hành giao diện website

Backend mới và giao diện mới đều phải được phát hành:

1. Lưu các thay đổi của `admin.html`, `app.js` và `style.css`.
2. Đẩy các tệp này lên nhánh GitHub mà GitHub Pages của website đang sử dụng, theo quy trình phát hành hiện tại của dự án.
3. Chờ GitHub Pages cập nhật. Mở trang giáo viên bằng URL website cộng `/admin.html`.
4. Nếu vẫn thấy nút đăng nhập Google cũ, tải lại mạnh trang bằng **Ctrl+F5** hoặc mở cửa sổ riêng tư. Nếu vẫn còn, kiểm tra lại các tệp đã được đẩy lên đúng nhánh GitHub Pages chưa.

`lesson_backend.gs` phải được dán và triển khai riêng trong Apps Script; chỉ đẩy tệp này lên GitHub không cập nhật backend đang chạy.

## 6. Đăng nhập quản trị lần đầu

1. Mở `https://TEN-MIEN-WEBSITE/admin.html`.
2. Tên đăng nhập ban đầu là `admin`, trừ khi bạn đã đặt `INITIAL_ADMIN_USERNAME` khác.
3. Nhập mật khẩu `INITIAL_ADMIN_PASSWORD` vừa cấu hình.
4. Khi đăng nhập thành công, backend tự tạo Sheet `TeacherAccounts` nếu Sheet đó chưa có và tự xóa Script Property chứa mật khẩu khởi tạo.
5. Trong giao diện, mở mục **Quản lý tài khoản** để tạo tài khoản giáo viên.

Không có mật khẩu mặc định được nhúng trong website. Nếu chưa cấu hình `INITIAL_ADMIN_PASSWORD`, không thể đăng nhập bằng `admin`.

## 7. Tạo và quản lý tài khoản giáo viên

Trong trang giáo viên, đăng nhập bằng tài khoản quản trị, sau đó:

1. Mở **Quản lý tài khoản**.
2. Nhập tên đăng nhập, tên hiển thị, vai trò và mật khẩu ban đầu.
3. Nhấn **Tạo tài khoản**, rồi gửi riêng tên đăng nhập và mật khẩu cho giáo viên.

Quy định:

- Tên đăng nhập dài 3–30 ký tự; bắt đầu bằng chữ cái không dấu hoặc số. Các ký tự còn lại chỉ gồm chữ không dấu, số, dấu chấm, gạch ngang hoặc gạch dưới. Tên đăng nhập không phân biệt chữ hoa/thường.
- Mật khẩu dài 12–128 ký tự.
- Vai trò **Giáo viên** cho phép soạn và quản lý bài theo quyền được cấp. Vai trò **Quản trị viên** có thêm quyền quản lý tài khoản và xem kết quả.
- Để đặt lại mật khẩu, nhấn **Sửa** ở tài khoản đó, nhập mật khẩu mới rồi lưu. Nếu không đổi mật khẩu, để trống ô này.
- Có thể **Khóa/Mở khóa** tài khoản hoặc **Xóa** tài khoản khỏi ứng dụng. Các thao tác này không xóa tài khoản Google hay dữ liệu bài học.
- Không thể khóa/xóa quản trị viên khởi tạo hoặc khóa/xóa quản trị viên cuối cùng.

Mật khẩu không được lưu dưới dạng văn bản trong Google Sheet. Máy chủ dùng PBKDF2-HMAC-SHA256 với muối riêng. Phiên đăng nhập được ký, tối đa 8 giờ; đổi mật khẩu hoặc khóa tài khoản sẽ thu hồi phiên hiện tại. Phiên chỉ nằm trong bộ nhớ của trang, vì vậy tải lại trang hoặc đóng trình duyệt sẽ cần đăng nhập lại.

## 8. Quên mật khẩu quản trị viên

- Nếu còn quản trị viên khác: nhờ quản trị viên đó sửa tài khoản của bạn và đặt mật khẩu mới.
- Nếu bạn là quản trị viên duy nhất: vào **Project Settings → Script Properties**, đặt lại `INITIAL_ADMIN_PASSWORD` thành mật khẩu mới dài ít nhất 12 ký tự. Đăng nhập bằng tên `INITIAL_ADMIN_USERNAME` (mặc định `admin`) và mật khẩu mới. Backend sẽ cập nhật hash, thu hồi các phiên cũ và tự xóa thuộc tính mật khẩu sau khi đăng nhập thành công.
- Không đổi `INITIAL_ADMIN_USERNAME` để thử khôi phục tài khoản; hãy giữ đúng tên đã dùng khi khởi tạo.

## 9. Dữ liệu tài khoản cũ

Nếu Sheet `TeacherAccounts` đang dùng cấu trúc cũ với email, lần truy cập đầu tiên sẽ đổi email thành tên đăng nhập (phần đứng trước `@`) và giữ email cũ để ghép quyền sở hữu bài học. Nếu có tên trùng, hệ thống thêm hậu tố để tên đăng nhập không bị trùng. Tài khoản cũ chưa có mật khẩu; sau khi đăng nhập bằng quản trị viên khởi tạo, hãy sửa từng tài khoản cũ để đặt mật khẩu mới.

Bài cũ chưa có chủ sở hữu được gán tự động khi tên giáo viên khớp duy nhất với một tài khoản. Bài có email chủ sở hữu cũ sẽ được ghép theo email cũ đã lưu trong Sheet tài khoản.

## 10. Xử lý lỗi thường gặp

| Triệu chứng | Cách kiểm tra |
|---|---|
| Vẫn thấy đăng nhập Google | Giao diện GitHub Pages chưa được cập nhật hoặc trình duyệt đang giữ cache. Kiểm tra đã đẩy `admin.html`, `app.js`, `style.css` đúng nhánh và thử **Ctrl+F5**. |
| Báo Apps Script phiên bản cũ / URL chưa đúng | Mở URL Web App với `?action=health`. Phản hồi cần có `"version":"teacher-auth-v2.4"`; nếu sai, cập nhật đúng project Apps Script, triển khai **New version** và kiểm tra `SCRIPT_URL`. |
| Báo “Bài học phải được lưu dưới hồ sơ giáo viên đang đăng nhập” khi admin sửa bài dùng chung | Apps Script đang chạy logic lưu bài cũ dù phiên bản health trước đây có thể vẫn báo `teacher-auth-v2.2`. Cập nhật `Code.gs` từ [lesson_backend.gs](./lesson_backend.gs), triển khai **New version**, rồi xác nhận `?action=health` trả về `teacher-auth-v2.4`. |
| Đăng nhập chờ lâu hoặc timeout dù phiên bản đúng | Backend và giao diện phải cùng phiên bản `teacher-auth-v2.4`. Phiên bản này giữ PBKDF2 100.000 vòng nhưng xác minh bằng Web Crypto trên trình duyệt; kiểm tra **Apps Script → Executions** nếu lần đăng nhập vẫn quá 30 giây. |
| Không hiển thị công thức | Kiểm tra thiết bị có Internet để tải KaTeX, và nhập biểu thức bằng `\( ... \)`, `\[ ... \]` hoặc `$$ ... $$`. |
| Không phát được âm thanh/video | URL phải là HTTPS; âm thanh và video trực tiếp cần liên kết tới tệp phát được trên trình duyệt. YouTube/Vimeo được nhúng qua URL video. |
| Điện thoại không thấy bài | Mở trang quản trị, kiểm tra bài đã đăng nằm trong kho chung; bài chỉ lưu cục bộ chưa được chia sẻ. Kiểm tra các thiết bị mở cùng website và `SCRIPT_URL`, rồi xác nhận backend đang dùng cùng `LESSON_SPREADSHEET_ID`. Nếu bài còn ở Sheet cũ, cấu hình `LEGACY_LESSON_SPREADSHEET_ID` và dùng **Nhập bài từ Sheet cũ**. |
| Không nhập được bài từ Sheet cũ | Kiểm tra `LEGACY_LESSON_SPREADSHEET_ID` chỉ chứa ID Sheet, tài khoản chủ sở hữu Apps Script có quyền đọc Sheet đó, và tab tên `Lessons` có cột `ID` ở cột đầu tiên. Không thay `LESSON_SPREADSHEET_ID` hiện tại khi chỉ muốn khôi phục bài. |
| `Tài khoản quản trị chưa được khởi tạo` | Trong Apps Script, thêm `INITIAL_ADMIN_PASSWORD` vào **Project Settings → Script Properties** (12–128 ký tự), triển khai **New version** của Web App, rồi đăng nhập bằng `INITIAL_ADMIN_USERNAME` (mặc định `admin`) và mật khẩu đó. |
| `Tên đăng nhập hoặc mật khẩu không đúng` khi đăng nhập lần đầu | Kiểm tra `INITIAL_ADMIN_USERNAME` (mặc định `admin`), `INITIAL_ADMIN_PASSWORD`, độ dài mật khẩu và đảm bảo đã triển khai backend mới. Nếu thuộc tính mật khẩu đã bị xóa, lần đăng nhập trước có thể đã thành công; hãy thử mật khẩu tài khoản hiện tại. |
| `Chưa cấu hình Google Sheet` | Kiểm tra `LESSON_SPREADSHEET_ID` trong Script Properties; giá trị chỉ là ID, không phải toàn bộ URL. |
| `Quản trị viên chưa cấu hình khóa ESSAY_API_URL hợp lệ` | Mở Apps Script của `lesson_backend.gs` → **Project Settings → Script Properties**, thêm khóa `ESSAY_API_URL` bằng đúng URL Web App kết thúc bằng `/exec` của `essay_backend.gs`, lưu lại rồi triển khai **New version**. |
| `Unknown action`, lỗi API hoặc đăng nhập cứ thất bại sau khi sửa mã | Tạo **New version** và triển khai lại Web App. Kiểm tra `SCRIPT_URL` trong `app.js` trỏ đúng URL `/exec`. |
| Không thấy mục quản lý tài khoản hoặc kết quả | Đăng nhập bằng tài khoản có vai trò **Quản trị viên**; tài khoản Giáo viên không có các mục này. |
| Backend báo lỗi quyền truy cập Sheet | Kiểm tra deployment là **Execute as: Me**, đăng nhập đúng chủ sở hữu Apps Script và chấp thuận quyền truy cập Sheet. |
| Không rõ lỗi phát sinh ở đâu | Trong Apps Script, mở **Executions**, chọn lần chạy bị lỗi gần nhất và xem thông báo lỗi. Không chia sẻ công khai mật khẩu hoặc dữ liệu riêng trong log. |
