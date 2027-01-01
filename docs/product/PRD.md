# Olympic Platform requirements and 22-screen specification

[Overview](../../README.md) · [Design](../design/DESIGN_SYSTEM.md) · [Screen index](#4-screen-specifications) · [Acceptance](#7-acceptance-tests) · [Traceability](TRACEABILITY.md)

**Handoff 1.2** builds on PRD 1.1 dated 16/12/2026. Read with the [architecture](../architecture/ARCHITECTURE.md) and [API](../api/API.md). A01–F04 identify screens. Hash routes, account selection, time skipping and local state describe the [prototype](../design/prototype.html). The application uses TanStack Router, server-managed sessions, server time and PostgreSQL. Each linked requirement governs its accompanying details. Prototype-only instructions apply solely to the demo.

## Policy decision

**Open decision.** The original specified two values for inter-school third place. This edition provisionally uses 100 Honor in section 5.2 and AT06–07. The [implementation](../../apps/api/internal/modules/honors/domain/rules.go#L50) already uses 100 and its [test](../../apps/api/internal/modules/honors/domain/rules_test.go#L45) expects 100. Product confirmation remains outstanding. Implementation does not constitute policy approval.

## 1. Goals and scope

Students need reasons to return outside Olympic season. They can solve a short daily challenge on Home, take the same weekly paper during its window, compare ranks and retry mistakes. Award winners and teams can share achievements with the sets they used.

**Three complete journeys**

1. Read a team post → open its set → solve a problem → review the solution → equip the newly unlocked title.
2. Register for a weekly contest → take a timed exam → submit → view published results → compare subject Rating.
3. Claim an award → review evidence → credit Honor → confirm member tags → share to the feed.

| Area | Responsibilities |
|---|---|
| Accounts and organizations | Profiles, schools, faculties, teams, permissions |
| Practice | Linear Algebra, Calculus, English, question bank, mock exams, mistake notebook |
| Contests | Paper creation, registration, attempts, grading and publication |
| Community | Posts, comments, congratulations, bookmarks and set sharing |
| Achievements | Individual and team awards, evidence, verification and revocation |
| Points and rewards | Rating, ranks, Honor, XP, levels, titles, badges and avatar frames |

**After MVP** — live matchmaking, inter-school leagues, item store, private messaging, programming and AI contests and code execution. The demo works without concurrent participants.

**Fixture conventions** — names, events, results and times are simulated. Scoring parameters, input limits, colors and clock behavior are prototype proposals adjustable after trials.

## 2. Navigation and access

<a id="req-nav-01"></a>**[NAV-01](TRACEABILITY.md#nav-01)** Navigation SHALL expose exactly **Trang chủ**, **Ôn luyện**, **Cuộc thi** and **Vinh danh**. The demo logo leads home. Put bell and avatar on the right. The avatar menu opens Hồ sơ, Bộ sưu tập, Lịch sử điểm, Quản lý (if authorized) and Đăng xuất. Guests see Đăng nhập.

| Sample role | Main permissions | Demo destination |
|---|---|---|
| Guest | Read public posts, preview sets, schedules, public profiles and rankings | `#/home` |
| Students Dragon, An, Vy, Bình or Khôi | Practice, compete, post, claim awards and manage own profile | `#/home` |
| Team leader An | Student rights plus TEAM1 shared posts | `#/teams/TEAM1` |
| Lecturer cô Mai, PTIT | Manage assigned questions, contests and grading | `#/manage/contests` |
| School representative thầy Dũng, PTIT | Review PTIT claims and evidence in scope | `#/manage/claims` |
| Administrator | Cross-school review, roles, moderation, appeals and revocations | `#/manage/admin` |

<a id="req-nav-02"></a>**[NAV-02](TRACEABILITY.md#nav-02)** The demo SHALL use sample accounts without real passwords. Private actions open account selection, remember the path and return after login without automatically submitting or posting. Keep role switching inside “Mô phỏng” off the main navigation. Preserve shared data and change only the actor. Block switching during an active exam in the room and allow exit after saving.

<a id="req-nav-03"></a>**[NAV-03](TRACEABILITY.md#nav-03)** Direct routes SHALL enforce the role table even on hash entry. Show “Bạn không có quyền xem nội dung này” with a Home action on denial and “Nội dung không còn tồn tại” for missing IDs. Only administrators may view hidden posts for moderation. The demo shares browser data across roles and only simulates UI authorization and hidden answers. In production the server controls permissions, time, answers, evidence and point transactions. Exclude simulation tools from production.

## 3. Design and reusable components

### 3.1 Layout

<a id="req-ux-01"></a>**[UX-01](TRACEABILITY.md#ux-01)** The prototype SHALL follow these responsive rules. For production dimensions and type see the [design system](../design/DESIGN_SYSTEM.md).

- Academic styling prioritizes problems, names and results. Use a light background, navy text and indigo primary buttons. Avoid large banners, decorative metrics and deeply nested cards.
- Desktop from 1,024 px uses a 68 px top bar, maximum 1,180 px content width and minimum 24 px margins. Home uses 2:1 main and sidebar columns with a 24 px gap. Reading width is at most 760 px. Exams use full width.
- At 768–1,023 px move the sidebar below. Below 768 px use one column, 16 px margins and four bottom tabs. Hide bottom navigation in exams and retain clock and question controls. Scroll wide tables inside their frames without horizontal page scrolling.
- Background `#F6F8FC`, surface `#FFFFFF`, text `#14213D`, secondary text `#526079`, border `#DDE3EE`, primary `#4338CA`, success `#087451`, warning `#92400E`, error `#B42318`. Use 12 px corners, spacing in multiples of four, a Vietnamese-capable system font, 16 px body, 28 px page titles and tabular numerals.
- Pair icons with labels. Use initials for missing avatars and Unicode or MathML math. Require no remote images, fonts or libraries. Provide touch targets of at least 44 px, visible focus and text states. Trap dialog focus, close on Esc and restore focus to the opener.

### 3.2 Interactions

<a id="req-ux-02"></a>**[UX-02](TRACEABILITY.md#ux-02)** Shared controls SHALL exhibit the behaviors below.

| Component | Required behavior |
|---|---|
| User card | Photo or name opens profile. Show one equipped title and always pair rank color with its name |
| Filters | Keep subject, school, year and tab in the query after the demo hash. Back restores filters and scroll. Offer “Xóa bộ lọc” for empty results |
| Forms | Label required fields, show errors below fields, focus the first error, retain input on failure and disable submission while pending |
| Notices | Show dismissible success messages and update important actions in place. Offer “Thử lại” on load failure |
| Confirmation | Explain consequences before submission, registration cancellation, publication, revocation and data reset |
| Demo states | Mô phỏng offers Bình thường, Đang tải, Trống and Lỗi for lists. Empty mode preserves data |
| Content | Render input as text. Never execute user HTML or JavaScript. Use only fictitious data and evidence in the demo |

## 4. Screen specifications

| Area | Screens and sample deep links |
|---|---|
| Community | A01 `#/home`, A02 `#/posts/P1`, A03 `#/posts/new` |
| Practice | B01 `#/practice`, B02 `#/sets/S1`, B03 `#/practice/run/daily` |
| Contests | C01 `#/contests`, C02 `#/contests/C1`, C03 `#/exam/C1`, C04 `#/results/C2` |
| Honors | D01 `#/honors`, D02 `#/honors/H1`, D03 `#/teams/TEAM1`, D04 `#/claims`, D05 `#/honors/ranking` |
| Personal | E01 `#/users/U1`, E02 `#/collection`, E03 `#/notifications` and `#/points` |
| Management | F01 `#/manage/contests`, F02 `#/manage/contests/C2/grade`, F03 `#/manage/claims`, F04 `#/manage/admin` |

Prioritize static paths such as `#/posts/new` over `#/posts/:id`. Redirect ineligible exam entrants to details with a reason. Each ID represents a main screen or distinct mode. Parameters such as `:id` come from section 6. Demo tabs, filters and dialogs share one HTML file.

### A. Home and community

#### A01 — Feed `#/home`

<a id="req-a01"></a>**[A01](TRACEABILITY.md#a01)** The main column SHALL start with “Thử thách hôm nay”, subject, Q1 title, reward and “Giải ngay”. Follow with “Chia sẻ kinh nghiệm”, Mới nhất, Vinh danh and Đã lưu tabs and P1–P3 newest first.

- The sidebar shows selected subject, Rating, XP toward the next level, upcoming contest and subject top three. Replace personal figures with a sign-in invitation for guests. On phones put the upcoming contest immediately below the challenge.
- “Giải ngay” opens daily B03 and becomes “Xem lời giải” on completion. Team name opens D03 and set opens B02. Toggle Chúc mừng and Lưu once per account. Bình luận opens A02 focused on input. Empty Đã lưu shows “Bạn chưa lưu bài nào” and a return to Mới nhất.

#### A02 — Post and comments `#/posts/:id`

<a id="req-a02"></a>**[A02](TRACEABILITY.md#a02)** Posts SHALL show author, school, time, title worn, headline, full text, any verified award, consenting tagged members, attached set and comments. “Chia sẻ” copies the hash link or selects it in a field if blocked. Accept 1–500 trimmed characters per comment. Allow deleting own comments and reporting others' content with a reason. Remove revoked verification marks everywhere.

#### A03 — Compose `#/posts/new`

<a id="req-a03"></a>**[A03](TRACEABILITY.md#a03)** Authors SHALL choose “Kinh nghiệm”, “Thảo luận” or “Vinh danh”, enter a 5–120 character title and 10–3,000 character body, select a subject and optionally one set. Honors posts require a verified personal or led-team award. Without one, preserve the draft and link to D04. Preview → Đăng bài → A02. Show new posts on A01 and the author profile. Allow one shared post per team award and open any existing post.

### B. Practice

#### B01 — Library `#/practice`

<a id="req-b01"></a>**[B01](TRACEABILITY.md#b01)** The library SHALL offer three subject tabs, name search, topic filtering and “Tất cả / Đã lưu / Câu sai”. Show set name, question count, correct count, mock duration and “Xem bộ đề”. Count distinct question IDs. “Sổ câu sai” uses each question's latest graded attempt, allows retries and removes corrected questions. Empty text is “Bạn đã xử lý hết câu sai”.

#### B02 — Set details `#/sets/:id`

<a id="req-b02"></a>**[B02](TRACEABILITY.md#b02)** Set details SHALL show subject, source, topic, goal, count, duration and question states. “Luyện từng câu” opens untimed B03. “Thi thử” opens independently timed C03 with solutions only after submission and no Rating change. “Lưu bộ đề” adds to B01. Provide a return link for post referrals.

#### B03 — Practice attempt `#/practice/run/:id`

<a id="req-b03"></a>**[B03](TRACEABILITY.md#b03)** Practice SHALL accept a set ID, `daily` or `mistakes`. Evaluate per-question XP on each correct Kiểm tra and daily bonus only in `daily`. Show progress, question, response, “Kiểm tra”, “Xem gợi ý” and “Câu tiếp”. Provide single-choice selection, numeric input or essay composition with a reference solution for unscored self-review. Explain mistakes, allow retries and record them in the notebook. Show solutions, XP gained and new rewards on success. Complete the daily challenge on a correct answer. Allow review without repeat XP. End with auto-gradable and correct counts and a retry-mistakes action.

### C. Contests

#### C01 — Schedule `#/contests`

<a id="req-c01"></a>**[C01](TRACEABILITY.md#c01)** The schedule SHALL filter by subject, organizer level, status and “Đã đăng ký”. Show name, organizer, opening and closing, attempt duration, registration count, “Có tính Rating” or “Không xếp hạng” and a details action. Derive status from the simulation clock and viewer's own submissions.

#### C02 — Contest details `#/contests/:id`

<a id="req-c02"></a>**[C02](TRACEABILITY.md#c02)** Details SHALL show rules, subject, eligibility, registration deadline, question counts by type, total points, ranking method and manual grading needs without revealing the paper. Select the primary action as follows.

| Condition | Action or message |
|---|---|
| Eligible during registration | “Đăng ký” → confirm rules → add one registration, allow cancellation before deadline |
| Registered before opening | “Đã đăng ký” and countdown |
| Wrong school or missed registration | Explain and allow return to list |
| Open and registered | “Vào thi” → confirm actual time remaining → C03 |
| Unexpired draft | “Tiếp tục làm bài” with remaining time and no reset |
| Submitted before publication | “Xem biên nhận” → C04, no second attempt |
| Closed without entry or submission | “Đã hết giờ”, no zero for absentees |
| Published | “Xem kết quả” → C04, absentees see only public results |

#### C03 — Exam room `#/exam/:id`

<a id="req-c03"></a>**[C03](TRACEABILITY.md#c03)** The fixed bar SHALL show paper name, progress, “Đã lưu” state and clock. Show one question on the left, maximum points, response and Trước, Sau, Đánh dấu. On the right show numbered unanswered, answered, current and flagged states plus “Nộp bài”. Use a drawer for the mobile grid.

- Accept one choice, a finite number with comma or period decimal separator or up to 5,000 essay characters. Retain answers across navigation and reload. Withhold hints, correct answers and scores during exams.
- <a id="req-ex-01"></a>**[EX-01](TRACEABILITY.md#ex-01)** The server SHALL use the earlier of start plus duration and closing as deadline. Warn at 60 seconds. Submission confirmation counts blanks and flags and permits edits. Auto-submit exactly once on expiry even after reload. Continue to C04.
- <a id="req-ex-02"></a>**[EX-02](TRACEABILITY.md#ex-02)** Each mock SHALL have a distinct attempt ID. Use `#/exam/mock-S1` with replaceable set ID S1 and `#/results/mock-S1` for the latest attempt. Auto-grade objective questions only and exclude reference essays from the denominator.

#### C04 — Receipt, results and review `#/results/:id`

<a id="req-c04"></a>**[C04](TRACEABILITY.md#c04)** Before publication results SHALL show only submission ID, time, answered count and “Đã nhận bài” or “Chờ chấm tự luận”. After publication show score out of total, tied rank, Rating before and after, reason, standings and own question details including response, correct answer, solution and lecturer comments. “Luyện lại câu sai” opens B03. “Gửi khiếu nại” takes question and reason, with feedback via E03. Mocks return immediate results without rank or appeals.

### D. Honors and verification

#### D01 — Honors `#/honors`

<a id="req-d01"></a>**[D01](TRACEABILITY.md#d01)** Honors SHALL offer “Thành tích”, “Đội tuyển” and “Bảng xếp hạng”. Default to verified awards newest first with school, subject, year and individual/team filters. Cards show award, person or team, contest, year, school and D02 link. Hide certificate images. “Khai báo thành tích” and “Hồ sơ đã gửi” open D04. Đội tuyển opens D03.

#### D02 — Award details `#/honors/:id`

<a id="req-d02"></a>**[D02](TRACEABILITY.md#d02)** Details SHALL show award name, level, organizer, time, owner, consenting public members and related posts. Authorized individuals can “Chia sẻ thành tích”. Verified members awaiting response can select “Hiện trên hồ sơ” or “Từ chối gắn thẻ”. Declining hides only that person's public link. Hide actions from guests. Remove revoked awards from lists and show “Thành tích đã bị thu hồi” on old links.

#### D03 — Team `#/teams/:id`

<a id="req-d03"></a>**[D03](TRACEABILITY.md#d03)** Teams SHALL display name, school, subject, leader, consenting public members, awards and shared sets. Leaders can claim team awards and open or create the shared post. Members link to public profiles. Demo teams already exist and recruitment is outside demo scope.

#### D04 — Claims and tracking `#/claims`

<a id="req-d04"></a>**[D04](TRACEABILITY.md#d04)** “Khai báo” SHALL support personal claims or teams led by the claimant. Enter contest, year, organizer, level, subject, discipline, prize, recipient or team and members matching results. Select team recipients only from the roster and require at least one member.

- Choose “Dùng minh chứng mẫu”, fictitious PDF/JPG/PNG up to 5 MB or HTTPS link. The demo stores only filename and size, previews simulated content and never uploads files. Treat links as text without automatic fetching.
- Review → Gửi xét duyệt → “Đã gửi” with Chờ duyệt, Đã xác thực, Từ chối and Thu hồi. Direct duplicates to the existing claim. Rejections show reasons and “Sửa và gửi lại” under the same ID with history.
- If a student claims before the leader, allow confirmation requests for their own share from “Đã gửi”. Reviewers match award ID and add to the common record. Members gain no shared posting rights.

#### D05 — Rankings `#/honors/ranking`

<a id="req-d05"></a>**[D05](TRACEABILITY.md#d05)** Rankings SHALL offer subject-specific Rating and aggregate Honor or XP, globally or by school. Show position, name with title, school, points and latest movement. Pin the viewer in scope and show distance to the person above. Show “Bạn đang dẫn đầu” for first place. Names link to E01. Never invent percentages or population counts for small fixtures.

### E. Profiles and personalization

#### E01 — Profile `#/users/:id`

<a id="req-e01"></a>**[E01](TRACEABILITY.md#e01)** Profiles SHALL show cover, framed avatar, display name, one equipped title, school, faculty, biography and up to five badges. The skill card includes subject selector, rank, Rating, Honor, level and XP bar. Thành tích, Bài viết and Lịch sử thi display only public data. Owners also see “Sửa hồ sơ”, “Bộ sưu tập” and “Lịch sử điểm”.

The editor offers sample images, biography up to 160 characters, representative subject and a unique normalized display name of 3–30 characters. Allow at most one saved rename in 30 days. Show next eligible date while locked and permit other edits. Keep verified name read-only and private. Color the name by representative subject rank regardless of viewer filters.

#### E02 — Collection `#/collection`

<a id="req-e02"></a>**[E02](TRACEABILITY.md#e02)** Danh hiệu, Huy hiệu and Khung ảnh tabs SHALL show item image or symbol, name, rarity, conditions, progress and locked/owned/equipped state. Preview selections on the profile card. Save or cancel. Limit to one title, one frame and five badges. On the sixth show “Bỏ một huy hiệu trước khi chọn thêm”. Unequip lost titles automatically and preserve grant and loss history.

#### E03 — Notifications and point history `#/notifications`, `#/points`

<a id="req-e03"></a>**[E03](TRACEABILITY.md#e03)** The bell SHALL list tag requests, exam results, title changes, award reviews and appeals. Opening a row marks it read and leads to its record. The owner-only ledger filters Rating, Honor and XP. Show timestamp, source, previous value, signed change and new value. Empty text is “Hoạt động đầu tiên của bạn sẽ xuất hiện ở đây”.

### F. Management

Share a role-filtered sidebar, replaced with a selector on mobile. Show only tools appropriate to the role.

#### F01 — Papers and contests `#/manage/contests`

<a id="req-f01"></a>**[F01](TRACEABILITY.md#f01)** The contest table SHALL show name, subject, status, registrations, grading backlog and applicable actions. “Ngân hàng câu hỏi” offers search, filtering, creation and preview. Students open the same form from B01 via “Đóng góp câu hỏi”. Submissions appear only in the lecturer queue before approval. Approve into the bank or reject with a reason and notify the contributor.

- Require subject, topic, prompt and solution. Multiple choice needs 2–6 distinct options and one correct answer. Numeric questions require an answer and nonnegative tolerance. Essays require grading guidance. Copy questions in opened contests instead of editing them directly.
- <a id="req-ex-03"></a>**[EX-03](TRACEABILITY.md#ex-03)** “Tạo kỳ thi” SHALL offer three steps. (1) Name, subject, eligibility, registration deadline, opening, closing, minutes and Rating toggle. (2) Select distinct same-subject questions, assign positive points and review the total. (3) Preview, save draft or open registration. Registration ends by opening, duration fits the window and at least one question is required. List in C01 when registration opens.

#### F02 — Grade and publish `#/manage/contests/:id/grade`

<a id="req-f02"></a>**[F02](TRACEABILITY.md#f02)** Graders SHALL filter by status and see submission ID, automated responses, essays and rubric. Enter 0 through maximum points with mandatory deduction comments, save and advance. Select official winners and prizes before publication where applicable. Allow publication only after closing and full grading. Confirm affected count. Record results, update eligible Rating, create any official awards and notify. Disable the button after success.

#### F03 — Award review `#/manage/claims`

<a id="req-f03"></a>**[F03](TRACEABILITY.md#f03)** Reviewers SHALL see submitter, school, contest, prize, submission date and status. Open a row to compare claims with sample evidence, duplicates and projected Honor per member. Approve only documented recipients. Give reasons for approval or rejection and display reviewer and time. Require administration rights, reason and confirmation for revocation. Prevent manual Honor entry.

#### F04 — Administration `#/manage/admin`

<a id="req-f04"></a>**[F04](TRACEABILITY.md#f04)** Administration SHALL offer Người dùng, Báo cáo and Khiếu nại. Search by name or school, confirm role changes and protect the sole administrator. Reports open the original post for retention or hiding with a reason. Appeals show question, answer, comment and submitter. Administrators respond or refer to a lecturer. Demo appeals never automatically change published scores. Log actor, reason and time for every action.

## 5. Business and simulation rules

### 5.1 State and clock

<a id="req-sim-01"></a>**[SIM-01](TRACEABILITY.md#sim-01)** The demo SHALL use `location.hash` and `hashchange`. Initialize once from JSON. Persist changes in localStorage under `olymphub.demo.v1` or clearly announce a fallback to session memory. Key drafts by user and paper. Share state across screens. The [prototype implementation](TRACEABILITY.md#simulation-and-evaluation) uses a different key and stores UI preferences separately.

- “Mô phỏng” switches accounts, jumps to C1 opening or closing, advances one minute and resets data. Start at the fixed JSON time. During attempts keep time running outside the room and across reloads. Store real start time and simulated offset. Freeze simulated time without active attempts. Select a newly created contest before jumping to its opening or closing. Recalculate deadlines on reentry or reload. Allow backward travel only through full reset.
- Display Vietnam dates and times as DD/MM/YYYY and HH:mm. Include opening and exclude closing. Register before deadline. Permit one official submission per student and contest and independent repeatable mocks.
- “Mô phỏng” includes “Tua đến hạn nộp” (labeled “Tới hạn nộp”) during exams and “Đóng đăng ký” during registration. Inject three simulated C1 opponents at closing only with default fixtures. Prefer an actual demo submission made while playing that opponent. Keep one result per person and hide opponents' scores before publication.

### 5.2 Scoring and rankings

<a id="req-sc-01"></a>**[SC-01](TRACEABILITY.md#sc-01)** Grading SHALL use the following score and rank rules.

| Rule | Application |
|---|---|
| Score | Match choice code. Accept numeric answers when absolute difference is at most the tolerance. Blanks score zero. Essays await a lecturer. Sum question scores |
| Contest rank | Descending total, equal scores share rank (1, 2, 2, 4). Never break ties by speed. Exclude absentees |
| Rating | Start at 1,200 per subject. Change only after publication of a rated contest with at least two valid submissions. Use the same pre-contest Rating snapshot for everyone. The API and prototype currently read balances at publication. See the [timing discrepancy](TRACEABILITY.md#overlapping-contests) |
| Subject rank | Bronze below 1,000, Silver 1,000–1,199, Gold 1,200–1,399, Platinum 1,400–1,599, Diamond 1,600–1,899, Master 1,900–2,199, Grandmaster 2,200–2,499, Legend from 2,500 |
| XP | First correct practice answer per question earns 10 XP. Daily completion adds 20 XP once per day. Approved contribution earns 30 XP once. Start at level 1 and advance every 100 XP |
| Honor | Based on verified contest level and prize. Every member on official results receives full credit. Never convert Honor or XP to Rating |

<a id="req-sc-02"></a>**[SC-02](TRACEABILITY.md#sc-02)** For multiplayer Rating the system SHALL compare each contestant i with every other contestant j using the following formula and the pre-contest inputs specified in [SC-01](#req-sc-01). JavaScript exponentiation uses `**`.

```text
Eij = 1 / (1 + 10 ** ((Rj - Ri) / 400))
Sij = 1 if i outscores j, 0.5 for a tie, 0 otherwise
delta_i = round(80 × sum(Sij - Eij) / (N - 1))
Rating_mới = Ri + delta_i
```

**Trial Honor table** — localized level and prize keys are retained. Inter-school third place remains [provisional](#policy-decision).

| Level | Nhất | Nhì | Ba | Khuyến khích |
|---|---:|---:|---:|---:|
| Khoa | 50 | 35 | 20 | 10 |
| Trường | 100 | 75 | 50 | 25 |
| Liên trường | 200 | 150 | 100 | 50 |
| Toàn quốc | 500 | 350 | 250 | 100 |
| Quốc tế | 1,000 | 750 | 500 | 250 |

### 5.3 Deduplication and items

<a id="req-sc-03"></a>**[SC-03](TRACEABILITY.md#sc-03)** Each change SHALL have a unique key. Use contest + person + subject for Rating, person + question or person + day + reward type for XP and normalized contest + year + subject + discipline + recipient for Honor. Resolve duplicate claims to one event independently of submission ID. Revoke the old credit before correcting prize level. The [duplicate-claim review](TRACEABILITY.md#duplicate-claim-keys) records how each implementation differs from this rule and DB-03.

Record source ID, account owner, point type, subject if applicable, before value, change, after value, time and actor. On revocation create exactly one compensating entry and retain history. Refresh feed, profile and rankings immediately in the same transaction.

<a id="req-sc-04"></a>**[SC-04](TRACEABILITY.md#sc-04)** The collection SHALL provide “Khởi đầu” by default, unlock “Học giả” at level 11 and award “Toàn điểm” for a perfect rated contest. Keep “Giải Nhất” only while at least one verified first prize remains.

“Bậc thầy ma trận” is permanent after solving 100 distinct matrix questions correctly. “Vua Giải tích” belongs to the highest Calculus Rating among rated participants in that subject. On ties retain the incumbent if still leading, otherwise prefer the earliest achiever when unowned. Record transfers and notify both owners. Demo data shows three rarity levels. Seasonal and secret variants are deferred.

## 6. Shared initial data

<a id="req-data-01"></a>**[DATA-01](TRACEABILITY.md#data-01)** The production bundle SHALL exclude demo answers and evidence. The JSON below is for development and testing only. `rating` uses subject codes. Opening `honor` and `xp` balances include history, so never add existing awards again. `matrixSolved` counts earlier solutions excluding Q1. Choices store answer codes, numbers store values and essays use rubrics. Initialize absent arrays such as drafts, new transactions and bookmarks empty. Assign new IDs to generated records.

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

**Reading the fixtures** — all sample users have prior exam history. Missing titles or badges mean unequipped. Use initials for default avatars. Simulated opponents have totals only. Show “Bài mô phỏng chỉ có điểm tổng” for missing responses and never infer individual answers. Exclude management accounts from rankings. Offline HTML share links work only on a machine running the same demo.

## 7. Acceptance tests

Reset data before each row unless explicitly continuing. Preserve state across role changes within a row. Each ID links to its evidence and associated requirements.

| ID | Steps | Expected result |
|---|---|---|
| <a id="req-at01"></a>[AT01](TRACEABILITY.md#at01) | Dragon opens P1 → S1 → Q1, selects C and retries Q1 via the daily challenge. | First +10 XP, 99 + 1 matrix questions, “Bậc thầy ma trận” unlocked. Then only +20 daily XP. Total 1,010 XP, level 11, 10/100 progress, Học giả frame unlocked. Repeats add nothing. |
| <a id="req-at02"></a>[AT02](TRACEABILITY.md#at02) | Continue AT01. Equip title, frame and five badges. Try a sixth. Save and comment on P1. | Enforce limits. Comment shows name, frame and exactly one title. Profile settings survive reload. |
| <a id="req-at03"></a>[AT03](TRACEABILITY.md#at03) | Dragon registers for C1, jumps to opening, enters D, 6 and `2,5` in order, submits and jumps to closing. Switch to cô Mai, publish and return to Dragon. | Receipt only before publication. Then 10/10, rank 1/4, Algebra Rating 1,200 → 1,240, Toàn điểm unlocked. An 1,213, Vy 1,187, Bình 1,160. Other subjects unchanged. |
| <a id="req-at04"></a>[AT04](TRACEABILITY.md#at04) | After reset, register Dragon for C1 before the deadline. In “Mô phỏng” select C1 and “Mở đề”. Enter C1, answer only Q8, reload and check the saved answer. Repeat “+1 phút” (the “Cộng 1 phút” step) until expiry. Reopen C1. | Answer retained. One automatic submission with two blanks scoring zero. Reentry creates no new attempt. |
| <a id="req-at05"></a>[AT05](TRACEABILITY.md#at05) | Cô Mai opens C2, tries publishing before grading, enters 5/5 for Q11 and publishes. | First attempt blocked. Then Dragon sees 10/10, feedback and solution. Calculus Rating remains 1,460 because C2 is unrated. |
| <a id="req-at06"></a>[AT06](TRACEABILITY.md#at06) | PTIT representative approves K1. An posts for the team. Dragon accepts and Vy declines tagging. Try claiming again. Open the post as a guest and inspect profile links and evidence visibility. | An and Vy each have 450 Honor, Dragon 200. The shared post links to Dragon’s profile and has no link to Vy’s profile. No duplicate credit. Guests cannot see evidence. |
| <a id="req-at07"></a>[AT07](TRACEABILITY.md#at07) | Continue AT06. Administrator revokes E23 with a reason. | An and Vy return to 350, Dragon to 100. Exactly one −100 entry each. Remove verification from the E23 post while preserving H1. |
| <a id="req-at08"></a>[AT08](TRACEABILITY.md#at08) | Dragon renames to “DragonMath” and immediately retries. Open administration as guest. | Show next eligible date. Verified name unchanged. Guest blocked without management data access. |
| <a id="req-at09"></a>[AT09](TRACEABILITY.md#at09) | Repeat from reset at 390 px and 1,440 px. On C01 simulate “Lỗi” and retry. In D01 → Thành tích filter to Tiếng Anh and clear the empty result. Register Dragon for C1 and select C1 → “Mở đề” in “Mô phỏng”. Enter C03 and inspect “Nộp bài” during the active attempt. | Reload succeeds and list returns without data loss. No page-wide horizontal scrolling or bottom bar obscuring submit. |
| <a id="req-at10"></a>[AT10](TRACEABILITY.md#at10) | As cô Mai create a rated Calculus contest with Q11 worth 5 points and future deadlines. Open registration to PTIT. Switch to Dragon, record the current Calculus Rating and register before the deadline. Leave all other learners unregistered. Select the new contest in “Mô phỏng”, choose “Mở đề”, enter as Dragon and submit an essay. Select that contest and “Đóng đề”. As cô Mai grade the sole submission, save and publish. Return to Dragon, open results and compare the profile Rating against its initial value. | The score is visible and Rating remains unchanged. Results explain the decision with “Cần ít nhất hai bài hợp lệ để tính Rating”. |

## 8. Completion and post-trial evaluation

<a id="req-ver-01"></a>**[VER-01](TRACEABILITY.md#ver-01)** Verification SHALL check four main destinations and management screens by role. Adapt AT01–AT10 for the application with isolated data, test users and a controllable clock in the test environment.

<a id="req-met-01"></a>**[MET-01](TRACEABILITY.md#met-01)** The evaluation SHALL measure return rate as students attempting exercises on days 7–13 after first exercise completion divided by students with 14 days of follow-up. Also track participation in two consecutive contest weeks and the fraction of honors post readers opening the attached set.

<a id="req-sim-02"></a>**[SIM-02](TRACEABILITY.md#sim-02)** Demo logs SHALL keep only event type, timestamp, sample user ID and object ID locally without external transmission. No dedicated trial metric calculation or event log has been identified. Runtime network isolation remains [unverified](TRACEABILITY.md#simulation-and-evaluation). The demo cannot establish real demand, Elo fairness or production anti-cheating capability.
