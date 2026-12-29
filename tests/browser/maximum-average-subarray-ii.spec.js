/* The input, the tabs and the numbers of Maximum Average Subarray II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('maximum-average-subarray-ii', {
  opens: { boxes: { list: '[7,-5,11,4,3,9,5]', k: '3' }, say: 'Yes: 7, -5 and 11 have an average of 4.33333. low goes to 3.', line: 'if (reaches(nums, k, mid)) low = mid;', heading: 'findMaxAverage([7,-5,11,4,3,9,5], 3)', meter: ['1 of 21', '4.33333'] },
  tabs: { 'Search the average': '21 rounds', 'Every average': '15 averages', 'Only k numbers': 'Wrong', 'Fewer than k': 'Wrong' },
  mistakes: { 'Only k numbers': 'But the 4 numbers from 11 to 9 have an average of 6.75. This version skips them.', 'Fewer than k': 'Yes, 11 alone, with an average of 11. But that is fewer than 3.' },
  ends: {
    'Search the average': 'Done. low and high have almost met at 6.75, the average of 11, 4, 3 and 9.', 'Every average': 'Done. 11, 4, 3 and 9 have an average of 6.75, and nothing is better.',
    'Only k numbers': 'Wrong answer: 6. With more than 3 numbers, the average can be 6.75.', 'Fewer than k': 'Wrong answer: 10.99999, from just 1 number. With 3 or more, it is 6.75.'
  },
  typed: [[{ list: '[1,12,-5,-6,50,3]', k: '4' }, { list: '[1,12,-5,-6,50,3]', k: '4' }], [{ list: '5', k: '1' }, { list: '[5]', k: '1' }]],
  refused: [
    ['list', '', 'Type 1 to 8 numbers. This list has 0.'], ['list', '1000', '"1000" won\'t work. Use whole numbers from -99 to 999.'], ['k', '8', 'k can be at most 7, because the list has 7 numbers.'],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 8.'], ['k', '9', '"9" won\'t work. Use a whole number from 1 to 8.']
  ],
  fills: {
    Random: ({ list, k }) => k <= list.length,
    'Some large ones': ({ list }) => list.every((v, i) => v >= 12 === (i % 3 === 1)),
    'All below 0': ({ list }) => list.every(v => v < 0)
  },
  most: 8,
  longest: { list: [991, -97, 987, -94, 989, -97, 965, -98], k: 6 }
});

test('if every number may stand alone, fewer than k is no mistake', async ({ page }) => {
  await type(page, { k: '1' });
  await expect(page.locator('#k-fixed small, #k-short small')).toHaveText(['Right by luck', 'Right by luck']);
  await tab(page, 'Only k numbers').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: with more than 1 number in a row, the average is not larger than 11.');
});
