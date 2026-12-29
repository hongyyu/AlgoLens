/* The input, the tabs and the numbers of 3Sum Closest. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('3sum-closest', {
  opens: { boxes: { list: '[6,4,0,8,-3]', target: '15' }, say: '-3 + 0 + 8 = 5, only 10 away. That is the best so far, and left goes on.', line: 'if (sum < target) left++;', heading: 'threeSumClosest([6,4,0,8,-3], 15)', meter: ['1 of 6', '5'] },
  tabs: { 'Sort, then both ends': '6 looks', 'Every three': '10 looks', 'No Math.abs': 'Wrong', 'Not sorted': 'Wrong' },
  mistakes: { 'No Math.abs': '4 + 6 + 8 = 18, 3 away. But this version takes it for closer than 14.', 'Not sorted': '6 + 0 + (-3) = 3 is too small, so left leaves 0. But the closest three need it.' },
  ends: {
    'Sort, then both ends': 'Done. 0 + 6 + 8 = 14 is 1 away from 15, and nothing is closer.',
    'Every three': 'Done. 6 + 0 + 8 = 14 is 1 away from 15, and nothing is closer.',
    'No Math.abs': 'Wrong answer: 18. 0 + 6 + 8 = 14 is 1 away from 15, and nothing is closer.',
    'Not sorted': 'Wrong answer: 11. 6 + 0 + 8 = 14 is 1 away from 15, and nothing is closer.'
  },
  typed: [[{ list: '[-1,2,1,-4]', target: '1' }, { list: '[-1,2,1,-4]', target: '1' }], [{ list: '0 0 0', target: '-5' }, { list: '[0,0,0]', target: '-5' }]],
  refused: [
    ['list', '1 2', 'Type 3 to 8 numbers. This list has 2.'],
    ['list', '1 2 1000', '"1000" won\'t work. Use whole numbers from -99 to 999.'],
    ['target', 'a', '"a" won\'t work. Use a whole number from -999 to 2999.']
  ],
  fills: {
    Random: ({ list }) => list.every(v => v >= -10 && v <= 20),
    'Just the target': ({ list, target }) => list.some((a, i) => list.some((b, j) => list.some((c, k) => i < j && j < k && a + b + c === target))),
    'Far away': ({ list, target }) => target > Math.max(...list) * 3
  },
  size: ({ list }) => list.length,
  least: 3, most: 8,
  longest: { list: [-93, -91, -94, -94, -90], target: -702 }
});

test('three numbers that make just the target end the search', async ({ page }) => {
  await type(page, { list: '0 5 1', target: '6' });
  await expect(page.locator('#tabs small')).toHaveText(['1 look', '1 look', 'Right by luck', 'Right by luck']);
  await tab(page, 'Sort, then both ends').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 0 + 1 + 5 = 6 is just the target.');
  await tab(page, 'No Math.abs').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no sum was above it. 0 + 1 + 5 = 6 is just the target.');
});
