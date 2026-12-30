/* The input, the tabs and the numbers of Shortest Path in a Grid with Obstacles Elimination. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('shortest-path-in-a-grid-with-obstacles-elimination', {
  opens: { boxes: { rows: '01000 00010 00100 11101 00100', k: '1' }, say: '(0, 3) with 0 left leaves the queue. This joins: (0, 4) 0.', line: 'queue.add(new int[] { r, c, left });', heading: 'shortestPath(5 × 5, 1)', meter: ['7 of 25', '3 steps'] },
  tabs: { 'Cell and what is left': '8 steps', 'Most left per cell': '8 steps', 'Every cell once': 'Wrong', '0 left is too few': 'Wrong' },
  mistakes: { 'Every cell once': '(1, 1) was seen already, so this version skips it. But then with 0 left, and now with 1 left.', '0 left is too few': 'With 0 left, this version does not go to (0, 1). But 0 left is enough to go over free cells.' },
  ends: {
    'Cell and what is left': 'Done. The shortest path has 8 steps, and 1 obstacle has to go.',
    'Most left per cell': 'Done. The shortest path has 8 steps, and 1 obstacle has to go.',
    'Every cell once': 'Wrong answer: this path has 10 steps, but the shortest one has 8.',
    '0 left is too few': 'Wrong answer: this path has 12 steps, but the shortest one has 8.'
  },
  typed: [[{ rows: '[[0,0,0],[1,1,0],[0,0,0],[0,1,1],[0,0,0]]', k: '1' }, { rows: '000 110 000 011 000', k: '1' }], [{ k: '0' }, { rows: '000 110 000 011 000', k: '0' }]],
  refused: [
    ['rows', '', 'Type 1 to 5 rows with a space between them. This has 0.'],
    ['rows', '0x0', '"X" won\'t work. Use only 0 for free and 1 for an obstacle.'],
    ['rows', '10 00', 'The first and the last cell have to be 0.'],
    ['rows', '0000000', 'Type 1 to 6 cells in every row. These have 7.'],
    ['k', '4', '"4" won\'t work. Use a whole number from 0 to 3.']
  ],
  fills: {
    Random: ({ rows, k }) => rows[0][0] === '0' && rows.at(-1).at(-1) === '0' && k > 0 && k < 3,
    Walls: ({ rows }) => rows[0][0] === '0' && rows.at(-1).at(-1) === '0' && rows.slice(1, -1).every(row => /^(01)*0?$/.test(row)),
    Winding: ({ rows, k }) => rows[0][0] === '0' && rows.at(-1).at(-1) === '0' && k === 1
  },
  size: ({ rows }) => rows.length,
  most: 5,
  longest: { rows: ['0', '1', '0', '0'], k: 0 }
});

test('with enough to spare, both mistakes find the way too', async ({ page }) => {
  await type(page, { rows: '010 111 010', k: '3' });
  await expect(page.locator('#tabs small')).toHaveText(['4 steps', '4 steps', 'Right by luck', 'Right by luck']);
  await tab(page, 'Cell and what is left').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The shortest path has 4 steps, and 2 obstacles have to go.');
  await tab(page, 'Every cell once').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no longer path with more left was needed. The shortest one has 4 steps.');
  await tab(page, '0 left is too few').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: this path has some left at the end. The shortest one has 4 steps.');
});
