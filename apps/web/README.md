# Olympic Platform — Web

The React + TypeScript app supports email registration and verification, sign-in, OTP password resets, account details, and an admin-only user list with confirmed role changes. Admins cannot edit their own role. Changing a role revokes the affected user's sessions. The prototype in `docs/design/` is a separate reference, not the running application.

Start the API first. Open **http://localhost:5173** with `pnpm dev`. Vite proxies `/api` to `http://127.0.0.1:8080` and preserves the browser's origin. Use the exact origin configured by `WEB_ORIGIN`; `127.0.0.1` and `localhost` are different hosts. In production, serve the app and `/api` under one HTTPS origin and route non-API deep links back to `index.html`.

The client keeps the bearer token in memory only. On reload or expiry it posts to `/api/v1/auth/refresh` using the server's HttpOnly cookie. The API enforces authorization even when the UI hides a link.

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
