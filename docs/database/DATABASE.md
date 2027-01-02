# PostgreSQL data model

[Overview](../../README.md) · [API](../api/API.md) · [Traceability](../product/TRACEABILITY.md)

[Goose migrations](../../apps/api/db/migrations) define the deployed schema. 00001 creates accounts and sessions. 00002–00004 add practice, contests, community, awards and ledgers. 00005–00008 add role audits, evidence storage, team management and appeal referrals. 00009 adds profiles, 00010 lecturer applications and 00011 Google links. 00012 adds a GIN index for question lists in sets and indexes for pending questions and contest lookup by question. 00013 adds editorial question provenance. The domain table below is conceptual.

Before upgrading from 00001, check duplicate names with this query. Resolve matches with account owners before running 00003. The uniqueness constraint stops migration to protect data.

```sql
SELECT lower(trim(regexp_replace(normalize(display_name,NFKC),'[[:space:]]+',' ','g'))) AS alias_key, count(*)
FROM identity_users GROUP BY 1 HAVING count(*) > 1;
```

In `apps/api` run `sqlc generate` (v1.31.1) after editing directory queries. Other adapters use pgx. Keep illustrative data in `db/seeds`. See the [README](../../README.md) for test database setup.

## Practice library

`cmd/catalog/lessons.json` contains server-side editorial exercises and answers. `cmd/catalog` validates structure, hints and answers against domain rules before transactional import. <a id="req-db-08"></a>**[DB-08](../product/TRACEABILITY.md#db-08)** Imports SHALL leave identical records unchanged and roll back the entire batch on conflicting IDs. Set IDs start with `catalog-v1-`. Question IDs combine set ID and fixed position. Use a new version ID when changing published content to preserve practice history.

<a id="req-db-01"></a>**[DB-01](../product/TRACEABILITY.md#db-01)** User questions SHALL have an author. Only approved `editorial` questions with a valid ID and no reviewer may omit one. Do not assign editorial content to a system account. Downgrading to 00012 stops while editorial questions remain to preserve history and set links.

## Authentication and authorization

- `identity_users` contains only email-verified users with bcrypt password hashes and one current role per account. `identity_role_changes` records actor, target, old and new roles and time. Only admins can change another user's role. <a id="req-db-09"></a>**[DB-09](../product/TRACEABILITY.md#db-09)** Role changes, audit and target session revocation SHALL commit atomically.
- `identity_users.google_subject` is unique when present. Google-created accounts receive a random password whose plaintext is discarded after hashing. `identity_google_challenges` stores only HMACs of browser-bound redirect transactions and link continuations with a ten-minute expiry.
- `identity_lecturer_requests` records the application, school, reviewer and feedback. Only students can apply. <a id="req-db-10"></a>**[DB-10](../product/TRACEABILITY.md#db-10)** Approval, role assignment, school update, audit, notification and session revocation SHALL commit atomically. Direct directory role changes also close pending requests.
- `identity_sessions` stores session ID, user, absolute expiry and the current refresh token HMAC. Refresh locks the session row and replaces the digest. Reuse of a validly signed old token revokes that session. Access JWTs require an existing session.
- `identity_challenges` uses key `(email,purpose)` and stores no raw OTP. <a id="req-db-11"></a>**[DB-11](../product/TRACEABILITY.md#db-11)** OTP consumption SHALL lock the row, count failures and delete successful codes in the same transaction as account creation or password reset. `identity_limits` uses IP and email HMACs. The API removes expired rows every 15 minutes.

### Grant the first administrator role

The database administrator must verify identity out of band before granting access. After registration, email verification and UUID confirmation, run `psql` against the intended database and replace both sample values. Use this procedure only when no admin exists. Use the administration UI for subsequent changes.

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
-- COMMIT only for the intended account. Otherwise ROLLBACK.
```

Sign in again. Never provision a default admin account or password. Record bootstrap in the operations log. Back up before rollback because `goose down` for the initial identity migration deletes all identity data.

## Proposed data boundaries

| Domain | Candidate entities | Key constraints |
|---|---|---|
| identity | User, Session, School, Membership, Team, TeamMember | Separate display and verified names. Bind representatives to schools |
| learning | Subject, Topic, Question, QuestionVersion, PracticeSet, Attempt | Each attempt references a specific question version |
| competition | Contest, ContestQuestion, Registration, Submission, Answer, ResultVersion | One registration and official submission per person and contest. Snapshot the paper at opening |
| community | Post, Comment, Reaction, Bookmark | One bookmark per user and post |
| achievement | Event, Award, Claim, Evidence, Recipient, Review, TagConsent | Separate award receipt, evidence review and publication consent |
| gamification | Rating, RatingSnapshot, PointTransaction, TitleGrant, BadgeGrant | Rating by user and subject. Separate point sources and ledgers |

## Checks before finalizing the ERD

1. <a id="req-db-02"></a>**[DB-02](../product/TRACEABILITY.md#db-02)** Concurrent manual and automatic submissions SHALL yield one receipt per attempt.
2. <a id="req-db-03"></a>**[DB-03](../product/TRACEABILITY.md#db-03)** A captain and member may both claim an award. The ledger SHALL grant Honor only once per canonical award and recipient. Match organizer, year, subject and discipline as well as event name. The live event key includes category without a separate discipline, while the prototype compares topic but omits organizer. See [duplicate-claim checks](../product/TRACEABILITY.md#duplicate-claim-keys) before relying on either match.
3. <a id="req-db-04"></a>**[DB-04](../product/TRACEABILITY.md#db-04)** Revocation SHALL retain the original transaction and add one linked compensating entry. Resolve award corrections before reissuing for that event.
4. <a id="req-db-05"></a>**[DB-05](../product/TRACEABILITY.md#db-05)** Repeating publication of the same result version SHALL produce no second Rating delta. Use a common snapshot and leave a lone eligible contestant's Rating unchanged.
5. <a id="req-db-06"></a>**[DB-06](../product/TRACEABILITY.md#db-06)** `practice_daily` SHALL select one question per Vietnam calendar day. The first concurrent transaction records it and others reread that choice. Key `practice_completed` by day and learner. Reward only the first correct answer to the same question and key daily bonuses separately by Vietnam date. Never use client time for points.
6. <a id="req-db-07"></a>**[DB-07](../product/TRACEABILITY.md#db-07)** Verified recipients SHALL retain Honor after declining tags. Store evidence separately and reference it only by an access-controlled object key.

The detailed specification still needs foreign keys, unique indexes, common queries, deletion behavior, retention periods and concurrency tests. A new screen alone does not justify a new table.
