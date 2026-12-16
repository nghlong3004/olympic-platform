# Olmypic Platform — Yêu cầu sản phẩm và đặc tả 22 màn hình

**Bản bàn giao 1.2** dựa trên PRD 1.1 ngày 16/12/2026.

Đọc kèm [kiến trúc](../architecture/ARCHITECTURE.md) và [quy ước API](../api/API.md). Mã A01–F04 dùng để truy vết yêu cầu. Các đường dẫn hash, bộ chọn tài khoản, tua giờ và dữ liệu cục bộ mô tả prototype trong docs/design. Ứng dụng thật dùng TanStack Router, phiên do máy chủ quản lý, đồng hồ máy chủ và dữ liệu PostgreSQL. Không đưa công cụ giả lập vào môi trường thật.

**Điểm cần xác nhận** — Bản gốc ghi hai mức khác nhau cho giải Ba liên trường. Bản này tạm dùng 100 Honor theo bảng mục 5.2 và chỉnh kỳ vọng AT06–07 cho khớp. Chốt lại trước khi triển khai tính điểm.

## 1. Mục tiêu và phạm vi

Sinh viên cần có lý do quay lại cả ngoài mùa Olympic. Mỗi ngày, họ có thể giải một thử thách ngắn ngay khi vào trang chủ. Mỗi tuần, họ có thể thi cùng một đề trong khung giờ mở, xem thứ hạng và luyện lại câu sai. Khi đạt giải, cá nhân hoặc đội tuyển có thể chia sẻ thành tích kèm chính bộ đề họ từng dùng.

**Ba hành trình cần làm trọn vẹn**

1. Đọc bài của đội tuyển → mở bộ đề đính kèm → giải bài → xem lời giải → trang bị danh hiệu vừa mở khóa.
2. Đăng ký thi tuần → làm bài có đồng hồ → nộp → xem kết quả sau khi công bố → so sánh Rating theo môn.
3. Khai báo giải → xét minh chứng → ghi nhận Honor → thành viên xác nhận gắn thẻ → chia sẻ lên bảng tin.

| Nhóm nghiệp vụ | Trách nhiệm |
|---|---|
| Tài khoản và tổ chức | Hồ sơ, trường, khoa, đội tuyển, quyền thao tác |
| Ôn luyện | Đại số tuyến tính, Giải tích, Tiếng Anh, kho câu hỏi, thi thử, sổ câu sai |
| Cuộc thi | Tạo đề, đăng ký, làm bài, chấm, công bố kết quả |
| Cộng đồng | Bài viết, bình luận, chúc mừng, lưu bài và chia sẻ bộ đề |
| Thành tích | Giải cá nhân và tập thể, minh chứng, xác thực, thu hồi |
| Điểm và phần thưởng | Rating, hạng, Honor, XP, cấp độ, danh hiệu, huy hiệu, khung ảnh |

**Để sau MVP** — Ghép trận trực tiếp, liên đấu giữa các trường, cửa hàng vật phẩm, nhắn tin riêng, thi lập trình, thi AI và thực thi mã nguồn. Không cần nhiều người cùng trực tuyến để dùng demo.

**Quy ước** — Các tên, sự kiện, kết quả và mốc giờ trong dữ liệu đều là giả lập. Các thông số tính điểm, giới hạn nhập, màu sắc và cách vận hành đồng hồ là đề xuất để prototype chạy được, có thể cấu hình lại sau thử nghiệm.

## 2. Điều hướng và quyền truy cập

Thanh điều hướng có đúng bốn mục **Trang chủ**, **Ôn luyện**, **Cuộc thi**, **Vinh danh**. Logo về trang chủ. Bên phải có chuông và ảnh đại diện. Menu ảnh đại diện mở Hồ sơ, Bộ sưu tập, Lịch sử điểm, Quản lý (nếu có quyền), Đăng xuất. Khách thấy nút Đăng nhập.

| Vai trò mẫu | Quyền chính | Màn vào khi chuyển vai |
|---|---|---|
| Khách | Đọc bài công khai, xem đề giới thiệu, lịch thi, hồ sơ công khai và bảng hạng | `#/home` |
| Sinh viên Dragon, An, Vy, Bình hoặc Khôi | Luyện, thi, đăng bài, khai giải, quản lý hồ sơ của mình | `#/home` |
| Đội trưởng An | Quyền sinh viên và tạo bài chung cho đội TEAM1 | `#/teams/TEAM1` |
| Giảng viên cô Mai, PTIT | Quản lý câu hỏi, kỳ thi và bài chấm do mình phụ trách | `#/manage/contests` |
| Đại diện PTIT, thầy Dũng | Xét hồ sơ thuộc PTIT, xem minh chứng trong phạm vi phụ trách | `#/manage/claims` |
| Quản trị viên | Xét duyệt liên trường, phân quyền, kiểm duyệt, xử lý khiếu nại và thu hồi | `#/manage/admin` |

- **Đăng nhập demo** dùng danh sách tài khoản mẫu, không hỏi mật khẩu thật. Khi khách bấm một hành động riêng tư, mở hộp chọn tài khoản, nhớ đường dẫn và trở lại đúng chỗ sau khi đăng nhập. Không tự nộp bài hay đăng bài thay người dùng.
- **Chuyển vai để kiểm thử** nằm trong ngăn “Mô phỏng” riêng, không chiếm vị trí trên thanh điều hướng. Thay vai giữ toàn bộ dữ liệu chung nhưng đổi người thao tác. Không cho đổi vai giữa bài thi đang làm, có thể thoát phòng thi sau khi lưu.
- **Quyền truy cập trực tiếp** cũng áp dụng khi nhập hash. Sai quyền hiện “Bạn không có quyền xem nội dung này” và nút về trang chủ. Không tìm thấy ID hiện “Nội dung không còn tồn tại”. Bài đã ẩn chỉ quản trị viên được xem để xử lý.
- **Giới hạn của demo** — Tất cả vai dùng chung dữ liệu trong một trình duyệt. Kiểm tra quyền giao diện và ẩn đáp án chỉ mô phỏng nghiệp vụ. Khi vận hành thật, máy chủ phải kiểm soát quyền, thời gian, đáp án, minh chứng và các giao dịch điểm.

## 3. Hướng thiết kế và thành phần dùng lại

### 3.1 Bố cục

