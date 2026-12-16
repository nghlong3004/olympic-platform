# Olympic Platform — Web

This directory contains the React + TypeScript starter. Vite serves the app with the React Compiler enabled. The product prototype in `docs/design/` is a separate reference, not the running application.

Use Node.js 24 with Corepack. Run `corepack enable pnpm` once, then run these commands from `apps/web`:

| Command | Purpose |
| --- | --- |
| `pnpm install --frozen-lockfile` | Install dependencies using the package manager version in `package.json`. |
| `pnpm dev` | Start Vite locally. |
| `pnpm lint` | Run Biome, treating warnings as errors. |
| `pnpm test` | Run Vitest once. Use the `jsdom` environment for DOM tests. |
| `pnpm build` | Type-check with TypeScript and build the production bundle in `dist/`. |
| `pnpm preview` | Serve an existing production build locally. |

See the [repository README](../../README.md) for API, database, and CI instructions.
