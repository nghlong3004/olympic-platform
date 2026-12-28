# Web guidance

Apply the shared rules in [the root guide](../../AGENTS.md). Read [the design system](../../docs/design/DESIGN_SYSTEM.md) and consult the [prototype](../../docs/design/prototype.html) for relevant interactions.

## Structure and state

- Use pnpm in `apps/web` and TanStack Router for navigation.
- Group web code under `apps/web/src/features/<feature>/`. Use `index.ts` for public exports and import through it from outside the feature. Add `api/`, `component/`, `hook/`, `page/`, `schema/`, and `store/` as needed. Keep tests next to the code they cover.
- Keep server state in TanStack Query and form state in React Hook Form. Prefer local state for isolated UI interactions. Use Zustand when multiple components need shared client state.
- Keep access tokens in memory. Let the browser handle refresh cookies.
- Keep the prototype's role switching, time skipping, and full answer data out of production.

## Verification

From `apps/web`, run `pnpm lint`, `pnpm test` and `pnpm build`. For browser flows, see the root README for `pnpm test:e2e` prerequisites and test data isolation.

## Contract changes

Edit the relevant fragment under `docs/api/modules/` before changing HTTP behavior. Run `pnpm contract` in `apps/web` with Go on PATH and commit the assembled specification, Go contract, TypeScript client, models and MSW handlers together. Do not edit generated code. The CI browser suite uses an isolated, freshly migrated and seeded local database.
