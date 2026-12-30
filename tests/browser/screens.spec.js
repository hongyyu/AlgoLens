/* From small phones to wide screens: nothing sticks out at the side, and what matters is on the first screen. page.css and site.css. */
import { button, expect, PAGES, test } from './site.js';

const open = async (page, url) => { await page.goto(url); await page.evaluate(() => document.fonts.ready); };

// what sticks out at the side, and how far the page can be moved sideways
const outside = page => page.evaluate(() => [...[...document.querySelectorAll('a, button, input, select, h1, h2, #say, #lines, #costs, #costs b')]
  .filter(part => part.checkVisibility() && !part.closest('.sr, #tabs, .fills'))      // on a phone the last two scroll sideways by themselves
  .filter(part => { const { left, right } = part.getBoundingClientRect(); return left < -.5 || right > innerWidth + .5; })
  .map(part => part.outerHTML.slice(0, 90)), ...document.documentElement.scrollWidth > innerWidth ? ['the page scrolls sideways'] : []]);

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1000, 700], [1920, 1080]]) test(`nothing sticks out at ${width} × ${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  for (const url of ['index.html', 'types.html', 'types.html#depth-first-search', 'types.html#heap-stack-queue-hash-map']) {
    await open(page, url);
    expect(await outside(page), url).toEqual([]);
  }
});

for (const { folder } of Object.values(PAGES)) test(`${folder} fits every screen`, async ({ page }) => {
  await open(page, `${folder}/index.html`);
  const line = page.locator('#lineNow'), box = part => page.locator(part).boundingBox();
  for (const [width, height] of [[320, 568], [375, 667], [390, 664], [768, 1024], [1000, 700], [1133, 744], [1180, 820], [1280, 800], [1920, 1080]]) {
    const at = `${width} × ${height}`;
    await page.setViewportSize({ width, height });
    expect(await outside(page), at).toEqual([]);
    if (width > 370 && width < 400) {                  // on a phone the play button is on the first screen, and so is the line that runs
      const play = await button(page, 'Play').boundingBox();
      expect(play.y + play.height, at).toBeLessThan(height);
      await expect(line).toBeVisible();
      expect(await page.locator('#lines .now code').innerText()).toContain((await line.innerText()).trim());
    }
    if (width >= 1000) {                               // a wide screen has all of it in the window, with the playback pane over the scene
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), at).toBeLessThanOrEqual(0);
      const [stage, pane] = [await box('#stage'), await box('#dock')];
      expect(pane.x > stage.x && pane.y > stage.y && pane.x + pane.width < stage.x + stage.width && pane.y + pane.height < stage.y + stage.height, at).toBe(true);
      await expect(line).toBeHidden();
    }
    // a box shows all that is typed in it, or at least the start of it. The smallest phone has no room for that on every page
    if (width > 370) expect(await page.locator('#listForm input[type=text]').evaluateAll((boxes, least) => boxes.filter(box => box.clientWidth < least && box.scrollWidth > box.clientWidth + 2).map(box => `${box.id} is ${box.clientWidth} wide`), width < 1000 ? 40 : 60), at).toEqual([]);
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

test('on the smallest phone the theme button leaves the name readable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page, 'index.html');
  const name = await page.locator('.logo').evaluate(h1 => { const words = document.createRange(); words.selectNodeContents(h1); return words.getBoundingClientRect().right; });
  expect(name).toBeLessThan((await page.locator('.theme').boundingBox()).x);
});
