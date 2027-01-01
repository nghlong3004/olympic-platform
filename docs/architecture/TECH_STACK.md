# Technology choices

[Overview](../../README.md) · [Architecture](ARCHITECTURE.md) · [Traceability](../product/TRACEABILITY.md)

These are planned choices. Check application manifests for installed dependencies.

| Area | Decision | When to use |
|---|---|---|
| Repository | Git, one repository with two applications | From inception |
| Web | Node.js 24, pnpm 12.14.0, React 19, strict TypeScript 7, Vite 8 | react-ts scaffold in apps/web |
| Navigation | TanStack Router | Routes and search parameter validation |
| Contract | OpenAPI 3.1, Redocly, Orval, MSW, oapi-codegen | Run `pnpm contract` in apps/web |
| Data | TanStack Query and Axios | Query caches data, Axios handles HTTP |
| Forms | React Hook Form, Zod, @hookform/resolvers | When forms are needed |
| UI | Tailwind CSS 4, shadcn/ui, Lucide React, Sonner | Configure Tailwind, theme and aliases before adding components |
| State | Local useState, Zustand for demonstrated shared state needs | Avoid duplicating Query cache |
| Formulas and charts | KaTeX, MathLive, Recharts, Motion | Install per screen as needed |
| Documents | PDF.js, pdf-lib, Tesseract.js and vie/eng models | Browser PDF viewing, splitting and OCR |
| API | Go 1.27.4, Gin, REST /api/v1, OpenAPI | Gin is the inbound HTTP adapter |
| Storage | PostgreSQL 17, pgx/v5, sqlc, Goose | Write migrations and queries as data models emerge |
| Authentication | 15-minute access JWT and 7-day refresh in an HttpOnly cookie, RBAC and resource permissions | See [contract and configuration](../api/API.md). Add resource checks per feature |
| Operations | slog, environment configuration, S3-compatible evidence storage | Add caarlos0/env or storage SDK as needed |
| Quality | Biome, Vitest, Playwright, Go testing, Testify, Testcontainers, golangci-lint | Match test scope and avoid parallel JS linters |
| Infrastructure | Docker Compose for PostgreSQL, GitHub Actions, Nginx for deployment | Initial scaffold needs no Redis or queue |

<a id="req-env-01"></a>**[ENV-01](../product/TRACEABILITY.md#env-01)** CI SHALL use versions from [`apps/web/package.json`](../../apps/web/package.json) (`engines.node`, `packageManager`) and [`apps/api/go.mod`](../../apps/api/go.mod) (`go`). Commit `pnpm-lock.yaml`, `go.mod` and `go.sum` under their applications. CI installs web dependencies with `pnpm install --frozen-lockfile`. Biome is the sole web linter.

Install libraries only as needed for the scaffold. Keep the software runnable after each configuration change.
