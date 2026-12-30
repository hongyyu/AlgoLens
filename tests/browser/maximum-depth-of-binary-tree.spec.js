/* The input, the tabs and the numbers of Maximum Depth of Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

visualizer('maximum-depth-of-binary-tree', {
  opens: { boxes: { list: '[3,9,20,null,null,15,7]' }, say: '7 is 1 level deep: 1 for itself, and 0 on both sides.', line: 'return 1 + Math.max(left, right);', heading: 'maxDepth([3,9,20,null,null,15,7])', meter: ['5 of 5', '3 levels'] },
  tabs: { 'With recursion': '3 levels', 'Level by level': '3 levels', 'Adds both sides': 'Wrong', 'Leaf counts as 0': 'Wrong' },
  mistakes: { 'Adds both sides': 'This version says 1 + 1 + 1 = 3 for 20. But only the deeper side counts.', 'Leaf counts as 0': 'This version says 0 for 9. But a leaf is a level of its own.' },
  ends: {
    'With recursion': 'Done. The tree has 3 levels.',
    'Level by level': 'Done. The tree has 3 levels.',
    'Adds both sides': 'Wrong answer: 5 levels. There are 5 nodes, but only 3 levels.',
    'Leaf counts as 0': 'Wrong answer: 2 levels. The longest way down has 2 links, but 3 levels.'
  },
  typed: [[{ list: '3 9 20 null null 15 7' }, { list: '[3,9,20,null,null,15,7]' }], [{ list: '[5,null,-1,null]' }, { list: '[5,null,-1]' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1000]', '"1000" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16', 'Type 1 to 15 numbers. This tree has 16.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    Random: ({ list }) => levels(list).length <= 5,
    'Full levels': ({ list }) => !list.includes(null),
    'Tall and thin': ({ list }, n) => levels(list).length === Math.min(5, n)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [-92, 4, null, 960, 992, -91, 1, -95, 16, null, 980, 983, 855, 989, 985, 986, 993] }
});

test('without any node that has two sides, adding both up changes nothing', async ({ page }) => {
  await type(page, { list: '[1,null,2,null,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 levels', '3 levels', 'Right by luck', 'Wrong']);
  await tab(page, 'With recursion').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree has 3 levels.');
  await tab(page, 'Adds both sides').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no node has children on both sides. The tree has 3 levels.');
  await tab(page, 'Leaf counts as 0').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 2 levels. The longest way down has 2 links, but 3 levels.');
});
