# Hợp đồng API

[OpenAPI 3.1](openapi.yaml) mô tả các route của Gin. Các đường dẫn nghiệp vụ dùng tiền tố `/api/v1`. Kiểm tra dịch vụ dùng `/health` và `/ready`.

## Quy trình contract-first

1. Dù web hay API làm trước, sửa [hợp đồng theo module](modules/) trước khi triển khai. Khai báo tham số, schema, quyền và lỗi. Khai báo rõ quyền đọc công khai trong `scripts/contract.mjs` của web nếu cần.
2. Trong `apps/web`, chạy `pnpm contract` với Go trên PATH. Lệnh ghép YAML, kiểm tra bằng Redocly, chạy Orval sinh model, client TanStack Query và MSW, rồi chạy oapi-codegen sinh DTO cùng interface Gin. Commit các đầu ra cùng thay đổi nguồn. CI kiểm tra chênh lệch.
3. Khi API chưa có, dùng handler trong `src/generated/olympic.msw.ts` với dữ liệu kiểm thử riêng. Xem `src/lib/api.test.ts`. Web dùng Axios và model sinh tự động. Quản lý phiên tách khỏi cache Query. Các lệnh thay đổi dữ liệu hiển thị toast, tự lưu bài thi dùng trạng thái trong phòng thi.
4. Khi tích hợp, chạy kiểm thử trên PostgreSQL và Playwright. `TestContractRoutes` đối chiếu phương thức và đường dẫn Gin với interface sinh từ hợp đồng. Kiểm thử nghiệp vụ chịu trách nhiệm xác nhận nội dung và quyền truy cập.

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
| GET | `/auth/providers` | Trả `googleClientId` công khai hoặc chuỗi rỗng nếu chưa bật. |
| POST | `/auth/google/challenge` | Gửi `{}`, nhận nonce dùng một lần trong 10 phút và cookie HttpOnly ràng buộc trình duyệt. |
| POST | `/auth/google` | Gửi `{credential}` chứa Google ID token, nhận phiên ứng dụng. |
| GET | `/account/google` | Người dùng đăng nhập xem trạng thái liên kết của chính mình. |
| POST | `/account/google` | Liên kết bằng Google ID token mới có email trùng khớp. |
| DELETE | `/account/google` | Xác nhận bằng `{password}` để gỡ liên kết và thu hồi mọi phiên khác. |
| POST | `/auth/login` | `{email,password}` → phiên mới |
| POST | `/auth/forgot-password` | `{email}` → `202 {}`; gửi OTP nếu tài khoản tồn tại |
| POST | `/auth/reset-password` | `{email,otp,password}` → `204`, thu hồi mọi phiên của tài khoản |
| POST | `/auth/refresh` | `{}` + refresh cookie → phiên đã đổi refresh token |
| POST | `/auth/logout` | `{}` + refresh cookie → `204`, thu hồi phiên và xóa cookie |
| GET | `/auth/me` | Bearer access token → `{id,email,displayName,role,school?}` |
| GET | `/lecturer-requests` | Người dùng xem yêu cầu mới nhất của mình. Quản trị viên xem tối đa 100 yêu cầu chờ duyệt, cũ nhất trước. |
| POST | `/lecturer-requests` | Sinh viên gửi `{school,message}`. Mỗi tài khoản chỉ có một yêu cầu chờ duyệt. |
| POST | `/lecturer-requests/{id}/review` | Quản trị viên gửi `{approve,reason}`. Khi chấp thuận, tài khoản nhận quyền giảng viên và trường đã xác minh. |
| GET | `/admin/overview` | Số tài khoản theo vai trò, số tài khoản mới trong 7 ngày, số trường, số yêu cầu chờ duyệt và 20 thay đổi phân quyền mới nhất. Chỉ quản trị viên được xem. |
| GET | `/admin/users` | Chỉ `admin`, lọc bằng `q` và `role`, nhận tối đa 100 tài khoản mới nhất → `{users:[...]}` |
| PATCH | `/admin/users/{id}/role` | Chỉ `admin`, `{role,reason,school?}` → thông tin người được đổi; không cho tự đổi quyền |

