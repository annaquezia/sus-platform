<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions

SUS Platform is a single Next.js app: pages and the backend (Route Handlers under `src/app/api`) live together. Read [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) before changing code; the short version:

- **Layers.** `src/domain` (pure business rules) ← `src/server/modules/<module>` (use cases, ports, repositories) ← `src/app/api` (thin Route Handlers + DTOs). Dependencies only point inward.
- **DTOs live with their route.** Every route folder owns a `dtos/` folder (`src/app/api/<route>/dtos/*.dto.ts`) with its Zod schemas; nested routes reuse the nearest ancestor's DTOs.
- **Route Handlers stay thin.** Wrap them with `publicRoute` or `researcherRoute` (`src/server/core/http/routes.ts`), validate with `parseBody`/`parseParams`, call one use case, answer with `entityToDto`. Never return an entity and never query the database from a handler.
- **Business rules go in use cases and entities.** One use case per action in `usecases/<Action><Entity>UseCase.ts`, depending on ports only. Throw `AppError` subclasses; never build HTTP responses there.
- **Client code talks to the API through `src/services/api`,** consumed by TanStack Query hooks in `src/hooks`. Components never call `fetch`, and client code never imports from `src/server` (types excepted).
- **`src/proxy.ts`** is Next.js 16's name for `middleware.ts`. It only redirects by cookie presence; authorization happens in `withAuth`.
- **Language.** Identifiers and comments in English; messages shown to users, docs and commits in Portuguese. `src/domain/sus.mts` is the team's SUS core: import it, do not rewrite it.

Before opening a pull request run `npm run check:ci`, `npm run typecheck`, `npm test` and `npm run build`.
