/* The light and dark button and the saved choice: theme.js, on the main page, the page of types and the visualizers. */
import { button, expect, test } from './site.js';

const HOME = 'index.html', TYPE = 'types.html#sorting', VISUALIZER = 'algorithms/sort-list/index.html';
const saved = page => page.evaluate(() => localStorage.getItem('algolens-theme'));

/* Is the page itself dark? Read from its background, which is what people see. */
const expectDark = (page, dark) => expect.poll(() => page.evaluate(() => {
  const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number);
  return r + g + b < 200 && theme.dark;
}), dark ? 'the page is dark' : 'the page is light').toBe(dark);

for (const url of [HOME, TYPE, VISUALIZER]) test.describe(url, () => {
  test('it follows the system until the button is pressed', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(url);
    await expectDark(page, false);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectDark(page, true);
    await button(page, 'Switch to light').click();
    await expectDark(page, false);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectDark(page, false);
  });

  test('the button says what it does, and its icon goes with that', async ({ page }) => {
    await page.goto(url);
    const strokes = async () => (await page.locator('.theme path').getAttribute('d')).match(/M/g).length;      // a moon is one line, a sun has eight rays round it
    await expect(button(page, 'Switch to dark')).toHaveAttribute('title', 'Switch to dark');
    expect(await strokes()).toBe(1);
    await button(page, 'Switch to dark').click();
    await expect(button(page, 'Switch to light')).toHaveAttribute('title', 'Switch to light');
    expect(await strokes()).toBe(9);
  });
});

test('the choice is kept on every page and on the next visit', async ({ page }) => {
  await page.goto(HOME);
  await button(page, 'Switch to dark').click();
  await page.reload();
  await expectDark(page, true);
  await page.goto(VISUALIZER);
  await expectDark(page, true);
});

test('choosing what the system shows is following it again', async ({ page }) => {
  await page.goto(HOME);
  await button(page, 'Switch to dark').click();
  expect(await saved(page)).toBe('dark');
  await button(page, 'Switch to light').click();
  expect(await saved(page)).toBe(null);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectDark(page, true);
});

test('the saved choice is there before the page is drawn, so it never flashes', async ({ page }) => {
  await page.goto(HOME);
  await button(page, 'Switch to dark').click();
  await page.addInitScript(() => new MutationObserver((_, watch) => {
    if (!document.body) return;
    window.first = document.documentElement.style.colorScheme;        // as the body begins, before anything in it
    watch.disconnect();
  }).observe(document, { childList: true, subtree: true }));
  await page.reload();
  expect(await page.evaluate(() => window.first)).toBe('dark');
});

test('other open tabs change with it', async ({ page, context }) => {
  const other = await context.newPage();
  await page.goto(HOME);
  await other.goto(VISUALIZER);
  await button(page, 'Switch to dark').click();
  await expectDark(other, true);
  await page.evaluate(() => localStorage.clear());
  await expectDark(other, false);
});

test('a page that comes back with Back looks up the choice again', async ({ page }) => {
  await page.goto(HOME);
  await page.evaluate(() => {                          // the way a browser wakes a page it had kept, after the choice was made on another one
    localStorage.setItem('algolens-theme', 'dark');
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await expectDark(page, true);
  await expect(button(page, 'Switch to light')).toBeVisible();
});

test('pictures change with the theme, whether the system or the button sets it', async ({ page }) => {
  await page.goto(TYPE);
  const picture = page.locator('article:visible picture img').first(), source = () => picture.evaluate(img => img.currentSrc.split('/').pop());
  await expect.poll(source).toBe('cover.webp');
  await button(page, 'Switch to dark').click();
  await expect.poll(source).toBe('cover-dark.webp');
  await expect(picture).toHaveCSS('opacity', '1');
  await button(page, 'Switch to light').click();
  await expect.poll(source).toBe('cover.webp');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(source).toBe('cover-dark.webp');
  await button(page, 'Switch to light').click();
  await expect.poll(source).toBe('cover.webp');
  await expect(picture).toHaveCSS('opacity', '1');
});

test('the scene is told once each time the look changes, and only then', async ({ page }) => {
  await page.goto(VISUALIZER);
  await page.evaluate(() => { window.told = 0; addEventListener('themechange', () => { window.told++; }); });
  await button(page, 'Switch to dark').click();
  expect(await page.evaluate(() => window.told)).toBe(1);
  await page.emulateMedia({ colorScheme: 'dark' });                    // it was dark already
  await expectDark(page, true);
  expect(await page.evaluate(() => window.told)).toBe(1);
});

test('the button works with storage turned off, and nonsense in storage is ignored', async ({ page }) => {
  await page.goto(HOME);
  await page.evaluate(() => localStorage.setItem('algolens-theme', 'purple'));
  await page.reload();
  for (const colorScheme of ['dark', 'light']) {
    await page.emulateMedia({ colorScheme });
    await expectDark(page, colorScheme === 'dark');
  }
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('off', 'SecurityError'); } }));
  await page.reload();
  await button(page, 'Switch to dark').click();
  await expectDark(page, true);
});