- Phong cách học thuật, ưu tiên đề bài, tên người và kết quả. Nền sáng, chữ xanh than, nút chính xanh chàm. Tránh banner lớn, số liệu trang trí và thẻ lồng nhiều lớp.
- Desktop từ 1.024 px, thanh trên cao 68 px, vùng nội dung tối đa 1.180 px, lề tối thiểu 24 px. Trang chủ chia cột nội dung và cột phụ theo tỷ lệ 2:1, khoảng cách 24 px. Bài đọc tối đa 760 px. Trang thi dùng toàn chiều rộng.
- Tablet 768–1.023 px thu cột phụ xuống dưới. Mobile dưới 768 px dùng một cột, lề 16 px, bốn mục chuyển xuống thanh đáy. Ở phòng thi ẩn thanh đáy, giữ đồng hồ và nút chuyển câu. Bảng rộng cuộn trong khung riêng, không kéo ngang cả trang.
- Màu nền `#F6F8FC`, bề mặt `#FFFFFF`, chữ `#14213D`, chữ phụ `#526079`, đường viền `#DDE3EE`, nút chính `#4338CA`, thành công `#087451`, cảnh báo `#92400E`, lỗi `#B42318`. Bo góc 12 px, khoảng cách theo bội số 4. Font hệ thống hỗ trợ tiếng Việt, thân bài 16 px, tiêu đề trang 28 px, số liệu dùng chữ số cùng độ rộng.
- Dùng biểu tượng kèm nhãn, avatar chữ cái khi thiếu ảnh và ký hiệu toán Unicode hoặc MathML. Không cần ảnh, font hay thư viện tải từ mạng. Nút chạm lớn tối thiểu 44 px, có viền focus, trạng thái kèm chữ. Hộp thoại giữ focus, Esc đóng và trả focus về nút đã mở.

### 3.2 Quy ước tương tác

| Thành phần | Hành vi bắt buộc |
|---|---|
| Thẻ người dùng | Bấm ảnh hoặc tên mở hồ sơ. Chỉ hiện một danh hiệu đang trang bị. Hạng luôn có tên bên cạnh màu. |
| Bộ lọc | Giữ môn, trường, năm, tab trong query sau hash. Nút Quay lại phục hồi bộ lọc và vị trí cuộn. Có “Xóa bộ lọc” khi kết quả rỗng. |
| Biểu mẫu | Ghi nhãn trường bắt buộc, báo lỗi ngay dưới trường, đưa focus tới lỗi đầu tiên, giữ nội dung nếu lưu lỗi. Khóa nút khi gửi. |
| Thông báo | Thành công hiện thông báo ngắn có thể đóng. Hành động quan trọng cũng phải đổi trạng thái tại chỗ. Lỗi tải có nút “Thử lại”. |
| Xác nhận | Nộp bài, hủy đăng ký, công bố, thu hồi và đặt lại dữ liệu đều nêu rõ hậu quả trước khi xác nhận. |
| Trạng thái mẫu | Ngăn Mô phỏng có các lựa chọn Bình thường, Đang tải, Trống, Lỗi cho danh sách. Chế độ trống không xóa dữ liệu. |
| Nhập nội dung | Hiển thị dữ liệu người dùng dưới dạng văn bản. Không chạy HTML hoặc JavaScript do người dùng nhập. Chỉ dùng dữ liệu và minh chứng giả. |

## 4. Đặc tả từng màn hình

| Khu vực | Màn và ví dụ đường dẫn để mở nhanh |
|---|---|
| Cộng đồng | A01 `#/home`, A02 `#/posts/P1`, A03 `#/posts/new` |
| Ôn luyện | B01 `#/practice`, B02 `#/sets/S1`, B03 `#/practice/run/daily` |
| Cuộc thi | C01 `#/contests`, C02 `#/contests/C1`, C03 `#/exam/C1`, C04 `#/results/C2` |
| Vinh danh | D01 `#/honors`, D02 `#/honors/H1`, D03 `#/teams/TEAM1`, D04 `#/claims`, D05 `#/honors/ranking` |
| Cá nhân | E01 `#/users/U1`, E02 `#/collection`, E03 `#/notifications` và `#/points` |
| Quản lý | F01 `#/manage/contests`, F02 `#/manage/contests/C2/grade`, F03 `#/manage/claims`, F04 `#/manage/admin` |

Ưu tiên đường dẫn tĩnh trước mẫu có tham số, chẳng hạn `#/posts/new` trước `#/posts/:id`. Khi chưa đủ điều kiện vào phòng thi, đưa về trang chi tiết và nêu lý do.

Mỗi mã dưới đây tương ứng với một màn chính hoặc một chế độ riêng. Tham số như `:id` lấy từ mục 6. Các tab, bộ lọc và hộp thoại vẫn nằm trong cùng tệp HTML.

### A. Trang chủ và cộng đồng

#### A01 — Bảng tin `#/home`

- **Cột chính** đặt “Thử thách hôm nay” lên đầu với môn, tên bài Q1, thưởng, nút “Giải ngay”. Tiếp theo là “Chia sẻ kinh nghiệm”, các tab Mới nhất, Vinh danh, Đã lưu và danh sách bài P1–P3 theo ngày giảm dần.
- **Cột phụ** hiển thị môn đang chọn, Rating, tiến độ XP tới cấp tiếp theo, kỳ thi sắp tới và ba người dẫn đầu môn. Khách thấy lời mời đăng nhập thay số liệu cá nhân. Trên điện thoại đưa kỳ thi sắp tới ngay dưới thử thách.
- **Thao tác** — “Giải ngay” mở B03 ở chế độ ngày. Hoàn tất đổi thành “Xem lời giải”. Bấm tên đội mở D03. Bấm bộ đề mở B02. Chúc mừng và Lưu bật/tắt một lần mỗi tài khoản. Bình luận mở A02 và focus ô nhập. Đã lưu trống hiện “Bạn chưa lưu bài nào” và nút về Mới nhất.

#### A02 — Đọc bài và bình luận `#/posts/:id`

Hiện tác giả, trường, thời điểm, danh hiệu, tiêu đề, toàn văn, giải đã xác thực nếu có, thành viên đã đồng ý gắn thẻ, bộ đề đính kèm và bình luận. Bấm “Chia sẻ” sao chép đường dẫn kèm hash, nếu trình duyệt chặn thì hiện ô chọn sẵn đường dẫn. Ô bình luận nhận 1–500 ký tự sau khi bỏ khoảng trắng hai đầu. Cho xóa bình luận của mình, báo cáo nội dung của người khác và chọn lý do. Giải bị thu hồi phải bỏ dấu xác thực ở mọi nơi.

#### A03 — Tạo bài `#/posts/new`

Chọn “Kinh nghiệm”, “Thảo luận” hoặc “Vinh danh”. Nhập tiêu đề 5–120 ký tự, nội dung 10–3.000 ký tự, chọn môn và tùy chọn một bộ đề. Bài vinh danh phải gắn một giải đã xác thực của bản thân hoặc đội mình phụ trách. Nếu chưa có giải, dẫn sang D04 và giữ bản nháp. Xem trước → Đăng bài → A02. Bài mới xuất hiện trên A01 và hồ sơ tác giả. Một giải tập thể chỉ có một bài chung, nếu đã tồn tại thì mở bài đó.

### B. Ôn luyện

#### B01 — Thư viện `#/practice`

Ba tab môn học, ô tìm theo tên, bộ lọc chuyên đề và chế độ “Tất cả / Đã lưu / Câu sai”. Mỗi bộ đề có tên, số câu, số câu đã làm đúng, thời lượng thi thử và “Xem bộ đề”. Đếm theo ID câu riêng biệt. “Sổ câu sai” lấy lần làm đã chấm gần nhất của từng câu, cho luyện lại và tự gỡ câu sau khi làm đúng. Khi trống hiện “Bạn đã xử lý hết câu sai”.

