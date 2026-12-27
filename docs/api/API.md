# Hợp đồng API dự kiến

Các endpoint kiểm tra dịch vụ và xác thực đã triển khai, xem [OpenAPI](openapi.yaml). Các endpoint ôn luyện, cuộc thi và thành tích bên dưới vẫn là đề xuất. HTTP adapter của từng module nằm trong `apps/api/internal/modules/<module>/adapter/in/http`. Đường dẫn nghiệp vụ dùng tiền tố `/api/v1`.

## Quy trình contract-first

1. Trước khi thay đổi web hoặc API, cập nhật [OpenAPI](openapi.yaml) với `operationId`, đường dẫn, tham số, xác thực, quyền, dữ liệu gửi lên, phản hồi thành công và lỗi. Kiểm tra tương thích với client hiện có.
2. Dùng cùng phiên bản hợp đồng để sinh client và kiểu TypeScript cho web, DTO và interface handler Go cho HTTP adapter. Giữ logic nghiệp vụ trong lõi và ánh xạ DTO tại adapter. Khi hợp đồng thay đổi, sinh lại mã ở cả hai phía. Không sửa tay mã đã sinh.
3. Nếu web đi trước, dùng client đã sinh với mock HTTP bám theo schema và ví dụ trong hợp đồng. Chỉ bật mock trong môi trường phát triển hoặc kiểm thử. Nếu API đi trước, triển khai interface đã sinh và kiểm tra phản hồi thực tế theo hợp đồng.
4. Khi tích hợp, chạy kiểm thử web với API thật. Kiểm tra trong CI để phát hiện hợp đồng không hợp lệ hoặc mã sinh chưa đồng bộ.

Hiện trạng ban đầu của module identity là client Axios và HTTP adapter Go viết tay. Repo đã có OpenAPI 3.1, chưa cấu hình sinh mã, MSW hoặc kiểm tra đồng bộ hợp đồng trong CI.

## Kiểm tra dịch vụ

Từ `apps/api`, đặt biến môi trường `DATABASE_URL` (chuỗi kết nối PostgreSQL) và chạy `go run ./cmd/api`. Biến `HTTP_ADDR` mặc định là `127.0.0.1:8080`. Với PostgreSQL cục bộ trong `compose.yaml`, dùng `postgres://olymp:<password>@127.0.0.1:5432/olymp?sslmode=disable`, mã hóa các ký tự đặc biệt của mật khẩu theo URL. Không ghi chuỗi kết nối thật vào Git.

- `GET /health` không truy cập DB, trả `200 {"status":"ok"}` khi tiến trình phục vụ được HTTP.
- `GET /ready` kiểm tra PostgreSQL với thời hạn 2 giây. Thành công trả `200 {"status":"ready"}`. Nếu không kết nối được, trả `503` với mã `database_unavailable`.
- Hai endpoint không cần đăng nhập. Phản hồi có `X-Request-ID`. Lỗi dùng `application/problem+json` theo RFC 9457, có `requestId` khớp với header. Không trả chi tiết kết nối.

## Xác thực và phân quyền

| HTTP | Đường dẫn `/api/v1` | Dữ liệu vào / kết quả |
|---|---|---|
| POST | `/auth/register` | `{email,password,displayName}` → `202 {}`; gửi OTP nếu email chưa đăng ký |
| POST | `/auth/verify-email` | `{email,otp,password}` → phiên mới; mật khẩu phải khớp lần đăng ký đã gửi OTP |
| POST | `/auth/login` | `{email,password}` → phiên mới |
| POST | `/auth/forgot-password` | `{email}` → `202 {}`; gửi OTP nếu tài khoản tồn tại |
| POST | `/auth/reset-password` | `{email,otp,password}` → `204`, thu hồi mọi phiên của tài khoản |
| POST | `/auth/refresh` | `{}` + refresh cookie → phiên đã đổi refresh token |
| POST | `/auth/logout` | `{}` + refresh cookie → `204`, thu hồi phiên và xóa cookie |
| GET | `/auth/me` | Bearer access token → `{id,email,displayName,role}` |
| GET | `/admin/users` | Chỉ `admin`, 100 tài khoản mới nhất → `{users:[...]}` |
| PATCH | `/admin/users/{id}/role` | Chỉ `admin`, `{role}` → thông tin người được đổi; không cho tự đổi quyền |

