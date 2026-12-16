# Olympic Platform Design System

- prototype.html là bản tham chiếu tương tác cũ, có thể mở trực tiếp. Bốn mục điều hướng là Trang chủ, Ôn luyện, Cuộc thi và Vinh danh. Trên màn hình nhỏ chuyển thanh điều hướng xuống đáy, phòng thi ưu tiên đồng hồ và thao tác chuyển câu.
- tokens.json là bảng token nguồn. tokens.css là bản CSS custom properties đi kèm để tích hợp khi triển khai. Chép vào apps/web/src/styles/ sau khi tạo Vite, không đặt vào apps/web trước khi scaffold. Nếu bổ sung bộ sinh tự động, kiểm tra đầu ra bằng CI để hai bản không lệch.
- Phạm vi màu dùng tiền tố --oh-. Bật chế độ tối bằng data-theme="dark" ở phần tử html. Inter là font đề xuất, cần nạp riêng hoặc dùng fallback Arial. Kèm giấy phép nếu phân phối font.

| Quy ước | Giá trị |
|---|---|
| Màu chính khi chạy demo | #4544d9 |
| Nền sáng và nền tối | #f5f7fc và #0e1424 |
| Thân bài | 16 px, line-height 1.55 |
| Vùng trang tối đa | 1.152 px, vùng đọc 775 px |
| Card | Bo 17 px, padding 24 px, khoảng cách 22 px |
| Mobile | Dưới 768 px, padding 17 px, khoảng cách 16 px |
| Điều khiển | Tối thiểu 44 px cho vùng chạm, có focus và trạng thái disabled |

Ưu tiên token ngữ nghĩa như --oh-text, --oh-card-bg, --oh-button-bg và --oh-exam-time-low. Không đặt mức Rating hoặc quy tắc nhận huy hiệu trong CSS. Hiển thị chữ bên cạnh màu để phân biệt trạng thái.

Kiểm tra sáng/tối ở 390 px và 1.440 px. Với mỗi màn có dữ liệu, mô tả loading, empty, error và success. Các điều khiển Mô phỏng và Giao diện thuộc prototype, không phải tính năng người dùng thật.
