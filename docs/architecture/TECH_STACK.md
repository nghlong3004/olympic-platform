# Công nghệ dự kiến

| Phạm vi | Quyết định | Khi dùng |
|---|---|---|
| Repo | Git, một repository gồm hai ứng dụng | Ngay từ đầu |
| Web | Node.js 24, pnpm 12.14.0, React 19, TypeScript 7 strict, Vite 8 | Khung react-ts trong apps/web |
| Điều hướng | TanStack Router | Cấu hình route và kiểm tra tham số tìm kiếm |
| Hợp đồng | OpenAPI 3.1, Redocly, Orval, MSW, oapi-codegen | Chạy `pnpm contract` trong apps/web |
| Dữ liệu | TanStack Query và Axios | Query giữ cache, Axios làm HTTP client |
| Biểu mẫu | React Hook Form, Zod, @hookform/resolvers | Khi có biểu mẫu |
| Giao diện | Tailwind CSS 4, shadcn/ui, Lucide React, Sonner | Cấu hình Tailwind, theme và alias trước khi thêm component |
| Trạng thái | useState cho cục bộ, Zustand cho state chung có nhu cầu rõ | Không sao chép cache của Query |
| Công thức và biểu đồ | KaTeX, MathLive, Recharts, Motion | Cài theo màn cần dùng |
| Tài liệu | PDF.js, pdf-lib, Tesseract.js và mô hình vie/eng | Khi mở PDF, tách trang hoặc nhận dạng chữ trong trình duyệt |
| API | Go 1.27.4, Gin, REST /api/v1, OpenAPI | Gin là HTTP adapter đi vào |
| Lưu trữ | PostgreSQL 17, pgx/v5, sqlc, Goose | Viết migration và truy vấn khi có mô hình dữ liệu |
| Xác thực | JWT access 15 phút + refresh 7 ngày trong HttpOnly cookie, RBAC và quyền trên tài nguyên | Xem [hợp đồng và cấu hình](../api/API.md); quyền tài nguyên bổ sung theo feature |
| Vận hành | slog, cấu hình từ môi trường, S3-compatible storage cho minh chứng | Thêm caarlos0/env hoặc SDK lưu trữ khi cần |
| Chất lượng | Biome, Vitest, Playwright, Go testing, Testify, Testcontainers, golangci-lint | Theo phạm vi test, tránh chạy hai linter JS song song |
| Hạ tầng | Docker Compose cho PostgreSQL, GitHub Actions, Nginx khi triển khai | Không cần dịch vụ Redis hoặc hàng đợi cho bước tạo khung |

Nguồn phiên bản cho CI là `apps/web/package.json` (`engines.node`, `packageManager`) và `apps/api/go.mod` (`go`). Commit `pnpm-lock.yaml`, `go.mod` và `go.sum` ở đúng ứng dụng. CI cài web với `pnpm install --frozen-lockfile`. Biome là linter duy nhất của web.

Không cài toàn bộ thư viện trong bảng chỉ để tạo template. Phần mềm cần chạy được ngay sau mỗi thay đổi cấu hình.
