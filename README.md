# Olympic Platform

Nền tảng ôn luyện và thi Olympic cho sinh viên. Repo hiện có khung React + Vite chạy được và Go module đã khai báo dependency. API chưa có máy chủ, endpoint hay migration. Bản tương tác trong [prototype.html](docs/design/prototype.html) dùng dữ liệu giả lập, độc lập với ứng dụng web.

## Chạy web

Dùng Node.js 24 có Corepack. Chạy từ thư mục gốc của repo:

```sh
cd apps/web
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Mở địa chỉ Vite in ra trong terminal. Web hiện chưa cần API hoặc PostgreSQL. Corepack chọn phiên bản pnpm từ `apps/web/package.json`. Chỉ chạy pnpm trong `apps/web`; repo không dùng workspace ở root.

Kiểm tra từ `apps/web`:

```sh
pnpm lint
pnpm test
pnpm build
```

## Kiểm tra API

Dùng Go 1.27.4 theo `apps/api/go.mod`. Chạy từ thư mục gốc:

```sh
cd apps/api
go mod download
go mod verify
```

Khi đã có package Go, chạy thêm `go test ./...` và `go vet ./...` trong `apps/api`. Hiện hai lệnh này trả về `no packages` vì chưa có mã nguồn Go.

## PostgreSQL cục bộ (tùy chọn)

Từ thư mục gốc, đặt biến môi trường `POSTGRES_PASSWORD` trong terminal trước khi chạy Docker Compose. Không lưu mật khẩu vào Git.

```sh
docker compose up -d --wait db
docker compose ps
```

PostgreSQL 17 lắng nghe tại `127.0.0.1:5432`, tên database và người dùng đều là `olymp`. Dùng `docker compose down` để dừng dịch vụ và giữ dữ liệu trong volume.

## CI

[GitHub Actions](.github/workflows/ci.yml) chạy trên pull request vào `main` và khi push lên `main`. Web kiểm tra lockfile, lint, test và build. API xác minh module và kiểm tra thay đổi ở `go.mod`, `go.sum`; bước test và vet tự bật khi có file `.go`.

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
