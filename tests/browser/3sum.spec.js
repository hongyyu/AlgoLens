/* The input, the tabs and the numbers of 3Sum. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('3sum', {
  opens: { boxes: { list: '[-1,0,1,2,-1,-4]' }, say: '-1 + (-1) + 2 = 0. That is one, and both pointers go on.', line: 'found.add(List.of(nums[i], nums[left++], nums[right--]));', heading: 'threeSum([-1,0,1,2,-1,-4])', meter: ['5 of 7', '1 three'] },
  tabs: { 'Sort, then both ends': '7 looks', 'A set of partners': '14 looks', 'Equal ones stay': 'Wrong', 'Stops at the first': 'Wrong' },
  mistakes: { 'Equal ones stay': '-1 + 0 + 1 = 0. But this three is there already.', 'Stops at the first': '-1 + (-1) + 2 = 0. This version stops there, but -1 has another one.' },
  ends: {
    'Sort, then both ends': 'Done. These are both of them.',
    'A set of partners': 'Done. These are both of them.',
    'Equal ones stay': 'Wrong answer: one of them is there once more, but each may come only once.',
    'Stops at the first': 'Wrong answer: [-1,0,1] is missing.'
  },
  typed: [[{ list: '[0,1,1]' }, { list: '[0,1,1]' }], [{ list: '-2 0 1 1 2' }, { list: '[-2,0,1,1,2]' }]],
  refused: [
    ['list', '1 2', 'Type 3 to 10 numbers. This list has 2.'],
    ['list', '1 2 x', '"x" won\'t work. Use whole numbers from -99 to 99.'],
    ['list', '1 2 100', '"100" won\'t work. Use whole numbers from -99 to 99.']
  ],
  fills: {
    Random: ({ list }) => list.every(v => v >= -5 && v <= 5),
    'Many equal ones': ({ list }) => new Set(list).size <= 5,
    'None at all': ({ list }) => !list.some((a, i) => list.some((b, j) => list.some((c, k) => i < j && j < k && a + b + c === 0)))
  },
  least: 3, most: 10,
  longest: { list: [-99, 98, 49, 98, -99, 50] }
});

test('equal threes count only once', async ({ page }) => {
  await type(page, { list: '0 0 0 0' });
  await expect(page.locator('#tabs small')).toHaveText(['1 look', '5 looks', 'Wrong', 'Right by luck']);
  await tab(page, 'Sort, then both ends').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. That is the only one.');
  await tab(page, 'Equal ones stay').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: one of them is there once more, but each may come only once.');
});
