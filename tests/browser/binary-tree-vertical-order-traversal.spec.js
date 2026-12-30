/* The input, the tabs and the numbers of Binary Tree Vertical Order Traversal. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

// whether both sides of the root have a node in its own column
const crosses = list => { const at = [[0, 0]], sides = new Set; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const k = i - 1 >> 1, [column, side] = at[k], turn = i % 2 ? -1 : 1, now = [column + turn, k ? side : turn]; at.push(now); if (!now[0]) sides.add(now[1]); } return sides.size === 2; };

visualizer('binary-tree-vertical-order-traversal', {
  opens: { boxes: { list: '[3,9,8,4,0,1,7,null,null,null,2,5]' }, say: '0 joins the list of column 0. Its child 2 gets column 1.', line: 'columns.computeIfAbsent(column, key -> new ArrayList<>()).add(node.val);', heading: 'verticalOrder([3,9,8,4,0,1,7,null,null,null,2,5])', meter: ['5 of 9', '4 columns'] },
  tabs: { 'With a queue': '5 columns', 'Sort afterwards': '5 columns', 'Left side first': 'Wrong', 'Sorts the numbers': 'Wrong' },
  mistakes: { 'Left side first': '2 joins column 1 already. But 8 is further up in this column, and was not seen yet.', 'Sorts the numbers': 'Now this version sorts every column. But from top to bottom, column -1 is 9, 5.' },
  ends: {
    'With a queue': 'Done. The tree has 5 columns.',
    'Sort afterwards': 'Done. The tree has 5 columns.',
    'Left side first': 'Wrong answer: column 1 has to be 8, 2 from top to bottom.',
    'Sorts the numbers': 'Wrong answer: column -1 has to be 9, 5 from top to bottom.'
  },
  typed: [[{ list: '3 9 20 null null 15 7' }, { list: '[3,9,20,null,null,15,7]' }], [{ list: '[5,null,-1,null]' }, { list: '[5,null,-1]' }]],
  refused: [
    ['list', '', 'Type 1 to 13 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1000]', '"1000" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14', 'Type 1 to 13 numbers. This tree has 14.'],
    ['list', '1 null 2 null 3 null 4 null 5', 'This tree has 5 levels. Up to 4 fit here.']
  ],
  fills: {
    Random: ({ list }) => levels(list).length <= 4,
    'Full levels': ({ list }) => !list.includes(null),
    Crossing: ({ list }, n) => n < 5 || crosses(list)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 13,
  longest: { list: [991, 367, 964, 593, 2, -93, 975, 993, -95, -98, 985, 956, 3] }
});

test('in a small tree, no node of a column can come too early', async ({ page }) => {
  await type(page, { list: '[1,2,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 columns', '3 columns', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree has 3 columns.');
  await tab(page, 'Left side first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing on the left was too far down. The tree has 3 columns.');
  await tab(page, 'Sorts the numbers').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the numbers were in that order already. The tree has 3 columns.');
});
