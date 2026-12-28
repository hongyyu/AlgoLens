/* From small phones to wide screens: nothing sticks out at the side, and what matters is on the first screen. page.css and site.css. */
import { button, expect, PAGES, test } from './site.js';

const VISUALIZERS = Object.values(PAGES).map(page => `${page.folder}/index.html`);
const open = async (page, url) => { await page.goto(url); await page.evaluate(() => document.fonts.ready); };

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1000, 700], [1920, 1080]]) test(`nothing sticks out at ${width} × ${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  for (const url of ['index.html', 'types.html', 'types.html#depth-first-search', ...VISUALIZERS]) {
    await open(page, url);
    const outside = await page.evaluate(() => [...document.querySelectorAll('a, button, input, select, h1, h2, #say, #lines')]
      .filter(part => part.checkVisibility() && !part.closest('.sr, #tabs, .fills'))      // on a phone the last two scroll sideways by themselves
      .filter(part => { const { left, right } = part.getBoundingClientRect(); return left < -.5 || right > innerWidth + .5; })
      .map(part => part.outerHTML.slice(0, 90)));
    expect(outside, url).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
  }
});

test('the main page fits the window, with the way in on it', async ({ page }) => {
  for (const [width, height] of [[320, 568], [390, 664], [844, 390], [1000, 600], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await open(page, 'index.html');
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${width} × ${height}`).toBeLessThanOrEqual(0);
    const { y, height: tall } = await page.getByRole('link', { name: 'Choose an algorithm type' }).boundingBox();
    expect(y > 0 && y + tall < height, `${width} × ${height}`).toBe(true);
  }
});

test('on a phone the play button is on the first screen, and so is the line that runs', async ({ page }) => {
  for (const [width, height] of [[375, 667], [390, 664]]) for (const url of VISUALIZERS) {
    await page.setViewportSize({ width, height });
    await open(page, url);
    const play = await button(page, 'Play').boundingBox(), line = page.locator('#lineNow');
    expect(play.y + play.height, `${url} at ${width} × ${height}`).toBeLessThan(height);
    await expect(line).toBeVisible();
    expect(await page.locator('#lines .now code').innerText()).toContain((await line.innerText()).trim());
  }
});

test('on a wide screen a visualizer fits the window, with the playback pane over the scene', async ({ page }) => {
  for (const [width, height] of [[1000, 700], [1280, 800], [1920, 1080]]) for (const url of VISUALIZERS) {
    await page.setViewportSize({ width, height });
    await open(page, url);
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
    const [stage, pane] = await Promise.all(['#stage', '#dock'].map(part => page.locator(part).boundingBox()));
    expect(pane.x > stage.x && pane.y > stage.y && pane.x + pane.width < stage.x + stage.width && pane.y + pane.height < stage.y + stage.height, `${url} at ${width} × ${height}`).toBe(true);
    await expect(page.locator('#lineNow')).toBeHidden();
  }
});

test('on the smallest phone the theme button leaves the name readable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page, 'index.html');
  const name = await page.locator('.logo').evaluate(h1 => { const words = document.createRange(); words.selectNodeContents(h1); return words.getBoundingClientRect().right; });
  expect(name).toBeLessThan((await page.locator('.theme').boundingBox()).x);
});
