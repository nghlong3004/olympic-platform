# Olympic Platform architecture

[Overview](../../README.md) · [Technology](TECH_STACK.md) · [Traceability](../product/TRACEABILITY.md)

## System scope

Web and API share one Git repository. A single Go process serves six business domains. The modular monolith defines system boundaries and deployment. Each module uses hexagonal architecture (ports and adapters) to manage dependencies between the core and external tools.

| Domain | Ownership | Example input ports |
|---|---|---|
| identity | Accounts, permissions, schools, teams and membership | GetProfile, CheckMembership |
| learning | Topics, sets, practice questions and progress | ListSets, GetDailyPractice, CheckPracticeAnswer |
| competition | Contests, attempts, submission, grading and publication | SubmitExam, PublishResults |
| community | Posts, comments, interactions and reports | CreatePost, AddComment |
| achievement | Awards, evidence, review and tags | VerifyAward, RevokeAward |
| gamification | XP, Rating, Honor, titles and rankings | ApplyAwardPoints, RateContest |

## Implementation map

The API has five modules. `honors` combines achievement and gamification to record awards and ledger entries in one transaction. `community` manages profiles and teams. `learning` shares an HTTP adapter with `competition` and calls the contest service with the session identity. `internal/bootstrap` creates practice and contest services within the same transaction and supplies services to the `community` and `honors` HTTP adapters. Services check identity, role and data scope before returning results. PostgreSQL queries check ownership, school scope and version on individual reads and writes. Reads pass through application types before conversion to contract DTOs. Storage adapters map driver errors to business errors. The HTTP adapter filters data by viewing rights. The PostgreSQL adapter runs queries and stores results for retries. `cmd/api` connects services, workers and the role-change callback that updates titles.

Web features include `identity`, `community`, `learning`, `honors`, `landing`, `documents`, `materials` and `university`. Each exposes its interface through `index.ts`. `documents` reads and splits PDFs and recognizes text in the browser. `university` keeps public school news separate from awards and points. Add page, component, hook, schema, api and lib directories as needed.

`app/routes.ts` declares paths, features and visibility. Logo and sign-in share role destinations. The previous route stops redirecting as soon as location changes. The API rechecks permissions and ownership.

Session state lives in memory. Zustand manages light and dark themes. TanStack Query recreates its cache on account or role changes. Briefly cache only lists eligible for reuse in the same session. Exam rooms and review queues need fresh data. Post edits refresh related lists. Use TanStack Router for internal links and guard unsaved answers when leaving the exam room.

## Target API layout

~~~text
apps/api/
├── cmd/api/                           Entry point and process lifecycle
├── internal/
│   ├── bootstrap/                     Dependency initialization and wiring
│   ├── platform/                      Config, logger, pool, HTTP server
│   └── modules/
│       ├── competition/
│       │   ├── domain/                Contest, Submission, deadline rules
│       │   ├── application/           Use cases and transaction coordination
│       │   ├── port/
│       │   │   ├── in/                SubmitExam, commands and results
│       │   │   └── out/               Clock, SubmissionStore
│       │   └── adapter/
│       │       ├── in/http/           Gin routes, handlers, DTOs and error mapping
│       │       └── out/postgres/      pgx, sqlc queries and mapping
│       └── learning/                  Follow the same pattern as needed
├── db/migrations/                     Ordered PostgreSQL migrations
├── go.mod
└── go.sum
~~~

The other four conceptual domains are peers of competition and learning. This location guide does not require creating every directory or interface in advance.

## Calls and dependency direction

~~~text
Browser
    ↓ HTTP
Gin adapter → port/in.SubmitExam → application → domain
                                        ↓
                                 port/out.SubmissionStore
                                        ↑ implements
                              Postgres adapter (pgx + sqlc)
~~~

The downward arrow to port/out describes what the core needs from the outside world. The PostgreSQL adapter implements that interface and is injected at startup. At runtime the use case calls the adapter through the port. At compile time it knows only the contract.

