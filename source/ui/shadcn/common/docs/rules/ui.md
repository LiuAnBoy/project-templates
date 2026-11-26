# UI

This project uses shadcn/ui (the `radix-nova` style, Radix primitives through the `radix-ui` package) on Tailwind CSS 4, chosen when the project was created. Use shadcn's components for every piece of UI; do not add a second component library.

## What exists

- `components.json` holds the shadcn CLI's settings: the style, the stylesheet (`src/shared/styles/global.css`), CSS variables on, the lucide icon library and the aliases `@/shared/components/ui` (for `ui` and `components`), `@/shared/hooks` and `@/shared/utils/cn`.
- `src/shared/components/ui/` holds the three components the CLI produced, `button.tsx`, `card.tsx` and `sonner.tsx`. They are project code now; `docs/components/ui-primitives.md` describes them.
- `src/shared/styles/global.css` imports `tailwindcss`, `tw-animate-css` and `shadcn/tailwind.css`, holds the `@theme inline` mapping of shadcn's variables to Tailwind colour names, and is loaded once by the root layout (Next.js) or the entry point (Vite). Tailwind runs through `postcss.config.mjs` with `@tailwindcss/postcss`.
- `src/shared/providers/UiProvider.tsx` mounts sonner's `Toaster` once. shadcn's components need no context provider.
- `src/shared/styles/theme.ts` holds the palette, radius and font, their mapping onto shadcn's variables, and the toast placement, number of visible toasts and toast duration.
- `src/shared/utils/cn.ts` is the class-name helper.
- `src/shared/hooks/useNotification.ts` is the notification hook.

## Rules

