/* The input, the tabs and the numbers of Surrounded Regions. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('surrounded-regions', {
  opens: { boxes: { rows: 'XOXXXX XOXOOX XXOXOX XOXOXX XOXXXX' }, say: '(4, 1) leaves the queue. Every O beside it is safe too: (3, 1).', line: 'queue.add(new int[] { r, c });', heading: 'solve(5 × 6)', meter: ['4 of 9', '0 cells'] },
  tabs: { 'From the border': '5 captured', 'Region by region': '5 captured', 'Border cells only': 'Wrong', 'Corners count too': 'Wrong' },
  mistakes: { 'Border cells only': '(1, 1) becomes an X too. But it hangs together with an O on the border.', 'Corners count too': '(2, 2) only touches (1, 1) at a corner, but this version calls it safe too.' },
  ends: {
    'From the border': 'Done. 5 cells were surrounded and are X now.',
    'Region by region': 'Done. 5 cells were surrounded and are X now.',
    'Border cells only': 'Wrong answer: (1, 1) was captured, but it is safe.',
    'Corners count too': 'Wrong answer: (1, 3) is still an O, but it is surrounded.'
  },
  typed: [[{ rows: '[["X","O"],["O","X"]]' }, { rows: 'XO OX' }], [{ rows: 'xox ooo' }, { rows: 'XOX OOO' }]],
  refused: [
    ['rows', '', 'Type 1 to 7 rows with a space between them. This has 0.'],
    ['rows', 'X0', '"0" won\'t work. Use only X and O.'],
    ['rows', 'XO XOX', 'Every row has to be equally long. Row 0 has 2, and row 1 has 3.'],
    ['rows', 'XXXXXXXXX', 'Type 1 to 8 cells in every row. These have 9.']
  ],
  fills: {
    Random: ({ rows }, n) => rows.every(row => row.length === n + 1),
    'Closed border': ({ rows }) => rows.every((row, r) => r && r < rows.length - 1 ? row[0] === 'X' && row.at(-1) === 'X' : /^X+$/.test(row)),
    Checkerboard: ({ rows }) => rows.every((row, r) => [...row].every((mark, c) => mark === ((r + c) % 2 ? 'O' : 'X')))
  },
  size: ({ rows }) => rows.length,
  most: 7,
  longest: { rows: ['XXXXXO', 'XXOXXX', 'XXXXXX', 'XOXXXX', 'XXXXXX', 'XOXXXX', 'XXXXXX'] }
});

test('on a board that is all border, nothing can be surrounded', async ({ page }) => {
  await type(page, { rows: 'OOO OOO' });
  await expect(page.locator('#tabs small')).toHaveText(['0 captured', '0 captured', 'Right by luck', 'Right by luck']);
  await tab(page, 'From the border').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No O was surrounded.');
  await tab(page, 'Border cells only').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: every safe O was on the border itself.');
  await tab(page, 'Corners count too').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no safe O touches a surrounded one at a corner.');
});
