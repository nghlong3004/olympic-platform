# Olympic Platform Design System

- prototype.html là bản tham chiếu tương tác cũ, có thể mở trực tiếp. Bốn mục điều hướng là Trang chủ, Ôn luyện, Cuộc thi và Vinh danh. Trên màn hình nhỏ chuyển thanh điều hướng xuống đáy, phòng thi ưu tiên đồng hồ và thao tác chuyển câu.
- [tokens.css](../../apps/web/src/styles/tokens.css) là nguồn duy nhất cho giá trị giao diện Web. Sửa biến ở đây để cập nhật CSS và tiện ích Tailwind. CSS của từng màn hình giữ bố cục và tham chiếu biến chung.
- Phạm vi màu dùng tiền tố --oh-. Bật chế độ tối bằng data-theme="dark" ở phần tử html. Web dùng Be Vietnam Pro từ Fontsource, đóng gói cùng [giấy phép OFL](../../apps/web/public/licenses/be-vietnam-pro.txt). Các mức 400, 500, 600 và 700 được nạp trong `tokens.css`.

Dùng `--oh-font-size` cho nội dung và điều khiển, `--oh-font-small` cho chú thích, `--oh-font-title`, `--oh-font-section` và `--oh-font-subheading` cho ba cấp tiêu đề. Trên điện thoại, giữ chữ trong ô nhập ít nhất 16 px để tránh trình duyệt tự phóng to. Vùng chạm của điều khiển chính tối thiểu 44 px.

Dùng `@variant max-md` cho bố cục điện thoại và `@variant max-lg` cho màn hình hẹp. CSS tải riêng có thể dùng `@reference` tới `src/index.css` để nhận cấu hình Tailwind mà không đóng gói lại CSS chung.

