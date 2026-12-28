UPDATE identity_users SET school='PTIT',faculty='Công nghệ thông tin'
 WHERE id BETWEEN '00000000-0000-4000-8000-000000000001' AND '00000000-0000-4000-8000-000000000006';
UPDATE identity_users SET legal_name='Nguyễn Minh Long',bio='Mình đang luyện ma trận và tích phân.'
 WHERE id='00000000-0000-4000-8000-000000000001';
INSERT INTO community_teams(id,name,school,subject,captain_id,set_ids)
 VALUES ('TEAM1','Đội Olympic PTIT','PTIT','ALG','00000000-0000-4000-8000-000000000005','{S1,S2}') ON CONFLICT DO NOTHING;
INSERT INTO community_members(team_id,user_id,is_public) VALUES
 ('TEAM1','00000000-0000-4000-8000-000000000005',true),
 ('TEAM1','00000000-0000-4000-8000-000000000006',true),
 ('TEAM1','00000000-0000-4000-8000-000000000001',false) ON CONFLICT DO NOTHING;
INSERT INTO community_posts(id,author_id,team_id,award_id,set_id,subject,kind,title,body,created_at) VALUES
 ('P1','00000000-0000-4000-8000-000000000005','TEAM1','H1','S1','ALG','Vinh danh','Đội Olympic PTIT giành giải Nhất','Tụi mình luyện chéo hai môn mỗi thứ Tư. Đây là bộ ba câu ma trận mà nhóm dùng để khởi động trước mỗi buổi ôn. Bạn thử câu đầu nhé!',now()-interval '1 hour'),
 ('P2','00000000-0000-4000-8000-000000000006',NULL,NULL,'S2','CAL','Kinh nghiệm','Mình ghi lại lỗi sai khi đổi biến thế nào?','Mỗi lần đổi biến, mình viết cả hai cận mới ngay bên cạnh cận cũ rồi mới tính.',now()-interval '5 hours'),
 ('P3','00000000-0000-4000-8000-000000000001',NULL,NULL,'S3','ENG','Thảo luận','Bạn nhớ giới từ đi kèm tính từ bằng cách nào?','Mình hay thử học theo cả câu. Mọi người thường tự đặt câu hay dùng thẻ nhớ?',now()-interval '1 day') ON CONFLICT DO NOTHING;
INSERT INTO community_reactions(post_id,user_id,kind) VALUES ('P1','00000000-0000-4000-8000-000000000006','like') ON CONFLICT DO NOTHING;
INSERT INTO community_comments(id,post_id,author_id,body) VALUES ('CM1','P1','00000000-0000-4000-8000-000000000006','Câu đầu dễ nhầm giữa 2 và 2³ lắm.') ON CONFLICT DO NOTHING;
INSERT INTO community_reports(id,post_id,sender_id,reason) VALUES ('RP1','P3','00000000-0000-4000-8000-000000000006','Đề nghị kiểm tra bài đăng trùng nội dung') ON CONFLICT DO NOTHING;
