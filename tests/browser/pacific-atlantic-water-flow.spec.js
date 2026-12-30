/* The input, the tabs and the numbers of Pacific Atlantic Water Flow. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('pacific-atlantic-water-flow', {
  opens: { boxes: { list: '[[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]' }, say: '(1, 4) is 4. The water of (1, 3) can flow there.', line: 'queue.add(new int[] { r, c });', heading: 'pacificAtlantic(5 × 5)', meter: ['26 of 50', '4 cells'] },
  tabs: { 'From both oceans': '7 cells', 'From every cell': '7 cells', 'Down from the ocean': 'Wrong', 'Equal height blocks': 'Wrong' },
  mistakes: { 'Down from the ocean': '(1, 2) is 3, so its water can flow to (0, 2). But this version leaves it out.', 'Equal height blocks': '(1, 1) is 2 too, so its water can flow to (0, 1). But this version leaves it out.' },
  ends: {
    'From both oceans': 'Done. The water of 7 cells gets to both oceans.',
    'From every cell': 'Done. The water of 7 cells gets to both oceans.',
    'Down from the ocean': 'Wrong answer: (0, 0) is in the list, but its water does not get to both oceans.',
    'Equal height blocks': 'Wrong answer: (1, 4) is missing, but its water gets to both oceans.'
  },
  typed: [[{ list: '1 2; 3 4' }, { list: '[[1,2],[3,4]]' }], [{ list: '[[7]]' }, { list: '[[7]]' }]],
  refused: [
    ['list', '', 'Type 1 to 6 rows with 1 to 6 numbers each, like [[1,2],[3,4]].'],
    ['list', '[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'],
    ['list', '[[100]]', '"100" won\'t work. Use whole numbers from 0 to 99.'],
    ['list', '[[-1]]', '"-1" won\'t work. Use whole numbers from 0 to 99.']
  ],
  fills: {
    Random: ({ list }) => list.flat().every(v => v > 0 && v < 10),
    'One peak': ({ list }) => { const n = list.length, edge = (r, c) => Math.min(r, c, n - 1 - r, n - 1 - c); return list.every((row, r) => row.every((v, c) => v > edge(r, c) * 3 && v <= edge(r, c) * 3 + 3)); },
    'Nearly flat': ({ list }) => list.flat().every(v => v === 4 || v === 5)
  },
  size: ({ list }) => Math.max(list.length, list[0].length),
  most: 6,
  longest: { list: [[7, 76, 48]] }
});

test('a single cell touches both oceans', async ({ page }) => {
  await type(page, { list: '[[5]]' });
  await expect(page.locator('#tabs small')).toHaveText(['1 cell', '1 cell', 'Right by luck', 'Right by luck']);
  await tab(page, 'From both oceans').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The water of 1 cell gets to both oceans.');
  await tab(page, 'Down from the ocean').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: both ways lead to the same cells here.');
  await tab(page, 'Equal height blocks').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no cell needs one that is just as high.');
});
