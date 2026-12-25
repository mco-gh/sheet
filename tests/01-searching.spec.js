const { test, expect } = require('@playwright/test');
const { openApp, search, scores, pickInstrument } = require('./helpers');

test('scores for your instrument come first, and changing it re-ranks them', async ({ page }) => {
  await openApp(page);
  await search(page, 'fur elise');
  await expect(page.getByRole('heading', { name: '“fur elise” for piano' })).toBeVisible();

  // Just piano first, then piano with others; the guitar duet is set apart.
  await expect(scores(page)).toHaveCount(3);
  await expect(scores(page).nth(0)).toContainText(/IMSLP.*Piano only.*Für Elise.*Ludwig van Beethoven · 1810.*Classical · 12 PDFs · Public domain/s);
  await expect(scores(page).nth(1)).toContainText(/Internet Archive.*With piano.*Für Elise.*Ludwig van Beethoven · 1898/s);
  await expect(scores(page).nth(2)).toContainText(/IMSLP.*With piano.*Für Elise Fantasy/s);
  await expect(scores(page).nth(0).getByRole('link', { name: 'Scores on IMSLP' })).toHaveAttribute('href', 'https://imslp.test/F%C3%BCr%20Elise');
  await page.getByText('1 more version for other instruments').click();
  await expect(scores(page)).toHaveCount(4);

  await pickInstrument(page, 'Guitar');
  await expect(page.getByRole('heading', { name: '“fur elise” for guitar' })).toBeVisible();
  await expect(scores(page).nth(0)).toContainText(/Mutopia.*Guitar only.*Für Elise Duet/s);
  await expect(scores(page).nth(0).getByRole('link', { name: 'PDF', exact: true })).toHaveAttribute('href', 'https://mutopia.test/duet.pdf');
  await expect(scores(page).nth(1)).toContainText(/Has a guitar arrangement.*Für Elise/s);
});

test('a rarer instrument can be picked, and is remembered', async ({ page }) => {
  await openApp(page);
  await page.getByRole('button', { name: /^More instruments/ }).click();
  await pickInstrument(page, 'Bassoon');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Free sheet music for bassoon' })).toBeVisible();
});
