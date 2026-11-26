# Web app

The rules in `docs/rules/` govern all new code here. Read this file, then the pages that the table below names for your task, before the first edit. Where a page and your habit disagree, the page wins.

## Always-rules

- Three layers: `src/app/` (routing and the root), `src/modules/<feature>/` and `src/shared/`. Imports run one way and `shared/` never imports `modules/`.
- All HTTP goes through `http` from `src/shared/http/http.ts`. Never raw `fetch`, and never `axios` imported anywhere else.
- Server state is React Query over module api functions. Hooks do no UI side effects.
- Every wire key is snake_case; api functions and types keep items in the wire shape (`docs/rules/data-layer.md`).
- Dates go only through the `date` object of `src/shared/utils/date.ts`, the one file that imports `dayjs`.
- Every site-wide colour, font, radius and spacing value comes from `src/shared/styles/theme.ts`; no hex or font literal in modules or shared components.
- Markup is accessible, to WCAG 2.2 AA. Screen readers, search engines and AI agents all read the semantic structure and the accessibility tree, not the pixels, so one discipline serves the three. Use the native element for the job (`button`, `a`, `nav`, `main`, `label`, headings in order under one `h1` per page) before a `div` with handlers, and add ARIA only where no native element fits. Every interactive control has an accessible name, every form field a label, every meaningful image an `alt` (a decorative one `alt=""`), and everything works by keyboard with a visible focus. How the UI library meets this is in `docs/rules/ui.md`; the lint, the axe scan and the manual checks that enforce it are in `docs/rules/testing.md`.
- Use the `@/*` import alias, strict TypeScript, JSDoc on exported functions, English comments.
- Tests live in a `tests/` folder next to the code they cover, never beside the source file.
- A new shared component gets its page in `docs/components/` and an index entry in the same change.
- This template ships no authentication and every route is public. Add the steps in `docs/rules/architecture.md` ("Authentication is not included") before any non-public route ships.
- Never commit `.env` or any secret.

## Task to doc

| Task                                                                       | Read                                        |
| -------------------------------------------------------------------------- | ------------------------------------------- |
| New folder, moving code between layers, a route, a provider, the API proxy | `docs/rules/architecture.md`                |
| API call, query hook, query keys, errors, token, forms                     | `docs/rules/data-layer.md`                  |
| Tests, e2e, checks before calling done, shared-component pages             | `docs/rules/testing.md`                     |
| UI library, notifications, styles                                          | `docs/rules/ui.md`, `docs/styles.md`        |
| Accessibility: markup, a new route or interactive element, the a11y checks | `docs/rules/ui.md`, `docs/rules/testing.md` |
| What shared pieces exist and how to use them                               | `docs/components/README.md`                 |
| Project overview, commands, index of all docs                              | `docs/README.md`                            |

## Documents and language

- `AGENTS.md` and everything under `docs/rules/` are English and contain no CJK characters.
- Every other page under `docs/` (`README.md`, `styles.md`, `components/`) is Traditional Chinese and records only what exists in the code.
- A new doc page follows the language of its folder: rules in English, records in Traditional Chinese.

## Adding a feature

1. Read the pages above for the task.
2. Create `src/modules/<feature>/` on the shape of `src/modules/home/`: `components/`, `hooks/`, `api/`, `types/`, `tests/` and `index.ts`, creating each folder when its first file is written.
3. Write the api functions and the key factory over `http`, then the query and mutation hooks (`docs/rules/data-layer.md`).
4. Add the route the way the Routing section below describes.
5. Add tests in the module's `tests/` folder (`docs/rules/testing.md`); add a Playwright spec when the feature is a user journey.
6. Record what shipped in the Traditional Chinese docs: the index in `docs/README.md`, and a page plus index entry in `docs/components/` for each new shared piece.
7. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test` (and `pnpm test:e2e` for a journey).

## Stack and commands

Stack: Vite 8 + React Router 8, React 19, TanStack React Query 5, axios, TypeScript 6, Vitest + Playwright, ESLint 10 + Prettier, pnpm.

- `pnpm dev` starts the app on port 5173 and forwards `/api` to the API on port 8000 (`API_HOST` overrides it).
- `pnpm lint`, `pnpm format:check` (fix with `pnpm format`), `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`.
- `pnpm build` and `pnpm start` (preview of the build) are for the release pipeline. Do not run a production build while developing.

## Routing

`src/app/` holds the router and the root component. A feature adds `src/modules/<feature>/routes.tsx` that exports the module's route array, each route rendering one module component, and spreads it into `src/app/router.tsx`.

## Docker

These rules apply when the project has a `Dockerfile`, a `docker-compose.yml` and a `.dockerignore`; a project that declined them has none of the three. The full rules are in `docs/rules/docker.md`.

- No secret enters an image. A server's runtime values come from `.env` through `env_file` and from `environment`; a web service reads no `env_file`, only build arguments and `environment`. The only build arguments allowed are `API_HOST` and `PART`, and `.dockerignore` keeps `.env`, `node_modules` and `todos` out of the build context.
- The image runs as a numeric non-root uid and never root: 1000, or 101 in the nginx image of a Vite project. It holds only the built output and, for a server, its production dependencies.
- `COMPOSE_PROJECT_NAME` in `.env` must be set. It names the compose project, so two projects on one machine never share a container or a volume.
- A server answers `GET /api/health` inside its container; its compose healthcheck reads that route through the image's own runtime, and a failing dependency check marks the container unhealthy. A web service's healthcheck reads `/`, never the API, so an API outage does not mark it unhealthy.
- Published ports bind to `127.0.0.1`; a proxy in front of the project is the way to open one wider.

## UI: shadcn/ui

Stack addition: shadcn/ui (Radix primitives through the `radix-ui` package) on Tailwind CSS 4 (through `postcss.config.mjs`), with `button`, `card` and `sonner` copied into `src/shared/components/ui/`.

- `src/shared/providers/UiProvider.tsx` mounts sonner's `<Toaster />` once; shadcn needs no other provider. `src/shared/styles/theme.ts`, the one source of design values, maps the palette onto shadcn's CSS variables.
- All user feedback goes through `useNotification()` from `src/shared/hooks/useNotification.ts` (exactly `success`, `error`, `warning`, `info`). Nothing else calls sonner's `toast`.
- Components come from the shadcn CLI (`components.json` holds the aliases) and are project code after that; classes merge through `cn` from `src/shared/utils/cn.ts`.
- Forms: add `react-hook-form`, `@hookform/resolvers` and `zod` with the first form (`docs/rules/ui.md`).
- The full rules are in `docs/rules/ui.md`.
