/* The input, the tabs and the numbers of Longest Consecutive Sequence. What every such page has to do is in visualizer.js. */
import { button, expect, step, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const span = list => Math.max(...list) - Math.min(...list) + 1, different = list => new Set(list).size;
visualizer('longest-consecutive-sequence', {
  opens: { boxes: { list: '[5,3,20,8,4,7,4,6]' }, say: '6 is in the set, so the run goes on.', line: 'while (set.contains(end + 1)) end++;', heading: 'nums = [5,3,20,8,4,7,4,6]', meter: ['1 of 7', '0 numbers'] },
  tabs: { 'Hash set': '6, with 14 looks', 'Sort first': '6, after sorting', 'Equal ones end it': '5, wrong', 'Starts everywhere': '6, with 22 looks' },
  mistakes: { 'Equal ones end it': '4 is there once more. It is not the next number, so this version starts a new run.', 'Starts everywhere': '5 is not the first of its run, but this version counts from here once more.' },
  ends: {
    'Hash set': 'Done. The longest run has 6 numbers.', 'Sort first': 'Done. The longest run has 6 numbers.', 'Equal ones end it': '5 is wrong. The longest run has 6 numbers, but it was counted in pieces.',
    'Starts everywhere': 'The answer is right, 6. But it took 22 looks at the set.'
  },
  typed: [[{ list: '9 1 4 7 3 -1' }, { list: '[9,1,4,7,3,-1]' }], [{ list: '{0, 3, 7, 2}' }, { list: '[0,3,7,2]' }]],
  refused: [['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['list', '100', '"100" won\'t work. Use whole numbers from -99 to 99.']],
  fills: {
    Random: () => true,
    'One long run': ({ list }, n) => different(list) === n && span(list) === n,
    'Some twice': ({ list }, n) => n < 2 || different(list) < n && span(list) === different(list)
  },
  most: 12,
  longest: { list: [-99, -98, -90, -89, -97, -96, -95, -88, -87, -99, -93, -92] }
});

test('the longer a run is, the more a start from everywhere costs', async ({ page }) => {
  await button(page, 'One long run').click();
  await page.locator('#size').fill('12');
  await expect(tab(page, 'Hash set').locator('small')).toHaveText('12, with 24 looks');
  await expect(tab(page, 'Starts everywhere').locator('small')).toHaveText('12, with 78 looks');
  await type(page, { list: '1 2 2' });
  await expect(tab(page, 'Equal ones end it').locator('small')).toHaveText('2, right by luck');
  await expect(step(page)).toHaveValue('0');
});
