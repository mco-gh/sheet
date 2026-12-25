const { test, expect } = require('@playwright/test');
const { score, openApp, search, scores, pickInstrument } = require('./helpers');

test('a search with no scores says so and suggests other places', async ({ page }) => {
  await openApp(page, { imslp: [], mutopia: [], archive: [] });
  await search(page, 'moon river');
  await expect(page.getByText('No free scores matched “moon river”.')).toBeVisible();
  await expect(page.getByRole('link', { name: /MuseScore/ })).toHaveAttribute('href', 'https://musescore.com/sheetmusic?text=moon%20river%20piano');
});

test('with nothing for your instrument, versions for others are shown', async ({ page }) => {
  await openApp(page, { imslp: [score('imslp', 'Moon River', 'piano')], mutopia: [], archive: [] });
  await pickInstrument(page, 'Trumpet');
  await search(page, 'moon river');
  await expect(page.getByText(/^None of these are written for trumpet/)).toBeVisible();
  await expect(page.getByText('1 version for other instruments')).toBeVisible();
  await expect(scores(page)).toHaveCount(1); // opened already
});
