# Olympic Platform — mandatory instructions for coding agents

## Before starting

1. Identify the scope of the current request. If the project owner asks only for ideas, commands, an assessment, or a design, answer within that scope. Generate source code, scaffold applications, or install dependencies only when asked to implement the work.
2. Read the relevant sections of `README.md`, `docs/architecture/TECH_STACK.md`, `docs/architecture/ARCHITECTURE.md`, and `docs/product/PRD.md`.
3. Load only the applicable app instructions. Read [web guidance](apps/web/AGENTS.md) for frontend work and [API guidance](apps/api/AGENTS.md) for backend work. Read both for shared HTTP contract changes. Paths in all instructions are repository-relative.
4. Prioritize the project owner's latest instructions. State assumptions when rules conflict.

## Language conventions

- Communicate with the user in Vietnamese unless explicitly asked otherwise.
- Write agent instructions, technical documentation, architecture decision records (ADRs), GitHub issues, and pull requests in English.
- Write code identifiers and code comments in English.
- Preserve Vietnamese in product requirements and user-facing content.
- Use the canonical domain terminology defined in `GLOSSARY.md` when available.
- Preserve the original language of existing documents unless explicitly asked to translate them.

## Engineering rules

- Keep one Git repository. Do not create a workspace, install JavaScript dependencies, or add a lockfile at the repository root.
- Keep illustrative data separate from real data. Modify the original prototype only when explicitly requested.
- Follow contract-first development for new or changed HTTP operations, regardless of which app starts first. Update the relevant source in `docs/api/modules/*.yaml` first. Run `pnpm contract` from `apps/web` to assemble `docs/api/openapi.yaml` and regenerate both apps. Generate the TypeScript client and Go HTTP types and handler interfaces from that same contract. Use contract-based mocks when the API is unavailable. See `docs/api/API.md` for the workflow and tooling status.

## Handoff and verification

Report the scope, changed files, verification steps, actual results, and remaining gaps. Run only commands available in the project. Follow the verification steps for each affected app. Add tests for behavior changes. Never report an unrun check as passing. Deployment requires explicit approval.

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
