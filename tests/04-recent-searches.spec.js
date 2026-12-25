const { test, expect } = require('@playwright/test');
const { openApp, button, search, scores } = require('./helpers');

test('recent searches are offered again until forgotten', async ({ page }) => {
  const searches = await openApp(page);
  await expect(button(page, 'Moonlight Sonata')).toBeVisible(); // an idea for piano
  await search(page, 'fur elise');
  await expect(scores(page)).toHaveCount(3);
  await search(page, 'nocturne');
  await page.goto('/');
  const recent = page.getByRole('list', { name: 'Recent' }).getByRole('button');
  await expect(recent.nth(0)).toHaveText('nocturne');
  await expect(recent.nth(1)).toHaveText('fur elise');

  await recent.nth(1).click();
  await expect(scores(page)).toHaveCount(3);
  expect(searches.at(-1)).toBe('fur elise');

  await button(page, 'Settings').click();
  await button(page, 'Forget recent searches').click();
  await button(page, 'Done').click();
  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Try' })).toBeVisible();
  await expect(button(page, 'nocturne')).toHaveCount(0);
});

test('a search has its own link, and Back returns to the one before', async ({ page }) => {
  await openApp(page, { at: '/?q=fur+elise&i=guitar' });
  await expect(page.getByRole('heading', { name: '“fur elise” for guitar' })).toBeVisible();
  await search(page, 'nocturne');
  await expect(page.getByRole('heading', { name: '“nocturne” for guitar' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: '“fur elise” for guitar' })).toBeVisible();
  await expect(page.getByRole('searchbox')).toHaveValue('fur elise');
});
