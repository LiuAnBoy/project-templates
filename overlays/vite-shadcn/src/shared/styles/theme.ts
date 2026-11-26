/**
 * The one source of every site-wide design value: the palette, radius and font
 * below, mapped onto shadcn's own CSS variables. `ThemeVariables` publishes
 * `cssVariables` on the root, unlayered, and `global.css` maps the variables
 * to Tailwind colour names. Change values here, never as literals in
 * components or in `global.css`.
 */

/** Brand and surface colours. */
export const palette = {
  primary: '#1e40af',
  danger: '#b91c1c',
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#0f172a',
  textSecondary: '#475569',
  /** Decorative separators only: 1.23:1 on `background`, below 3:1. */
  border: '#e2e8f0',
  /** The boundary of a form field: 4.76:1 on `background`. */
  borderStrong: '#64748b',
};

/** Corner radius in pixels. */
export const radius = 8;

/** Font family of the whole site. */
export const fontFamily =
  "system-ui, -apple-system, 'Segoe UI', 'Noto Sans TC', sans-serif";

/** Toast settings that live in code: where the host sits, how many show, how long. */
export const TOAST_PLACEMENT = 'top-right' as const;
export const TOAST_MAX_VISIBLE = 3;
export const TOAST_TIMEOUT_MS = 4000;

/** The values above as CSS custom properties, set once on the root by `ThemeVariables`. */
export const cssVariables: Record<string, string> = {
  '--theme-font-family': fontFamily,
  // shadcn tokens, mapped from the palette.
  '--background': palette.background,
  '--foreground': palette.text,
  '--card': palette.surface,
  '--card-foreground': palette.text,
  '--popover': palette.background,
  '--popover-foreground': palette.text,
  '--primary': palette.primary,
  '--primary-foreground': palette.background,
  '--secondary': palette.surface,
  '--secondary-foreground': palette.text,
  '--muted': palette.surface,
  '--muted-foreground': palette.textSecondary,
  '--accent': palette.surface,
  '--accent-foreground': palette.text,
  '--destructive': palette.danger,
  '--border': palette.border,
  '--input': palette.borderStrong,
  '--ring': palette.text,
  '--radius': `${radius / 16}rem`,
};
