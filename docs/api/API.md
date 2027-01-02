# HTTP API contract

[Overview](../../README.md) · [Database](../database/DATABASE.md) · [Traceability](../product/TRACEABILITY.md)

[OpenAPI 3.1](openapi.yaml) describes Gin routes. Business paths start with `/api/v1`. Service checks use `/health` and `/ready`.

## Contract-first workflow

1. <a id="req-api-01"></a>**[API-01](../product/TRACEABILITY.md#api-01)** For each new or changed HTTP operation, the team SHALL update the relevant [module contract](modules/) before implementation, regardless of whether the web or API team initiates the change. Specify parameters, schemas, permissions and errors. Declare public reads explicitly in the web `scripts/contract.mjs` where needed.
2. In `apps/web` run `pnpm contract` with Go on PATH. It assembles YAML, validates with Redocly, runs Orval for models, TanStack Query client and MSW, then oapi-codegen for DTOs and the Gin interface. Commit outputs with sources. CI checks for drift.
3. When the API is unavailable, use `src/generated/olympic.msw.ts` handlers with isolated fixtures. See `src/lib/api.test.ts`. Web uses Axios and generated models. Keep sessions separate from the Query cache. Show mutation toasts and use in-room status for exam autosave.
4. Run PostgreSQL and Playwright integration checks. `TestContractRoutes` compares Gin methods and paths with the generated interface. Business tests verify content and access.

## Service checks

From `apps/api` set `DATABASE_URL` to the PostgreSQL connection string and configure `JWT_SECRET` as in the [setup guide](../../README.md#native-api-and-test-mailbox). Run `go run ./cmd/api`. `HTTP_ADDR` defaults to `127.0.0.1:8080`. For local PostgreSQL in `compose.yaml` use `postgres://olymp:<password>@127.0.0.1:5432/olymp?sslmode=disable` with URL-encoded password characters. Keep real connection strings out of Git.

<a id="req-api-02"></a>**[API-02](../product/TRACEABILITY.md#api-02)** The API SHALL expose these unauthenticated probes.

- `GET /health` returns `200 {"status":"ok"}` when serving HTTP without accessing the database.
- `GET /ready` checks PostgreSQL with a two-second deadline. Return `200 {"status":"ready"}` on success or `503` with `database_unavailable` on connection failure.
- Include `X-Request-ID`. Use RFC 9457 `application/problem+json` errors with matching `requestId`. Omit connection details.

## Authentication and authorization

<a id="req-api-03"></a>**[API-03](../product/TRACEABILITY.md#api-03)** The API SHALL enforce the following inputs, outcomes and actor restrictions under `/api/v1`.

| Method | Path | Input and outcome |
|---|---|---|
| POST | `/auth/register` | `{email,password,displayName}` → `202 {}`, send OTP for unregistered email |
| POST | `/auth/verify-email` | `{email,otp,password}` → new session if password matches the registration that requested the OTP |
| GET | `/auth/providers` | Public `googleClientId` or empty string if disabled |
| POST | `/auth/google/challenge` | `{}` → single-use ten-minute nonce and browser-bound HttpOnly cookie |
| POST | `/auth/google` | `{credential}` containing Google ID token → app session |
| POST | `/auth/google/authorize` | Starts browser-bound Google OpenID Connect redirect sign-in when enabled |
| GET | `/auth/google/callback` | Consumes the transaction, exchanges the code and redirects to the login or registration page |
| GET | `/account/google` | Signed-in user's own link status |
| POST | `/account/google` | Link with a fresh Google ID token matching the email |
| DELETE | `/account/google` | Confirm with `{password}` to unlink and revoke all other sessions |
| POST | `/auth/login` | `{email,password}` → new session |
| POST | `/auth/forgot-password` | `{email}` → `202 {}`, send OTP for an existing account |
| POST | `/auth/reset-password` | `{email,otp,password}` → `204`, revoke all account sessions |
| POST | `/auth/refresh` | `{}` + refresh cookie → session with rotated refresh token |
| POST | `/auth/logout` | `{}` + refresh cookie → `204`, revoke session and clear cookie |
| GET | `/auth/me` | Bearer access token → `{id,email,displayName,role,school?}` |
| GET | `/lecturer-requests` | Own latest request, or up to 100 pending requests oldest first for admins |
| POST | `/lecturer-requests` | Students submit `{school,message}`. One pending request per account |
| POST | `/lecturer-requests/{id}/review` | Admin submits `{approve,reason}`. Approval grants lecturer role and verified school |
| GET | `/admin/overview` | Admin only. Account totals by role, new accounts in seven days, school and pending counts and 20 latest access changes |
| GET | `/admin/users` | `admin` only. Filter by `q` and `role` for up to 100 newest accounts → `{users:[...]}` |
| PATCH | `/admin/users/{id}/role` | `admin` only. `{role,reason,school?}` → target details. No self-change |

- <a id="req-api-04"></a>**[API-04](../product/TRACEABILITY.md#api-04)** Passwords SHALL contain at least 12 characters and at most 72 UTF-8 bytes. Normalize ASCII email to lowercase with a 254-character maximum. OTPs use six digits, expire in ten minutes, allow five attempts and require 60 seconds between sends. Each registration, login and recovery group permits ten attempts per email and 60 per IP per 15 minutes. Internet exposure also requires reverse proxy limits.
- <a id="req-api-05"></a>**[API-05](../product/TRACEABILITY.md#api-05)** Sessions SHALL return `{accessToken,tokenType:"Bearer",expiresIn:900,user}`. Keep access JWTs only in web memory and send via `Authorization: Bearer ...`. Send refresh JWTs only via `Set-Cookie`, `HttpOnly`, `SameSite=Strict`, absolute seven-day expiry. Use `__Host-refresh_token; Secure; Path=/` for HTTPS and `refresh_token; Path=/api/v1/auth` for loopback HTTP. Exclude refresh JWTs from JSON.
- Rotate on each refresh. Replaying an old refresh token revokes the session. Never retry automatically on ambiguous network outcomes. Web serializes cross-tab cookie operations via Web Locks where supported. Password and role changes immediately revoke server sessions.
- Roles are `student`, `team_leader`, `lecturer`, `school_representative` and `admin`. Only `admin` manages accounts platform-wide. Features also check school, team and ownership scope. Registration rejects role input. Changing another user's role requires web confirmation and atomic auditing and session revocation.
- <a id="req-api-06"></a>**[API-06](../product/TRACEABILITY.md#api-06)** Writes SHALL require JSON, `Origin` exactly matching `WEB_ORIGIN` and `X-CSRF-Protection: 1`. Web and API share one proxied origin with CORS disabled. Ignore client `X-Forwarded-For`. Include these headers with `curl`.

### Google Identity Services

<a id="req-api-07"></a>**[API-07](../product/TRACEABILITY.md#api-07)** The server SHALL verify RS256 signatures with Google's public keys, issuer, audience, expiry, nonce and verified email following [Google guidance](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Use a ten-minute HttpOnly SameSite Strict challenge cookie with `__Host-` prefix on HTTPS. Bind each single-use nonce to one browser.

Link by `sub`. Matching email on an unlinked account returns `409 google_link_required`. Non-Gmail and non-Google Workspace addresses require OTP verification and linking from a signed-in account. Never store Google ID tokens. The app requests no Gmail or Drive read access. Google registrants can use Quên mật khẩu to create a local password before unlinking.

When the redirect flow is enabled, the start request uses the normal origin and CSRF checks. The OAuth callback uses a separate 10-minute HttpOnly SameSite Lax transaction cookie so Google can return via top-level navigation. Its state is tied to the nonce, PKCE verifier and local destination through an expiring digest consumed atomically before exchange. The server exchanges the code over HTTPS with PKCE S256, validates the ID token with the same verifier, and sets the usual refresh cookie. Requests use `openid email profile` for identity, verified email and display name. Discard Google's tokens after verification. Configure proxy and platform access and error logs to exclude callback queries, response headers and token exchange bodies. The bundled Nginx suppresses callback access and error logging.

### Configuration and operations

| Variable | Default or rule |
|---|---|
| `DATABASE_URL` | Required, Goose migrations applied |
| `JWT_SECRET` | Required, at least 32 random bytes. Rotation invalidates old tokens |
| `CLIENT_ID`, `GOOGLE_CLIENT_ID` | Public web OAuth client ID. Prefer `CLIENT_ID` then `GOOGLE_CLIENT_ID` if empty. Leave both empty to disable Google |
| `GOOGLE_CLIENT_SECRET` | Optional API-only secret for the same OAuth client. With an ID and this secret, use redirect sign-in at `WEB_ORIGIN` + `/api/v1/auth/google/callback`. The documented local callback is `http://localhost:5173/api/v1/auth/google/callback`. Without the secret, Google Identity Services remains available |
| `WEB_ORIGIN` | `http://localhost:5173`, HTTPS required in production |
| `HTTP_ADDR` | `127.0.0.1:8080`, behind a reverse proxy in production |
| `SMTP_ADDR` | `127.0.0.1:1025` (local Mailpit) |
| `SMTP_FROM` | `no-reply@olympic.test`, replace with a verified real sender for operations |
| `SMTP_USER`, `SMTP_PASSWORD` | Supply together if authentication is required. Send only over STARTTLS |

<a id="req-api-08"></a>**[API-08](../product/TRACEABILITY.md#api-08)** Non-loopback SMTP SHALL require STARTTLS with a valid certificate. Sending is synchronous. On relay failure the API returns an error and the user must resend after cooldown. Durable mail queuing and edge spam controls remain outstanding before large-scale public registration. Never use the development mailbox in production.

### One log entry per request

<a id="req-api-09"></a>**[API-09](../product/TRACEABILITY.md#api-09)** Middleware SHALL emit exactly one final JSON record per Gin request including `404`, `405`, panics and authentication failures. Include `requestId`, `method`, route pattern without user URL data, `status`, `durationUs`, `panic` and `errorCode`. Match `X-Request-ID` and RFC 9457 error IDs. Exclude body, query, email, OTP, password, `Cookie` and `Authorization`. Startup, shutdown and maintenance are separate process events.

## Practice and teaching

<a id="req-api-10"></a>**[API-10](../product/TRACEABILITY.md#api-10)** The API SHALL apply these selection, visibility and publication rules.

- `GET /api/v1/practice/daily` returns today's question in Vietnam time or `{"completed":false}` for an empty library. Signed-in students and team leaders also receive personal progress and the last unfinished set if available. Home needs only the question and resume link.
- `GET /api/v1/rankings/individual` takes `metric` (Rating, XP or Honor), `subject` (Rating only, default ALG), `school`, `page` starting at 1 and `size` from 1 to 20. Rank after school filtering and tie equal scores. Return `self` only within scope and `gap` to the next higher score. Landing uses `size=3`.
- `GET /api/v1/practice/catalog` returns set metadata and question ID, type and status for deduplicated progress. `GET /api/v1/sets/{id}` returns one ordered set. `GET /api/v1/practice/round?mode=quick` returns up to 5 or 10 questions prioritizing mistakes and excluding essays and questions reserved for unpublished contests. `mode=daily` returns today's question and `mode=mistakes` only the current learner's mistakes. Exclude answers and explanations.
- Lecturer-only `GET /api/v1/questions/page` returns up to 20 questions per page filtered by `subject`, `search` and `pending`. `available=true` excludes reserved questions. `recent` prioritizes up to 20 visible IDs. Recheck every question at publication.
- `GET /api/v1/sets` returns published sets, practice state, hints and mistakes. `POST /api/v1/practice/{id}/check` requires both `answer` and `daily`. For `daily` set to `true` verify today's question ID. Only the learner who missed a private question in published results may retry it until correct.
- `GET /api/v1/manage/contests` adds `pendingQuestions` for lecturers. `GET /api/v1/questions` flags unpublished reservations (`reserved`) and potential prior exposure (`previouslySeen`). Warn about exposed questions in rated contest creation. Recheck reservations when creating contests or publishing sets.

## Transactions and access

- <a id="req-api-11"></a>**[API-11](../product/TRACEABILITY.md#api-11)** Practice and contest commands SHALL accept `Idempotency-Key` up to 128 bytes. Replay with identical user, method, path, key and body bytes to recover the stored result. Changed content under the same key returns 409. Autosave uses revisions. The server decides deadlines and auto-submits expired attempts.
- Enforce uniqueness per XP, Rating and Honor source. Check version and school on award approval. Record compensating entries for revocations. Third place at inter-school level currently grants 100 Honor under a [provisional policy](../product/PRD.md#policy-decision). Refer appeals only to the responsible lecturer without altering published scores.
- Require reasons for role or school changes. Apply authorization, session revocation and role-related title updates atomically. Registration and renamed display names contain 3–30 normalized characters.
- Check Origin and CSRF headers on writes. Limit evidence viewing to the owner and reviewers in scope.

## Evidence storage

<a id="req-api-12"></a>**[API-12](../product/TRACEABILITY.md#api-12)** Evidence SHALL remain private. PostgreSQL is the default. For S3 create a private bucket first and set `HONORS_S3_ENDPOINT` (host:port), `HONORS_S3_BUCKET`, `HONORS_S3_ACCESS_KEY` and `HONORS_S3_SECRET_KEY`. Defaults are `HONORS_S3_REGION=us-east-1` and `HONORS_S3_SECURE=true`. Disable TLS only for local tests. Limit service rights to necessary object reads, writes and deletes. Retain prior evidence versions for comparison. Operators need a retention period and orphan reconciliation for failed deletion or ambiguous commits.
