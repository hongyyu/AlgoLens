/* The input, the tabs and the numbers of Merge Intervals: algorithms/merge-intervals/app.js. */
import { button, expect, goTo, idea, step, test, versions } from './site.js';

const START = '[[9,11],[1,5],[16,19],[2,4],[5,7],[10,13]]';
const list = page => page.locator('#list');
const tab = (page, name) => versions(page).filter({ hasText: name });
const type = async (page, text) => { await list(page).fill(text); await list(page).press('Enter'); };

test.beforeEach(({ page }) => page.goto('algorithms/merge-intervals/index.html'));

test('it opens with its own list, and its picture is of an interval that meets the second block', async ({ page }) => {
  await expect(list(page)).toHaveValue(START);
  await expect(tab(page, 'Sort and sweep')).toHaveAttribute('aria-pressed', 'true');
  await idea(page);
  await expect(page.locator('#say')).toHaveText('[10,13] starts at 10, before last[1] at 11, so it overlaps.');
  await expect(page.locator('#lines .now')).toHaveText(/if \(cur\[0\] > last\[1\]\) \{\s*10 > 11 is false/);
  await expect(page.locator('#callName')).toHaveText('merged = [[1,7],[9,11]]');
  await expect(page.locator('.meter dd')).toHaveText(['5 of 6', '2 blocks']);
});

test('every tab says what its version makes of this list', async ({ page }) => {
  const labels = versions(page).locator('small');
  await expect(labels).toHaveText(['3 blocks', '2 blocks, wrong', '4 blocks, wrong', '4 blocks, wrong']);
  await type(page, '[[1,2],[4,5]]');
  await expect(labels).toHaveText(['2 blocks', '2 blocks, right by luck', '2 blocks, right by luck', '2 blocks, right by luck']);
  await type(page, '[[1,2]]');
  await expect(labels.first()).toHaveText('1 block');
});

test('the step that shows a mistake is the first one that goes wrong', async ({ page }) => {
  for (const [name, words, code] of [
    ['No sort', /never touch/, /Mistake: the intervals are never sorted/],
    ['No Math.max', /shrinks/, /Mistake: cur may end before the block does/],
    ['>= for >', /touch/, /Mistake: >= splits intervals that only touch/]
  ]) {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute('aria-pressed', 'true');
    await idea(page);
    await expect(page.locator('#say .equal')).toHaveText(words);       // the word that says what is wrong is pink
    await expect(page.locator('#lines em.equal')).toHaveText(code);
    expect(await page.evaluate(() => run.steps.findIndex(s => s.bad) === step)).toBe(true);
  }
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 4 blocks instead of 3. Pink marks what went wrong.');
});

test('a tab opened while it plays goes on playing, from the start', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.reload();
  await page.clock.pauseAt(60_000);
  await button(page, 'Play').click();
  await tab(page, 'No sort').click();
  await expect(step(page)).toHaveValue('0');
  await expect(button(page, 'Pause')).toBeVisible();
});

test('the numbers and the heading follow the answer as it grows', async ({ page }) => {
  const meter = page.locator('.meter dd'), heading = page.locator('#callName');
  await page.keyboard.press('Home');
  await expect(heading).toHaveText(`merge(${START})`);
  await expect(meter).toHaveText(['0 of 6', '0 blocks']);
  await goTo(page, 2);
  await expect(heading).toHaveText('merged = [[1,5]]');
  await expect(meter).toHaveText(['0 of 6', '1 block']);
  await page.keyboard.press('End');
  await expect(heading).toHaveText('merged = [[1,7],[9,13],[16,19]]');
  await expect(meter).toHaveText(['6 of 6', '3 blocks']);
  await expect(page.locator('#say')).toHaveText('Done: 6 intervals became 3 blocks.');
});

test('the down arrow skips to the next interval', async ({ page }) => {
  await goTo(page, 4);
  await expect(page.locator('#say')).toHaveText(/^\[2,4\] starts at 2/);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#say')).toHaveText(/^\[5,7\] starts at 5/);
  await button(page, 'Skip to the next interval').click();
  await expect(page.locator('#say')).toHaveText(/^\[9,11\] starts at 9/);
});

test('typed intervals are used, however they are written', async ({ page }) => {
  for (const [text, want] of [
    ['[[1,3],[2,6]]', '[[1,3],[2,6]]'], ['1,3,2,6', '[[1,3],[2,6]]'], ['[1, 3] [2, 6]', '[[1,3],[2,6]]'],
    ['{(8,10), (0,10000)}', '[[8,10],[0,10000]]'], ['[5,5]', '[[5,5]]']
  ]) {
    await type(page, START);
    await type(page, text);
    await expect(list(page)).toHaveValue(want);
    await expect(page.locator('#callName')).toHaveText(`merge(${want})`);
    await expect(page.locator('#sizeOut')).toHaveText(`${JSON.parse(want).length}`);
    await expect(step(page)).toHaveValue('0');
  }
});

