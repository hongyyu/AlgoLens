/* The input, the tabs and the numbers of Two Sum II - Input Array Is Sorted. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const makes = ({ list, target }) => list.some((a, i) => list.some((b, j) => i < j && a + b === target));
visualizer('two-sum-ii-input-array-is-sorted', {
  opens: { boxes: { list: '[1,3,4,6,8,11,13]', target: '10' }, say: '1 + 8 = 9 is too small, so left goes on to a larger number.', line: 'if (sum < target) left++;', heading: 'twoSum([1,3,4,6,8,11,13], 10)', meter: ['3 of 6', '-'] },
  tabs: { 'From both ends': '6 looks', 'Search each partner': '8 looks', 'Counts from 0': 'Wrong', 'Moves the wrong one': 'Wrong' },
  mistakes: { 'Counts from 0': '4 + 6 = 10, just right. But this version returns 2 and 3, counted from 0.', 'Moves the wrong one': '1 + 13 = 14 is too large. But this version moves left, so it can only get larger.' },
  ends: {
    'From both ends': 'Done. 4 and 6 make 10. Counted from 1, their places are 3 and 4.',
    'Search each partner': 'Done. 4 and 6 make 10. Counted from 1, their places are 3 and 4.',
    'Counts from 0': 'Wrong answer: [2, 3]. Counted from 1, it is [3, 4].',
    'Moves the wrong one': 'Wrong answer: no pair. But 4 and 6 make 10. Counted from 1, their places are 3 and 4.'
  },
  typed: [[{ list: '[2,7,11,15]', target: '9' }, { list: '[2,7,11,15]', target: '9' }], [{ list: '4 -1 0', target: '-1' }, { list: '[-1,0,4]', target: '-1' }]],
  refused: [
    ['list', '1', 'Type 2 to 14 numbers. This list has 1.'],
    ['list', '1 x', '"x" won\'t work. Use whole numbers from -99 to 999.'],
    ['target', '', '"" won\'t work. Use a whole number from -198 to 1998.'],
    ['target', '1999', '"1999" won\'t work. Use a whole number from -198 to 1998.']
  ],
  fills: {
    Random: input => makes(input),
    'One number twice': input => makes(input) && input.list.includes(input.target / 2),
    'No such pair': input => !makes(input)
  },
  size: ({ list }) => list.length,
  least: 2, most: 14,
  longest: { list: [-97, -90, 960, 980, 981, 994, 995, 997], target: -187 }
});

test('without such a pair, the answer is empty', async ({ page }) => {
  await type(page, { list: '1 3 5', target: '7' });
  await expect(page.locator('#tabs small')).toHaveText(['2 looks', '3 looks', 'Right by luck', 'Right by luck']);
  await tab(page, 'From both ends').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No two numbers make 7.');
  await tab(page, 'Counts from 0').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no two numbers make 7, so there is no place to count.');
});
