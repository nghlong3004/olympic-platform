# Olympic Platform

Nền tảng ôn luyện và thi Olympic cho sinh viên. Web và API hỗ trợ tài khoản và phân quyền, cộng đồng, đội tuyển, ôn luyện, thi thử và thi chính thức, chấm bài, khiếu nại, xét duyệt thành tích và bảng xếp hạng. [Prototype](docs/design/prototype.html) là bản tham khảo riêng, không phải ứng dụng thật.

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

Kiểm tra từ `apps/web`:

```sh
pnpm contract  # khi thay đổi API, cần Go trong PATH
pnpm lint
pnpm test
pnpm build
```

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
