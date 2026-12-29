/* The input, the tabs and the numbers of 4Sum II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('4sum-ii', {
  opens: { boxes: { list: '[[-1,0],[1,2],[-1,2],[0,1]]' }, say: '-1 + 0 = -1 needs 1. That came up twice, so there are 2 more ways.', line: 'for (int d : nums4) found += counts.getOrDefault(-(c + d), 0);', heading: 'fourSumCount([-1,0], [1,2], [-1,2], [0,1])', meter: ['1 of 4', '2 ways'] },
  tabs: { 'Sums of two': '4 looks', 'Sort the sums': '4 looks', 'Counts not kept': 'Wrong', 'Sign forgotten': 'Wrong' },
  mistakes: { 'Counts not kept': '-1 + 0 = -1 needs 1. That came up twice, but the set only knows that it did.', 'Sign forgotten': '-1 + 0 = -1 needs 1, which came up twice. But this version looks for -1.' },
  ends: { 'Sums of two': 'Done. There are 3 ways to get 0.', 'Sort the sums': 'Done. There are 3 ways to get 0.', 'Counts not kept': 'Wrong answer: 2. There are 3 ways to get 0.', 'Sign forgotten': 'Wrong answer: 2. There are 3 ways to get 0.' },
  typed: [[{ list: 'nums1 = [1,2], nums2 = [-2,-1], nums3 = [-1,2], nums4 = [0,2]' }, { list: '[[1,2],[-2,-1],[-1,2],[0,2]]' }], [{ list: '0; 0; 0; 0' }, { list: '[[0],[0],[0],[0]]' }]],
  refused: [
    ['list', '', 'Type 4 rows with 1 to 3 numbers each, like [[-1,0],[1,2],[-1,2],[0,1]].'],
    ['list', '[[1],[2],[3]]', 'Type 4 rows with 1 to 3 numbers each, like [[-1,0],[1,2],[-1,2],[0,1]].'],
    ['list', '[[1],[2],[3],[4,5]]', 'Every row has to be equally long. Row 1 has 1, and row 4 has 2.'],
    ['list', '1;2;3;100', '"100" won\'t work. Use whole numbers from -99 to 99.']
  ],
  fills: {
    Random: ({ list }) => list.flat().every(v => v >= -3 && v <= 3),
    'Same sums': ({ list }) => list.flat().every(v => v >= -1 && v <= 1),
    'No way': ({ list }) => list.flat().every(v => v > 0)
  },
  size: ({ list }) => list[0].length,
  most: 3,
  longest: { list: [[98, 98, 98], [-98, 98, -99], [-98, 99, 98], [99, -99, -98]] }
});

test('with zeros only, every choice is a way', async ({ page }) => {
  await type(page, { list: '0 0; 0 0; 0 0; 0 0' });
  await expect(page.locator('#tabs small')).toHaveText(['4 looks', '1 look', 'Wrong', 'Right by luck']);
  await tab(page, 'Sums of two').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. There are 16 ways to get 0.');
  await tab(page, 'Counts not kept').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 4. There are 16 ways to get 0.');
});
