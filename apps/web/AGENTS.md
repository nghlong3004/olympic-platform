# Web guidance

Apply the shared rules in [the root guide](../../AGENTS.md). Read [the design system](../../docs/design/DESIGN_SYSTEM.md) and consult the [prototype](../../docs/design/prototype.html) for relevant interactions.

## Structure and state

- Use pnpm in `apps/web` and TanStack Router for navigation.
- Group web code under `apps/web/src/features/<feature>/`. Use `index.ts` for public exports and import through it from outside the feature. Add `api/`, `component/`, `hook/`, `page/`, `schema/`, and `store/` as needed. Keep tests next to the code they cover.
- Keep server state in TanStack Query and form state in React Hook Form. Prefer local state for isolated UI interactions. Use Zustand when multiple components need shared client state.
- Keep access tokens in memory. Let the browser handle refresh cookies.
- Keep the prototype's role switching, time skipping, and full answer data out of production.

## Styling and UI primitives

- Reuse design tokens from `src/styles/tokens.css` (`--oh-*` variables mapped through `@theme inline`). Preserve light and dark palettes, bundled Be Vietnam Pro typography, 44 px minimum touch targets, and 16 px minimum mobile input text.
- Write Tailwind v4 utilities first for routine layout, typography, spacing, responsive breakpoints (`max-md`, `max-lg`, `compact-nav`), focus, and hover states.
- Reuse existing shadcn/ui primitives (`src/components/ui/`) and shared components before creating new ones. Use `cva` with `VariantProps` for reusable multi-axis variants and `cn()` for class composition; keep simple controls without `cva`.
- Avoid styling bypass props (such as `variant="platform"` or `platform`), competing unlayered element resets outside `@layer base`, arbitrary overrides, blanket `@apply`, and repeated per-page control styles.
- Reserve scoped CSS files for justified effects or complex behavior: atmospheric artwork, multi-stop gradients, reduced-motion-gated `@keyframes`, container queries, and specialized third-party widget overrides. Remove redundant CSS as consumers migrate.

## Verification

From `apps/web`, run `pnpm lint`, `pnpm test`, and `pnpm build`. For UI or styling changes, verify before/after visual and computed-style parity at 390 px and 1,440 px in both light and dark themes, checking horizontal overflow, Vietnamese typography, keyboard `:focus-visible` navigation, reduced motion, and interactive control states (disclosing any MSW-simulated states). For full browser flows, see the root README for `pnpm test:e2e` prerequisites and test data isolation.

## Contract changes

Edit the relevant fragment under `docs/api/modules/` before changing HTTP behavior. Run `pnpm contract` in `apps/web` with Go on PATH and commit the assembled specification, Go contract, TypeScript client, models and MSW handlers together. Do not edit generated code. The CI browser suite uses an isolated, freshly migrated and seeded local database.
