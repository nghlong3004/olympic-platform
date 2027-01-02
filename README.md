# Olympic Platform

A student Olympic practice and competition platform. Web and API support accounts and authorization, community, teams, practice, mock and official exams, grading, appeals, award review and rankings. The [prototype](docs/design/prototype.html) is a separate reference.

[Documentation](#documentation) · [Requirements](docs/product/PRD.md) · [Traceability and verification](docs/product/TRACEABILITY.md)

## Local Docker setup

Use Docker Compose v2.24.4 or later. From the repository root, create `.env` once for a **new PostgreSQL volume**. For existing volumes set `POSTGRES_PASSWORD` to the current password and retain any existing `JWT_SECRET`. Shell variables override `.env`.

```sh
(umask 077; set -C; printf 'POSTGRES_PASSWORD=%s\nJWT_SECRET=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 32)" > .env)
```

| Run from root | Services |
| --- | --- |
| `./scripts/local.sh api` | PostgreSQL, Mailpit and [API](http://127.0.0.1:8080/ready). Goose runs migrations before API startup |
| `./scripts/local.sh catalog` | Start API and import six original practice sets with 30 Linear Algebra, Calculus and English questions into the local database |
| `./scripts/local.sh web` | [Web](http://localhost:5173) via Nginx. Without the API only static UI works and data operations report errors |
| `./scripts/local.sh all` | Full stack. Open http://localhost:5173 and retrieve OTPs in [Mailpit](http://127.0.0.1:8025) |

Startup rebuilds on source changes and leaves services running. Use `./scripts/local.sh ps` for status, `./scripts/local.sh logs` for logs and `./scripts/local.sh down` before changing modes. Stopping preserves the database volume and clears Mailpit test mail. Startup never automatically seeds sample data.

Use `./scripts/local.sh catalog` for initial sets at `/practice` and a daily challenge at `/home`. For native Go run `go run ./cmd/catalog` from `apps/api` after migrations with `DATABASE_URL` targeting local PostgreSQL at `127.0.0.1`. “Olympic · Tự biên soạn” labels platform-authored personal practice independent of official HUMG exams.

Repeated imports preserve identical rows. An ID collision with different data rolls back the entire import. The command creates no accounts, results, points or awards. Illustrative test accounts remain separate in `db/seeds`.

`compose.apps.yaml` adds both applications to `compose.yaml`. API shares Mailpit networking for loopback OTP delivery, so Docker shows port 8080 on Mailpit. Nginx proxies `/api/` to the Compose API. Stop native processes on overlapping ports first. `./scripts/test-docker.sh` checks three modes and OTP delivery in a temporary project with separate ports and volume (requires OpenSSL, curl and gzip).

## Native API and test mailbox

Use Go 1.27.4, Docker Compose, OpenSSL and [Goose](https://github.com/pressly/goose) v3.30.2. Run from root in one terminal. For an existing `olymp-data` volume reuse the current PostgreSQL password. The random password below is for a new volume. Store it safely before closing the terminal.

```sh
export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
export DATABASE_URL="postgres://olymp:${POSTGRES_PASSWORD}@127.0.0.1:5432/olymp?sslmode=disable"
export JWT_SECRET="$(openssl rand -hex 32)"
export WEB_ORIGIN=http://localhost:5173
docker compose --profile dev up -d --wait db mailpit
cd apps/api
go mod download
goose -dir db/migrations postgres "$DATABASE_URL" up
go run ./cmd/api
```

If Goose installed via `go install` is missing from `PATH`, use `$(go env GOPATH)/bin/goose`. Never commit real passwords, JWT keys or database URLs. Reuse the JWT key across restarts to preserve valid sessions. `/health` checks the process. `/ready` checks PostgreSQL connectivity only and cannot confirm migrations.

## Optional illustrative data

Only on a **fresh test database**, after migration and before API startup, run from `apps/api`.

```sh
export SEED_PASSWORD="$(openssl rand -hex 20)"
go run ./cmd/seed
```

Requires PostgreSQL at `127.0.0.1`, `sslmode=disable` and an empty account table. Use temporary `SEED_PASSWORD` for `dragon@example.test` (student), `an@example.test` (team leader), `mai@example.test` (lecturer), `ptit@example.test` (school representative) or `admin@example.test`. Only this separate command seeds sample data. Never operate production on a seeded database.

## Native web setup

Use Node.js 24 with Corepack. Start at repository root.

```sh
cd apps/web
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:5173` and register. Read the OTP in [Mailpit](http://127.0.0.1:8025), a development-only mailbox. Vite proxies `/api` to `127.0.0.1:8080`. Match the configured origin including port. Run pnpm only in `apps/web`. There is no root workspace.

### Try each role

- **Students and team leaders** use `/home` for discussion, practice and contests.
- **Lecturers** select Giảng viên at registration or apply at `/account` after email verification. Administrators review at `/manage/lecturers`. After approval sign in again at `/manage/contests` to manage questions, sets, contests, grading and referred appeals.
- **School representatives** inspect evidence at `/manage/claims` within their assigned scope.
- **Administrators** use `/manage/overview` for metrics, requests and role history. Open a role to filter the directory. See [first administrator setup](docs/database/DATABASE.md#grant-the-first-administrator-role) for new databases.

### Enable Google sign-in

1. In [Google Auth Platform](https://console.cloud.google.com/auth/clients) configure consent and create a **Web application** OAuth Client ID. Add exact **Authorized JavaScript origins** including `http://localhost` and `http://localhost:5173` locally for account linking and the client-ID-only sign-in option. Add test users in Testing mode.
2. Set `CLIENT_ID` (fallback `GOOGLE_CLIENT_ID`) to the public ID ending in `.apps.googleusercontent.com` in Compose `.env` or the API process environment. With only this ID, login and registration use the Google Identity Services button.
3. To enable the locally rendered redirect button, add `http://localhost:5173/api/v1/auth/google/callback` under **Authorized redirect URIs**. For another deployment, append `/api/v1/auth/google/callback` to the exact API `WEB_ORIGIN` exposed by the frontend proxy. Set `GOOGLE_CLIENT_SECRET` for the same OAuth client in the API environment only, then restart the API. Open `/login` or `/register`.
4. New Gmail or Google Workspace users receive student access. Existing users sign in with a password and open **Tài khoản → Liên kết Google** with matching email. Verify other addresses via web OTP before linking.

Leave both variables empty for email-only sign-in without Google requests. See [Google instructions](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) and [API verification](docs/api/API.md#authentication-and-authorization).

### Web checks

From `apps/web` run the following.

```sh
pnpm contract  # for API changes, requires Go on PATH
pnpm lint
pnpm test
pnpm build
```

## Mathematics library

Open **Ôn luyện → Tài liệu** at `/practice?view=notes` or **+ → Kho tài liệu** on mobile. Four topics are available even without imported sets or community posts.

**Đề Olympic Toán sinh viên 2026** contains four scanned two-page papers. Search by subject and division, open online or download PDFs.

- Algebra — [Bảng A](apps/web/public/study/2026/dai-so-a.pdf) · [Bảng B](apps/web/public/study/2026/dai-so-b.pdf)
- Calculus — [Bảng A](apps/web/public/study/2026/giai-tich-a.pdf) · [Bảng B](apps/web/public/study/2026/giai-tich-b.pdf)

Home offers 16 multiple-choice adaptations of written problems with hints and page links. To regenerate PDFs put `A_1.jpg`, `A_2.jpg`, `B_1.jpg` and `B_2.jpg` in each of `docs/data/Daisotuyentinh/2026` and `docs/data/Giaitich/2026` and run `node scripts/papers-2026.mjs` from `apps/web` with Node 24. Web builds use existing PDFs in `public/study/2026`.

Home and `/contests` count down to check-in on **29/03/2027** in Vietnam time. [Notice 1 of the Vietnam Mathematical Society](https://www.vms.org.vn/post/thong-bao-so-1-olympic-toan-hoc-sinh-vien-va-hoc-sinh-nam-2027) lists student events at Quảng Nam University through 03/04/2027. Select **Thêm vào lịch** to download the full event calendar.

| Subject | Topic with examples and solutions | Class handout |
| --- | --- | --- |
| Linear Algebra | [Ma trận và định thức](apps/web/public/study/ma-tran.pdf) | [Download](apps/web/public/study/ma-tran-phieu.pdf) |
| Linear Algebra | [Hệ tuyến tính và không gian nghiệm](apps/web/public/study/khong-gian.pdf) | [Download](apps/web/public/study/khong-gian-phieu.pdf) |
| Calculus | [Giới hạn và chuỗi số](apps/web/public/study/gioi-han.pdf) | [Download](apps/web/public/study/gioi-han-phieu.pdf) |
| Calculus | [Đạo hàm và tích phân](apps/web/public/study/dao-ham.pdf) | [Download](apps/web/public/study/dao-ham-phieu.pdf) |

- **Students** can search without accents, read examples, view hints and retry four questions per topic without signing in. Original self-study adaptations link to individual pages of the [2024 student mathematics proceedings](https://www.vms.org.vn/storage/attachments/OTSH2024_Ky_yeu_1741825181.pdf). Scores last only for the reading session. Topic bookmarks persist per account in this browser. Sign in and practice in a set to track progress.
- **Lecturers** open **Khu giảng dạy → Chuẩn bị bài cho lớp**, pick a topic and download a two-page handout without self-study answers. Choose a same-subject set or compose one from eligible questions. After publishing a matching set confirm the selection, copy the link and send it to the class. The public link includes solutions. Copying sends no notification, sets no deadline and collects no submissions.
- After editing `apps/web/src/features/materials` run `node scripts/study-pdf.mjs` from `apps/web` using Node 24 and Playwright Chromium. Review the three-page full version and two-page handout in `public/study` before committing.

## Document reading, PDF splitting and OCR

Open `/documents` via **Ôn luyện → Đọc PDF và ảnh** or mobile **+**. The reader uses [PDF.js](https://mozilla.github.io/pdf.js/), [pdf-lib](https://pdf-lib.js.org/) and [Tesseract.js](https://tesseract.projectnaptha.com/). It processes files, extracted text and page images in the browser. Same-origin code and recognition data load on demand. The reader has no upload API.

- Select a PDF, JPEG, PNG or WebP up to 25 MB. Limits are 300 PDF pages and 32 megapixels per image. Use left/right keys with focus in the viewport at up to 100% zoom. Rotation and zoom affect only viewing or recognition.
- **Lấy chữ** prefers embedded text. Without text the reader can recognize Vietnamese and English automatically. Select up to ten pages per OCR batch. “Chỉ lấy chữ có sẵn” permits more. Verify accents, numbers, formulas and column order before use. Handwriting and complex formulas may be inaccurate.
- **Tìm kiếm** finds embedded PDF text. **Tách PDF** preserves requested order such as `3, 1-2` and removes duplicates without modifying the source. For password-protected files first obtain a readable authorized copy.
- In the question bank choose **Nhập từ PDF hoặc ảnh**, review text and create drafts. Lines starting with “Câu 1.” or “Question 1.” split automatically. Lecturers review each question, add solutions and select answers before saving. The original file is never sent with questions.
- Award evidence follows a separate authorized review flow with a 5 MB limit. Submitters can preview files and authorized reviewers can open them inside claims.

## API checks

```sh
cd apps/api
go mod verify
go test ./...
go vet ./...
```

Integration tests require `TEST_DATABASE_URL` targeting test PostgreSQL with schema creation rights. Otherwise integration coverage is skipped. Tests create and clean their own schemas. For browser tests use a migrated test database and local Mailpit, stop manual web/API processes, retain API environment variables and run `pnpm exec playwright install chromium` and `pnpm test:e2e` in `apps/web`. Tests create accounts in `DATABASE_URL`. For additional business flows use a seeded database and the same `SEED_PASSWORD` for Playwright. Unset it when skipping seed.

## Administration and operations

- New accounts are students. There is no default administrator password. See [first administrator setup](docs/database/DATABASE.md#grant-the-first-administrator-role) and [SMTP, cookies and logs](docs/api/API.md).
- From root `docker compose --profile dev down` stops local services while preserving PostgreSQL data.

## CI

[GitHub Actions](.github/workflows/ci.yml) runs on PRs targeting `main` and pushes to `main`. Web checks lockfile, lint, tests and build. API checks modules, tests, vet, Goose migrations, generated OpenAPI consistency and Chrome user flows with PostgreSQL 17 and Mailpit.

## Pull requests and branch cleanup

Stage only intended files from current `main` or a task branch synchronized with `origin/main`.

```sh
git add <files>
bash scripts/ship.sh "feat(identity): update account behavior"
```

The script checks web and API, commits staged files, pushes the branch, opens a PR, waits for CI and merges the exact commit if GitHub permits. Only after verifying merge does it update `main` and delete the unprotected task branch. It stops on unstaged or untracked files, missing required review, failed CI or branch mismatch. It never stages everything or uses administrator privileges to bypass protection. Tool permissions still apply, including coding agent merge restrictions.

Rerun the same command on the unchanged branch after review. Use ordinary Git for additional commits on a pushed branch. Offline guard tests run with `python3 -I scripts/test_ship.py` and do not simulate all GitHub network failures or races.

## Documentation

| Document | Scope |
|---|---|
| [Agent rules](AGENTS.md) | Scope, language, checks and Git workflow |
| [PRD](docs/product/PRD.md) | 22 screens, user journeys and acceptance criteria |
| [Traceability](docs/product/TRACEABILITY.md) | Requirements, implementation, tests, results and open decisions |
| [Technology](docs/architecture/TECH_STACK.md) | Versions and tool selection |
| [Architecture](docs/architecture/ARCHITECTURE.md) | Hexagonal API and feature-based web |
| [API](docs/api/API.md) | HTTP contract and operations |
| [Database](docs/database/DATABASE.md) | Data boundaries and business constraints |
| [Design system](docs/design/DESIGN_SYSTEM.md) | Tokens, themes and responsive layout |
