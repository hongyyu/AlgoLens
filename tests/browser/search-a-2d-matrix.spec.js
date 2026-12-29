/* The input, the tabs and the numbers of Search a 2D Matrix. What every such page has to do is in visualizer.js. */
import { expect, idea, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const order = 'Every number has to be larger than the one before, from row to row too.';
visualizer('search-a-2d-matrix', {
  opens: { boxes: { list: '[[1,3,5,7],[10,11,16,20],[23,30,34,60]]', target: '20' }, say: 'The middle of 6 and 11 is 8. That is row 8 / 4 = 2 and column 8 % 4 = 0, where 23 stands.', line: 'int mid = low + (high - low) / 2;', heading: 'searchMatrix(matrix, 20)', meter: ['2 of 4', '6 numbers'] },
  tabs: { 'As one long row': '4 rounds', 'Find the row first': '5 rounds', 'Divides by the rows': 'Wrong', 'Last one not checked': 'Wrong' },
  mistakes: { 'Divides by the rows': 'Row 5 / 3 = 1 and column 5 % 3 = 2 have 16. But number 5 of the long row is 11.', 'Last one not checked': 'low and high are both 7, so the loop ends. But number 7 was not looked at, and it is 20.' },
  ends: { 'As one long row': 'Done. 20 stands in row 1 and column 3.', 'Find the row first': 'Done. 20 stands in row 1 and column 3.', 'Divides by the rows': 'Wrong answer: false. But 20 stands in row 1 and column 3.', 'Last one not checked': 'Wrong answer: false. But 20 stands in row 1 and column 3.' },
  typed: [[{ list: '[[1,3],[5,9]]', target: '13' }, { list: '[[1,3],[5,9]]', target: '13' }], [{ list: '1 2; 4 5; 8 9', target: '8' }, { list: '[[1,2],[4,5],[8,9]]', target: '8' }]],
  refused: [
    ['list', '', 'Type 1 to 5 rows with 1 to 5 numbers each, like [[1,2],[3,4]].'], ['list', '[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'], ['list', '[[1,2],[2,3]]', `${order} 2 comes after 2.`],
    ['list', '[[1,2,3,4,5],[6,7,8,9,10],[11,12,13,14,15],[16,17,18,19,20]]', 'Type up to 16 numbers in all. This has 20.'], ['target', 'a', '"a" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, target }) => list.flat().includes(target),
    'Not there': ({ list, target }) => !list.flat().includes(target),
    'The last number': ({ list, target }) => list.at(-1).at(-1) === target
  },
  size: ({ list }) => list.length,
  most: 4,
  longest: { list: [[960, 961, 963, 967, 970], [971, 972, 974, 980, 986], [989, 990, 993, 997, 999]], target: 999 }
});

test('with more columns than rows, the wrong divisor can lead out of the matrix', async ({ page }) => {
  await type(page, { list: '1 2 3 4 5; 6 7 8 9 10', target: '9' });
  await expect(tab(page, 'Divides by the rows').locator('small')).toHaveText('Error');
  await tab(page, 'Divides by the rows').click();
  await idea(page);
  await expect(page.locator('#say')).toHaveText('The matrix has no row 2, so Java stops with an error.');
  await type(page, { list: '1 2; 6 7', target: '7' });
  await expect(tab(page, 'Divides by the rows').locator('small')).toHaveText('Right by luck');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: there are as many rows as columns.');
});