Theo cách phân nhóm của [Adobe Spectrum](https://spectrum.adobe.com/page/design-tokens/), dùng giá trị cơ sở cho thang đo, biến ngữ nghĩa cho mục đích sử dụng và biến riêng khi một thành phần cần điều chỉnh độc lập. Ví dụ, `--oh-weight-medium` cấp giá trị cho `--oh-header-link-weight`. Khi ánh xạ biến CSS sang tiện ích Tailwind, dùng [`@theme inline`](https://tailwindcss.com/docs/theme#referencing-other-variables).

Nhóm `--oh-header-*` điều khiển thanh đầu trang. `--oh-header-height` tính cả viền dưới. Thanh có thể cao thêm khi người dùng tăng cỡ chữ. Kích thước được chọn cho Olympic Platform có tham khảo [IBM Carbon](https://carbondesignsystem.com/components/UI-shell-header/style/) và [MUI Toolbar](https://github.com/mui/material-ui/blob/master/packages/mui-material/src/styles/createMixins.js).

Ưu tiên token ngữ nghĩa như --oh-text, --oh-card-bg, --oh-button-bg và --oh-exam-time-low. Không đặt mức Rating hoặc quy tắc nhận huy hiệu trong CSS. Hiển thị chữ bên cạnh màu để phân biệt trạng thái.

Kiểm tra sáng/tối ở 390 px và 1.440 px. Với mỗi màn có dữ liệu, mô tả loading, empty, error và success. Các điều khiển Mô phỏng và Giao diện thuộc prototype, không phải tính năng người dùng thật.

## Trang giới thiệu và màu sắc

Khách truy cập `/` thấy trang giới thiệu. Logo dẫn về đây, còn mục Trang chủ dẫn đến bảng tin `/home`. Khi mở `/` hoặc đăng nhập, sinh viên và đội trưởng đến bảng tin, giảng viên đến khu giảng dạy, đại diện trường đến hàng chờ thành tích và quản trị viên đến tổng quan quản trị. Sau đăng nhập, ưu tiên đường dẫn nội bộ hợp lệ mà người dùng đang mở.

Các trang xác thực dùng chung màu, phong cảnh và tiêu đề với trang giới thiệu. Trên màn hình hẹp, ưu tiên biểu mẫu. Giữ bốn mục điều hướng, ẩn nút tạo nhanh trong lúc đăng nhập. Trong khu quản lý, menu bên chuyển thành hộp chọn trên màn hình nhỏ.

[Cấu trúc trang giới thiệu](LANDING_PAGE.md) mô tả thứ tự nội dung, hành động chính và trạng thái của từng thành phần. Dùng nền xanh nhạt, chữ xanh than, nút chính màu xanh dương và nhãn từng chặng màu xanh dương. Giữ sắc vàng cho huy chương, thứ hạng và ánh sáng trong tranh. Ảnh núi và thung lũng minh họa cho các phần nội dung, không mô tả địa điểm của trường. Thanh đầu trang dùng chung màu, cỡ chữ và kích thước của trang giới thiệu. Căn logo, nội dung và nhóm thao tác bằng `--oh-layout-width` và `--oh-layout-inset`. Giữ nguyên kích thước biểu tượng khi chữ dài. Chuyển bộ lọc xuống hàng khi không đủ chỗ. Dùng minh họa đỉnh núi đi cùng lời mời tạo tài khoản, sau đó đặt phần trải nghiệm, hỏi đáp và thông tin trường. Ghi rõ lịch thi mẫu là minh họa. Gắn nguồn và ngày đăng cho tin từ nhà trường, tách khỏi hồ sơ thành tích đã duyệt. Không dùng số liệu hay logo của đơn vị khác làm dữ liệu của nền tảng.

## Trạng thái chờ

Trang giới thiệu hiển thị ngay khi ứng dụng khởi chạy. Bảng hạng và bài viết chờ xác định phiên trước khi gọi API. Dùng `Skeleton` cho từng khối dữ liệu và `PageSkeleton` khi tải màn hình. Giữ thông báo thao tác như lưu và nộp bài. Dùng `EmptyState` khi truy vấn thành công nhưng danh sách trống. Lỗi kết nối cần có cách thử lại.

## Điều hướng và phản hồi

Dùng chung thanh đầu trang cao 64 px trên máy tính, 56 px trên điện thoại, có thể cao hơn khi phóng to chữ. Chọn biểu tượng mặt trăng để chuyển sang giao diện tối và mặt trời để chuyển sang giao diện sáng. Màu thanh đầu trang và nội dung đổi cùng lúc. Biểu tượng vòng nguyệt quế đi cùng Vinh danh. Cảnh bình minh nằm sau núi, dùng chung tông màu với trang xác thực và khu ôn luyện.

Giữ khung đăng nhập Google cao 40 px trong lúc chuyển từ hình chờ sang nút chính thức. Đo chiều rộng vùng chứa và chỉ vẽ lại khi chiều rộng hữu dụng hoặc giao diện sáng tối thay đổi. Trong lúc xác minh hoặc khi cần thử lại, dùng cùng vị trí để giữ các ô email, mật khẩu và nút đăng nhập đứng yên. Thông báo lỗi qua Sonner và gắn mô tả cho nút thử lại. Kiểm tra khi mạng chậm, khi bị gián đoạn và khi Google trả kết quả trùng.

Dùng Toaster của shadcn/ui với Sonner cho thông báo ngắn. Lỗi trường nhập và phản hồi làm bài vẫn hiện cạnh thao tác. Tránh hiện hai thông báo cho cùng một kết quả. Trên điện thoại chừa chỗ cho thanh điều hướng và vùng an toàn của thiết bị.

## Đọc tài liệu

Cho phép chọn hoặc kéo tệp vào khung trống. Giữ khung xem cố định và hiển thị skeleton khi mở tệp hay vẽ lại trang. Trên điện thoại đặt các công cụ dưới tài liệu. Phóng to chỉ cuộn trong khung xem. Khi nhận dạng, cho phép hủy và giữ lại kết quả trước nếu xảy ra lỗi. Hiện lỗi chọn tệp ngay trong khung và cho phép chọn lại. Kết quả nhận dạng có thể chỉnh sửa. Khi đóng hộp thoại, đưa tiêu điểm về nút đã mở nó.
