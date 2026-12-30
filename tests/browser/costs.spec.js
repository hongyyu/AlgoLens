/* The card under the code that says how much time and space it takes, and why: drawCosts in algorithms/shared/player.js, on the pages whose engine.js has COSTS.
   If what it says is true is for the unit tests, see tests/unit/costs.js. */
import { readFileSync } from 'node:fs';
import { file } from '../load.js';
import { button, expect, PAGES, QUESTIONS, test, versions } from './site.js';

const says = ({ folder }) => /^const COSTS = /m.test(readFileSync(file(`${folder}/engine.js`), 'utf8'));
const SORT = 'algorithms/sort-list/index.html', REMOVE = 'algorithms/remove-element/index.html';
const card = page => page.locator('#costs'), summary = page => card(page).locator('summary'), why = page => card(page).locator('p').first();
const tall = async (page, part) => (await page.locator(part).boundingBox()).height;

for (const [number, page3D] of Object.entries(PAGES).filter(([, page]) => says(page))) test(`${QUESTIONS[number][0]}: every version has its costs under the code, and they fit`, async ({ page }) => {
  await page.goto(`${page3D.folder}/index.html`);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[320, 568], [390, 844], [1000, 700], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    for (const version of await versions(page).all()) {
      await version.click();
      const at = `${await version.locator('b').innerText()} at ${width} × ${height}`, text = await page.evaluate(() => {
        const { [state.kind]: { time, space }, note } = COSTS, one = ({ average, worst }, name = '') => average ? `O(${average}) ${name && `${name}, `}average O(${worst}) ${name && `${name}, `}worst` : `O(${worst}) ${name}`.trim();
        const big = ({ calls, ...cost }) => calls ? Object.entries(calls).map(([name, cost]) => one(cost, name)).join(' ') : one(cost);
        return `Time complexity ${big(time)} Space complexity ${big(space)} Time. ${time.why} Space. ${space.why} ${note}`;
      });
      await expect(card(page), at).toHaveText(text, { useInnerText: true });
      for (const [, name] of text.matchAll(/Press (\w+) to/g)) await expect(button(page, name), at).toBeAttached();       // what it tells people to try is there
      const [code, costs, time, space] = await page.evaluate(() => [document.getElementById('code'), document.getElementById('costs'), ...document.querySelectorAll('#costs span')].map(part => {
        const words = document.createRange();                          // the words themselves can be wider than the part they are in
        words.selectNodeContents(part);
        const { left, right, top, bottom } = part.localName === 'span' ? words.getBoundingClientRect() : part.getBoundingClientRect();
        return { left, right, top, bottom };
      }));
      expect([costs.left, costs.right], `it is as wide as the code, ${at}`).toEqual([code.left, code.right]);
      expect(costs.top, at).toBeGreaterThan(code.bottom);
      expect(time.right, `the two costs do not meet, ${at}`).toBeLessThan(space.left - 6);
      expect(space.right, `nothing is under the arrow, ${at}`).toBeLessThan(costs.right - 40);
      if (width >= 1000) expect(costs.bottom, at).toBeLessThan(height);
      if (width >= 1000) expect(code.bottom - code.top, `the code has room, ${at}`).toBeGreaterThan(220);
      if (width !== 1000) expect(await card(page).evaluate(card => card.scrollHeight - card.clientHeight), `all of it shows, ${at}`).toBeLessThan(2);       // a low window has to scroll it
    }
  }
});

test('folded, it still says how much, and leaves its room to the code. It stays like that for other versions and on other pages', async ({ page }) => {
  await page.goto(SORT);
  const before = await tall(page, '#code');
  await expect(why(page)).toBeVisible();
  await summary(page).click();
  await expect(why(page)).toBeHidden();
  await expect.poll(() => tall(page, '#code')).toBeGreaterThan(before + 150);
  await versions(page).last().click();
  await expect(why(page)).toBeHidden();
  await expect(summary(page)).toHaveText('Time complexity O(n log n) Space complexity O(1)', { useInnerText: true });
  await page.goto(REMOVE);
  await expect(summary(page)).toBeVisible();
  await expect(why(page)).toBeHidden();
  await summary(page).click();
  await expect(why(page)).toBeVisible();
  await page.goto(SORT);
  await expect(why(page)).toBeVisible();
});

test('the line that runs stays in view in a low window: when a page opens, and when the card does', async ({ page }) => {
  const seen = () => page.evaluate(() => {
    const line = document.querySelector('#lines .now').getBoundingClientRect(), view = document.getElementById('lines').getBoundingClientRect();
    return line.top >= view.top && line.bottom <= view.bottom;
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });                // then it jumps there, so there is nothing to wait for
  await page.setViewportSize({ width: 1024, height: 768 });
  for (const { folder } of Object.values(PAGES).filter(says)) {
    await page.goto(`${folder}/index.html`);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(seen, folder).toBe(true);
  }
  await page.goto(SORT);
  await summary(page).click();
  await expect(why(page)).toBeHidden();
  await page.evaluate(() => {                          // the line that runs is where it only shows as long as the card is folded
    const box = document.getElementById('lines');
    go(run.steps.length - 1);
    box.scrollTo(0, lines.get(run.steps[step].lines[0]).offsetTop - box.clientHeight * .7);
  });
  await expect.poll(seen).toBe(true);
  await summary(page).click();
  await expect.poll(seen).toBe(true);
  const top = () => page.locator('#lines').evaluate(box => box.scrollTop);
  await page.locator('#lines').evaluate(box => box.scrollTo(0, 0));       // but it is not brought back for someone who has scrolled away from it
  await expect.poll(seen).toBe(false);
  await summary(page).click();
  await page.waitForTimeout(400);
  expect(await top()).toBe(0);
});

test('it folds with storage turned off too', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('off', 'SecurityError'); } }));
  await page.goto(SORT);
  await expect(why(page)).toBeVisible();
  await summary(page).click();
  await expect(why(page)).toBeHidden();
});

test('space folds it for people who got there with the keyboard, and else it plays', async ({ page }) => {
  await page.goto(SORT);
  await summary(page).focus();
  await page.keyboard.press('Space');
  await expect(why(page)).toBeHidden();
  await expect(button(page, 'Play')).toBeVisible();
  await summary(page).click();                         // a click with the mouse does not hold on to the key
  await expect(why(page)).toBeVisible();
  await page.keyboard.press('Space');
  await expect(button(page, 'Pause')).toBeVisible();
  await expect(why(page)).toBeVisible();
});

test('a page that does not say what its code costs has no card, and the code goes down to the end of the window', async ({ page }) => {
  const other = Object.values(PAGES).find(page => !says(page));
  test.skip(!other, 'all of them do');
  await page.goto(`${other.folder}/index.html`);
  await expect(page.locator('#lines li').first()).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  const { y, height } = await page.locator('#code').boundingBox();
  expect(y + height).toBeCloseTo(800 - 12, 0);
});