#### B02 — Chi tiết bộ đề `#/sets/:id`

Hiện môn, nguồn, chuyên đề, mục tiêu, số câu, thời lượng và danh sách câu theo trạng thái. “Luyện từng câu” mở B03 không giới hạn giờ. “Thi thử” mở C03 với đồng hồ riêng, chỉ hiện lời giải sau nộp và không đổi Rating. “Lưu bộ đề” thêm vào B01. Khi đến từ bài viết có liên kết quay lại bài gốc.

#### B03 — Làm bài luyện `#/practice/run/:id`

Dùng ID bộ đề, `daily` hoặc `mistakes`. Mọi câu đúng từ nút Kiểm tra đều xét XP theo câu. Chỉ chế độ `daily` mới xét thêm thưởng ngày. Có tiến độ, câu hỏi, vùng trả lời, “Kiểm tra”, “Xem gợi ý” và “Câu tiếp”. Trắc nghiệm chọn một đáp án, câu số dùng ô nhập, tự luận có ô trình bày và lời giải tham khảo để tự đối chiếu. Tự luận tự đối chiếu không tính điểm đúng. Sai thì nêu lý do, cho thử lại và ghi vào sổ câu sai. Đúng thì hiện lời giải, XP vừa nhận và phần thưởng mới. Thử thách ngày hoàn tất khi trả lời đúng. Đã làm đúng vẫn được xem lại mà không nhận XP lần nữa. Cuối bộ hiện số câu tự chấm được, số đúng và nút luyện câu sai.

### C. Cuộc thi

#### C01 — Lịch thi `#/contests`

Lọc theo môn, cấp tổ chức, trạng thái và “Đã đăng ký”. Mỗi dòng có tên cuộc thi, đơn vị tổ chức, thời gian mở và đóng, thời lượng mỗi lượt, số đăng ký, nhãn “Có tính Rating” hoặc “Không xếp hạng”, nút xem chi tiết. Trạng thái tính từ đồng hồ mô phỏng và dữ liệu bài nộp của chính người xem.

#### C02 — Chi tiết cuộc thi `#/contests/:id`

Hiện thể lệ, môn, đối tượng được thi, thời hạn đăng ký, số câu theo dạng, tổng điểm, cách xếp hạng và yêu cầu chấm tay. Nút chính thay đổi theo bảng. Không đưa nội dung đề vào màn giới thiệu.

| Điều kiện | Nút hoặc thông báo |
|---|---|
| Đang nhận đăng ký, đủ điều kiện | “Đăng ký” → xác nhận thể lệ → thêm một lượt, cho hủy trước hạn |
| Đã đăng ký, chưa mở | “Đã đăng ký” và đếm ngược đến giờ mở |
| Sai trường hoặc quá hạn chưa đăng ký | Nêu rõ lý do, cho quay lại danh sách |
| Đề đang mở và đã đăng ký | “Vào thi” → xác nhận thời gian thực còn lại → C03 |
| Có bài nháp còn hạn | “Tiếp tục làm bài” với thời gian còn lại, không đặt lại đồng hồ |
| Đã nộp, chưa công bố | “Xem biên nhận” → C04, không cho thi lần hai |
| Đã đóng, chưa nộp và chưa từng vào thi | “Đã hết giờ”, không tạo điểm 0 cho người vắng |
| Đã công bố | “Xem kết quả” → C04, người vắng chỉ thấy bảng kết quả công khai |

#### C03 — Phòng thi `#/exam/:id`

- Thanh trên cố định có tên đề, tiến độ, trạng thái “Đã lưu” và đồng hồ. Vùng trái hiển thị một câu, điểm tối đa, đáp án, nút Trước, Sau, Đánh dấu. Cột phải có lưới số câu kèm trạng thái chưa làm, đã làm, đang xem, đánh dấu và nút “Nộp bài”. Trên mobile mở lưới bằng ngăn kéo.
- Chọn một phương án, nhập số hữu hạn hoặc viết tự luận tối đa 5.000 ký tự. Câu số chấp nhận cả dấu phẩy và dấu chấm thập phân. Đổi câu và tải lại trang phải giữ đáp án. Không hiện gợi ý, đáp án đúng hay điểm khi đang thi.
- Hạn nộp là thời điểm sớm hơn giữa giờ bắt đầu cộng thời lượng và giờ đóng đề. Cảnh báo khi còn 60 giây. Hộp nộp ghi số câu trống và đánh dấu, cho quay lại sửa. Hết giờ tự nộp đúng một lần kể cả khi tải lại. Sau khi nộp chuyển C04.

Thi thử dùng đường dẫn `#/exam/mock-S1` với S1 là mã bộ đề thay được. Tạo mã lượt riêng và mở `#/results/mock-S1` cho lượt gần nhất. Thi thử chỉ tự chấm câu khách quan, tách câu tự luận tham khảo khỏi mẫu số.

#### C04 — Biên nhận, kết quả và chữa bài `#/results/:id`

Trước công bố chỉ hiện mã bài, thời điểm nộp, số câu đã trả lời và trạng thái “Đã nhận bài” hoặc “Chờ chấm tự luận”. Sau công bố hiện điểm trên tổng, hạng đồng điểm, Rating trước và sau, lý do thay đổi, bảng kết quả và chi tiết từng câu của mình. Hiện đáp án đã chọn, đáp án đúng, lời giải và nhận xét giảng viên. “Luyện lại câu sai” về B03. “Gửi khiếu nại” chọn câu và nhập lý do, theo dõi phản hồi qua E03. Thi thử trả kết quả ngay, bỏ hạng và khiếu nại.

### D. Vinh danh và xác thực

#### D01 — Vinh danh `#/honors`

Ba tab “Thành tích”, “Đội tuyển”, “Bảng xếp hạng”. Tab mặc định hiển thị giải đã xác thực, mới nhất trước, có lọc trường, môn, năm và cá nhân/tập thể. Mỗi thẻ nêu giải, tên người hoặc đội, kỳ thi, năm, trường, liên kết D02. Không hiển thị ảnh giấy chứng nhận. Hai nút “Khai báo thành tích” và “Hồ sơ đã gửi” mở D04. Tab Đội tuyển mở D03.

#### D02 — Chi tiết giải `#/honors/:id`

Hiện tên giải, cấp, đơn vị tổ chức, thời điểm, chủ giải, danh sách thành viên đã đồng ý công khai và bài viết liên quan. Cá nhân đủ quyền có thể “Chia sẻ thành tích”. Thành viên đã xác thực nhưng chưa phản hồi có thể “Hiện trên hồ sơ” hoặc “Từ chối gắn thẻ”. Từ chối chỉ ẩn liên kết công khai của người đó. Khách không thấy nút xử lý. Giải thu hồi biến mất khỏi danh sách, đường dẫn cũ báo “Thành tích đã bị thu hồi”.

#### D03 — Đội tuyển `#/teams/:id`

