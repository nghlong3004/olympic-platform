# Đề cương dữ liệu PostgreSQL

Chưa có schema, migration hoặc ERD thực thi. File này đặt ranh giới để agent thiết kế ERD. Lưu sơ đồ sau khi duyệt tại docs/database/ERD.md, migration Goose ở apps/api/db/migrations. Câu SQL và mã do sqlc sinh nằm trong adapter/out/postgres của module sở hữu.

| Miền | Các thực thể cần xem xét | Ràng buộc quan trọng |
|---|---|---|
| identity | User, Session, School, Membership, Team, TeamMember | Tên hiển thị tách khỏi tên xác thực. Quyền đại diện gắn với trường |
| learning | Subject, Topic, Question, QuestionVersion, PracticeSet, Attempt | Mỗi lần làm trỏ đến phiên bản câu hỏi cụ thể |
| competition | Contest, ContestQuestion, Registration, Submission, Answer, ResultVersion | Đăng ký và bài nộp chính thức duy nhất cho mỗi người và kỳ thi. Chụp đề khi mở |
| community | Post, Comment, Reaction, Bookmark | Một người chỉ lưu một bản ghi cho cùng bài |
| achievement | Event, Award, Claim, Evidence, Recipient, Review, TagConsent | Tách nhận giải, duyệt minh chứng và đồng ý công khai |
| gamification | Rating, RatingSnapshot, PointTransaction, TitleGrant, BadgeGrant | Rating theo người và môn. Các loại điểm có nguồn ghi nhận và sổ riêng |

## Các ca phải kiểm tra trước khi chốt ERD

1. Nộp tay cùng lúc với tự nộp. Chỉ có một biên nhận cho cùng lượt thi.
2. Đội trưởng và thành viên cùng khai một giải. Hai hồ sơ có thể tồn tại nhưng chỉ một khoản Honor cho từng cặp giải chuẩn và người nhận. Không ghép chỉ theo tên sự kiện, cần xét đơn vị, năm, môn và nội dung.
3. Thu hồi không xóa giao dịch cũ. Tạo khoản bù duy nhất liên kết tới khoản gốc. Không cấp lại cho cùng sự kiện trước khi xử lý trường hợp sửa giải.
4. Công bố lại cùng phiên bản kết quả không ghi delta Rating lần hai. Tất cả thí sinh dùng cùng snapshot. Một thí sinh hợp lệ giữ nguyên Rating.
5. Đúng cùng câu hai lần chỉ nhận thưởng lần đầu. Thưởng ngày có khóa riêng theo ngày Việt Nam. Không dùng thời gian client để ghi điểm.
6. Người từ chối gắn thẻ vẫn nhận Honor nếu là người được xác thực. Tệp minh chứng lưu riêng, chỉ tham chiếu object key có kiểm soát.

Đặc tả chi tiết cần thêm khóa ngoại, unique index, query phổ biến, hành vi khi xóa, thời hạn lưu dữ liệu và test đồng thời. Không tự tạo bảng mới chỉ vì có một màn hình mới.
