/* The input, the tabs and the numbers of Find Peak Element. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('find-peak-element', {
  opens: { boxes: { list: '[4,6,3,1,2,5,7,9]' }, say: 'The middle of 4 and 7 is 5. The number there is 5, and 7 comes behind it.', line: 'int mid = low + (high - low) / 2;', heading: 'findPeakElement([4,6,3,1,2,5,7,9])', meter: ['2 of 3', '4 places'] },
  tabs: { 'Go uphill': '3 rounds', 'One by one': '2 rounds', 'Ends not checked': 'Error', 'Goes downhill': 'Wrong' },
  mistakes: { 'Ends not checked': 'There is no place 8, so Java stops with an error.', 'Goes downhill': 'It goes up to the right, and this version goes downhill. high goes to 3.' },
  ends: {
    'Go uphill': 'Done. 9 at place 7 is a peak. 7 is smaller, and nothing comes behind it.', 'One by one': 'Done. 6 at place 1 is a peak, because 4 and 3 beside it are smaller.',
    'Ends not checked': 'The error ends the program. The ends of the list need a check of their own.', 'Goes downhill': 'Wrong answer: 1 at place 3 is in a valley, because 3 beside it is larger.'
  },
  typed: [[{ list: '[1,2,1,3,5,6,4]' }, { list: '[1,2,1,3,5,6,4]' }], [{ list: '3 -1 3' }, { list: '[3,-1,3]' }]],
  refused: [['list', '', 'Type 1 to 14 numbers. This list has 0.'], ['list', '1 2 2 3', '2 stands beside another 2. Neighbours have to be different.'], ['list', '1000', '"1000" won\'t work. Use whole numbers from -99 to 999.']],
  fills: {
    Random: () => true,
    'Always up': ({ list }) => list.every((v, i) => !i || list[i - 1] < v),                                               // so the peak is the last one, and the ends always matter
    'Many peaks': ({ list }) => list.every((v, i) => i < 2 || v > list[i - 1] !== list[i - 1] > list[i - 2])
  },
  most: 14,
  longest: { list: [-99, 999, -98, 998, -97, 997, -96, 996, -95, 995, -94, 994, -93, 993] }
});

test('one number is a peak, which only the check without ends gets wrong', async ({ page }) => {
  await type(page, { list: '5' });
  await expect(page.locator('#tabs small')).toHaveText(['0 rounds', '0 rounds', 'Error', 'Right by luck']);
  await tab(page, 'Goes downhill').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: The only number, 5, is a peak.');
});