Tên đội, trường, môn, đội trưởng, danh sách thành viên đã đồng ý công khai, giải và bộ đề đội chia sẻ. Đội trưởng có thể khai giải tập thể, mở bài chung hoặc tạo bài nếu chưa có. Chọn thành viên để mở hồ sơ công khai. Phạm vi demo dùng đội có sẵn, chưa có quy trình tuyển thành viên mới.

#### D04 — Khai báo và theo dõi `#/claims`

- Tab “Khai báo” chọn cá nhân hoặc đội mình phụ trách. Điền tên kỳ thi, năm, đơn vị tổ chức, cấp thi, môn, nội dung thi, loại giải, tên người nhận hoặc đội, danh sách thành viên đúng theo kết quả. Tập thể chỉ được chọn trong danh sách đội. Bắt buộc ít nhất một thành viên.
- Chọn “Dùng minh chứng mẫu” hoặc tệp giả PDF/JPG/PNG tối đa 5 MB, hoặc nhập liên kết HTTPS. Demo chỉ giữ tên và dung lượng tệp, dùng nội dung minh chứng giả lập để xem trước, không gửi tệp ra mạng. Liên kết là dữ liệu văn bản, không tự tải.
- Xem lại → Gửi xét duyệt → tab “Đã gửi” có các trạng thái Chờ duyệt, Đã xác thực, Từ chối, Thu hồi. Trùng một giải đã gửi thì dẫn tới hồ sơ hiện có. Từ chối hiển thị lý do và “Sửa và gửi lại” trên cùng ID, lưu lịch sử.
- Nếu sinh viên khai giải đội trước đội trưởng, cho phép họ gửi yêu cầu xác nhận phần của mình từ tab “Đã gửi”. Người xét duyệt đối chiếu cùng mã giải, bổ sung vào bản ghi chung. Không cấp quyền tạo bài chung cho thành viên.

#### D05 — Bảng xếp hạng `#/honors/ranking`

Chọn Rating, Honor hoặc XP. Rating bắt buộc chọn môn, hai bảng còn lại tính tổng. Phạm vi toàn hệ thống hoặc một trường. Cột gồm vị trí, tên kèm danh hiệu, trường, điểm, biến động gần nhất. Ghim hàng của tôi nếu có trong phạm vi, nêu khoảng cách tới người ngay trên. Người đầu bảng thấy “Bạn đang dẫn đầu”. Bấm tên sang E01. Dữ liệu mẫu ít người, không tự thêm phần trăm hay số người giả.

### E. Hồ sơ và cá nhân hóa

#### E01 — Hồ sơ `#/users/:id`

Ảnh bìa, avatar có khung, tên hiển thị, một danh hiệu đang dùng, trường, khoa, tiểu sử và tối đa năm huy hiệu. Thẻ năng lực có bộ chọn môn, hạng, Rating, Honor, cấp và thanh XP. Các tab Thành tích, Bài viết, Lịch sử thi chỉ hiển thị dữ liệu công khai. Chủ tài khoản thấy thêm “Sửa hồ sơ”, “Bộ sưu tập” và “Lịch sử điểm”.

Hộp sửa hồ sơ cho chọn ảnh mẫu, đổi tiểu sử tối đa 160 ký tự, môn đại diện và tên hiển thị 3–30 ký tự, không trùng tên sau chuẩn hóa. Chỉ lưu thay đổi tên tối đa một lần trong 30 ngày. Nếu bị khóa, hiển thị ngày được đổi tiếp và vẫn cho sửa trường khác. Tên xác thực chỉ đọc trong vùng riêng tư. Màu tên theo hạng môn đại diện, không đổi khi người xem chuyển bộ lọc.

#### E02 — Bộ sưu tập `#/collection`

Ba tab Danh hiệu, Huy hiệu, Khung ảnh. Mỗi thẻ có ảnh hoặc ký hiệu, tên, độ hiếm, điều kiện, tiến độ, trạng thái khóa/đã sở hữu/đang dùng. Chọn vật phẩm để xem trước ngay trên thẻ hồ sơ. Lưu hoặc hủy thay đổi. Tối đa một danh hiệu, một khung và năm huy hiệu. Khi chọn huy hiệu thứ sáu, báo “Bỏ một huy hiệu trước khi chọn thêm”. Danh hiệu mất quyền sở hữu tự gỡ, vẫn có lịch sử nhận và mất.

#### E03 — Thông báo và lịch sử điểm `#/notifications`, `#/points`

Chuông mở danh sách lời mời gắn thẻ, kết quả thi, thay đổi danh hiệu, duyệt giải và khiếu nại. Bấm từng dòng để đánh dấu đã đọc và đến đúng bản ghi. Sổ điểm lọc Rating, Honor, XP. Mỗi dòng ghi ngày giờ, nguồn, số cũ, thay đổi có dấu và số mới. Sổ điểm chỉ dành cho chủ hồ sơ. Không có giao dịch thì hiện “Hoạt động đầu tiên của bạn sẽ xuất hiện ở đây”.

### F. Không gian quản lý

Các màn quản lý dùng chung thanh bên theo quyền. Trên mobile chuyển thành danh sách chọn. Chỉ hiện công cụ phù hợp vai trò.

#### F01 — Quản lý đề và cuộc thi `#/manage/contests`

- Bảng kỳ thi gồm tên, môn, trạng thái, số đăng ký, số bài chờ chấm và hành động phù hợp. Tab “Ngân hàng câu hỏi” cho tìm, lọc, tạo và xem trước câu hỏi. Sinh viên có thể mở “Đóng góp câu hỏi” từ B01 để dùng cùng biểu mẫu. Câu gửi lên chỉ hiện trong hàng chờ của giảng viên, chưa nằm trong đề công khai. Giảng viên duyệt để thêm vào kho hoặc từ chối kèm lý do và thông báo cho người gửi.
- Tạo câu hỏi cần môn, chuyên đề, nội dung và lời giải. Trắc nghiệm có 2–6 lựa chọn riêng biệt với đúng một đáp án. Câu số có đáp án và sai số không âm. Tự luận có hướng dẫn chấm. Câu đang dùng trong kỳ thi đã mở không được sửa trực tiếp, chỉ tạo bản sao.
- “Tạo kỳ thi” mở trình soạn ba bước. (1) Tên, môn, đối tượng, hạn đăng ký, giờ mở, giờ đóng, số phút, bật/tắt tính Rating. (2) Chọn câu cùng môn, không trùng, nhập điểm dương và xem tổng. (3) Xem trước, lưu nháp hoặc mở đăng ký. Hạn đăng ký không sau giờ mở, thời lượng không dài hơn khung thi, đề có ít nhất một câu. Một kỳ thi mới xuất hiện ở C01 ngay khi mở đăng ký.

#### F02 — Chấm và công bố `#/manage/contests/:id/grade`

