# API guidance

Apply the shared rules in [the root guide](../../AGENTS.md). Read [the HTTP contract guide](../../docs/api/API.md) and [database notes](../../docs/database/DATABASE.md) for API work.

## Architecture

- Use Go Modules and Gin. Follow Hexagonal Architecture within each business module.
- Each API module owns `domain`, `application`, `port/in`, `port/out`, `adapter/in/http`, and `adapter/out/postgres` as needed. The `in` and `out` directories may use the Go package names `inport` and `outport`. Keep Gin, pgx, sqlc, and HTTP DTOs out of the core.
- Define interfaces in the part of the core that needs them. Add ports only for concrete behavior. Avoid generic CRUD scaffolding and duplicating empty layers across all six modules.
- Initialize and wire dependencies in `cmd/api` or `internal/bootstrap`. Never call another module's repository. For changes that affect points or scores, define retry and idempotency rules and add transaction tests.
- Keep public DTOs, persistence structures, and domain data separate. Never map an API request to a database struct and return it unchanged. The backend determines account ownership, permissions, exam timing, and scores.

## HTTP and verification

- Use the shared `httpserver.Problem` helper for RFC 9457 errors. Keep the HTTP status, machine-readable code and request ID consistent with the contract.
- Preserve refresh token rotation and absolute session expiry. Keep refresh tokens in HttpOnly cookies and out of JSON and logs.
- From `apps/api`, run `go test ./...` and `go vet ./...`. Report skipped database coverage if `TEST_DATABASE_URL` is unset. See the root README for isolated integration tests.

## Contract changes

Edit the relevant fragment under `docs/api/modules/` before changing HTTP behavior. Run `pnpm contract` in `apps/web` with Go on PATH and commit the assembled specification, Go contract, TypeScript client, models and MSW handlers together. Do not edit generated code. The CI browser suite uses an isolated, freshly migrated and seeded local database.
