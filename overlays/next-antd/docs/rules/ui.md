# UI

This project uses Ant Design 6 (`antd`), chosen when the project was created. Use antd's own components for every piece of UI; do not add a second component library or a styling framework.

## What exists

- `src/shared/providers/UiProvider.tsx` mounts `ConfigProvider` (Traditional Chinese locale `zh_TW`, theme `appTheme`) around antd's `App`. `AppProviders.tsx` composes it outside `QueryProvider`.
- `src/shared/styles/theme.ts` exports the palette, `cssVariables` and `appTheme`, the antd theme tokens built from the palette.
- `src/shared/hooks/useNotification.ts` is the notification hook.
- Under Next.js, `src/app/layout.tsx` wraps the tree in `AntdRegistry` (`@ant-design/nextjs-registry`), which puts the first-screen styles into the server-rendered HTML. Keep it outermost in the body.

## Rules

- Every site-wide colour, font, radius and spacing value comes from `src/shared/styles/theme.ts`, the one source of the whole site's style. It exports `palette`, `radius`, `fontFamily` and `cssVariables`, then `appTheme` built from them, which `UiProvider` passes to `ConfigProvider`. `ThemeVariables` publishes `cssVariables` on the root and `global.css` reads them. No hex colour or font literal appears in `modules/` or in shared components, and there is no top-level `src/styles/`.
- Design values are antd tokens in `appTheme`. Do not override antd classes with global CSS and do not repeat colour literals per component.
- Components that use antd hooks or state are client components under Next.js (`'use client'` at the top of the file).
- Modals and confirm dialogs come from `App.useApp().modal`, never from static `Modal.confirm`, because static calls cannot see the theme or locale.
- Add `@ant-design/icons` with the first icon, and import icons by name.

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

- Components call `useNotification()`. Nothing outside that file calls antd's `message` or `notification`. Why: wording, placement and duration change in one place, and a library swap touches one file.
- The hook is called from event handlers and mutation callbacks, never from query hooks (see `data-layer.md`).
- A message the user must act on later is a dialog, not a notification, because notifications dismiss themselves.
- The hook reads `App.useApp()`, so it needs `UiProvider` above it. A test that renders a component using the hook renders it inside `UiProvider`; antd also needs `window.matchMedia`, which jsdom lacks, so such a test defines a stub as `useNotification.test.tsx` does.
- The returned object is memoised, so it is safe as an effect dependency.

## Accessibility

WCAG 2.2 AA is met with antd's components as follows (checked against `antd` 6.7.0). The checks that enforce it are in `testing.md`.

- Form fields: a `Form.Item` with `name` gives its field an `id`, ties its `label` to the field, and sets `aria-required` for a required rule, `aria-invalid` when it shows an error and `aria-describedby` to its help or error text. Every `Form.Item` therefore carries a `label`; a field with no visible label gets an `aria-label` on the control.
- Icon-only controls: antd adds no accessible name to a `Button` that holds only an icon. Pass `aria-label` on it, and on any other control that shows only an icon.
- Dialogs: `Modal` (and `modal` from `App.useApp()`) renders `role="dialog"` and `aria-modal="true"`, and names itself from its `title` through `aria-labelledby`, so every modal gets a `title`. Focus is held inside the open modal, Escape closes it, and focus returns to the control that opened it. Do not turn off `keyboard` or `focusTriggerAfterClose`.
- Focus: antd draws its own `:focus-visible` outline. Do not remove it with global CSS; the rule above already forbids overriding antd classes.
- Contrast: text meets 4.5:1 and interface parts meet 3:1. In `theme.ts`, `text` is 15.97:1 on `background` and 15.27:1 on `surface`, and `textSecondary` is 7.58:1 on `background` and 7.24:1 on `surface`. `primary` (`#1677ff`) is 4.10:1 on `background`: it meets 3:1 for interface parts but not 4.5:1 for text. Do not set text in `colorPrimary`, and do not put white text on a primary-filled `Button`, unless `palette.primary` is darkened in `theme.ts` in the same change. `border` (`#e2e8f0`) is 1.23:1 on `background`, below 3:1, and `appTheme` passes it to antd as `colorBorder`, the outline of every `Input`, `Select` and other field. It is enough for a divider, which is decorative, and not for a field whose border is its only boundary: the change that adds the first form gives fields a border colour that reaches 3:1, in `theme.ts`. The scan does not report it, because axe checks the contrast of text only.
- Target size: a pointer target is at least 24 by 24 CSS pixels. The scan reports one that is smaller.
- Notifications: each `notification.*` call opens an element with `role="alert"`, which screen readers announce at once, and a close button named from the locale's "close" text. The hook passes the message as the `title` and sets no description. A notification lasts 4.5 seconds, and hovering it pauses the timer.

## Forms

Use antd's `Form` and `Form.Item` with `name` and `rules`; keep `Form.useForm()` in the component and call the mutation from the submit handler. Show the server's `message` through the notification hook with `getErrorMessage`.
