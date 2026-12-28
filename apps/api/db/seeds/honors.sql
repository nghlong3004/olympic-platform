-- Development fixtures only. Opening balances include historical activity.
INSERT INTO honors_awards(id,owner_id,school,event_key,event,organizer,category,year,subject,level,prize,team_id)
 SELECT 'H1',captain_id,school,'["olympic đại số","ptit","ALG","đồng đội",2025]','Olympic Đại số','PTIT','Đồng đội',2025,subject,'Trường','Nhất',id FROM community_teams WHERE id='TEAM1' ON CONFLICT DO NOTHING;
INSERT INTO honors_points(user_id,actor,metric,source,source_key,before_score,delta)
 SELECT user_id,user_id,'Honor','Olympic Đại số','award:H1',0,100 FROM community_members WHERE team_id='TEAM1' ON CONFLICT DO NOTHING;
INSERT INTO honors_recipients(award_id,user_id,event_key,transaction_id,consent)
 SELECT a.id,p.user_id,a.event_key,p.id,CASE WHEN m.is_public THEN 'accepted' ELSE 'declined' END
 FROM honors_awards a JOIN honors_points p ON p.source_key='award:H1' JOIN community_members m ON m.user_id=p.user_id AND m.team_id=a.team_id WHERE a.id='H1' ON CONFLICT DO NOTHING;
INSERT INTO honors_points(user_id,actor,metric,source,source_key,before_score,delta)
 SELECT user_id,user_id,'Honor','Lịch sử trước mùa thi','opening',100,250 FROM community_members WHERE team_id='TEAM1' AND is_public ON CONFLICT DO NOTHING;
INSERT INTO honors_points(user_id,actor,metric,source,source_key,before_score,delta,matrix,created_at)
 SELECT id,id,'XP','Ôn tập ma trận','question:fixture-'||i,(i-1)*10,CASE WHEN i=99 THEN 0 ELSE 10 END,true,now()-(100-i)*interval '1 day'
 FROM identity_users CROSS JOIN generate_series(1,99) i WHERE id='00000000-0000-4000-8000-000000000001' ORDER BY i ON CONFLICT DO NOTHING;
INSERT INTO honors_claims(id,author,school,event_key,event,organizer,category,year,subject,level,prize,recipient,team_id,members,status,award_id)
 SELECT 'C-H1',a.owner_id,a.school,a.event_key,a.event,a.organizer,a.category,a.year,a.subject,a.level,a.prize,t.name,t.id,ARRAY(SELECT user_id FROM community_members WHERE team_id=t.id),'verified',a.id FROM honors_awards a JOIN community_teams t ON t.id=a.team_id WHERE a.id='H1' ON CONFLICT DO NOTHING;
INSERT INTO honors_claims(id,author,school,event_key,event,organizer,category,year,subject,level,prize,recipient,team_id,members)
 SELECT 'K1',captain_id,school,'["olympic sinh viên","hust","ALG","đồng đội",2026]','Olympic sinh viên','HUST','Đồng đội',2026,subject,'Liên trường','Ba',name,id,ARRAY(SELECT user_id FROM community_members WHERE team_id=t.id) FROM community_teams t WHERE id='TEAM1' ON CONFLICT DO NOTHING;
INSERT INTO honors_evidence VALUES('K1','https://example.org/olympic/K1') ON CONFLICT DO NOTHING;
