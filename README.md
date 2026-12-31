# Olympic Platform

Nền tảng ôn luyện và thi Olympic cho sinh viên. Web và API hỗ trợ tài khoản và phân quyền, cộng đồng, đội tuyển, ôn luyện, thi thử và thi chính thức, chấm bài, khiếu nại, xét duyệt thành tích và bảng xếp hạng. [Prototype](docs/design/prototype.html) là bản tham khảo riêng, không phải ứng dụng thật.

## Chạy bằng Docker trên máy cá nhân

Cần Docker Compose v2.24.4 trở lên. Từ thư mục gốc, tạo `.env` một lần nếu dùng **volume PostgreSQL mới**. Nếu đã có volume, đặt `POSTGRES_PASSWORD` trong `.env` theo mật khẩu hiện tại và giữ lại `JWT_SECRET` nếu đã có. Biến trong shell được ưu tiên hơn `.env`.

```sh
(umask 077; set -C; printf 'POSTGRES_PASSWORD=%s\nJWT_SECRET=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 32)" > .env)
```

| Chạy từ thư mục gốc | Dịch vụ |
| --- | --- |
| `./scripts/local.sh api` | PostgreSQL, Mailpit và [API](http://127.0.0.1:8080/ready). Goose tự chạy migration trước khi mở API. |
| `./scripts/local.sh catalog` | Bật API và nạp 6 bộ luyện tập tự biên soạn vào DB local, gồm 30 câu Đại số tuyến tính, Giải tích và Tiếng Anh. |
| `./scripts/local.sh web` | [Web](http://localhost:5173) qua Nginx. Nếu chưa bật API, chỉ có giao diện tĩnh, các thao tác cần dữ liệu sẽ báo lỗi. |
| `./scripts/local.sh all` | Cả hệ thống. Mở http://localhost:5173 và lấy OTP ở [Mailpit](http://127.0.0.1:8025). |

Lệnh khởi động build lại khi mã nguồn thay đổi và giữ các dịch vụ đang chạy. Dùng `./scripts/local.sh ps` để xem trạng thái, `./scripts/local.sh logs` để đọc log và `./scripts/local.sh down` để dừng trước khi chuyển chế độ. Lệnh dừng giữ volume DB và xóa thư thử nghiệm trong Mailpit. Không tự nạp dữ liệu mẫu.

Dùng `./scripts/local.sh catalog` khi muốn có bộ đề đầu tiên tại `/practice` và thử thách ngày tại `/home`. Nếu chạy bằng Go trên máy, dùng `go run ./cmd/catalog` từ `apps/api` sau khi chạy migration, với `DATABASE_URL` trỏ tới PostgreSQL local ở `127.0.0.1`. Nội dung có nhãn “Olympic · Tự biên soạn” và dành cho luyện tập cá nhân. Đây là bài do nền tảng soạn, độc lập với đề thi chính thức của HUMG.

Có thể chạy lại lệnh này. Các bản ghi giống hệt được giữ nguyên. Nếu mã đã tồn tại với dữ liệu khác, toàn bộ lần nhập sẽ được hoàn tác. Lệnh không tạo tài khoản, kết quả, điểm hay thành tích. Dữ liệu minh họa có tài khoản riêng dùng cho kiểm thử vẫn nằm trong `db/seeds`.

`compose.apps.yaml` bổ sung hai ứng dụng vào `compose.yaml`. API dùng chung mạng với Mailpit để gửi OTP qua loopback, nên Docker hiển thị cổng 8080 trên Mailpit. Nginx chuyển tiếp `/api/` đến API trong Compose. Dừng các tiến trình chạy trực tiếp trên cùng cổng trước khi bật Docker. Dùng `./scripts/test-docker.sh` để kiểm tra ba chế độ và gửi OTP trên project tạm với cổng và volume riêng (cần OpenSSL, curl và gzip).

## Khởi động API và hộp thư thử nghiệm

Cần Go 1.27.4, Docker Compose, OpenSSL và [Goose](https://github.com/pressly/goose) v3.30.2. Từ thư mục gốc, chạy trong cùng một terminal. Dùng mật khẩu PostgreSQL đã đặt nếu volume `olymp-data` đã tồn tại. Ví dụ tạo mật khẩu ngẫu nhiên dưới đây dành cho volume mới; lưu lại ở nơi an toàn trước khi đóng terminal.

```sh
export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
export DATABASE_URL="postgres://olymp:${POSTGRES_PASSWORD}@127.0.0.1:5432/olymp?sslmode=disable"
export JWT_SECRET="$(openssl rand -hex 32)"
export WEB_ORIGIN=http://localhost:5173
docker compose --profile dev up -d --wait db mailpit
cd apps/api
go mod download
goose -dir db/migrations postgres "$DATABASE_URL" up
go run ./cmd/api
```

Nếu Goose đã cài qua `go install` nhưng không có trong `PATH`, dùng `$(go env GOPATH)/bin/goose`. Không commit mật khẩu, khóa JWT hay đường dẫn DB thật. Dùng lại cùng khóa JWT giữa các lần khởi động để giữ phiên còn hiệu lực. `/health` kiểm tra tiến trình; `/ready` kiểm tra kết nối PostgreSQL, không kiểm tra migration.

## Dữ liệu minh họa tùy chọn

Chỉ trên cơ sở dữ liệu **thử nghiệm mới**, sau bước migrate và trước khi chạy API, từ `apps/api` chạy:

```sh
export SEED_PASSWORD="$(openssl rand -hex 20)"
go run ./cmd/seed
```

Lệnh yêu cầu PostgreSQL ở `127.0.0.1`, `sslmode=disable` và bảng tài khoản rỗng. Dùng mật khẩu tạm trong `SEED_PASSWORD` với các địa chỉ `dragon@example.test` (sinh viên), `an@example.test` (đội trưởng), `mai@example.test` (giảng viên), `ptit@example.test` (đại diện trường) hoặc `admin@example.test`. Dữ liệu mẫu chỉ được nạp bằng lệnh riêng này. Không dùng DB đã seed để vận hành thật.

## Chạy web

Dùng Node.js 24 có Corepack. Chạy từ thư mục gốc của repo:

```sh
cd apps/web
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Mở `http://localhost:5173` trong trình duyệt và đăng ký. Đọc OTP ở [Mailpit](http://127.0.0.1:8025); hộp thư này chỉ dùng cho dev. Vite chuyển tiếp `/api` tới `127.0.0.1:8080`. Phải dùng đúng origin đã khai báo, kể cả cổng. Chỉ chạy pnpm trong `apps/web`; repo không dùng workspace ở root.

### Thử các vai trò

- **Sinh viên và đội trưởng** vào `/home` để trao đổi, ôn luyện và tham gia kỳ thi.
- **Giảng viên** chọn mục Giảng viên khi đăng ký hoặc gửi yêu cầu tại `/account` sau khi xác thực email. Quản trị viên kiểm tra thông tin tại `/manage/lecturers`. Khi được duyệt, đăng nhập lại để vào `/manage/contests`, quản lý câu hỏi, bộ đề, kỳ thi, chấm điểm và xử lý khiếu nại được chuyển đến.
- **Đại diện trường** kiểm tra minh chứng tại `/manage/claims` trong phạm vi được giao.
- **Quản trị viên** vào `/manage/overview` để xem số liệu, yêu cầu và lịch sử phân quyền. Mở một vai trò để lọc danh bạ. Xem [cách cấp quyền quản trị đầu tiên](docs/database/DATABASE.md#cấp-quyền-quản-trị-đầu-tiên) khi vận hành trên cơ sở dữ liệu mới.

### Bật đăng nhập Google

1. Trong [Google Auth Platform](https://console.cloud.google.com/auth/clients), cấu hình màn hình đồng ý và tạo OAuth Client ID loại **Web application**. Thêm đúng origin của web vào **Authorized JavaScript origins**, gồm `http://localhost` và `http://localhost:5173` khi chạy cục bộ. Để trống **Authorized redirect URIs** vì thư viện Google Identity Services trả kết quả qua JavaScript trong cửa sổ bật lên. Nếu ứng dụng đang ở trạng thái Testing, thêm người dùng thử.
2. Đặt `CLIENT_ID` (hoặc `GOOGLE_CLIENT_ID` nếu chưa đặt `CLIENT_ID`) bằng giá trị kết thúc bằng `.apps.googleusercontent.com` trong `.env` khi chạy Compose hoặc trong môi trường của tiến trình API. Chỉ cần ID công khai. API và web đều không sử dụng `CLIENT_SECRET`. Khởi động lại API và kiểm tra trạng thái tại `/manage/overview`.
3. Mở `/login` hoặc `/register`. Tài khoản mới dùng Gmail hoặc Google Workspace nhận quyền sinh viên. Người đã có tài khoản cần đăng nhập bằng mật khẩu và mở **Tài khoản → Liên kết Google** với email trùng khớp. Với địa chỉ khác, xác thực qua OTP tại web trước khi liên kết.

Khi bỏ trống biến này, website giữ đăng nhập bằng email và không gọi Google. Xem [hướng dẫn của Google](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) và [cách API xác thực](docs/api/API.md#xác-thực-và-phân-quyền).

Kiểm tra từ `apps/web`:

```sh
pnpm contract  # khi thay đổi API, cần Go trong PATH
pnpm lint
pnpm test
pnpm build
```

## Kho tài liệu Toán

Mở **Ôn luyện → Tài liệu** tại `/practice?view=notes` hoặc **+ → Kho tài liệu** trên điện thoại. Bốn chuyên đề có sẵn ngay cả khi chưa nhập bộ đề hay có bài đăng cộng đồng.

**Đề Olympic Toán sinh viên 2026** gồm bốn bản quét, mỗi đề hai trang. Bạn có thể tìm theo môn và bảng, mở ngay trên web hoặc tải PDF.

- Đại số — [Bảng A](apps/web/public/study/2026/dai-so-a.pdf) · [Bảng B](apps/web/public/study/2026/dai-so-b.pdf)
- Giải tích — [Bảng A](apps/web/public/study/2026/giai-tich-a.pdf) · [Bảng B](apps/web/public/study/2026/giai-tich-b.pdf)

Trang chủ có 16 câu trắc nghiệm phỏng theo đề tự luận, kèm gợi ý và đường dẫn tới từng trang đề. Để tạo lại các PDF, đặt ảnh `A_1.jpg`, `A_2.jpg`, `B_1.jpg`, `B_2.jpg` trong từng thư mục `docs/data/Daisotuyentinh/2026` và `docs/data/Giaitich/2026`, rồi chạy `node scripts/papers-2026.mjs` từ `apps/web` với Node 24. Bản dựng web dùng các PDF có sẵn trong `public/study/2026`.

Trang chủ và `/contests` đếm tới ngày tập trung **29/03/2027** theo giờ Việt Nam. [Thông báo số 1 của Hội Toán học Việt Nam](https://www.vms.org.vn/post/thong-bao-so-1-olympic-toan-hoc-sinh-vien-va-hoc-sinh-nam-2027) công bố lịch dành cho sinh viên tại Trường Đại học Quảng Nam đến hết 03/04/2027. Chọn **Thêm vào lịch** để tải tệp lịch cho cả kỳ thi.

| Môn | Chuyên đề có ví dụ và lời giải | Phiếu phát cho lớp |
| --- | --- | --- |
| Đại số tuyến tính | [Ma trận và định thức](apps/web/public/study/ma-tran.pdf) | [Tải phiếu](apps/web/public/study/ma-tran-phieu.pdf) |
| Đại số tuyến tính | [Hệ tuyến tính và không gian nghiệm](apps/web/public/study/khong-gian.pdf) | [Tải phiếu](apps/web/public/study/khong-gian-phieu.pdf) |
| Giải tích | [Giới hạn và chuỗi số](apps/web/public/study/gioi-han.pdf) | [Tải phiếu](apps/web/public/study/gioi-han-phieu.pdf) |
| Giải tích | [Đạo hàm và tích phân](apps/web/public/study/dao-ham.pdf) | [Tải phiếu](apps/web/public/study/dao-ham-phieu.pdf) |

- **Sinh viên** có thể tìm không dấu, đọc ví dụ, xem gợi ý và làm lại bốn câu mỗi chuyên đề mà không cần đăng nhập. Câu tự luyện phỏng theo [kỷ yếu Olympic Toán học sinh viên 2024](https://www.vms.org.vn/storage/attachments/OTSH2024_Ky_yeu_1741825181.pdf), có liên kết đến từng trang nguồn. Đây là học liệu tự biên soạn. Điểm tự luyện chỉ hiện trong lần đọc đó. Dấu trang chuyên đề được lưu theo tài khoản trên trình duyệt hiện tại. Đăng nhập và luyện trong bộ đề để theo dõi tiến độ.
- **Giảng viên** mở **Khu giảng dạy → Chuẩn bị bài cho lớp**, chọn chuyên đề và tải phiếu hai trang không kèm đáp án phần tự luyện. Có thể chọn một bộ đề cùng môn hoặc soạn bộ đề mới từ câu hỏi đủ điều kiện. Sau khi công khai bộ đề cùng môn, kiểm tra lựa chọn rồi sao chép liên kết và gửi cho lớp. Liên kết này công khai cả phần lời giải. Việc sao chép không gửi thông báo, đặt hạn nộp hay thu bài.
- Sau khi sửa nội dung trong `apps/web/src/features/materials`, chạy `node scripts/study-pdf.mjs` từ `apps/web` với Node 24 và Chromium của Playwright. Kiểm tra bản đầy đủ ba trang và phiếu hai trang trong `public/study` trước khi commit.

## Đọc tài liệu, tách PDF và nhận dạng chữ

Mở `/documents` qua **Ôn luyện → Đọc PDF và ảnh** hoặc menu **+** trên điện thoại. Trình đọc dùng [PDF.js](https://mozilla.github.io/pdf.js/), [pdf-lib](https://pdf-lib.js.org/) và [Tesseract.js](https://tesseract.projectnaptha.com/). Tệp, phần chữ trích xuất và ảnh từng trang được xử lý trong trình duyệt. Web phục vụ mã và dữ liệu nhận dạng từ cùng origin, chỉ tải khi dùng. Trình đọc không có API tải tệp lên.

- Chọn PDF, JPEG, PNG hoặc WebP tối đa 25 MB. PDF tối đa 300 trang và ảnh tối đa 32 megapixel. Dùng phím trái/phải khi con trỏ đang ở vùng xem và mức phóng không vượt 100%. Phép xoay và phóng chỉ áp dụng khi xem hoặc nhận dạng.
- **Lấy chữ** ưu tiên lớp văn bản có sẵn. Khi không có chữ, trình đọc có thể tự nhận dạng tiếng Việt và tiếng Anh. Chọn tối đa 10 trang mỗi lượt nếu cần OCR. Chế độ “Chỉ lấy chữ có sẵn” cho phép đọc nhiều hơn. Kiểm tra lại dấu, số liệu, công thức toán và thứ tự cột trước khi dùng. Nhận dạng chữ viết tay hoặc công thức phức tạp có thể sai.
- **Tìm kiếm** tìm chữ có sẵn trong PDF. **Tách PDF** giữ thứ tự trang nhập, ví dụ `3, 1-2`, và bỏ trang lặp. Tệp nguồn được giữ nguyên. PDF yêu cầu mật khẩu cần được mở bằng một bản có quyền đọc trước.
- Trong ngân hàng câu hỏi, chọn **Nhập từ PDF hoặc ảnh**, kiểm tra văn bản rồi tạo bản nháp. Các dòng bắt đầu bằng “Câu 1.” hoặc “Question 1.” được tách tự động. Giảng viên cần kiểm tra từng câu, điền lời giải và chọn đáp án trước khi lưu. Tệp gốc không được gửi cùng câu hỏi.
- Minh chứng thành tích vẫn được gửi riêng theo quy trình xét duyệt có phân quyền và giới hạn 5 MB. Người gửi có thể xem trước tệp. Người xét duyệt đủ quyền có thể mở tệp ngay trong hồ sơ.

## Kiểm tra API

```sh
cd apps/api
go mod verify
go test ./...
go vet ./...
```

Các bài kiểm thử tích hợp cần `TEST_DATABASE_URL` trỏ tới PostgreSQL thử nghiệm có quyền tạo schema. Nếu thiếu, phần kiểm thử tích hợp sẽ được bỏ qua. Test tạo và dọn schema riêng. Để chạy test trình duyệt dùng DB thử nghiệm đã migrate và Mailpit cục bộ, dừng web/API chạy thủ công, giữ các biến môi trường API, rồi chạy `pnpm exec playwright install chromium` và `pnpm test:e2e` trong `apps/web`. Test tạo tài khoản mới trong DB đã chỉ định bằng `DATABASE_URL`. Dùng DB đã seed và truyền cùng `SEED_PASSWORD` cho Playwright để chạy thêm các luồng nghiệp vụ. Nếu bỏ qua seed, hãy bỏ đặt biến này.

## Quản trị và vận hành

- Mọi tài khoản mới đều là sinh viên. Không có mật khẩu admin mặc định. Xem [hướng dẫn cấp quyền lần đầu](docs/database/DATABASE.md) và [cấu hình SMTP, cookie, log](docs/api/API.md).
- Từ thư mục gốc, `docker compose --profile dev down` dừng dịch vụ cục bộ và giữ dữ liệu PostgreSQL.

## CI

[GitHub Actions](.github/workflows/ci.yml) chạy khi có PR vào `main` hoặc push lên `main`. Web kiểm tra lockfile, lint, test và build. API kiểm tra module, test, vet, migration Goose, đồng bộ mã sinh từ OpenAPI và các luồng người dùng trên Chrome với PostgreSQL 17 và Mailpit.

## Tạo PR và dọn nhánh

Stage đúng file cần bàn giao, từ `main` đã cập nhật hoặc nhánh công việc đã đồng bộ `origin/main`:

```sh
git add <files>
bash scripts/ship.sh "feat(identity): update account behavior"
```

Script kiểm tra web/API, commit những file đã stage, push nhánh, mở PR, chờ CI và merge đúng commit nếu GitHub cho phép. Chỉ sau khi xác minh merge mới cập nhật `main` và xóa nhánh công việc không bị bảo vệ. Script dừng nếu có file chưa stage, file chưa theo dõi, thiếu review bắt buộc, CI lỗi hoặc nhánh không khớp. Không tự stage toàn repo, không dùng quyền admin để bỏ qua bảo vệ. Quyền của công cụ chạy script vẫn áp dụng; script không đi vòng hạn chế merge của coding agent.

Chạy lại cùng lệnh trên cùng nhánh không đổi để tiếp tục sau khi review xong. Nếu muốn thêm commit vào nhánh đã push, dùng quy trình Git thông thường thay vì helper này. Test guard offline: `python3 -I scripts/test_ship.py`; chưa mô phỏng mọi lỗi mạng hay race của GitHub.

## Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [Quy tắc cho agent](AGENTS.md) | Phạm vi, ngôn ngữ, kiểm tra và quy trình Git |
| [PRD](docs/product/PRD.md) | 22 màn hình, luồng người dùng và tiêu chí nghiệm thu |
| [Công nghệ](docs/architecture/TECH_STACK.md) | Phiên bản và lựa chọn công cụ |
| [Kiến trúc](docs/architecture/ARCHITECTURE.md) | Hexagonal Architecture cho API, tổ chức web theo tính năng |
| [API](docs/api/API.md) | Hợp đồng HTTP dự kiến |
| [Database](docs/database/DATABASE.md) | Ranh giới dữ liệu và ràng buộc nghiệp vụ |
| [Design system](docs/design/DESIGN_SYSTEM.md) | Token, theme và responsive |
