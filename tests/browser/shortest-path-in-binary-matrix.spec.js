/* The input, the tabs and the numbers of Shortest Path in Binary Matrix. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('shortest-path-in-binary-matrix', {
  opens: { boxes: { rows: '00001 11100 00010 01100 00010' }, say: '(0, 3) is cell number 4. This free cell around it gets 5: (1, 4).', line: 'queue.add(new int[] { r, c });', heading: 'shortestPathBinaryMatrix(5 × 5)', meter: ['4 of 17', '5 cells'] },
  tabs: { 'With a queue': '7 cells', 'A* search': '7 cells', 'Depth first': 'Wrong', 'Only four directions': 'Wrong' },
  mistakes: { 'Depth first': '(2, 4) becomes cell number 6 of this path. But a shorter path gets there with 5 cells.', 'Only four directions': '(1, 3) is free, and (0, 2) touches it at a corner. But this version does not look there.' },
  ends: {
    'With a queue': 'Done. The shortest path has 7 cells.',
    'A* search': 'Done. The shortest path has 7 cells.',
    'Depth first': 'Wrong answer: this path has 8 cells, but the shortest one has 7.',
    'Only four directions': 'Wrong answer: this path has 9 cells, but the shortest one has 7.'
  },
  typed: [[{ rows: '[[0,0,0],[1,1,0],[1,1,0]]' }, { rows: '000 110 110' }], [{ rows: '01 10' }, { rows: '01 10' }]],
  refused: [
    ['rows', '', 'Type 1 to 7 rows with a space between them. This has 0.'],
    ['rows', '02 00', '"2" won\'t work. Use only 0 for free and 1 for blocked.'],
    ['rows', '00 000', 'Every row has to be equally long. Row 0 has 2, and row 1 has 3.'],
    ['rows', '000 000', 'This has 2 rows of 3. It needs as many rows as columns.']
  ],
  fills: {
    Random: ({ rows }) => rows[0][0] === '0' && rows.at(-1).at(-1) === '0',
    'All free': ({ rows }) => rows.every(row => /^0+$/.test(row)),
    Winding: ({ rows }) => rows.every((row, r) => r % 2 === 0 || r === rows.length - 1 ? /^0+$/.test(row) : /^(1+0|01+)$/.test(row))
  },
  size: ({ rows }) => rows.length,
  most: 7,
  longest: { rows: ['01000', '10010', '00000', '00000', '00000'] }
});

test('when the first cell is blocked, no version gets anywhere', async ({ page }) => {
  await type(page, { rows: '10 00' });
  await expect(page.locator('#tabs small')).toHaveText(['No path', 'No path', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No path leads to the goal, so the answer is -1.');
  await tab(page, 'Depth first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no path leads to the goal, so the answer is -1.');
  await tab(page, 'Only four directions').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no path leads to the goal, so the answer is -1.');
});
