/* The input, the tabs and the numbers of Serialize and Deserialize Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

visualizer('serialize-and-deserialize-binary-tree', {
  opens: { boxes: { list: '[1,2,12,null,null,4,5]' }, say: '12 gets 4 on the left and 5 on the right.', line: 'node.left = make(parts[i]);', heading: '[1,2,12,null,null,4,5]', meter: ['11 of 11', '7 parts'] },
  tabs: { 'Level by level': '11 parts', 'Depth first': '11 parts', 'Gaps left out': 'Wrong', 'No commas': 'Wrong' },
  mistakes: { 'Gaps left out': 'The left child of 2 is missing, but nothing is written for it.', 'No commas': '12 is written as 1 2, and nothing shows that they belong together.' },
  ends: {
    'Level by level': 'Done. The new tree is just like the old one.',
    'Depth first': 'Done. The new tree is just like the old one.',
    'Gaps left out': 'Wrong answer: the new tree looks different from the old one.',
    'No commas': 'Wrong answer: the new tree looks different from the old one.'
  },
  typed: [[{ list: '1 2 3 null null 4 5' }, { list: '[1,2,3,null,null,4,5]' }], [{ list: '[-5]' }, { list: '[-5]' }]],
  refused: [
    ['list', '', 'Type 1 to 8 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9', 'Type 1 to 8 numbers. This tree has 9.']
  ],
  fills: {
    Random: ({ list }) => levels(list).length <= 5,
    'Full levels': ({ list }) => list.every(v => v > 0 && v < 10),
    'Tall and thin': ({ list }, n) => levels(list).length === Math.min(5, n)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 8,
  longest: { list: [994, 986, 972, null, null, -92, 984, 974] }
});

test('a single number survives both mistakes, if it has one digit', async ({ page }) => {
  await type(page, { list: '[7]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 parts', '3 parts', 'Right by luck', 'Right by luck']);
  await tab(page, 'Level by level').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The new tree is just like the old one.');
  await tab(page, 'Gaps left out').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no gap came before a number. The new tree is just like the old one.');
  await tab(page, 'No commas').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: every number has just one digit. The new tree is just like the old one.');
});
