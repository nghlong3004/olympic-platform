# Olympic Plaform — hướng dẫn bắt buộc cho coding agent

## Trước khi thao tác

1. Xác định phạm vi của yêu cầu hiện tại. Nếu chủ dự án chỉ hỏi ý tưởng, lệnh, đánh giá hay thiết kế thì trả lời đúng phạm vi. Chỉ sinh mã nguồn, khởi tạo ứng dụng hoặc cài dependency khi có yêu cầu thực hiện.
2. Đọc README.md, docs/architecture/TECH_STACK.md, docs/architecture/ARCHITECTURE.md và phần liên quan trong docs/product/PRD.md.
3. Frontend đọc docs/design/DESIGN_SYSTEM.md và tham chiếu docs/design/prototype.html. API đọc docs/api/API.md và docs/database/DATABASE.md. Tách dữ liệu minh họa khỏi dữ liệu thật.
4. Ưu tiên yêu cầu mới của chủ dự án. Không dùng lại hướng dẫn cũ về npm, React Router, starter Go net/http hoặc tạo toàn ứng dụng trong một file HTML. Ghi rõ giả định nếu có quy tắc mâu thuẫn.

## Quy tắc kỹ thuật

- Một Git repo. Web ở apps/web dùng pnpm và TanStack Router. API ở apps/api dùng Go Modules, Gin và Hexagonal Architecture. Không tự tạo workspace, dependency JS hoặc lockfile tại root.
- Mỗi module API sở hữu domain, application, port/in, port/out, adapter/in/http và adapter/out/postgres theo nhu cầu. Các tên thư mục in/out là đường dẫn, có thể đặt tên package inport/outport. Không import Gin, pgx, sqlc hoặc HTTP DTO vào lõi.
- Đặt interface ở phía lõi có nhu cầu sử dụng. Chỉ thêm port có hành vi cụ thể. Không dựng sẵn CRUD chung hoặc tạo sáu module rỗng rồi nhân bản các lớp.
- Đặt việc khởi tạo và nối dependency tại cmd/api hoặc internal/bootstrap. Không gọi repository của module khác. Các thay đổi có ảnh hưởng điểm phải có quy tắc retry, idempotency và test giao dịch.
- Không chuyển API request thành struct dữ liệu DB rồi trả về nguyên trạng. Tách DTO công khai, cấu trúc lưu trữ và dữ liệu nghiệp vụ. Backend xác định chủ tài khoản, quyền, giờ thi và điểm.
- Không đưa cơ chế đổi vai, nhảy giờ hay toàn bộ dữ liệu đáp án từ prototype vào bản production. Không thay đổi prototype gốc nếu chưa được yêu cầu.

## Cách bàn giao

Ghi rõ phạm vi, file thay đổi, cách kiểm tra, kết quả thực tế và điều còn thiếu. Chỉ chạy những lệnh có trong dự án. Sau khi có source, kiểm tra frontend bằng scripts đã khai báo ở apps/web; kiểm tra API từ apps/api bằng go test ./... và go vet ./... . Nếu thay đổi hành vi thì thêm test tương ứng. Không báo pass cho lệnh chưa chạy. Không tự push hoặc deploy.