- Mật khẩu tối thiểu 12 ký tự, tối đa 72 byte UTF-8; email ASCII được chuẩn hóa chữ thường, tối đa 254 ký tự. OTP gồm 6 chữ số, hạn 10 phút, tối đa 5 lần thử, gửi lại sau ít nhất 60 giây. Mỗi nhóm thao tác đăng ký, đăng nhập và khôi phục được giới hạn 10 lần/email và 60 lần/IP trong 15 phút. Hạn chế ở reverse proxy vẫn cần thiết khi mở dịch vụ ra Internet.
- Phiên trả `{accessToken,tokenType:"Bearer",expiresIn:900,user}`. Access JWT chỉ nằm trong bộ nhớ web; gửi qua `Authorization: Bearer ...`. Refresh JWT gửi riêng qua `Set-Cookie`, `HttpOnly`, `SameSite=Strict`, hạn tuyệt đối 7 ngày. HTTPS dùng `__Host-refresh_token; Secure; Path=/`; HTTP loopback dùng `refresh_token; Path=/api/v1/auth`. Refresh JWT không có trong JSON.
- Token đổi sau mỗi lần refresh. Gửi lại refresh token cũ thu hồi phiên; không tự retry refresh khi kết quả mạng không rõ ràng. Web tuần tự hóa thao tác cookie giữa các tab qua Web Locks nếu trình duyệt hỗ trợ. Đổi mật khẩu và đổi vai trò thu hồi phiên phía server ngay lập tức.
- Vai trò: `student`, `team_leader`, `lecturer`, `school_representative`, `admin`. Chỉ `admin` được quản lý tài khoản toàn nền tảng. Từng feature kiểm tra thêm phạm vi trường, đội và chủ sở hữu. API không nhận vai trò trong đăng ký. Đổi quyền người khác cần xác nhận ở web, ghi lịch sử và thu hồi phiên trong cùng giao dịch.
- Mọi yêu cầu ghi yêu cầu JSON, `Origin` khớp chính xác `WEB_ORIGIN` và `X-CSRF-Protection: 1`. Web/API cùng origin qua proxy; không bật CORS. API không tin `X-Forwarded-For` từ client. Khi dùng `curl`, phải thêm các header này.

### Google Identity Services

