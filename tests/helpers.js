const { expect } = require('@playwright/test');

// What the three libraries answer in the tests. The app only sees these; no
// test reaches IMSLP, Mutopia or the Internet Archive. The first two come
// through mco.dev's own /api/sheet, whose code lives in the mco.dev repo.
const score = (source, title, forText, more = {}) => ({
  source, title, composer: 'Ludwig van Beethoven', forText, instruments: forText.toLowerCase(), year: '1810',
  style: 'Classical', license: 'Public domain', url: `https://${source}.test/${encodeURIComponent(title)}`, files: 1, ...more,
});

const LIBRARIES = {
  imslp: [
    score('imslp', 'Für Elise', 'piano', { files: 12, instruments: 'piano, guitar' }),
    score('imslp', 'Für Elise Fantasy', 'violin, piano'),
  ],
  mutopia: [
    score('mutopia', 'Für Elise Duet', 'Guitar', { pdf: 'https://mutopia.test/duet.pdf', midi: 'https://mutopia.test/duet.mid' }),
  ],
  archive: [
    { identifier: 'furelise1898', title: 'Für Elise', creator: 'Ludwig van Beethoven, 1770-1827', year: 1898, subject: ['Sheet music', 'Songs with piano', 'public domain'] },
    { identifier: 'other', title: 'Something else', subject: ['Sheet music'] },
  ],
};

/**
 * Open the app with pretend libraries. Pass a list to change what a library
 * finds, or a number to make it fail with that status.
 */
async function openApp(page, { at = '/', ...answers } = {}) {
  const searches = [];
  const libraries = { ...LIBRARIES, ...answers };
  const reply = (route, answer, wrap) =>
    route.fulfill(typeof answer === 'number' ? { status: answer, json: { error: 'down' }, headers: { 'access-control-allow-origin': '*' } }
      : { json: wrap(answer), headers: { 'access-control-allow-origin': '*' } });
  await page.route('**/api/sheet?*', (route) => {
    const { searchParams } = new URL(route.request().url());
    searches.push(searchParams.get('q'));
    return reply(route, libraries[searchParams.get('src')], (results) => ({ results }));
  });
  await page.route('https://archive.org/**', (route) => route.request().url().includes('advancedsearch')
    ? reply(route, libraries.archive, (docs) => ({ response: { docs } })) : route.abort());
  await page.goto(at);
  return searches;
}

const button = (page, name) => page.getByRole('button', { name, exact: true });

async function search(page, song) {
  await page.getByRole('searchbox', { name: 'Song or piece' }).fill(song);
  await button(page, 'Find music').click();
}

/** The scores on show, best first, as "Title (library)". */
const scores = (page) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 3 }), visible: true });

const pickInstrument = (page, name) => page.getByRole('group', { name: 'Instrument' }).locator('label', { hasText: new RegExp(`^${name}$`) }).click();

module.exports = { score, openApp, button, search, scores, pickInstrument, expect };
