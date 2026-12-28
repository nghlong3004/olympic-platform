# Olympic Platform Design System

- prototype.html là bản tham chiếu tương tác cũ, có thể mở trực tiếp. Bốn mục điều hướng là Trang chủ, Ôn luyện, Cuộc thi và Vinh danh. Trên màn hình nhỏ chuyển thanh điều hướng xuống đáy, phòng thi ưu tiên đồng hồ và thao tác chuyển câu.
- [tokens.css](../../apps/web/src/styles/tokens.css) là nguồn duy nhất cho giá trị giao diện Web. Sửa biến ở đây để cập nhật CSS và tiện ích Tailwind. CSS của từng màn hình giữ bố cục và tham chiếu biến chung.
- Phạm vi màu dùng tiền tố --oh-. Bật chế độ tối bằng data-theme="dark" ở phần tử html. Inter là font đề xuất, cần nạp riêng hoặc dùng fallback Arial. Kèm giấy phép nếu phân phối font.

Dùng `--oh-font-size` cho nội dung và điều khiển, `--oh-font-small` cho chú thích, `--oh-font-title`, `--oh-font-section` và `--oh-font-subheading` cho ba cấp tiêu đề. Trên điện thoại, giữ chữ trong ô nhập ít nhất 16 px để tránh trình duyệt tự phóng to. Vùng chạm của điều khiển chính tối thiểu 44 px.

Dùng `@variant max-md` cho bố cục điện thoại và `@variant max-lg` cho màn hình hẹp. CSS tải riêng có thể dùng `@reference` tới `src/index.css` để nhận cấu hình Tailwind mà không đóng gói lại CSS chung.

Ưu tiên token ngữ nghĩa như --oh-text, --oh-card-bg, --oh-button-bg và --oh-exam-time-low. Không đặt mức Rating hoặc quy tắc nhận huy hiệu trong CSS. Hiển thị chữ bên cạnh màu để phân biệt trạng thái.

Kiểm tra sáng/tối ở 390 px và 1.440 px. Với mỗi màn có dữ liệu, mô tả loading, empty, error và success. Các điều khiển Mô phỏng và Giao diện thuộc prototype, không phải tính năng người dùng thật.
