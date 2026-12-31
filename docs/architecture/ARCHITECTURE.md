# Kiến trúc Olympic Platform

## Phạm vi hệ thống

Web và API cùng một Git repository. API triển khai dưới dạng một tiến trình Go, phục vụ sáu miền nghiệp vụ trong bảng dưới đây. Mỗi module áp dụng **Hexagonal Architecture (Ports & Adapters)**. Modular monolith mô tả cách chia và triển khai hệ thống. Hexagonal mô tả cách tổ chức phụ thuộc giữa lõi và công cụ bên ngoài.

| Module | Sở hữu | Ví dụ cổng vào |
|---|---|---|
| identity | Tài khoản, quyền, trường, đội và thành viên | GetProfile, CheckMembership |
| learning | Chuyên đề, bộ đề, câu hỏi luyện, tiến độ | ListSets, GetDailyPractice, CheckPracticeAnswer |
| competition | Kỳ thi, phiên làm bài, nộp, chấm, công bố | SubmitExam, PublishResults |
| community | Bài đăng, bình luận, tương tác, báo cáo | CreatePost, AddComment |
| achievement | Giải, minh chứng, xét duyệt, gắn thẻ | VerifyAward, RevokeAward |
| gamification | XP, Rating, Honor, danh hiệu, bảng hạng | ApplyAwardPoints, RateContest |

## Ánh xạ triển khai

API có năm module. `honors` gộp achievement và gamification để cùng ghi giải và sổ điểm trong một giao dịch. `community` quản lý hồ sơ và đội tuyển. `learning` dùng chung HTTP adapter với `competition`, gọi dịch vụ thi với danh tính từ phiên. `internal/bootstrap` tạo dịch vụ ôn luyện và thi trong cùng giao dịch. Các HTTP adapter của `community` và `honors` nhận dịch vụ từ `internal/bootstrap`. Dịch vụ kiểm tra danh tính, vai trò và phạm vi dữ liệu trước khi trả kết quả. PostgreSQL kiểm tra quyền sở hữu, phạm vi trường và phiên bản khi đọc hoặc ghi từng bản ghi. Dữ liệu đọc qua kiểu của tầng ứng dụng trước khi được chuyển sang DTO của hợp đồng. Lỗi từ driver được ánh xạ sang lỗi nghiệp vụ ở adapter lưu trữ. HTTP adapter chuyển đổi dữ liệu theo quyền xem, còn PostgreSQL adapter thực thi truy vấn và lưu kết quả để xử lý yêu cầu gửi lại. `cmd/api` kết nối dịch vụ, worker và callback cập nhật danh hiệu khi đổi quyền.

Web tách các tính năng `identity`, `community`, `learning`, `honors`, `landing`, `documents` và `university`. Mỗi nhóm xuất giao diện qua `index.ts`. `documents` đọc, tách PDF và nhận dạng chữ trong trình duyệt. Tin công khai của trường nằm trong `university`, tách khỏi dữ liệu vinh danh và điểm. Các thư mục page, component, hook, schema, api và lib được tạo theo nhu cầu.

`app/routes.ts` khai báo đường dẫn, tính năng và quyền hiển thị. Trang đích theo vai trò dùng chung cho logo và đăng nhập. Khi chuyển màn, route cũ dừng chuyển hướng ngay khi vị trí thay đổi. API luôn kiểm tra lại quyền và chủ sở hữu.

Trạng thái phiên nằm trong bộ nhớ. Zustand quản lý giao diện sáng/tối. TanStack Query tạo lại cache khi đổi tài khoản hoặc vai trò. Chỉ giữ ngắn hạn các danh sách được phép dùng lại trong cùng phiên. Phòng thi và hàng chờ duyệt cần dữ liệu mới. Cập nhật bài viết làm mới các danh sách liên quan. Dùng TanStack Router cho liên kết nội bộ và bảo vệ câu trả lời chưa lưu khi rời phòng thi.

## Cấu trúc đích của apps/api

~~~text
apps/api/
├── cmd/api/                           Điểm khởi động và vòng đời tiến trình
├── internal/
│   ├── bootstrap/                     Khởi tạo và nối dependency
│   ├── platform/                      Config, logger, pool, HTTP server
│   └── modules/
│       ├── competition/
│       │   ├── domain/                Contest, Submission, luật thời hạn
│       │   ├── application/           Triển khai use case, điều phối giao dịch
│       │   ├── port/
│       │   │   ├── in/                SubmitExam, command và result
│       │   │   └── out/               Clock, SubmissionStore
│       │   └── adapter/
│       │       ├── in/http/           Gin route, handler, DTO và ánh xạ lỗi
│       │       └── out/postgres/      pgx, query sqlc và mapping
│       └── learning/                  Tạo theo cùng quy tắc khi có nhu cầu
├── db/migrations/                     Migration PostgreSQL có thứ tự
├── go.mod
└── go.sum
~~~

Bốn module còn lại nằm ngang hàng với competition và learning. Đây là bản đồ vị trí, không yêu cầu tạo trước mọi thư mục và interface.

## Luồng gọi và chiều phụ thuộc

~~~text
Trình duyệt
    ↓ HTTP