- Every site-wide colour, font, radius and spacing value comes from `src/shared/styles/theme.ts`, the one source of the whole site's style. It exports `palette`, `radius`, `fontFamily` and `cssVariables`, then shadcn's own variables (`--background`, `--foreground`, `--card`, `--primary`, `--primary-foreground`, `--muted-foreground`, `--border`, `--input`, `--ring`, `--radius` and the others the shipped components read) set from them. `ThemeVariables` publishes `cssVariables` on the root and `global.css` reads them. No hex colour or font literal appears in `modules/` or in shared components, and there is no top-level `src/styles/`.
- `global.css` declares no variable value: it only maps variables to Tailwind names. Do not redeclare a variable there, and do not add a `.dark` block, because the template has a light theme only (`sonner.tsx` passes a fixed light theme and `next-themes` is not installed).
- Style with Tailwind utility classes and shadcn's tokens (`bg-card`, `text-foreground`, `text-muted-foreground`). Classes are merged through `cn`, never by string concatenation. Project code imports it from `@/shared/utils/cn`. A file the CLI wrote under `src/shared/components/ui/` imports the `cn` package itself, which is the same function (`cn.ts` re-exports it), and keeps that import, so a component added later needs no edit for it.
- Add a component with the CLI, from the project root: `pnpm exec shadcn add <name>`, which runs the CLI version pinned in `package.json`. Then run prettier on the new file and check it against the rules below before it is committed.
- A file under `src/shared/components/ui/` exports components only, so the Vite lint rule `react-refresh/only-export-components` holds: a `cva` variants object stays unexported (`buttonVariants` in `button.tsx`). Import a variants object from the file only by moving the styles into a component.
- Every exported component has a JSDoc block, as the rest of the project does.
- The files are formatted with the project's prettier (single quotes, semicolons), not as the CLI writes them.
- `sonner.tsx` passes `theme="light"` and does not import `next-themes`. A new component whose CLI output reads `useTheme` is changed the same way.
- `CardTitle` renders a `div`. The title that names the page or a section is given `role="heading"` and `aria-level`; a page has exactly one level-1 heading.
- A component that uses state, an effect, a context or an event handler of its own is a client component under Next.js (`'use client'` at the top of the file). A file that only renders markup needs no directive: `button.tsx` (Radix's `Slot` passes props to its child and holds no state) and `card.tsx` run as server components, and `sonner.tsx` only renders the `Toaster` of the `sonner` package, which ships the directive itself.
- Import icons from `lucide-react` by name.

## The notification rule

User feedback goes through `useNotification()` from `src/shared/hooks/useNotification.ts`, which returns exactly four methods:

```ts
export interface Notification {
  success(message: string): void;
  error(message: string): void;
  warning(message: string): void;
  info(message: string): void;
}
```

- Components call `useNotification()`. Nothing outside that file calls sonner's `toast`. Why: wording, placement and duration change in one place, and a library swap touches one file.
- Each method calls the `toast` method of the same name.
- The hook is called from event handlers and mutation callbacks, never from query hooks (see `data-layer.md`).
- A message the user must act on later is a dialog, not a notification, because notifications dismiss themselves.
- `toast` is a plain function, so the hook needs no provider to run; the host that shows toasts is mounted by `UiProvider`.

## Accessibility

WCAG 2.2 AA is met with shadcn's components as follows (checked against `radix-ui` 1.8.1 and `sonner` 2.0.8). The checks that enforce it are in `testing.md`.

- Form fields: every control has a label. Use a `label` element tied to the control by `htmlFor` and `id`, or the library's `Label` once it is added with the CLI; a field with no visible label gets an `aria-label`. Show a field's error text beside it and mark the control `aria-invalid` (shadcn's classes style `aria-invalid`).
- Icon-only controls: pass `aria-label` on a `Button` that holds only an icon, and hide the icon itself from the tree with `aria-hidden` (the `icon` sizes of `Button` do not name the button).
- Dialogs: the Radix dialog parts carry the name. `Dialog.Content` takes its accessible name from a `Dialog.Title` inside it and its description from a `Dialog.Description`; without a title it has no name. Every dialog has a title, and one the design does not show is wrapped in `VisuallyHidden` from `radix-ui`. Radix traps focus inside an open dialog and returns it to the trigger on close; do not stop either.
- Focus: the `Button` shows a focus ring on keyboard focus (`focus-visible`). Do not remove it with `outline-none` unless the same element draws its own `focus-visible` indicator, as the shipped components do.
- Contrast: text meets 4.5:1 and interface parts meet 3:1. In `theme.ts`, `text` (`--foreground`) is 17.85:1 on `background` and 17.06:1 on `surface` (`--card`, `--muted`), `textSecondary` (`--muted-foreground`) is 7.58:1 on `background` and 7.24:1 on `surface`, `primary` is 8.72:1 on `background` and 8.34:1 on `surface`, and the primary button's `primary-foreground` text on `primary` is 8.72:1 (5.31:1 on its `hover:bg-primary/80` blend). `danger` (`--destructive`) is 6.47:1 on `background`, and 5.45:1 on the `bg-destructive/10` fill of the destructive button (4.59:1 on its hover fill). The focus ring `ring` is `text`, so the `ring-ring/50` halo is 3.41:1 on `background` and the full-colour `border-ring` is 17.85:1. `borderStrong` (`--input`), the boundary of a form field, is 4.76:1 on `background` and 4.55:1 on `surface`. `border` (`--border`) is 1.23:1: it is decorative, so it is never the only boundary of an input or the only sign of a control. A new colour pair is checked before it enters `theme.ts`.
- Target size: a pointer target is at least 24 by 24 CSS pixels. `Button` sizes `xs` and `icon-xs` are 24 pixels high; the scan reports a smaller one.
- Notifications: sonner's host is a `section` named "Notifications alt+T" with `aria-live="polite"`, so every toast is announced politely, an error included, and the hotkey moves focus to it. A toast's close button, when enabled, is named "Close toast". `UiProvider` shows at most three and hides each after four seconds, so nothing the user must read or act on goes into a toast (the notification rule).

## Forms

Add `react-hook-form`, `@hookform/resolvers` and `zod` with the first form. Use shadcn's form components, added with the CLI, with `react-hook-form` and a zod schema through `zodResolver` from `@hookform/resolvers/zod`. Pass the field's error text to the component's invalid state. Keep field validation in the schema and show the server's `message` through the notification hook with `getErrorMessage`.
