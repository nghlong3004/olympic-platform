# Olympic Platform — mandatory instructions for coding agents

## Before starting

1. Identify the scope of the current request. If the project owner asks only for ideas, commands, an assessment, or a design, answer within that scope. Generate source code, scaffold applications, or install dependencies only when asked to implement the work.
2. Read `README.md`, `docs/architecture/TECH_STACK.md`, `docs/architecture/ARCHITECTURE.md`, and the relevant sections of `docs/product/PRD.md`.
3. For frontend work, read `docs/design/DESIGN_SYSTEM.md` and consult `docs/design/prototype.html`. For API work, read `docs/api/API.md` and `docs/database/DATABASE.md`. Keep illustrative data separate from real data.
4. Prioritize the project owner's latest instructions. Disregard outdated guidance to use npm, React Router, a Go `net/http` starter, or a single HTML file for the entire application. State your assumptions when rules conflict.

## Language conventions

- Communicate with the user in Vietnamese unless explicitly asked otherwise.
- Write agent instructions, technical documentation, architecture decision records (ADRs), GitHub issues, and pull requests in English.
- Write code identifiers and code comments in English.
- Preserve Vietnamese in product requirements and user-facing content.
- Use the canonical domain terminology defined in `GLOSSARY.md` when available.
- Preserve the original language of existing documents unless explicitly asked to translate them.

## Engineering rules

- Group web code under `apps/web/src/features/<feature>/`. Use `index.ts` for public exports and import through it from outside the feature. Add `api/`, `component/`, `hook/`, `page/`, `schema/`, and `store/` as needed. Keep tests next to the code they cover.
- Follow contract-first development for new or changed HTTP operations, regardless of which app starts first. Update `docs/api/openapi.yaml` first. Generate the TypeScript client and Go HTTP types and handler interfaces from that same contract. Use contract-based mocks when the API is unavailable. See `docs/api/API.md` for the workflow and tooling status.

- Keep one Git repository. The web app in `apps/web` uses pnpm and TanStack Router. The API in `apps/api` uses Go Modules, Gin, and Hexagonal Architecture. Do not create a workspace, install JavaScript dependencies, or add a lockfile at the repository root.
- Each API module owns `domain`, `application`, `port/in`, `port/out`, `adapter/in/http`, and `adapter/out/postgres` as needed. The `in` and `out` directories may use the Go package names `inport` and `outport`. Keep Gin, pgx, sqlc, and HTTP DTOs out of the core.
- Define interfaces in the part of the core that needs them. Add ports only for concrete behavior. Avoid generic CRUD scaffolding and duplicating empty layers across all six modules.
- Initialize and wire dependencies in `cmd/api` or `internal/bootstrap`. Never call another module's repository. For changes that affect points or scores, define retry and idempotency rules and add transaction tests.
- Keep public DTOs, persistence structures, and domain data separate. Never map an API request to a database struct and return it unchanged. The backend determines account ownership, permissions, exam timing, and scores.
- Keep the prototype's role switching, time skipping, and full answer data out of production. Modify the original prototype only when explicitly requested.

## Handoff and verification

Report the scope, changed files, verification steps, actual results, and remaining gaps. Run only commands available in the project. Once source code exists, check the frontend using the scripts declared in `apps/web`; run `go test ./...` and `go vet ./...` from `apps/api` for the API. Add tests for behavior changes. Never report an unrun check as passing. Deployment requires explicit approval.

## Git and pull requests

For requested implementation or documentation changes in this repository, the project owner authorizes the following workflow without further confirmation unless the current request limits it:

1. Check the working tree and remote. For new work, start from clean `main`, run `git pull --ff-only origin main`, and create a descriptive task branch. Preserve unrelated work; stop if switching or syncing would overwrite it.
2. Commit only task-related files on the task branch, push that branch to `origin`, and use `gh` to open a PR against `main`. Include the scope and actual verification results. Never push directly to `main` or force-push.
3. Review the final diff and merge the agent's own PR through GitHub once applicable local checks pass, required CI and reviews are satisfied, and no conflicts or unresolved review feedback remain. Verify the PR head still matches the reviewed commit. Never bypass branch protections. If blocked, report the blocker.
4. After confirming the PR merged into `main`, switch back to `main` and pull with `--ff-only`. Delete only local and remote task branches the agent created for merged PRs, after verifying each tip still matches the merged PR's head and no worktree uses the branch. Keep protected, unmerged, or uncertain branches.
5. Report the PR URL, merge status, and any branches cleaned up. If GitHub access is unavailable, report what remains pending.

## Agent skills

### Issue tracker

Track issues and specs in GitHub Issues. See `docs/agents/issue-tracker.md` when reading, publishing, or updating tickets.

### Triage labels

Use the five default triage labels. See `docs/agents/triage-labels.md` when classifying issues.

### Domain docs

Use a single-context layout with one shared glossary and ADR directory. Read `docs/agents/domain.md` before exploring the domain or proposing architectural changes.
