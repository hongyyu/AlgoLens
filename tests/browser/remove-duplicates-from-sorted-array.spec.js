/* The input, the tabs and the numbers of Remove Duplicates from Sorted Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('remove-duplicates-from-sorted-array', {
  opens: { boxes: { list: '[-3,-3,2,5,5,5,17,40,40]' }, say: '2 is written to place 1, and k goes to 2.', line: 'if (nums[i] != nums[k - 1]) nums[k++] = nums[i];', heading: 'removeDuplicates([-3,-3,2,5,5,5,17,40,40])', meter: ['3 of 9', '2 numbers'] },
  tabs: { 'Write the new ones': '4 writes', 'With a TreeSet': '5 writes', 'With a HashSet': 'Wrong', 'One too few': 'Wrong' },
  mistakes: { 'With a HashSet': '17 is written to place 0. But -3 should stand there.', 'One too few': 'k is the place of the last one, 4. But with place 0, that makes 5 numbers.' },
  ends: {
    'Write the new ones': 'Done. The first 5 places have every number once, and the rest does not matter.',
    'With a TreeSet': 'Done. The first 5 places have every number once, and the rest does not matter.',
    'With a HashSet': 'Wrong answer: the order is not right. It should be [-3,2,5,17,40].',
    'One too few': 'Wrong answer: 4. That leaves out 40, the last one.'
  },
  typed: [[{ list: '[0,0,1,1,1,2,2,3,3,4]' }, { list: '[0,0,1,1,1,2,2,3,3,4]' }], [{ list: '3 1 3 2' }, { list: '[1,2,3,3]' }]],
  refused: [
    ['list', '', 'Type 1 to 14 numbers. This list has 0.'],
    ['list', '1 a 2', '"a" won\'t work. Use whole numbers from -99 to 999.'],
    ['list', '1000', '"1000" won\'t work. Use whole numbers from -99 to 999.']
  ],
  fills: {
    Random: ({ list }) => list.every((v, i) => !i || list[i - 1] <= v),
    'Many equal ones': ({ list }) => new Set(list).size <= 4,
    'Each number once': ({ list }) => new Set(list).size === list.length
  },
  most: 14,
  longest: { list: [983, 999, 999] }
});

test('of equal numbers, one is left', async ({ page }) => {
  await type(page, { list: '7 7 7' });
  await expect(page.locator('#tabs small')).toHaveText(['0 writes', '1 write', 'Right by luck', 'Wrong']);
  await tab(page, 'Write the new ones').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Only one number is there, and the rest does not matter.');
  await tab(page, 'One too few').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 0. That leaves out 7, the last one.');
});
