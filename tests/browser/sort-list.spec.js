/* The input, the tabs and the numbers of Sort List: algorithms/sort-list/app.js. */
import { button, expect, goTo, idea, step, test, versions } from './site.js';

const START = [7, 2, 9, 4, 4, 8, 1, 6, 4, 3], ascending = (a, b) => a - b;
const show = values => `[${values.join(', ')}]`;
const list = page => page.locator('#list');
const values = async page => JSON.parse(await list(page).inputValue());
const type = async (page, text) => { await list(page).fill(text); await list(page).press('Enter'); };

test.beforeEach(({ page }) => page.goto('algorithms/sort-list/index.html'));

test('it opens with its own list, and its picture is part-way through the first split', async ({ page }) => {
  await expect(list(page)).toHaveValue(show(START));
  await expect(button(page, 'Random pivot 23 visits, 4 deep')).toHaveAttribute('aria-pressed', 'true');
  await idea(page);
  await expect(page.locator('#say')).toHaveText('8 > 4, so 8 joins greater.');
  await expect(page.locator('#lines .now code')).toHaveText('greater.next = head;');
  await expect(page.locator('#callName')).toHaveText(`quickSort(${show(START)})`);
  await expect(page.locator('.meter')).toHaveText(/6 of 23 visits.*1 of 4 calls/s);
});

test('every tab says what its version costs on this list', async ({ page }) => {
  await expect(versions(page).locator('small')).toHaveText(['23 visits, 4 deep', '28 visits, 4 deep', '30 visits, 5 deep', '44 visits, 5 deep', '40 visits, 0 deep']);
  const bars = await versions(page).locator('i').evaluateAll(bars => bars.map(bar => parseFloat(bar.style.getPropertyValue('--w'))));
  bars.forEach((width, i) => expect(width).toBeCloseTo([23, 28, 30, 44, 40][i] / 44 * 100, 3));
});

test('a tab opens its version, from the start', async ({ page }) => {
  for (const [name, code] of [
    ['First-node pivot', '// 1. Use the first node as the pivot'], ['Two-way split', '// 2. Split into three lists: < pivot, the pivot node, >= pivot'],
    ['Top-down', '// 1. Find the middle and cut the list in two'], ['Bottom-up', '// Merge runs of 1, then 2, then 4, ...'], ['Random pivot', '// 1. Pick a random pivot value']
  ]) {
    const tab = versions(page).filter({ hasText: name });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#tabs [aria-pressed=true]')).toHaveCount(1);
    await expect(page.locator('#lines em').filter({ hasText: code })).toHaveCount(1);
    await expect(step(page)).toHaveValue('0');
    await expect(button(page, 'Reroll pivots')).toBeEnabled({ enabled: /Random|Two-way/.test(name) });
  }
});

test('a tab opened while it plays goes on playing', async ({ page }) => {
  await button(page, 'Play').click();
  await versions(page).filter({ hasText: 'Top-down' }).click();
  await expect(button(page, 'Pause')).toBeVisible();
});

test('the numbers beside the playback keys count up to the total', async ({ page }) => {
  const meter = page.locator('.meter dd');
  await page.keyboard.press('Home');
  await expect(meter).toHaveText(['0 of 23 visits', '1 of 4 calls']);
  await page.keyboard.press('End');
  await expect(meter).toHaveText(['23 of 23 visits', '1 of 4 calls']);
  await versions(page).filter({ hasText: 'Bottom-up' }).click();
  await page.keyboard.press('End');
  await expect(meter).toHaveText(['40 of 40 visits', '0 calls deep']);
});

test('the heading of the code is the call that runs', async ({ page }) => {
  const heading = page.locator('#callName'), first = kind => page.evaluate(kind => run.calls.find(call => call.fn === kind && call.parent).start, kind);
  await goTo(page, await first('quickSort'));
  await expect(heading).toHaveText('quickSort([2, 1, 3])');
  await versions(page).filter({ hasText: 'Bottom-up' }).click();
  await expect(heading).toHaveText(`sortList(${show(START)})`);
  await goTo(page, await first('merge'));
  await expect(heading).toHaveText('merge([7], [2])');
});

test('the down arrow steps over the recursive calls, to where the call that made them goes on', async ({ page }) => {
  const words = page.locator('#say'), split = await page.evaluate(() => run.steps.findIndex(s => s.call === 0 && s.lines[0] === 'c1'));
  for (const skip of [() => page.keyboard.press('ArrowDown'), () => button(page, 'Step over the next call').click()]) {
    await goTo(page, split);
    await expect(words).toHaveText(/^End all three lists with null/);
    await skip();
    await expect(words).toHaveText('Link less to equal: 3 now points to 4.');      // both sides are sorted by now
    await expect(page.locator('#callName')).toHaveText(`quickSort(${show(START)})`);
  }
});