- Mật khẩu tối thiểu 12 ký tự, tối đa 72 byte UTF-8; email ASCII được chuẩn hóa chữ thường, tối đa 254 ký tự. OTP gồm 6 chữ số, hạn 10 phút, tối đa 5 lần thử, gửi lại sau ít nhất 60 giây. Mỗi nhóm thao tác đăng ký, đăng nhập và khôi phục được giới hạn 10 lần/email và 60 lần/IP trong 15 phút. Hạn chế ở reverse proxy vẫn cần thiết khi mở dịch vụ ra Internet.
- Phiên trả `{accessToken,tokenType:"Bearer",expiresIn:300,user}`. Access JWT chỉ nằm trong bộ nhớ web; gửi qua `Authorization: Bearer ...`. Refresh JWT gửi riêng qua `Set-Cookie`, `HttpOnly`, `SameSite=Strict`, hạn tuyệt đối 7 ngày. HTTPS dùng `__Host-refresh_token; Secure; Path=/`; HTTP loopback dùng `refresh_token; Path=/api/v1/auth`. Refresh JWT không có trong JSON.
- Token đổi sau mỗi lần refresh. Gửi lại refresh token cũ thu hồi phiên; không tự retry refresh khi kết quả mạng không rõ ràng. Web tuần tự hóa thao tác cookie giữa các tab qua Web Locks nếu trình duyệt hỗ trợ. Đổi mật khẩu và đổi vai trò thu hồi phiên phía server ngay lập tức.
- Vai trò: `student`, `team_leader`, `lecturer`, `school_representative`, `admin`. Chỉ `admin` được quản lý tài khoản toàn nền tảng. Đây chưa phải quyền trên tài nguyên của trường/đội; bổ sung kiểm tra sở hữu trong từng feature. API không nhận vai trò trong đăng ký. Đổi quyền người khác cần xác nhận ở web, ghi lịch sử và thu hồi phiên trong cùng giao dịch.
- Mọi `POST`/`PATCH` yêu cầu JSON, `Origin` khớp chính xác `WEB_ORIGIN` và `X-CSRF-Protection: 1`. Web/API cùng origin qua proxy; không bật CORS. API không tin `X-Forwarded-For` từ client. Khi dùng `curl`, phải thêm các header này.

### Cấu hình và vận hành

| Biến | Mặc định / quy tắc |
|---|---|
| `DATABASE_URL` | Bắt buộc, đã chạy migration Goose |
| `JWT_SECRET` | Bắt buộc, ngẫu nhiên tối thiểu 32 byte; thay khóa sẽ vô hiệu token cũ |
| `WEB_ORIGIN` | `http://localhost:5173`; production bắt buộc HTTPS |
| `HTTP_ADDR` | `127.0.0.1:8080`; đặt sau reverse proxy khi production |
| `SMTP_ADDR` | `127.0.0.1:1025` (Mailpit cục bộ) |
| `SMTP_FROM` | `no-reply@olympic.test`; thay địa chỉ thật đã xác minh khi vận hành |
| `SMTP_USER`, `SMTP_PASSWORD` | Cấp cùng nhau nếu SMTP cần xác thực; chỉ gửi qua STARTTLS |

SMTP ngoài loopback bắt buộc STARTTLS với chứng chỉ hợp lệ. Mã được gửi đồng bộ; nếu relay lỗi, API trả lỗi và người dùng cần gửi lại sau cooldown. Chưa có hàng đợi email bền vững hoặc kiểm soát spam ở tầng biên; cần hoàn thiện trước khi mở đăng ký công khai ở quy mô lớn. Không dùng hộp thư dev cho production.

### Log một request, một dòng

Middleware ghi đúng một bản ghi JSON kết thúc cho mỗi request qua Gin, kể cả `404`, `405`, panic và lỗi xác thực. Trường: `requestId`, `method`, mẫu route (không phải URL có dữ liệu người dùng), `status`, `durationUs`, `panic`, `errorCode`. Header `X-Request-ID` khớp log; lỗi RFC 9457 cũng trả cùng ID. Không ghi body, query, email, OTP, mật khẩu, `Cookie` hoặc `Authorization`. Log khởi động, tắt máy và bảo trì là sự kiện tiến trình riêng, không phải log request.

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
