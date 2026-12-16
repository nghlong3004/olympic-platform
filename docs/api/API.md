# Hợp đồng API dự kiến

Đây là brief thiết kế, chưa có endpoint chạy thật. Khi bắt đầu duyệt hợp đồng, lưu OpenAPI ở docs/api/openapi.yaml. Nhóm HTTP adapter nằm trong apps/api/internal/modules/<module>/adapter/in/http. Đường dẫn nghiệp vụ dùng tiền tố /api/v1.

## Hợp đồng đầu tiên nên chốt

| HTTP | Đường dẫn | Phản hồi hoặc quy định |
|---|---|---|
| GET | /health | Trạng thái tiến trình. Không trả secret hoặc chi tiết kết nối |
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
