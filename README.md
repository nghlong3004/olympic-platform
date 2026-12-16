# Olympic Platform

Bộ hồ sơ khởi tạo cho một repo Git, một frontend React và một API Go. Hai thư mục ứng dụng để trống có chủ đích. Chưa có mã nguồn web hay API mới. Bản HTML đã có từ trước nằm trong tài liệu thiết kế.

**Bắt đầu** — [Quy tắc cho agent](AGENTS.md)

| Vị trí | Dùng để làm gì |
|---|---|
| [docs/product/PRD.md](docs/product/PRD.md) | 22 màn, luồng người dùng, dữ liệu mẫu và AT01–AT10 |
| [docs/architecture/TECH_STACK.md](docs/architecture/TECH_STACK.md) | Công nghệ được chọn và thời điểm thêm dependency |
| [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) | Hexagonal Architecture trong từng module API và cách tổ chức frontend |
| [docs/api/API.md](docs/api/API.md) | Hợp đồng HTTP dự kiến và phạm vi OpenAPI |
| [docs/database/DATABASE.md](docs/database/DATABASE.md) | Phân quyền sở hữu bảng, gợi ý ERD và khóa chống trùng |
| [docs/design/DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md) | Kiểu chữ, theme, token và quy tắc responsive |
| [docs/design/prototype.html](docs/design/prototype.html) | Bản HTML tương tác cũ, mở trực tiếp bằng trình duyệt |
| apps/web/ | Nơi chạy create-vite. Chỉ thư mục này dùng pnpm |
| apps/api/ | Nơi chạy go mod init. Chỉ thư mục này dùng Go Modules |
| compose.yaml | Cấu hình PostgreSQL 17 cục bộ tùy chọn. Chưa khởi tạo bảng |
| infra/docker/, infra/nginx/, .github/workflows/ | Để trống đến lúc cần Dockerfile, reverse proxy và CI |
