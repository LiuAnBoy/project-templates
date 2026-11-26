# Testing and checks

Tests guard a module's contract and the risky paths, not every branch.

## Checks before calling a change done

Run in this order, using the scripts of `package.json`:

1. `pnpm lint` (this includes the accessibility rules; see "Accessibility")
2. `pnpm format:check` (run `pnpm format` first to fix)
3. `pnpm typecheck`
4. `pnpm test`
5. `pnpm test:e2e` when a route, a user journey or the markup of a page changed (this includes the accessibility scan)
6. A keyboard pass by hand when the change adds or alters an interactive element: Tab through it, check the order, the visible focus and that every control works without a mouse (see "What the scan cannot see")

Do not run a production build while developing. Typecheck and lint cover application code; `pnpm build` belongs to the release pipeline. While working, run only the tests of the modules you touched (`pnpm exec vitest run src/modules/<feature>`); run the whole suite once when the work is finished.

## Unit and component tests: Vitest with Testing Library

- Vitest with `jsdom` and `@testing-library/react`. The config sets `environment: 'jsdom'`, resolves the `@` alias from `tsconfig.json`, and loads `src/test/setup.ts`, which registers the `jest-dom` matchers and cleans up after each test.
- Tests live in a `tests/` folder next to the code they cover: `src/shared/http/tests/http.test.ts`, `src/modules/home/tests/HomePage.test.tsx`. Name a file for its subject and a test for the behaviour. Do not put tests beside the source file.
- Test what a user sees: render, interact by role or label, assert on text. Do not assert on component internals or snapshot whole trees. Add `@testing-library/user-event` when a test needs real interaction.
- A component that uses React Query renders inside a `QueryClientProvider` with a fresh client per test and `retry: false`.
- Mock at the api-function boundary (`vi.mock` of the module's `api`). Never mock `axios` in feature tests.
- The wrapper has its own tests, `src/shared/http/tests/http.test.ts`. They replace the transport by setting `httpClient.defaults.adapter`, and guard envelope unwrapping, the list helper, `HttpError` from a failure body, `NetworkError`, `TimeoutError`, cancellation passthrough, the 401 handler and the token provider. Keep them green when the wrapper changes.
- Worth a test: a query-key factory (shape stability), a mutation's invalidation, form validation, and any logic that moves money or deletes data. Not worth one: presentational markup, library behaviour, what the type checker proves.

### Test helpers

- `src/test/renderWithProviders.tsx` renders a component inside the real `AppProviders`, so it works with any UI library and any `useNotification`. It adds a fresh `QueryClient` (`retry: false`, `gcTime: 0`) inside, so no cache leaks between tests, and returns it as `queryClient`. In a Vite project it also wraps a memory router and takes `route`. Prefer it over hand-built wrappers; a UI overlay that needs a different wrapper ships its own file at the same path.
- `src/test/matchMedia.ts` installs a controllable `window.matchMedia`: `installMatchMedia(matching)` takes the queries that match at first, `set(query, matches)` flips one and notifies its listeners, `listenerCount(query)` counts them, and `restoreMatchMedia()` puts the original back (call it in `afterEach`). jsdom has no `matchMedia`, and UI libraries and `useMediaQuery` read it.
- Error pages are guarded by a component test in `src/app/tests/` (a thrown error renders the error page, an unknown route renders not-found) and by `tests/e2e/not-found.spec.ts`.

## End to end: Playwright

- `pnpm test:e2e` runs `playwright test`. The config starts the app itself on its own port (see `playwright.config.ts`), so nothing needs to be running, and it reuses a server already on that port only outside CI.
- Specs live in `tests/e2e/`, one per user journey. Select by role, label or text; avoid CSS selectors.
- Seed data through the API or a test database, never through another spec's leftovers; each spec is independent.
- Credentials for e2e come from environment variables of the test stack; examples in specs use fake accounts such as `user@example.com`.
- `playwright-report/` and `test-results/` are gitignored. The first run on a machine needs `pnpm exec playwright install chromium`.

## Accessibility

The always-rule is WCAG 2.2 AA. Two automatic checks guard it, and a third part stays manual. How the UI library meets the standard is in `docs/rules/ui.md`.

### Lint

- `pnpm lint` runs the recommended rule set of `eslint-plugin-jsx-a11y` on every `.ts` and `.tsx` file: a missing `alt`, an invalid `aria-*` attribute or role, a click handler on a non-interactive element, a label without a control, an unnamed heading or anchor.
- Where the plugin comes from differs by framework, and the rule set does not. A Vite project registers the plugin through its flat recommended config in `eslint.config.mjs`. A Next.js project adds only that config's rules, because `eslint-config-next` already registers the plugin and a plugin registered twice fails.
- The plugin's own recommended set turns three rules off (`anchor-ambiguous-text`, `control-has-associated-label`, `label-has-for`). That is the plugin's choice and stays; the scan and review cover those cases.
- Fix a lint error in the markup. Disable a rule only on the line it concerns, with the reason written beside the disable comment (`// eslint-disable-next-line jsx-a11y/... -- <reason>`). A rule is never turned off in `eslint.config.mjs`.

### The accessibility scan

- `tests/e2e/a11y.spec.ts` opens each route of its `routes` constant in Chromium, waits until the page's `main` landmark is visible, and runs axe (`@axe-core/playwright`) with the tags in its `tags` constant: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa`, the WCAG 2.0, 2.1 and 2.2 level A and AA rules. The spec fails on any violation. No rule is disabled, and the scan includes colour contrast and, through `wcag22aa`, the 24-pixel target size.
- The wait is what makes the scan read the rendered page: axe run on a page that has not rendered finds nothing and passes. Every page therefore has one `main` element, and a spec that scans a state of its own waits for that state to be visible first.
- The routes are `/` and `/no-such-page`, the two the template ships. A new route joins the `routes` list in the same change as the route.
- A state behind interaction (an open dialog, a toast, an expanded menu, a form with errors) is not in that list. Scan it in the spec of the journey that reaches it: reach the state, then run `AxeBuilder` with the same tags and expect an empty violation list.
- A UI overlay never replaces `a11y.spec.ts`, so every UI library is scanned by the same file. A page or component that fails is fixed where it lives. Do not exclude an element or disable a rule to get a pass; the one exception is an element the project does not own, such as a dev-server overlay, which is excluded by selector and with a comment saying why.

### What the scan cannot see

Lint and axe prove that markup is well formed, not that it is usable. Check these by hand, with the keyboard and with the page zoomed to 200 percent:

- Keyboard order: Tab and Shift+Tab visit controls in reading order, nothing is skipped, and nothing traps focus except an open dialog.
- Focus visibility: the focused control always shows a clear indicator, and no style removes the outline without replacing it.
- Meaningful names: an accessible name exists for every control (the scan checks that), and it says what the control does ("Delete invoice", not "Button" or "Click here").
- Focus after a change: opening a dialog moves focus into it, and closing it returns focus to the control that opened it.

## Shared component docs

A new shared component gets, in the same change:

1. A doc page in `docs/components/` (props, usage example, states, accessibility notes).
2. An entry in `docs/components/README.md`: name, one-line purpose, link to the page.

A change to a shared component's props updates its page. Reviewing a shared component without its page and index entry is incomplete.
