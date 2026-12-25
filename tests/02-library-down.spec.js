const { test, expect } = require('@playwright/test');
const { openApp, search, scores } = require('./helpers');

test('when one library is down the others still answer', async ({ page }) => {
  await openApp(page, { imslp: 502, mutopia: 429 });
  await search(page, 'fur elise');
  await expect(scores(page)).toHaveCount(1);
  await expect(scores(page)).toContainText('Internet Archive');
  await expect(page.getByTitle(/^Couldn't search IMSLP: /)).toBeVisible();
  await expect(page.getByTitle('Couldn\'t search Mutopia: busy, try again in a minute')).toBeVisible();
});
