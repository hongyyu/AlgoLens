/* The input, the tabs and the numbers of Move Zeroes. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('move-zeroes', {
  opens: { boxes: { list: '[0,1,0,3,12]' }, say: '1 and the 0 at place 0 change places, and k goes to 1.', line: 'nums[k++] = num;', heading: 'moveZeroes([0,1,0,3,12])', meter: ['2 of 5', '2 writes'] },
  tabs: { 'Swap forward': '6 writes', 'Write, then fill up': '5 writes', 'Not filled up': 'Wrong', 'Swaps with the end': 'Wrong' },
  mistakes: { 'Not filled up': 'Nothing is written to the last 2 places. So 3 and 12 still stand there.', 'Swaps with the end': '12 and the 0 change places. But 1 and 3 came before it.' },
  ends: {
    'Swap forward': 'Done. The 3 other numbers come first, in their old order.',
    'Write, then fill up': 'Done. The 3 other numbers come first, in their old order.',
    'Not filled up': 'Wrong answer: the last 2 numbers should be 0.',
    'Swaps with the end': 'Wrong answer: the old order was [1,3,12].'
  },
  typed: [[{ list: '[0,1,0,3,12,0]' }, { list: '[0,1,0,3,12,0]' }], [{ list: '0 -5 0' }, { list: '[0,-5,0]' }]],
  refused: [
    ['list', '', 'Type 1 to 14 numbers. This list has 0.'],
    ['list', '1 a 2', '"a" won\'t work. Use whole numbers from -99 to 999.'],
    ['list', '1000', '"1000" won\'t work. Use whole numbers from -99 to 999.']
  ],
  fills: {
    Random: ({ list }) => list.every(v => v >= 0),
    'Mostly zeros': ({ list }) => list.every(v => v >= 0),
    'No zeros': ({ list }) => list.every(v => v > 0)
  },
  most: 14,
  longest: { list: [967, 994, -92, 0, -94, 991, 967, -97, -95, 995, -93, 992, 0, -99] }
});

test('without a zero, every number stays where it is', async ({ page }) => {
  await type(page, { list: '1 2 3' });
  await expect(page.locator('#tabs small')).toHaveText(['6 writes', '3 writes', 'Right by luck', 'Right by luck']);
  await tab(page, 'Swap forward').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. There was no zero to move.');
  await tab(page, 'Swaps with the end').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck. There was no zero to move.');
});