Gin adapter → port/in.SubmitExam → application → domain
                                        ↓
                                 port/out.SubmissionStore
                                        ↑ triển khai
                              Postgres adapter (pgx + sqlc)
~~~

Mũi tên đi từ application xuống port/out là yêu cầu của lõi đối với hệ thống ngoài. Adapter PostgreSQL thực hiện interface đó và được truyền vào khi khởi tạo. Khi chạy, use case gọi adapter thông qua port. Khi biên dịch, use case chỉ biết hợp đồng.

| Package | Có thể phụ thuộc | Không phụ thuộc |
|---|---|---|
| domain | Kiểu nghiệp vụ và thư viện chuẩn cần thiết | Gin, pgx, DTO, cấu hình, adapter |
| port/in, port/out | Kiểu hợp đồng và domain | Implementation của application, framework và driver |
| application | Domain cùng module, port/in và port/out | Gin context, PostgreSQL, mã do sqlc sinh |
| adapter/in/http | Gin, port/in, kiểu để ánh xạ request/response | SQL, quyết định điểm hoặc hạn thi |
| adapter/out/postgres | pgx, sqlc, port/out và domain | HTTP handler, Gin context |
| bootstrap | Các implementation cần để lắp ghép | Luật chấm và tính điểm |

Giữ command/result trong port/in để tránh vòng import giữa port và application. Go dùng interface nhỏ theo hành vi thực tế. Một endpoint đọc đơn giản không cần một lớp cho từng động từ CRUD.

## Ví dụ xuyên suốt — nộp bài thi

1. Gin xác thực phiên, lấy danh tính từ server và chuyển dữ liệu thành SubmitExamCommand. Không nhận điểm và giờ nộp do trình duyệt tự khai.
2. Application nạp lượt thi, lấy giờ từ Clock và yêu cầu domain kiểm tra chủ sở hữu, trạng thái, thời hạn. Nếu lần nộp trước thành công và request giống nhau, trả biên nhận cũ kể cả khi đã qua giờ.
3. Cổng ra cung cấp thao tác lưu nguyên tử. Adapter PostgreSQL khóa hoặc cập nhật có điều kiện, kiểm tra lại trạng thái và dùng ràng buộc duy nhất cho lượt chính thức. Tránh hai giao dịch đồng thời ghi hai bài.
4. HTTP adapter trả biên nhận. Kết quả, đáp án và giải thích chỉ được mở theo quy tắc công bố.
5. Test use case bằng đồng hồ giả và kho giả. Test adapter bằng PostgreSQL với hai yêu cầu đồng thời. Test Gin bằng httptest, bảo đảm DTO không lộ đáp án.

## Phối hợp giữa module

Competition sở hữu kết quả chính thức. Gamification nhận kết quả đã chốt thông qua cổng vào, dùng chung ảnh chụp Rating trước kỳ thi để tính mọi delta. Achievement gửi mã giải và người nhận đã xác thực tới Gamification. Không cho module khác ghi thẳng bảng điểm.

Trong MVP ưu tiên gọi đồng bộ trong cùng tiến trình. Nếu một use case đòi hỏi hai thay đổi cùng thành công hoặc cùng thất bại, thiết kế ranh giới giao dịch chung mà lõi không import pgx. Nếu chọn xử lý sau commit, phải có bản ghi bền vững, retry và khóa chống lặp. Không chỉ phát một sự kiện trong RAM rồi coi là hoàn tất.

## Frontend theo feature

~~~text
apps/web/src/
├── app/                 Providers, layouts, router
├── routes/              Khai báo đường dẫn nếu dùng file-based routing
├── features/            identity, learning, competition, community,
│                        achievement, gamification, documents, university
├── components/ui/       Thành phần nền tảng
├── components/shared/   Thành phần dùng chung có ý nghĩa nghiệp vụ
├── lib/api/             HTTP client và ánh xạ lỗi
├── styles/              Theme, token CSS, stylesheet gốc
└── assets/              Font và hình ảnh
~~~

Mỗi tính năng nằm trong `src/features/<name>/`. Mã bên ngoài chỉ import qua `index.ts` của tính năng. Mỗi feature đặt api, component, hook, schema và page cạnh nhau khi phát sinh. Route giữ bộ lọc có thể chia sẻ. Query quản lý server state. React Hook Form giữ state biểu mẫu. Dữ liệu tạm trong component ưu tiên useState. Zustand dành cho trạng thái giao diện thực sự cần chia sẻ.

Tính năng `documents` cung cấp trang đọc và hộp thoại xem tài liệu qua `index.ts`. Web nạp PDF.js, pdf-lib và Tesseract.js theo thao tác, dùng Web Worker cho phân tích PDF, tách trang và nhận dạng. `readerAssets.ts` lấy phông chữ, WebAssembly và mô hình tiếng Việt, tiếng Anh từ các gói đã khóa phiên bản. Cùng một danh sách tệp được phục vụ ở `/reader/` trong Vite và bản build. Tài liệu và phần chữ chỉnh sửa chỉ tồn tại ở trình duyệt cho đến khi người dùng lưu câu hỏi hoặc gửi minh chứng qua tính năng tương ứng.
