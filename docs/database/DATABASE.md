# Đề cương dữ liệu PostgreSQL

[Các migration Goose](../../apps/api/db/migrations) là nguồn schema triển khai. 00001 tạo tài khoản và phiên. 00002–00004 thêm ôn luyện, thi, cộng đồng, giải và sổ điểm. 00005–00008 bổ sung nhật ký phân quyền, lưu minh chứng, quản lý đội và chuyển khiếu nại. 00009 bổ sung hồ sơ, 00010 thêm yêu cầu cấp quyền giảng viên và 00011 thêm liên kết Google. 00012 thêm chỉ mục GIN cho danh sách câu hỏi trong bộ đề, chỉ mục câu chờ duyệt và chỉ mục tra cứu đề thi theo câu. 00013 thêm nguồn câu hỏi tự biên soạn. Bảng miền bên dưới mô tả mô hình khái niệm.

Trước khi nâng cấp từ 00001, kiểm tra tên trùng bằng truy vấn sau. Nếu có kết quả, xử lý với chủ tài khoản trước khi chạy 00003. Ràng buộc duy nhất sẽ dừng migration để bảo vệ dữ liệu.

```sql
SELECT lower(trim(regexp_replace(normalize(display_name,NFKC),'[[:space:]]+',' ','g'))) AS alias_key, count(*)
FROM identity_users GROUP BY 1 HAVING count(*) > 1;
```

Trong `apps/api`, dùng `sqlc generate` (v1.31.1) sau khi sửa truy vấn danh bạ. Các adapter còn lại dùng pgx. Dữ liệu minh họa nằm riêng trong `db/seeds`. Xem [README](../../README.md) để khởi tạo DB thử nghiệm.

## Thư viện luyện tập

`cmd/catalog/lessons.json` chứa các bài tập tự biên soạn và đáp án ở phía máy chủ. `cmd/catalog` kiểm tra cấu trúc, gợi ý và đáp án bằng quy tắc miền trước khi nhập theo giao dịch. Mã bộ đề bắt đầu bằng `catalog-v1-`. Mã câu hỏi ghép mã bộ đề và vị trí cố định. Khi thay đổi nội dung đã phát hành, dùng mã phiên bản mới để bảo toàn lịch sử luyện tập.

Câu do người dùng tạo luôn có tác giả. Chỉ câu có cờ `editorial`, mã hợp lệ, trạng thái đã duyệt và không gắn người duyệt mới được để trống tác giả. Không dùng tài khoản hệ thống để đứng tên nội dung này. Migration xuống 00012 sẽ dừng nếu vẫn còn câu tự biên soạn, tránh làm mất lịch sử và liên kết tới bộ đề.

## Xác thực và phân quyền

- `identity_users` chỉ chứa người đã xác minh email, mật khẩu băm bcrypt, một vai trò hiện tại cho mỗi tài khoản. `identity_role_changes` lưu người thao tác, người được đổi quyền, quyền cũ/mới và thời gian; API chỉ cho admin đổi quyền người khác. Đổi vai trò, ghi lịch sử và thu hồi các phiên của người được đổi nằm trong cùng giao dịch.
- `identity_users.google_subject` là duy nhất khi có giá trị. Tài khoản tạo qua Google nhận mật khẩu ngẫu nhiên được băm và bỏ bản gốc. Bảng `identity_google_challenges` chỉ lưu HMAC của mã trình duyệt và nonce kèm hạn 10 phút.
- `identity_lecturer_requests` lưu đề nghị, trường, người xét và phản hồi. Chỉ tài khoản sinh viên được gửi. Duyệt đề nghị, cấp quyền, cập nhật trường, ghi nhật ký, gửi thông báo và thu hồi phiên nằm trong một giao dịch. Thay đổi vai trò trực tiếp trong danh bạ cũng kết thúc yêu cầu đang chờ.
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
5. `practice_daily` có một câu cho mỗi ngày theo giờ Việt Nam. Khi có nhiều người mở cùng lúc, giao dịch đầu tiên ghi câu hỏi, các giao dịch khác đọc lại cùng lựa chọn. `practice_completed` có khóa theo ngày và người học. Đúng cùng câu hai lần chỉ nhận thưởng lần đầu. Thưởng ngày có khóa riêng theo ngày Việt Nam. Không dùng thời gian client để ghi điểm.
6. Người từ chối gắn thẻ vẫn nhận Honor nếu là người được xác thực. Tệp minh chứng lưu riêng, chỉ tham chiếu object key có kiểm soát.

Đặc tả chi tiết cần thêm khóa ngoại, unique index, query phổ biến, hành vi khi xóa, thời hạn lưu dữ liệu và test đồng thời. Không tự tạo bảng mới chỉ vì có một màn hình mới.