Máy chủ kiểm tra chữ ký RS256 bằng khóa công khai của Google, issuer, audience, thời hạn, nonce và email đã xác thực theo [hướng dẫn của Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Cookie HttpOnly của thử thách dùng SameSite Strict, hết hạn sau 10 phút. Khi dùng HTTPS, tên cookie bắt đầu bằng `__Host-`. Mỗi nonce thuộc về một trình duyệt và chỉ được tiêu thụ một lần.

Định danh liên kết là `sub`. Email trùng với tài khoản chưa liên kết trả `409 google_link_required`. Địa chỉ ngoài Gmail và Google Workspace phải xác minh bằng OTP và liên kết trong tài khoản đang đăng nhập. Không lưu Google ID token. Ứng dụng không yêu cầu quyền đọc Gmail hoặc Drive. Người đăng ký qua Google có thể dùng Quên mật khẩu để tạo mật khẩu nội bộ trước khi gỡ liên kết.

### Cấu hình và vận hành

| Biến | Mặc định / quy tắc |
|---|---|
| `DATABASE_URL` | Bắt buộc, đã chạy migration Goose |
| `JWT_SECRET` | Bắt buộc, ngẫu nhiên tối thiểu 32 byte; thay khóa sẽ vô hiệu token cũ |
| `CLIENT_ID`, `GOOGLE_CLIENT_ID` | OAuth client ID công khai cho ứng dụng web. Ưu tiên `CLIENT_ID`, dùng `GOOGLE_CLIENT_ID` khi biến đầu tiên trống. Để trống cả hai để tắt Google Identity Services. Không dùng Client Secret trong luồng popup. |
| `WEB_ORIGIN` | `http://localhost:5173`; production bắt buộc HTTPS |
| `HTTP_ADDR` | `127.0.0.1:8080`; đặt sau reverse proxy khi production |
| `SMTP_ADDR` | `127.0.0.1:1025` (Mailpit cục bộ) |
| `SMTP_FROM` | `no-reply@olympic.test`; thay địa chỉ thật đã xác minh khi vận hành |
| `SMTP_USER`, `SMTP_PASSWORD` | Cấp cùng nhau nếu SMTP cần xác thực; chỉ gửi qua STARTTLS |

SMTP ngoài loopback bắt buộc STARTTLS với chứng chỉ hợp lệ. Mã được gửi đồng bộ; nếu relay lỗi, API trả lỗi và người dùng cần gửi lại sau cooldown. Chưa có hàng đợi email bền vững hoặc kiểm soát spam ở tầng biên; cần hoàn thiện trước khi mở đăng ký công khai ở quy mô lớn. Không dùng hộp thư dev cho production.

### Log một request, một dòng

Middleware ghi đúng một bản ghi JSON kết thúc cho mỗi request qua Gin, kể cả `404`, `405`, panic và lỗi xác thực. Trường: `requestId`, `method`, mẫu route (không phải URL có dữ liệu người dùng), `status`, `durationUs`, `panic`, `errorCode`. Header `X-Request-ID` khớp log; lỗi RFC 9457 cũng trả cùng ID. Không ghi body, query, email, OTP, mật khẩu, `Cookie` hoặc `Authorization`. Log khởi động, tắt máy và bảo trì là sự kiện tiến trình riêng, không phải log request.

## Ôn luyện và giảng dạy

- `GET /api/v1/practice/daily` trả câu hỏi trong ngày theo giờ Việt Nam. Khi thư viện trống, phản hồi là `{"completed":false}`. Sinh viên và đội trưởng đang đăng nhập nhận thêm tiến độ của mình cùng bộ đề chưa xong vừa làm gần nhất nếu có. Trang chủ chỉ cần nội dung câu hỏi và đường dẫn tiếp tục luyện.
- `GET /api/v1/rankings/individual` nhận `metric` (Rating, XP hoặc Honor), `subject` (chỉ Rating, mặc định ALG), `school`, `page` từ 1 và `size` từ 1 đến 20. Xếp hạng sau khi lọc trường, đồng hạng khi bằng điểm. `self` chỉ có khi người xem nằm trong phạm vi. `gap` là chênh lệch với mức điểm cao hơn gần nhất. Trang giới thiệu dùng `size=3`.
- `GET /api/v1/practice/catalog` trả thông tin bộ đề và mã, loại, trạng thái từng câu để tính tiến độ không trùng. `GET /api/v1/sets/{id}` trả chi tiết một bộ theo thứ tự câu. `GET /api/v1/practice/round?mode=quick` trả tối đa 5 hoặc 10 câu, ưu tiên câu sai, bỏ qua câu tự luận và câu đang giữ cho kỳ thi chưa công bố. `mode=daily` trả câu hôm nay. `mode=mistakes` chỉ trả câu sai của người đang học. Các API này không kèm đáp án và lời giải.
- `GET /api/v1/questions/page` dành cho giảng viên. Mỗi trang tối đa 20 câu. Lọc bằng `subject`, `search`, `pending`. `available=true` loại câu đang giữ cho kỳ thi. `recent` ưu tiên tối đa 20 mã câu trong phạm vi người xem. Khi phát hành, máy chủ vẫn kiểm tra lại từng câu.
- `GET /api/v1/sets` trả bộ đề đã phát hành, trạng thái luyện tập, gợi ý và sổ câu sai. `POST /api/v1/practice/{id}/check` yêu cầu cả `answer` và `daily`. Khi `daily` là `true`, máy chủ kiểm tra mã câu hỏi trong ngày. Với câu riêng từ kết quả thi đã công bố, chỉ người đã làm sai được luyện lại đến khi đúng.
- `GET /api/v1/manage/contests` trả thêm `pendingQuestions` cho giảng viên. `GET /api/v1/questions` ghi rõ câu đang giữ cho đề chưa công bố (`reserved`) và câu sinh viên có thể biết trước (`previouslySeen`). Trình tạo kỳ thi cảnh báo khi chọn câu có thể đã biết cho đề tính Rating. Máy chủ kiểm tra lại câu đang giữ khi tạo kỳ thi hoặc phát hành bộ đề.

## Giao dịch và quyền truy cập

- Các lệnh ôn luyện và thi nhận `Idempotency-Key` tối đa 128 byte. Khi gửi lại, giữ cùng người, phương thức, đường dẫn, khóa và byte nội dung để lấy kết quả đã lưu. Thay nội dung với cùng khóa trả 409. Bản lưu tự động dùng revision. Máy chủ quyết định thời hạn và tự nộp bài quá giờ.
- Mỗi nguồn XP, Rating và Honor có ràng buộc chống cộng trùng. Duyệt giải kiểm tra phiên bản và trường. Thu hồi ghi giao dịch bù. Mức tạm tính cho giải Ba liên trường là 100 Honor. Khiếu nại chỉ chuyển cho giảng viên phụ trách và không sửa điểm đã công bố.
- Đổi quyền hoặc trường phải có lý do. Phân quyền, thu hồi phiên và cập nhật danh hiệu theo vai trò dùng chung giao dịch. Tên đăng ký và đổi tên dài 3–30 ký tự sau chuẩn hóa.
- Các thao tác ghi yêu cầu kiểm tra Origin và header CSRF. Người dùng chỉ được xem minh chứng của mình hoặc hồ sơ thuộc phạm vi xét duyệt.

## Lưu minh chứng

Mặc định API lưu minh chứng riêng trong PostgreSQL. Để lưu tệp trên S3, tạo bucket riêng tư trước và đặt `HONORS_S3_ENDPOINT` (host:port), `HONORS_S3_BUCKET`, `HONORS_S3_ACCESS_KEY`, `HONORS_S3_SECRET_KEY`. Mặc định `HONORS_S3_REGION=us-east-1` và `HONORS_S3_SECURE=true`. Chỉ tắt TLS khi thử cục bộ. Giới hạn quyền dịch vụ ở thao tác đọc, ghi và xóa đối tượng cần thiết. Giữ phiên bản minh chứng cũ để đối chiếu. Đơn vị vận hành cần đặt thời hạn lưu và đối soát tệp còn dư khi xóa lỗi hoặc không xác định được kết quả commit.