test('a typed list is used, however it is written', async ({ page }) => {
  for (const [text, want] of [
    ['5 1 3', [5, 1, 3]], ['[4,-2,0]', [4, -2, 0]], ['{ 10, 9 }', [10, 9]], ['  8,,7 , 6 ', [8, 7, 6]],
    ['-100000 100000', [-1e5, 1e5]], [Array(32).fill(1).join(), Array(32).fill(1)]
  ]) {
    await type(page, text);
    await expect(list(page)).toHaveValue(show(want));
    await expect(page.locator('#sizeOut')).toHaveText(`${want.length}`);
    await expect(step(page)).toHaveValue('0');
    await page.keyboard.press('End');
    expect(await page.evaluate(() => run.order.map(id => run.values[id]))).toEqual(want.toSorted(ascending));
  }
});

test('leaving the input uses the list too, and the same list again changes nothing', async ({ page }) => {
  await idea(page);
  await list(page).fill('7,2,9,4,4,8,1,6,4,3');
  await list(page).blur();
  await expect(page.locator('#say')).toHaveText('8 > 4, so 8 joins greater.');
  await list(page).fill('2 1');
  await list(page).blur();
  await expect(page.locator('#callName')).toHaveText('quickSort([2, 1])');
});

test('a list that cannot be used says why, and the old one stays', async ({ page }) => {
  const error = page.getByRole('alert'), whole = 'Use whole numbers from -100000 to 100000.';
  for (const [text, why] of [
    ['', 'Type 2 to 32 numbers. This list has 0.'], ['5', 'Type 2 to 32 numbers. This list has 1.'], [Array(33).fill(1).join(), 'Type 2 to 32 numbers. This list has 33.'],
    ['1, two, 3', `"two" won't work. ${whole}`], ['1.5 2', `"1.5" won't work. ${whole}`], ['100001 2', `"100001" won't work. ${whole}`]
  ]) {
    await type(page, text);
    await expect(error).toHaveText(why);
    await expect(list(page)).toHaveAttribute('aria-invalid');
    await expect(page.locator('#callName')).toHaveText(`quickSort(${show(START)})`);
  }
  await type(page, '2 1');
  await expect(error).toBeHidden();
  await expect(list(page)).not.toHaveAttribute('aria-invalid');
});

test('Sorted and Reversed put the same numbers in order', async ({ page }) => {
  await button(page, 'Sorted').click();
  expect(await values(page)).toEqual(START.toSorted(ascending));
  await button(page, 'Reversed').click();
  expect(await values(page)).toEqual(START.toSorted(ascending).reverse());
  await expect(page.locator('.fills [aria-pressed=true]')).toHaveText('Reversed');
});

test('Random and Repeats make a new list of the same length', async ({ page }) => {
  await button(page, 'Random').click();
  const some = await values(page);
  expect(some).toHaveLength(START.length);
  expect(some.every(v => v >= 1 && v <= 30)).toBe(true);
  await button(page, 'Repeats').click();
  const repeats = await values(page);
  expect(repeats).toHaveLength(START.length);
  expect(repeats.every(v => [3, 5, 8].includes(v))).toBe(true);
  await type(page, '3 1 2');
  await expect(page.locator('.fills [aria-pressed=true]')).toHaveCount(0);        // a typed list is none of them
});

test('the slider changes how many nodes there are, and keeps the kind of list', async ({ page }) => {
  const slider = page.getByRole('slider', { name: 'Nodes' }), pressed = page.locator('.fills [aria-pressed=true]');
  const resize = async n => {
    await slider.fill(`${n}`);
    await expect(page.locator('#sizeOut')).toHaveText(`${n}`);
    await expect.poll(async () => (await values(page)).length).toBe(n);
    return values(page);
  };
  await resize(5);
  await expect(pressed).toHaveText('Random');          // a typed list has no kind to keep
  for (const [name, kept] of [
    ['Sorted', v => v.toSorted(ascending)], ['Reversed', v => v.toSorted(ascending).reverse()], ['Repeats', v => v.filter(x => [3, 5, 8].includes(x))]
  ]) {
    await button(page, name).click();
    for (const n of [32, 2, 17]) {
      const list = await resize(n);
      expect(list, name).toEqual(kept(list));
    }
    await expect(pressed).toHaveText(name);
  }
});

test('Reroll pivots sorts the same list with other pivots', async ({ page }) => {
  await type(page, Array.from({ length: 32 }, (_, i) => i).join());
  const before = await page.evaluate(() => run.picks), numbers = await values(page);
  await button(page, 'Reroll pivots').click();
  expect(await page.evaluate(() => run.picks)).not.toEqual(before);
  expect(await values(page)).toEqual(numbers);
  await expect(step(page)).toHaveValue('0');
});
