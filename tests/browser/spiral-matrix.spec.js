/* The input, the tabs and the numbers of Spiral Matrix. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -99 to 999.', shape = 'Type 1 to 6 rows with 1 to 6 numbers each, like [[1,2],[3,4]].';
const counted = (rows, cols) => ({ list }) => list.length === rows && list.every((row, r) => row.length === cols && row.every((v, c) => v === r * cols + c + 1));
visualizer('spiral-matrix', {
  opens: { boxes: { list: '[[1,2,3,4],[5,6,7,8],[9,10,11,12]]' }, say: 'Back along the bottom row, to the left: 10.', line: 'for (int c = right; c >= left; c--) order.add(matrix[bottom][c]);', heading: 'spiralOrder(3 × 4)', meter: ['8 of 12', '10'] },
  tabs: { 'Four walls': 'Needs no marks', 'Turn at a wall': 'Marks every place', 'Way back not checked': '13 numbers, wrong' },
  mistakes: { 'Way back not checked': 'No row is left for the way back, but this version reads 6 again.' },
  ends: {
    'Four walls': 'Done. All 12 numbers came out in spiral order.', 'Turn at a wall': 'Done. All 12 numbers came out in spiral order.',
    'Way back not checked': 'Wrong answer: 13 numbers instead of 12. 1 of them was read twice.'
  },
  typed: [[{ list: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]' }, { list: '[[1,2,3],[4,5,6],[7,8,9]]' }], [{ list: '1 -2; 3 4' }, { list: '[[1,-2],[3,4]]' }], [{ list: '5' }, { list: '[[5]]' }]],
  refused: [
    ['list', '', shape], ['list', '1 2 3 4 5 6 7', shape], ['list', '1;2;3;4;5;6;7', shape], ['list', '[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'],
    ['list', '[[1,1000]]', `"1000" won't work. ${range}`], ['list', '[[a]]', `"a" won't work. ${range}`]
  ],
  fills: { Square: (values, n) => counted(n, n)(values), Wide: (values, n) => counted(Math.ceil(n / 2), n)(values), Tall: (values, n) => counted(n, Math.ceil(n / 2))(values) },
  size: ({ list }) => Math.max(list.length, list[0].length),
  most: 6,
  longest: { list: Array.from({ length: 5 }, () => [-99, -98, -97, -96, -95, -94]) }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: '1 2; 3 4' });
  await expect(tab(page, 'Way back not checked').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Way back not checked').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: in a matrix of this size, nothing is read twice.');
});

test('the down arrow skips to the next side', async ({ page }) => {
  await goTo(page, 1);
  for (const say of ['Along the top row, to the right: 1.', 'Down the right column: 8.', 'Back along the bottom row, to the left: 11.', 'Up the left column: 5.', 'Along the top row, to the right: 6.']) {
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#say')).toHaveText(say);
  }
});
