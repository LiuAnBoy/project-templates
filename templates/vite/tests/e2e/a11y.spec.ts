import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Every route the template ships; a new route joins this list in the same change. */
const routes = ['/', '/no-such-page'];

/** The WCAG 2.0, 2.1 and 2.2 level A and AA rules. */
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const route of routes) {
  test(`${route} has no accessibility violations`, async ({ page }) => {
    await page.goto(route);
    // A scan of a page that has not rendered yet finds nothing and passes.
    await expect(page.getByRole('main')).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(results.violations).toEqual([]);
  });
}
