# Hợp đồng API dự kiến

Các endpoint kiểm tra dịch vụ đã chạy được, xem [OpenAPI](openapi.yaml). Các endpoint nghiệp vụ bên dưới vẫn là đề xuất. HTTP adapter của từng module nằm trong `apps/api/internal/modules/<module>/adapter/in/http`. Đường dẫn nghiệp vụ dùng tiền tố `/api/v1`.

## Kiểm tra dịch vụ

Từ `apps/api`, đặt biến môi trường `DATABASE_URL` (chuỗi kết nối PostgreSQL) và chạy `go run ./cmd/api`. Biến `HTTP_ADDR` mặc định là `127.0.0.1:8080`. Với PostgreSQL cục bộ trong `compose.yaml`, dùng `postgres://olymp:<password>@127.0.0.1:5432/olymp?sslmode=disable`, mã hóa các ký tự đặc biệt của mật khẩu theo URL. Không ghi chuỗi kết nối thật vào Git.

- `GET /health` không truy cập DB, trả `200 {"status":"ok"}` khi tiến trình phục vụ được HTTP.
- `GET /ready` kiểm tra PostgreSQL với thời hạn 2 giây. Thành công trả `200 {"status":"ready"}`. Nếu không kết nối được, trả `503` với mã `database_unavailable`.
- Hai endpoint không cần đăng nhập. Phản hồi có `X-Request-ID`. Lỗi dùng `application/problem+json` theo RFC 9457, có `requestId` khớp với header. Không trả chi tiết kết nối.

## Hợp đồng đầu tiên nên chốt

| HTTP | Đường dẫn | Phản hồi hoặc quy định |
|---|---|---|
| GET | /api/v1/sets?subject=ALG | Danh sách tóm tắt, câu đếm và thông tin phân trang |
| GET | /api/v1/sets/{setId} | Nội dung bộ đề luyện, không trả đáp án |
| POST | /api/v1/practice/{questionId}/check | Một đáp án luyện tập. Kết quả đúng/sai và lời giải sau khi kiểm tra |
| POST | /api/v1/contests/{contestId}/submissions | Biên nhận, không trả đáp án hoặc điểm trước công bố |
| POST | /api/v1/claims/{claimId}/approve | Xác nhận quyền và phạm vi trường, trả mã giải chuẩn hóa |
| GET | /api/v1/leaderboards?metric=rating&subject=ALG | Rating tách theo môn. Cho lọc trường |

## Quy ước

- ID công khai là chuỗi. Đáp án lựa chọn dùng mã option theo PRD, ví dụ C. Không dựa vào vị trí hiển thị. Đáp án số nhận đầu vào chuẩn hóa và sai số được định nghĩa khi tạo đề.
- Thời điểm dùng RFC 3339, lưu UTC và hiển thị Asia/Ho_Chi_Minh. Server kiểm tra hạn.
- Trả lỗi nhất quán với code, message, requestId và fieldErrors nếu có. Dự kiến 400 cho cú pháp, 401 cho thiếu phiên, 403 cho thiếu quyền, 404 cho tài nguyên không có, 409 cho xung đột và 422 cho dữ liệu sai nghiệp vụ.
- Các lệnh có thể gửi lại như nộp bài, công bố và duyệt giải nhận Idempotency-Key. Cùng người, cùng thao tác, cùng khóa và payload thì trả kết quả cũ. Cùng khóa nhưng nội dung khác thì trả 409. Dùng thêm ràng buộc nghiệp vụ trong DB cho hai khóa khác nhau.
- Khi dùng session cookie, thiết kế bảo vệ CSRF, kiểm tra quyền theo trường và chủ dữ liệu trước thao tác. Tệp minh chứng chỉ được truy xuất sau kiểm tra quyền. Frontend ẩn nút chỉ là hỗ trợ giao diện.
- Trước mỗi feature, khóa ví dụ request/response, quyền, trường hợp lỗi, trạng thái chờ và tiêu chí test. Không xem các endpoint gợi ý là phần đã hoàn thành.
- Error trả về theo format RFC 9457
