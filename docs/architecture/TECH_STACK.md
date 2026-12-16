# Công nghệ dự kiến

| Phạm vi | Quyết định | Khi dùng |
|---|---|---|
| Repo | Git, một repository gồm hai ứng dụng | Ngay từ đầu |
| Web | Node.js 24, pnpm, React, TypeScript strict, Vite | Template react-ts |
| Điều hướng | TanStack Router | Cấu hình route và kiểm tra tham số tìm kiếm |
| Dữ liệu | TanStack Query và Axios | Query giữ cache, Axios làm HTTP client |
| Biểu mẫu | React Hook Form, Zod, @hookform/resolvers | Khi có biểu mẫu |
| Giao diện | Tailwind CSS 4, shadcn/ui, Lucide React | Cấu hình Tailwind, theme và alias trước khi thêm component |
| Trạng thái | useState cho cục bộ, Zustand cho state chung có nhu cầu rõ | Không sao chép cache của Query |
| Công thức và biểu đồ | KaTeX, MathLive, Recharts, Motion | Cài theo màn cần dùng |
| API | Go 1.26, Gin, REST /api/v1, OpenAPI | Gin là HTTP adapter đi vào |
| Lưu trữ | PostgreSQL 17, pgx/v5, sqlc, Goose | Viết migration và truy vấn khi có mô hình dữ liệu |
| Xác thực | Session cookie, RBAC và quyền trên từng tài nguyên | Thiết kế trước khi mở dữ liệu thật |
| Vận hành | slog, cấu hình từ môi trường, S3-compatible storage cho minh chứng | Thêm caarlos0/env hoặc SDK lưu trữ khi cần |
| Chất lượng | Biome, Vitest, Playwright, Go testing, Testify, Testcontainers, golangci-lint | Theo phạm vi test, tránh chạy hai linter JS song song |
| Hạ tầng | Docker Compose cho PostgreSQL, GitHub Actions, Nginx khi triển khai | Không cần dịch vụ Redis hoặc hàng đợi cho bước tạo khung |

Phiên bản môi trường là mức đề xuất cho nhóm. Chốt một bản pnpm bằng trường packageManager trong apps/web/package.json sau khởi tạo. Commit pnpm-lock.yaml, go.mod và go.sum ở đúng ứng dụng. Khi CI có lockfile web, dùng pnpm install --frozen-lockfile.

Không cài toàn bộ thư viện trong bảng chỉ để tạo template. Phần mềm cần chạy được ngay sau mỗi thay đổi cấu hình.
