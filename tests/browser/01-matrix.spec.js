/* The input, the tabs and the numbers of 01 Matrix. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('01-matrix', {
  opens: { boxes: { rows: '11101 11111 01111 11110' }, say: '(0, 4) is 1. The cells beside it that were -1 get 2: (1, 4).', line: 'queue.add(new int[] { r, c });', heading: 'updateMatrix(4 × 5)', meter: ['12 of 20', '2 steps'] },
  tabs: { 'From all zeros': 'Up to 2 steps', 'Two passes': 'Up to 2 steps', 'From the first 0 only': 'Wrong', 'One pass only': 'Wrong' },
  mistakes: { 'From the first 0 only': 'Only (0, 3) joins the queue, and the other 2 zeros turn into -1, just like every 1.', 'One pass only': '(0, 0) gets 10. But the nearest 0 is only 2 steps away, further down or to the right.' },
  ends: {
    'From all zeros': 'Done. Every cell has the number of steps to the nearest 0. The largest is 2.',
    'Two passes': 'Done. Every cell has the number of steps to the nearest 0. The largest is 2.',
    'From the first 0 only': 'Wrong answer: (0, 0) is 3, but the nearest 0 is only 2 steps away.',
    'One pass only': 'Wrong answer: (0, 0) is 10, but the nearest 0 is only 2 steps away.'
  },
  typed: [[{ rows: '[[0,0,0],[0,1,0],[1,1,1]]' }, { rows: '000 010 111' }], [{ rows: '110' }, { rows: '110' }]],
  refused: [
    ['rows', '', 'Type 1 to 6 rows with a space between them. This has 0.'],
    ['rows', '012', '"2" won\'t work. Use only 0 and 1.'],
    ['rows', '11 11', 'At least one cell has to be 0.'],
    ['rows', '00000000', 'Type 1 to 7 cells in every row. These have 8.']
  ],
  fills: {
    Random: ({ rows }) => rows.join('').includes('0'),
    'One 0': ({ rows }) => rows.join('').split('0').length === 2,
    'In the last corner': ({ rows }) => /^1+0$/.test(rows.join(''))
  },
  size: ({ rows }) => rows.length,
  most: 6,
  longest: { rows: ['0', '1', '1', '1', '1'] }
});

test('with zeros only, one pass is enough, but one 0 is not', async ({ page }) => {
  await type(page, { rows: '00 00' });
  await expect(page.locator('#tabs small')).toHaveText(['Up to 0 steps', 'Up to 0 steps', 'Wrong', 'Right by luck']);
  await tab(page, 'From all zeros').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Every cell has the number of steps to the nearest 0. The largest is 0.');
  await tab(page, 'From the first 0 only').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: (0, 1) is 1, but it was a 0 itself.');
  await tab(page, 'One pass only').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no cell had a nearer 0 below it or on its right. The largest is 0.');
});
