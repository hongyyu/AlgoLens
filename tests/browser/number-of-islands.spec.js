/* The input, the tabs and the numbers of Number of Islands. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('number-of-islands', {
  opens: { boxes: { rows: '11001 10011 01000 01011' }, say: '(0, 4) leaves the queue. The land beside it joins: (1, 4).', line: 'queue.add(new int[] { nr, nc });', heading: 'numIslands(4 × 5)', meter: ['4 of 10', '2 islands'] },
  tabs: { 'With a queue': '4 islands', 'With recursion': '4 islands', 'Corners count too': 'Wrong', 'Only right and down': 'Wrong' },
  mistakes: { 'Corners count too': '(2, 1) only touches (1, 0) at a corner, but it joins the queue too.', 'Only right and down': '(1, 3) counts as a new island. But it belongs to one that was found already.' },
  ends: {
    'With a queue': 'Done. There are 4 islands, and every piece of land has the number of its own.',
    'With recursion': 'Done. There are 4 islands, and every piece of land has the number of its own.',
    'Corners count too': 'Wrong answer: 3 islands. There are 4, and every piece of land has the number of its own.',
    'Only right and down': 'Wrong answer: 5 islands. There are 4, and every piece of land has the number of its own.'
  },
  typed: [[{ rows: '[["1","1","0"],["0","1","0"]]' }, { rows: '110 010' }], [{ rows: '101; 010' }, { rows: '101 010' }]],
  refused: [
    ['rows', '', 'Type 1 to 7 rows with a space between them. This has 0.'],
    ['rows', '012', '"2" won\'t work. Use only 1 for land and 0 for water.'],
    ['rows', '11 101', 'Every row has to be equally long. Row 0 has 2, and row 1 has 3.'],
    ['rows', '111111111', 'Type 1 to 8 cells in every row. These have 9.'],
    ['rows', '1 0 1 0 1 0 1 0', 'Type 1 to 7 rows with a space between them. This has 8.']
  ],
  fills: {
    Random: ({ rows }, n) => rows.every(row => row.length === n + 1),
    Checkerboard: ({ rows }) => rows.every((row, r) => [...row].every((mark, c) => mark === ((r + c) % 2 ? '0' : '1'))),
    Snake: ({ rows }) => rows.every((row, r) => r % 2 ? /^(0+1|10+)$/.test(row) : /^1+$/.test(row))
  },
  size: ({ rows }) => rows.length,
  most: 7,
  longest: { rows: ['100011', '000110', '101001', '011100', '100000', '101010'] }
});

test('without any land, both mistakes find nothing as well', async ({ page }) => {
  await type(page, { rows: '000 000' });
  await expect(page.locator('#tabs small')).toHaveText(['0 islands', '0 islands', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. There are 0 islands.');
  await tab(page, 'Corners count too').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no two islands touch at a corner. There are 0 islands.');
  await tab(page, 'Only right and down').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no island goes on to the left or up. There are 0 islands.');
});
