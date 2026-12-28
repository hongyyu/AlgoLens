/* The input, the tabs and the numbers of Set Matrix Zeroes. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const zeros = ({ list }) => list.flat().filter(v => v === 0).length;
visualizer('set-matrix-zeroes', {
  opens: { boxes: { list: '[[3,1,5,0,2],[4,6,8,1,7],[9,2,5,3,6],[0,7,4,8,1]]' }, say: '1 is not in rows. But columns 0 and 3 are in cols, so there it becomes 0.', line: 'if (rows.contains(r) || cols.contains(c)) matrix[r][c] = 0;', heading: 'setZeroes(4 × 5)', meter: ['20 of 20', '8 cells'] },
  tabs: { 'Two sets': '14 zeros', 'Marks in the matrix': '14 zeros', 'Right away': '20 zeros, wrong', 'From the top down': '20 zeros, wrong' },
  mistakes: { 'Right away': 'The 0 in row 0 and column 4 was not there before. But its row and column become 0 as well.', 'From the top down': 'Row 0 has a mark, so all of it becomes 0. But now every column seems to have a mark.' },
  ends: { 'Two sets': 'Done. 14 of the 20 cells are 0 now.', 'Marks in the matrix': 'Done. 14 of the 20 cells are 0 now.', 'Right away': 'Wrong answer: 20 cells are 0, but only 14 should be.', 'From the top down': 'Wrong answer: 20 cells are 0, but only 14 should be.' },
  typed: [[{ list: '[[1,1,1],[1,0,1],[1,1,1]]' }, { list: '[[1,1,1],[1,0,1],[1,1,1]]' }], [{ list: ' 1 0 -5; 2 3 4 ' }, { list: '[[1,0,-5],[2,3,4]]' }]],
  refused: [
    ['list', '', 'Type 1 to 6 rows with 1 to 6 numbers each, like [[1,2],[3,4]].'], ['list', '1 2 3 4 5 6 7', 'Type 1 to 6 rows with 1 to 6 numbers each, like [[1,2],[3,4]].'],
    ['list', '[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'], ['list', '[[100]]', '"100" won\'t work. Use whole numbers from -99 to 99.']
  ],
  fills: {
    Random: values => zeros(values) > 0,
    'Zero in row 0': values => zeros(values) === 1 && values.list[0].includes(0),
    'No zero': values => zeros(values) === 0
  },
  size: ({ list }) => Math.max(list.length, list[0].length),
  most: 6,
  longest: { list: [[-99, 0, 82, 19, 27, 43], [6, 4, 0, 0, 64, 44], [20, 9, 68, 52, 16, 27], [1, 0, 95, 93, 0, 31], [71, 0, 1, 1, 0, 0], [1, 1, 1, 66, 1, 73]] }
});

test('without a zero nothing changes, and both mistakes are right by luck', async ({ page }) => {
  await type(page, { list: '[[1,2],[3,4]]' });
  await expect(page.locator('#k-sets small, #k-marks small')).toHaveText(['0 zeros', '0 zeros']);
  await expect(page.locator('#k-spread small, #k-down small')).toHaveText(['Right by luck', 'Right by luck']);
  await tab(page, 'From the top down').click();
  await expect(tab(page, 'From the top down')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#say .equal')).toHaveCount(0);
});