Lọc bài theo trạng thái. Xem mã bài, đáp án tự động, bài tự luận và thang điểm. Nhập điểm từ 0 đến điểm tối đa, nhận xét bắt buộc khi trừ điểm, lưu và chuyển bài kế. Nếu có giải chính thức, chọn người đạt giải và loại giải trước công bố. Chỉ cho công bố khi đã đóng đề và chấm đủ. Hộp xác nhận nêu số bài sẽ cập nhật. Công bố ghi kết quả, cập nhật Rating nếu đủ điều kiện, tạo giải chính thức nếu có và gửi thông báo. Khóa nút sau thành công.

#### F03 — Duyệt thành tích `#/manage/claims`

Bảng người gửi, trường, kỳ thi, giải, ngày gửi, trạng thái. Chọn dòng mở khung đối chiếu khai báo với minh chứng mẫu, danh sách trùng và số Honor dự kiến từng thành viên. Chỉ duyệt người có trong minh chứng. Chấp thuận hoặc từ chối có lý do. Hiện người xử lý và thời điểm. Thu hồi cần quyền quản trị, lý do và xác nhận. Người duyệt không được tự nhập số Honor.

#### F04 — Quản trị `#/manage/admin`

Ba tab Người dùng, Báo cáo, Khiếu nại. Tìm người theo tên/trường, đổi quyền và xác nhận, tránh gỡ quản trị viên duy nhất. Báo cáo mở bài gốc, cho giữ hoặc ẩn với lý do. Khiếu nại hiển thị câu, đáp án, nhận xét và người gửi. Quản trị viên phản hồi hoặc chuyển giảng viên xem lại. Trong demo, khiếu nại không tự sửa điểm đã công bố. Mọi thao tác ghi người thực hiện, lý do và thời điểm vào nhật ký.

## 5. Luật nghiệp vụ và mô phỏng

### 5.1 Trạng thái và đồng hồ

- Dùng `location.hash` và sự kiện `hashchange`. Khởi tạo trạng thái từ JSON một lần. Lưu bản sao đã thay đổi ở `olymphub.demo.v1` trong localStorage, nếu không được phép thì dùng bộ nhớ trong phiên và báo rõ. Bài nháp lưu theo cặp người dùng và đề. Mọi màn đọc cùng một trạng thái.
- Nút “Mô phỏng” cho chuyển tài khoản, chuyển đến giờ mở C1, đến giờ đóng C1, cộng 1 phút và đặt lại dữ liệu. Khởi đầu ở thời điểm cố định trong JSON. Từ lúc bắt đầu một lượt thi, đồng hồ chạy cả khi thoát phòng hoặc tải lại trang. Lưu giờ thực bắt đầu và độ lệch do tua giờ. Nếu không có bài đang làm thì giữ giờ mô phỏng. Với kỳ thi vừa tạo, cho chọn kỳ thi đích trước khi tua tới mốc mở hoặc đóng. Tính lại hạn bài khi vào lại hoặc tải lại. Không cho tua ngược trừ khi đặt lại toàn bộ.
- Ngày giờ hiển thị theo Việt Nam, dạng DD/MM/YYYY và HH:mm. Cửa sổ thi gồm giờ mở và kết thúc ngay trước giờ đóng. Đăng ký trước hạn. Mỗi sinh viên có một bài chính thức cho mỗi kỳ thi. Các lượt thi thử độc lập, có thể làm lại.
- Mục “Mô phỏng” còn có nút “Tua đến hạn nộp” khi đang thi và “Đóng đăng ký” khi đang nhận đăng ký. C1 có ba bài đối thủ giả, chỉ đưa vào lúc đóng đề nếu demo còn đúng dữ liệu mặc định. Nếu đang nhập vai đối thủ và đã nộp thật trong demo thì ưu tiên bài đó. Mỗi người chỉ có một kết quả. Không hiển thị điểm đối thủ trước công bố.

### 5.2 Chấm điểm và xếp hạng

| Quy tắc | Cách áp dụng |
|---|---|
| Điểm bài | Trắc nghiệm khớp mã đáp án, câu số đúng nếu trị tuyệt đối hiệu không vượt sai số. Câu trống 0 điểm. Tự luận chờ giảng viên. Tổng điểm bằng tổng các câu. |
| Hạng cuộc thi | Giảm dần theo tổng điểm. Bằng điểm cùng hạng, ví dụ 1, 2, 2, 4. Không dùng tốc độ phá hòa. Người không dự thi bị loại khỏi phép tính. |
| Rating | Khởi điểm 1.200 mỗi môn. Chỉ đổi sau công bố cuộc thi có tính hạng với ít nhất hai bài hợp lệ. Dùng cùng ảnh chụp Rating trước thi cho tất cả thí sinh. |
| Hạng theo môn | Bronze dưới 1.000, Silver 1.000–1.199, Gold 1.200–1.399, Platinum 1.400–1.599, Diamond 1.600–1.899, Master 1.900–2.199, Grandmaster 2.200–2.499, Legend từ 2.500. |
| XP | Lần đầu giải đúng một câu trong ôn luyện được 10 XP. Hoàn thành thử thách ngày thêm 20 XP một lần mỗi ngày. Câu đóng góp được duyệt thêm 30 XP một lần. Mỗi 100 XP lên một cấp, bắt đầu từ cấp 1. |
| Honor | Tính theo cấp thi và giải đã được xác nhận. Mỗi thành viên có tên trong kết quả chính thức nhận đủ mức tương ứng. Không quy đổi Honor hay XP sang Rating. |

**Cách tính Rating cho một cuộc thi nhiều người** — Với từng thí sinh i, so sánh với từng người j còn lại. Dùng lũy thừa trong JavaScript bằng toán tử `**`.

```text
Eij = 1 / (1 + 10 ** ((Rj - Ri) / 400))
Sij = 1 nếu điểm i cao hơn j, 0.5 nếu bằng, 0 nếu thấp hơn
delta_i = làm tròn(80 × tổng(Sij - Eij) / (N - 1))
Rating_mới = Ri + delta_i
```

**Bảng Honor thử nghiệm**

| Cấp thi | Nhất | Nhì | Ba | Khuyến khích |
|---|---:|---:|---:|---:|
| Khoa | 50 | 35 | 20 | 10 |
| Trường | 100 | 75 | 50 | 25 |
| Liên trường | 200 | 150 | 100 | 50 |
| Toàn quốc | 500 | 350 | 250 | 100 |
| Quốc tế | 1.000 | 750 | 500 | 250 |

### 5.3 Chống cộng trùng và quản lý vật phẩm

