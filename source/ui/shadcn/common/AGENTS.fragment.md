## UI: shadcn/ui

Stack addition: shadcn/ui (Radix primitives through the `radix-ui` package) on Tailwind CSS 4 (through `postcss.config.mjs`), with `button`, `card` and `sonner` copied into `src/shared/components/ui/`.

- `src/shared/providers/UiProvider.tsx` mounts sonner's `<Toaster />` once; shadcn needs no other provider. `src/shared/styles/theme.ts`, the one source of design values, maps the palette onto shadcn's CSS variables.
- All user feedback goes through `useNotification()` from `src/shared/hooks/useNotification.ts` (exactly `success`, `error`, `warning`, `info`). Nothing else calls sonner's `toast`.
- Components come from the shadcn CLI (`components.json` holds the aliases) and are project code after that; classes merge through `cn` from `src/shared/utils/cn.ts`.
- Forms: add `react-hook-form`, `@hookform/resolvers` and `zod` with the first form (`docs/rules/ui.md`).
- The full rules are in `docs/rules/ui.md`.
