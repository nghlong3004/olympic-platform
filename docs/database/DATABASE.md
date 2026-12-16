# Đề cương dữ liệu PostgreSQL

Migration [00001_identity.sql](../../apps/api/db/migrations/00001_identity.sql) tạo schema cho xác thực và RBAC. Các thực thể nghiệp vụ còn lại bên dưới là đề xuất, chưa phải schema đã triển khai.

## Xác thực và phân quyền

- `identity_users` chỉ chứa người đã xác minh email, mật khẩu băm bcrypt, một vai trò hiện tại cho mỗi tài khoản. `identity_role_changes` lưu người thao tác, người được đổi quyền, quyền cũ/mới và thời gian; API chỉ cho admin đổi quyền người khác. Đổi vai trò, ghi lịch sử và thu hồi các phiên của người được đổi nằm trong cùng giao dịch.
- `identity_sessions` lưu mã phiên, người dùng, hạn tuyệt đối và HMAC của refresh token hiện tại. Khi làm mới, khóa dòng phiên và thay digest. Dùng lại token cũ đã ký hợp lệ sẽ thu hồi cả phiên đó. JWT truy cập chỉ hợp lệ nếu phiên còn tồn tại.
- `identity_challenges` có khóa `(email,purpose)`, không lưu OTP thô. Thao tác tiêu thụ khóa dòng, tính cả lần sai, xóa mã thành công trong cùng giao dịch với tạo tài khoản hoặc đặt lại mật khẩu. `identity_limits` giới hạn theo HMAC của IP và email. Tiến trình API dọn các dòng hết hạn mỗi 15 phút.

### Cấp quyền quản trị đầu tiên

Người quản trị DB phải kiểm tra danh tính ngoài hệ thống trước khi cấp quyền. Sau khi đăng ký, xác minh email và đối chiếu UUID, dùng `psql` trên đúng DB, thay hai giá trị mẫu. Chỉ dùng quy trình này khi chưa có admin; các thay đổi sau thực hiện qua giao diện quản trị.

```sql
BEGIN;
LOCK TABLE identity_users IN SHARE ROW EXCLUSIVE MODE;
WITH promoted AS (
  UPDATE identity_users SET role = 'admin'
  WHERE id = '<verified-uuid>' AND email = 'verified@example.test'
    AND NOT EXISTS (SELECT FROM identity_users WHERE role = 'admin')
  RETURNING id
)
DELETE FROM identity_sessions WHERE user_id IN (SELECT id FROM promoted);
SELECT id, email FROM identity_users WHERE role = 'admin';
-- Chỉ COMMIT khi đúng tài khoản; nếu không, ROLLBACK.
```

Đăng nhập lại sau khi cấp quyền. Không tạo sẵn tài khoản hoặc mật khẩu quản trị. Ghi nhận thao tác khởi tạo vào nhật ký vận hành. `goose down` của migration này xóa toàn bộ dữ liệu identity; sao lưu trước khi rollback.

## Ranh giới dữ liệu dự kiến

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