- Mỗi thay đổi có khóa duy nhất. Rating dùng kỳ thi + người + môn. XP dùng người + câu hoặc người + ngày + loại thưởng. Honor dùng kỳ thi chuẩn hóa + năm + môn + nội dung thi + người nhận. Hai hồ sơ cho cùng một giải quy về một sự kiện, không dùng ID lần gửi làm khóa. Khi sửa hạng giải phải thu hồi khoản cũ trước khi cấp lại.
- Lưu giao dịch gồm mã nguồn phát sinh, chủ tài khoản, loại điểm, môn nếu có, số trước, mức thay đổi, số sau, thời điểm và người thực hiện. Thu hồi ghi giao dịch bù đúng một lần, giữ lịch sử gốc. Bảng tin, hồ sơ và bảng xếp hạng cập nhật ngay cùng giao dịch.
- Khung “Khởi đầu” có sẵn. Khung “Học giả” mở ở cấp 11. Huy hiệu “Toàn điểm” mở khi đạt điểm tối đa kỳ thi có xếp hạng. Huy hiệu “Giải Nhất” chỉ còn hiệu lực khi còn ít nhất một giải Nhất đã xác thực.
- Danh hiệu “Bậc thầy ma trận” vĩnh viễn khi giải đúng 100 câu ma trận khác nhau. “Vua Giải tích” thuộc người có Rating Giải tích cao nhất đã thi xếp hạng môn này. Nếu đồng điểm giữ chủ cũ nếu còn trong nhóm dẫn đầu, nếu chưa có chủ thì ưu tiên người đạt mốc sớm nhất. Khi đổi chủ, lưu lịch sử và thông báo cả hai.
- Demo có ba độ hiếm hiển thị theo dữ liệu mẫu. Các biến thể vật phẩm theo mùa hoặc bí mật để phiên bản sau.

## 6. Dữ liệu khởi tạo dùng chung

Dữ liệu dưới đây chỉ dùng làm fixture phát triển và kiểm thử. Không đưa đáp án hay minh chứng vào bundle ứng dụng thật. Trường `rating` dùng mã môn. `honor` và `xp` là số dư ban đầu đã bao gồm lịch sử, không cộng lại giải có sẵn. `matrixSolved` là số câu ma trận đã giải trước bộ dữ liệu này, không bao gồm Q1. Câu hỏi trắc nghiệm lưu mã đáp án, câu số lưu giá trị, tự luận dùng hướng dẫn chấm. Các mảng chưa có như bài nháp, giao dịch mới và bài đã lưu khởi tạo rỗng. Dùng ID mới cho bản ghi phát sinh.

