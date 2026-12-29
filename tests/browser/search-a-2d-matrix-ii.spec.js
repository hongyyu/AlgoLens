/* The input, the tabs and the numbers of Search a 2D Matrix II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const LIST = '[[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]]';
visualizer('search-a-2d-matrix-ii', {
  opens: { boxes: { list: LIST, target: '16' }, say: '12 is smaller than 16, and everything on the left is smaller still. So row 1 is ruled out.', line: 'else row++;', heading: 'searchMatrix(matrix, 16)', meter: ['3 of 4', '12 numbers'] },
  tabs: { 'From the top right': '4 looks', 'Search every row': '8 looks', 'From the top left': 'Wrong', 'As one long row': 'Wrong' },
  mistakes: { 'From the top left': '11 is smaller than 16, so this version goes right. But 16 stands in row 2 and column 3.', 'As one long row': '10 is smaller than 16, so low goes to 16. But 16 stands in row 2 and column 3.' },
  ends: {
    'From the top right': 'Done. 16 stands in row 2 and column 3, and it took 4 looks to find it.', 'Search every row': 'Done. 16 stands in row 2 and column 3, and it took 8 looks to find it.',
    'From the top left': 'Wrong answer: false. But 16 stands in row 2 and column 3.', 'As one long row': 'Wrong answer: false. But 16 stands in row 2 and column 3.'
  },
  typed: [[{ list: LIST, target: '20' }, { list: LIST, target: '20' }], [{ list: '4 3; 2 1', target: '2' }, { list: '[[1,2],[3,4]]', target: '2' }]],                          // it is put in order
  refused: [
    ['list', '[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'], ['list', '[[1,2,3,4,5,6]]', 'Type 1 to 5 rows with 1 to 5 numbers each, like [[1,2],[3,4]].'],
    ['list', '[[1000]]', '"1000" won\'t work. Use whole numbers from -99 to 999.'], ['target', '', '"" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, target }) => list.flat().includes(target),
    'Not there': ({ list, target }) => !list.flat().includes(target),
    'In the bottom left': ({ list, target }) => list.at(-1)[0] === target
  },
  size: ({ list }) => list.length,
  most: 5,
  longest: { list: [[970, 976, 983, 988, 990], [972, 979, 987, 993, 994], [976, 983, 991, 996, 997], [978, 989, 992, 997, 998], [980, 990, 995, 998, 999]], target: 980 }
});

test('the first row needs no step down, so a start in the top left corner is right by luck', async ({ page }) => {
  await type(page, { target: '7' });
  await expect(tab(page, 'From the top left').locator('small')).toHaveText('Right by luck');
  await tab(page, 'From the top left').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: 7 was found before it could be ruled out.');
});