<a id="req-arc-01"></a>**[ARC-01](../product/TRACEABILITY.md#arc-01)** Each package SHALL respect the dependency boundaries below.

| Package | Allowed | Excluded |
|---|---|---|
| domain | Business types and necessary standard library packages | Gin, pgx, DTOs, configuration, adapters |
| port/in, port/out | Contract and domain types | Application implementations, frameworks, drivers |
| application | Same-module domain, port/in and port/out | Gin context, PostgreSQL, generated sqlc code |
| adapter/in/http | Gin, port/in, request and response mapping types | SQL, scoring and deadline decisions |
| adapter/out/postgres | pgx, sqlc, port/out and domain | HTTP handlers, Gin context |
| bootstrap | Implementations needed for wiring | Grading and scoring rules |

Keep commands and results in port/in to avoid port/application import cycles. Use small Go interfaces driven by actual behavior. A simple read endpoint needs no separate layer per CRUD verb.

## Exam submission example

1. Gin authenticates the session, obtains the server identity and builds SubmitExamCommand. Ignore browser-supplied scores and submission times.
2. The application loads the attempt, reads Clock and asks the domain to check ownership, state and deadline. Return the previous receipt for an identical successful retry even after expiry.
3. The output port provides atomic storage. The PostgreSQL adapter locks or updates conditionally, rechecks state and enforces uniqueness for the official attempt so concurrent transactions cannot create two submissions.
4. The HTTP adapter returns the receipt. Release results, answers and explanations according to publication rules.
5. Test the use case with a fake clock and store, the adapter with two concurrent PostgreSQL requests and Gin with httptest to detect answer leaks in DTOs.

## Module coordination

Competition owns official results. The [SC-01](../product/PRD.md#req-sc-01) design calls for Gamification to receive finalized results through an input port and use the same pre-contest Rating snapshot for every [SC-02](../product/PRD.md#req-sc-02) delta. In the current API, [Publish](../../apps/api/internal/modules/honors/adapter/out/postgres/award.go#L14-L27) locks publication, reads current balances and passes that shared map to the calculation. An intervening result can therefore change the inputs. See the [overlapping-contest check](../product/TRACEABILITY.md#overlapping-contests). Achievement sends award IDs and verified recipients to Gamification. Other modules must not write directly to points tables.

Prefer synchronous in-process calls for the MVP. For changes that must succeed or fail together, share a transaction boundary without importing pgx into the core. Post-commit processing requires a durable record, retries and a deduplication key. An in-memory event alone cannot guarantee completion.

## Web feature layout

~~~text
apps/web/src/
├── app/                 Providers, layouts, router
├── routes/              Route declarations if using file-based routing
├── features/            identity, learning, competition, community,
│                        achievement, gamification, documents, university
├── components/ui/       Base components
├── components/shared/   Shared business components
├── lib/api/             HTTP client and error mapping
├── styles/              Theme, CSS tokens and root stylesheet
└── assets/              Fonts and images
~~~

This conceptual layout uses domain names. See the implementation map above for current feature names. <a id="req-arc-02"></a>**[ARC-02](../product/TRACEABILITY.md#arc-02)** External consumers SHALL import each `src/features/<name>/` feature through its `index.ts`. Colocate api, component, hook, schema and page code as needed. Keep shareable filters in routes, server state in Query and form state in React Hook Form. Prefer useState for transient component data and Zustand for genuinely shared UI state.

`documents` exports the reader page and preview dialog through `index.ts`. Web loads PDF.js, pdf-lib and Tesseract.js on demand and uses Web Workers for parsing, splitting and OCR. `readerAssets.ts` sources fonts, WebAssembly and Vietnamese and English models from pinned packages. Vite and production builds serve the same files under `/reader/`. Documents and edited text remain in the browser until a user saves a question or submits evidence through the relevant feature.