test('the same intervals again change nothing but how they are written', async ({ page }) => {
  await idea(page);
  await list(page).fill('9,11,1,5,16,19,2,4,5,7,10,13');
  await list(page).blur();
  await expect(list(page)).toHaveValue(START);
  await expect(page.locator('#callName')).toHaveText('merged = [[1,7],[9,11]]');
});

test('intervals that cannot be used say why, and the old ones stay', async ({ page }) => {
  const error = page.getByRole('alert'), pair = 'Every interval needs a start and an end, like [1,3].', whole = 'Use whole numbers from 0 to 10000.';
  await idea(page);
  for (const [text, why] of [
    ['', 'Type 1 to 12 intervals. This list has 0.'], [Array(13).fill('[1,2]').join(), 'Type 1 to 12 intervals. This list has 13.'],
    ['[1,x]', `"x" won't work. ${whole}`], ['[-1,2]', `"-1" won't work. ${whole}`], ['[1,10001]', `"10001" won't work. ${whole}`], ['[1.5,2]', `"1.5" won't work. ${whole}`],
    ['[[1,3],[2]]', pair], ['[[1,3,5],[2]]', pair], ['1 2 3', pair],
    ['[[1,3],[6,2]]', '[6,2] ends before it starts. Put the smaller number first.']
  ]) {
    await type(page, text);
    await expect(error).toHaveText(why);
    await expect(list(page)).toHaveAttribute('aria-invalid');
    await expect(page.locator('#callName')).toHaveText('merged = [[1,7],[9,11]]');
  }
  await type(page, '[2,6]');
  await expect(error).toBeHidden();
  await expect(list(page)).not.toHaveAttribute('aria-invalid');
});

test('every button fills in the kind of list it names', async ({ page }) => {
  for (const name of ['Random', 'Nested', 'Touching', 'Apart']) {
    await button(page, name).click();
    await expect(page.locator('.fills [aria-pressed=true]')).toHaveText(name);
    expect(JSON.parse(await list(page).inputValue())).toHaveLength(6);
    await expect(step(page)).toHaveValue('0');
  }
  // what the kinds promise holds for any draw and any length, so try many
  const broken = await page.evaluate(() => {
    const inside = ([a, b], [c, d]) => c < a && b < d, wrong = [];
    for (state.base = 1; state.base <= 200; state.base++) for (const fill of ['random', 'nested', 'touching', 'apart']) for (const n of [1, 6, 12]) {
      const list = makeList(fill, n), kept = {
        random: true,
        nested: list.filter(a => list.some(b => inside(a, b))).length === n - Math.ceil(n / 3),       // one long interval, then two inside it
        touching: list.every(a => list.every(b => a === b || a[1] <= b[0] || b[1] <= a[0])),
        apart: trace('sweep', list, false).answer.length === n
      }[fill];
      if (list.length !== n || list.some(([s, e]) => !(s >= 0 && s < e)) || !kept) wrong.push([fill, show(list)]);
    }
    return wrong;
  });
  expect(broken).toEqual([]);
  await type(page, '[[1,2]]');
  await expect(page.locator('.fills [aria-pressed=true]')).toHaveCount(0);        // a typed list is none of them
});

test('a single interval has nothing to compare, so all there is to show is the start', async ({ page }) => {
  await type(page, '[[1,2]]');
  for (const name of ['No sort', 'Sort and sweep']) {
    await tab(page, name).click();
    await idea(page);
    await expect(step(page)).toHaveValue('0');
  }
});

test('the slider changes how many intervals there are, and keeps the kind of list', async ({ page }) => {
  const slider = page.getByRole('slider', { name: 'Intervals' });
  await slider.fill('3');
  await expect(button(page, 'Random')).toHaveAttribute('aria-pressed', 'true');       // a typed list has no kind to keep
  await button(page, 'Apart').click();
  for (const n of [12, 1, 7]) {
    await slider.fill(`${n}`);
    await expect(page.locator('#sizeOut')).toHaveText(`${n}`);
    await expect(versions(page).first().locator('small')).toHaveText(`${n} block${n === 1 ? '' : 's'}`);
  }
  await expect(button(page, 'Apart')).toHaveAttribute('aria-pressed', 'true');
});