```json
{
  "start": {"now":"2026-12-16T19:00:00+07:00","user":"U1","route":"#/home","daily":"Q1","dailySubject":"ALG"},
  "subjects":{"ALG":"Đại số tuyến tính","CAL":"Giải tích","ENG":"Tiếng Anh"},
  "schools":{"PTIT":"Học viện Công nghệ Bưu chính Viễn thông","HUST":"Đại học Bách khoa Hà Nội","UET":"Trường Đại học Công nghệ, ĐHQGHN"},
  "users":[
    {"id":"U1","name":"Dragon","legalName":"Nguyễn Minh Long","school":"PTIT","faculty":"Công nghệ thông tin","role":"student","bio":"Mình đang luyện ma trận và tích phân.","subject":"ALG","rating":{"ALG":1200,"CAL":1460,"ENG":1230},"honor":100,"xp":980,"matrixSolved":99,"lastRename":null,"title":"T0","frame":"F0","badges":["B1","B2"],"owned":["T0","F0","B1","B2","B3","B4","B5","B6"]},
    {"id":"U2","name":"An","school":"PTIT","faculty":"Điện tử","role":"student","subject":"CAL","rating":{"ALG":1200,"CAL":1850,"ENG":1270},"honor":350,"xp":1540,"matrixSolved":105,"title":"T2","frame":"F1","badges":["B2"],"owned":["T0","T1","T2","F0","F1","B2"]},
    {"id":"U3","name":"Vy","school":"PTIT","faculty":"Điện tử","role":"student","subject":"CAL","rating":{"ALG":1200,"CAL":1640,"ENG":1440},"honor":350,"xp":1030,"title":"T0","owned":["T0","F0","F1"]},
    {"id":"U4","name":"Bình","school":"HUST","faculty":"Toán","role":"student","subject":"ENG","rating":{"ALG":1200,"CAL":1380,"ENG":1620},"honor":0,"xp":740,"owned":["T0","F0"]},
    {"id":"U5","name":"Khôi","school":"UET","faculty":"Công nghệ kỹ thuật","role":"student","subject":"ALG","rating":{"ALG":1570,"CAL":1510,"ENG":1210},"honor":0,"xp":570,"owned":["T0","F0"]},
    {"id":"G1","name":"Cô Mai","role":"teacher","school":"PTIT"},
    {"id":"R1","name":"Thầy Dũng","role":"reviewer","school":"PTIT"},
    {"id":"AD","name":"Quản trị viên","role":"admin"}
  ],
  "teams":[{"id":"TEAM1","name":"Đội Giải tích PTIT","school":"PTIT","subject":"CAL","captain":"U2","members":["U2","U3","U1"],"publicMembers":["U2","U3"],"sets":["S1","S2"]}],
  "sets":[
    {"id":"S1","name":"Ma trận và định thức","subject":"ALG","topic":"Ma trận","minutes":10,"questions":["Q1","Q2","Q3"],"source":"Đội Giải tích PTIT","goal":"Tính định thức và nhận biết điều kiện khả nghịch."},
    {"id":"S2","name":"Giới hạn và tích phân","subject":"CAL","topic":"Giải tích một biến","minutes":12,"questions":["Q4","Q5"],"source":"Cô Mai","goal":"Chọn phép biến đổi phù hợp cho giới hạn và tích phân."},
    {"id":"S3","name":"English in context","subject":"ENG","topic":"Ngữ pháp","minutes":5,"questions":["Q6","Q7"],"source":"OlympHub","goal":"Nhận biết dạng động từ và giới từ trong câu."}
  ],
  "questions":[
    {"id":"Q1","subject":"ALG","topic":"Ma trận","type":"choice","text":"Cho A là ma trận vuông cấp 3 với det(A) = 2. Tính det(2A).","options":{"A":"4","B":"8","C":"16","D":"32"},"answer":"C","hint":"Mỗi hàng của A được nhân với 2.","solution":"Nhân cả 3 hàng với 2 làm định thức tăng 2³ lần. Kết quả bằng 8 × 2 = 16."},
    {"id":"Q2","subject":"ALG","topic":"Ma trận","type":"number","text":"Tính định thức của ma trận có hai hàng (3, 1) và (2, 4).","answer":10,"tolerance":0,"hint":"Dùng công thức ad − bc.","solution":"3 × 4 − 1 × 2 = 10."},
    {"id":"Q3","subject":"ALG","topic":"Ma trận","type":"choice","text":"Điều kiện cần và đủ để ma trận vuông A khả nghịch là gì?","options":{"A":"A khác ma trận không","B":"det(A) ≠ 0","C":"A đối xứng","D":"A có một hàng khác 0"},"answer":"B","hint":"Xét định thức.","solution":"Ma trận vuông khả nghịch khi và chỉ khi định thức của nó khác 0."},
    {"id":"Q4","subject":"CAL","topic":"Giới hạn","type":"number","text":"Tính giới hạn sin(3x)/x khi x tiến tới 0, với x tính bằng radian.","answer":3,"tolerance":0.001,"hint":"Đưa về sin(u)/u.","solution":"Viết thành 3 × sin(3x)/(3x), giới hạn bằng 3."},
    {"id":"Q5","subject":"CAL","topic":"Tích phân","type":"number","text":"Tính tích phân của x từ 0 đến 1.","answer":0.5,"tolerance":0.001,"hint":"Tìm nguyên hàm của x.","solution":"Thay hai cận vào x²/2 được 1/2."},
    {"id":"Q6","subject":"ENG","topic":"Ngữ pháp","type":"choice","text":"If I ___ more time, I would join the team.","options":{"A":"have","B":"had","C":"will have","D":"having"},"answer":"B","hint":"Đây là câu điều kiện loại hai.","solution":"Mệnh đề if dùng thì quá khứ đơn, do đó chọn had."},
    {"id":"Q7","subject":"ENG","topic":"Ngữ pháp","type":"choice","text":"She is interested ___ mathematics.","options":{"A":"on","B":"at","C":"in","D":"for"},"answer":"C","hint":"Nhớ cụm tính từ đi kèm giới từ.","solution":"Cụm đúng là interested in."},
    {"id":"Q8","subject":"ALG","topic":"Ma trận","type":"choice","text":"A là ma trận vuông cấp 2, det(A) = −3. Tính det(A²).","options":{"A":"−6","B":"6","C":"−9","D":"9"},"answer":"D","solution":"det(A²) = det(A)² = 9."},
    {"id":"Q9","subject":"ALG","topic":"Ma trận","type":"number","text":"Tìm x để ma trận có hai hàng (x, 2) và (3, 1) suy biến.","answer":6,"tolerance":0,"solution":"Định thức bằng x − 6. Đặt bằng 0 thu được x = 6."},
    {"id":"Q10","subject":"ALG","topic":"Ma trận","type":"number","text":"Cho A và B cùng cấp với det(A) = 5, det(B) = 2. Tính det(AB⁻¹).","answer":2.5,"tolerance":0.001,"solution":"det(AB⁻¹) = det(A)/det(B) = 5/2."},
    {"id":"Q11","subject":"CAL","topic":"Tích phân","type":"essay","text":"Cho f liên tục trên [0,1]. Chứng minh tích phân của f(x) và f(1−x) trên [0,1] bằng nhau.","solution":"Đặt u = 1−x, dx = −du, đổi hai cận 1 và 0 rồi đảo cận.","rubric":"Đặt biến đúng 2 điểm, đổi cận và vi phân đúng 2 điểm, kết luận 1 điểm."}
  ],
  "contests":[
    {"id":"C1","name":"Thi tuần 07 — Ma trận","subject":"ALG","organizer":"OlympHub","owner":"G1","school":null,"rated":true,"deadline":"2026-12-16T19:55:00+07:00","open":"2026-12-16T20:00:00+07:00","close":"2026-12-16T21:00:00+07:00","minutes":15,"paper":{"Q8":3,"Q9":3,"Q10":4},"registered":["U2","U3","U4"],"published":false,"simulatedScores":{"U2":7,"U3":6,"U4":3}},
    {"id":"C2","name":"Vòng tuyển Giải tích PTIT","subject":"CAL","organizer":"PTIT","owner":"G1","school":"PTIT","rated":false,"deadline":"2026-12-14T17:00:00+07:00","open":"2026-12-15T09:00:00+07:00","close":"2026-12-15T10:00:00+07:00","minutes":30,"paper":{"Q4":5,"Q11":5},"registered":["U1"],"published":false}
  ],
  "submissions":[{"id":"N1","contest":"C2","user":"U1","submitted":"2026-12-15T09:25:00+07:00","answers":{"Q4":3,"Q11":"Đặt u = 1−x, dx = −du. Khi x từ 0 đến 1 thì u từ 1 đến 0. Đảo cận khử dấu trừ, thu được tích phân ban đầu."},"marks":{"Q4":5,"Q11":null}}],
  "awards":[
    {"id":"H1","event":"E21","name":"Olympic Giải tích sinh viên","year":2026,"subject":"CAL","organizer":"Hội đồng thi mẫu","level":"Toàn quốc","category":"Đồng đội","prize":"Nhì","team":"TEAM1","recipients":["U2","U3"],"accepted":["U2","U3"],"status":"verified","booked":true},
    {"id":"H2","event":"E22","name":"Olympic Đại số PTIT","year":2026,"subject":"ALG","organizer":"PTIT","level":"Trường","category":"Cá nhân","prize":"Nhất","recipients":["U1"],"accepted":["U1"],"status":"verified","booked":true}
  ],
  "claims":[{"id":"K1","event":"E23","name":"Olympic Giải tích mở rộng","organizer":"PTIT","year":2026,"school":"PTIT","subject":"CAL","level":"Liên trường","category":"Đồng đội","prize":"Ba","team":"TEAM1","sender":"U2","members":["U2","U3","U1"],"status":"pending","submitted":"2026-12-16T15:00:00+07:00","proof":"Trích kết quả mẫu E23 — Giải Ba đồng đội, Đội Giải tích PTIT. Danh sách chính thức gồm An, Vy, Dragon."}],
  "posts":[
    {"id":"P1","author":"U2","team":"TEAM1","award":"H1","set":"S1","subject":"CAL","kind":"Vinh danh","title":"Đội Giải tích PTIT giành giải Nhì toàn quốc","body":"Tụi mình luyện chéo hai môn mỗi thứ Tư. Đây là bộ ba câu ma trận mà nhóm dùng để khởi động trước mỗi buổi ôn. Bạn thử câu đầu nhé!","time":"2026-12-16T18:00:00+07:00","likes":["U3","U4"],"comments":[{"user":"U3","body":"Câu đầu dễ nhầm giữa 2 và 2³ lắm."}]},
    {"id":"P2","author":"U3","set":"S2","subject":"CAL","kind":"Kinh nghiệm","title":"Mình ghi lại lỗi sai khi đổi biến thế nào?","body":"Mỗi lần đổi biến, mình viết cả hai cận mới ngay bên cạnh cận cũ rồi mới tính.","time":"2026-12-16T14:10:00+07:00","likes":["U2"],"comments":[]},
    {"id":"P3","author":"U4","set":"S3","subject":"ENG","kind":"Thảo luận","title":"Bạn nhớ giới từ đi kèm tính từ bằng cách nào?","body":"Mình đang thử học theo cả câu. Mọi người thường tự đặt câu hay dùng thẻ nhớ?","time":"2026-12-15T16:00:00+07:00","likes":[],"comments":[]}
  ],
  "items":[
    {"id":"T0","type":"title","name":"Tân binh","rarity":"Phổ thông","rule":"Hoàn thành lần thi đầu tiên"},
    {"id":"T1","type":"title","name":"Bậc thầy ma trận","rarity":"Hiếm","rule":"Giải đúng 100 câu ma trận khác nhau"},
    {"id":"T2","type":"title","name":"Vua Giải tích","rarity":"Huyền thoại","rule":"Dẫn đầu Rating Giải tích"},
    {"id":"F0","type":"frame","name":"Khởi đầu","rarity":"Phổ thông","rule":"Có tài khoản"},
    {"id":"F1","type":"frame","name":"Học giả","rarity":"Hiếm","rule":"Đạt cấp 11"},
    {"id":"B1","type":"badge","name":"Giải Nhất","rarity":"Huyền thoại","rule":"Có giải Nhất đã xác thực"},
    {"id":"B2","type":"badge","name":"Bền bỉ","rarity":"Hiếm","rule":"Luyện tập 7 ngày liên tiếp"},
    {"id":"B3","type":"badge","name":"Khởi động","rarity":"Phổ thông","rule":"Hoàn thành thử thách ngày đầu tiên"},
    {"id":"B4","type":"badge","name":"Ham học","rarity":"Phổ thông","rule":"Giải đúng 10 câu"},
    {"id":"B5","type":"badge","name":"Chăm chỉ","rarity":"Hiếm","rule":"Giải đúng 50 câu"},
    {"id":"B6","type":"badge","name":"Đồng hành","rarity":"Phổ thông","rule":"Tham gia một đội tuyển"},
    {"id":"B7","type":"badge","name":"Toàn điểm","rarity":"Hiếm","rule":"Đạt điểm tối đa một kỳ thi xếp hạng"}
  ],
  "notifications":[{"id":"NT1","user":"U1","text":"Bài thi Giải tích đang chờ giảng viên chấm.","route":"#/results/C2","read":false}],
  "reports":[{"id":"RP1","post":"P3","sender":"U5","reason":"Đề nghị kiểm tra bài đăng trùng nội dung","status":"open"}]
}
```

