import { expect, test } from '@playwright/test';

test('home shows Welcome styled by shadcn and Tailwind', async ({ page }) => {
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1, name: 'Welcome' });
  await expect(title).toBeVisible();
  // `font-medium` comes from the Card's own classes and `text-2xl` from
  // Tailwind: without the stylesheet the heading is a div at 16px, weight 400.
  await expect(title).toHaveCSS('font-weight', '500');
  await expect(title).toHaveCSS('font-size', '24px');
  // `--card-foreground` is mapped from palette.text and `--card` from
  // palette.surface in src/shared/styles/theme.ts; `bg-card` exists only
  // through the `@theme inline` mapping in global.css.
  await expect(title).toHaveCSS('color', 'rgb(15, 23, 42)');
  await expect(page.locator('[data-slot="card"]')).toHaveCSS(
    'background-color',
    'rgb(248, 250, 252)',
  );
});
