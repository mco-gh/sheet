const { test, expect } = require('@playwright/test');
const { openApp, button, search, scores, pickInstrument } = require('./helpers');

test('the page and the results change language together', async ({ page }) => {
  await openApp(page);
  await search(page, 'fur elise');
  await expect(scores(page)).toHaveCount(3);
  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();
  await expect(page.getByRole('heading', { name: '« fur elise » pour piano' })).toBeVisible();
  await expect(scores(page).first()).toContainText('Piano solo');

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Chercher' })).toBeVisible();
  await pickInstrument(page, 'Guitare');
  await expect(page.getByRole('heading', { name: 'Des partitions gratuites pour guitare' })).toBeVisible();
});