**Quy ước đọc dữ liệu** — Người dùng mẫu đều đã có lịch sử thi trước thời điểm mô phỏng. Thiếu danh hiệu hoặc huy hiệu nghĩa là chưa trang bị. Ảnh mặc định dùng chữ cái đầu. Bài thi đối thủ giả chỉ có điểm tổng, hiển thị “Bài mô phỏng chỉ có điểm tổng” khi thiếu đáp án. Không suy diễn đáp án cá nhân. Tài khoản quản lý không tham gia bảng hạng. Với tệp HTML ngoại tuyến, liên kết chia sẻ chỉ có ý nghĩa trên máy đang chạy cùng bản demo.

## 7. Kịch bản nghiệm thu có thể chạy trực tiếp

Đặt lại dữ liệu trước mỗi dòng, trừ khi có chỉ dẫn nối tiếp. Giữ trạng thái khi đổi vai trong cùng một dòng.

| Mã | Thao tác | Kết quả cần thấy |
|---|---|---|
| AT01 | Dragon mở P1 → S1 → Q1, chọn C. Quay về giải lại Q1 từ thử thách ngày. | Lần đầu +10 XP, đạt 99 + 1 câu ma trận, mở “Bậc thầy ma trận”. Lần sau chỉ nhận +20 XP ngày. Tổng 1.010 XP, cấp 11, tiến độ 10/100, mở khung Học giả. Lặp lại không tăng. |
| AT02 | Từ trạng thái AT01, trang bị danh hiệu, khung và 5 huy hiệu. Thử chọn huy hiệu thứ sáu. Lưu rồi bình luận P1. | Không vượt giới hạn. Bình luận hiện tên, khung và đúng một danh hiệu. Hồ sơ vẫn giữ cấu hình sau tải lại. |
| AT03 | Dragon đăng ký C1, tua tới giờ mở, vào thi và điền D, 6, 2,5 theo thứ tự. Nộp, tua đến giờ đóng. Chuyển cô Mai, công bố rồi quay lại Dragon. | Trước công bố chỉ thấy biên nhận. Sau đó 10/10, hạng 1/4, Rating Đại số 1.200 → 1.240, mở Toàn điểm. An 1.213, Vy 1.187, Bình 1.160. Rating môn khác giữ nguyên. |
| AT04 | Đăng ký C1, vào thi, chỉ làm Q8, tải lại, dùng “Cộng 1 phút” cho đến khi hết giờ. | Câu đã làm còn nguyên. Tự nộp một bài, hai câu trống 0 điểm. Vào lại không tạo bài mới. |
| AT05 | Cô Mai mở C2, thử công bố khi chưa chấm, sau đó nhập 5/5 cho Q11 rồi công bố. | Lần đầu bị chặn. Lần sau Dragon thấy 10/10, nhận xét và lời giải. Rating Giải tích vẫn 1.460 vì C2 không xếp hạng. |
| AT06 | Đại diện PTIT duyệt K1. An đăng bài chung, Dragon đồng ý gắn thẻ, Vy từ chối. Thử gửi lại cùng giải. | An và Vy mỗi người 450 Honor, Dragon 200. Bài liên kết hồ sơ Dragon, không liên kết hồ sơ Vy. Không cộng trùng. Khách không thấy minh chứng. |
| AT07 | Nối tiếp AT06, quản trị viên thu hồi E23 và nhập lý do. | An, Vy về 350, Dragon về 100. Mỗi người có đúng một giao dịch −100. Dấu xác thực gỡ khỏi bài của E23, H1 vẫn giữ nguyên. |
| AT08 | Dragon đổi tên thành “DragonMath”, thử đổi lại ngay. Dùng khách mở màn quản trị. | Hiện mốc được đổi lần sau, tên xác thực vẫn giữ nguyên. Khách bị chặn và không đọc được dữ liệu quản lý. |
| AT09 | Bật chế độ lỗi ở C01, thử lại. Lọc Vinh danh theo tổ hợp không có kết quả rồi xóa lọc. Kiểm tra ở 390 px và 1.440 px. | Tải lại được, khôi phục danh sách, không mất dữ liệu. Không cuộn ngang toàn trang, thanh đáy không che nút nộp. |
| AT10 | Giảng viên tạo đề mới chỉ có một người nộp hợp lệ, bật tính Rating và công bố. | Người thi xem được điểm, Rating không đổi, có giải thích “Cần ít nhất hai bài hợp lệ để tính Rating”. |

## 8. Tiêu chí hoàn thành và đánh giá sau thử nghiệm

- Kiểm tra bốn mục chính và các màn quản lý theo quyền. Với ứng dụng thật, chuyển AT01–AT10 thành kiểm thử dùng dữ liệu cô lập, người dùng kiểm thử và đồng hồ có thể kiểm soát trong môi trường test.
- Đo tỷ lệ quay lại bằng số sinh viên có làm bài vào ngày 7–13 sau ngày đầu hoàn thành bài tập, chia cho số sinh viên đã đủ 14 ngày theo dõi. Theo dõi thêm tỷ lệ thi hai tuần liên tiếp và tỷ lệ người đọc bài vinh danh mở bộ đề đính kèm.
- Nhật ký mô phỏng chỉ cần lưu cục bộ loại sự kiện, thời điểm, ID người dùng mẫu và ID đối tượng. Không gửi dữ liệu ra ngoài. Bản demo không chứng minh nhu cầu thực tế, mức độ công bằng của hệ số Elo hay khả năng chống gian lận của hệ thống thi thật.
