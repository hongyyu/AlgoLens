/* The input, the tabs and the numbers of Vertical Order Traversal of a Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
// whether two nodes are in the same row and column
const shared = list => { const place = node => node.up ? place(node.up) + (node.up.left === node ? -1 : 1) : 0, all = nodesOf(list).map(node => `${place(node)} ${node.deep}`); return new Set(all).size < all.length; };

visualizer('vertical-order-traversal-of-a-binary-tree', {
  opens: { boxes: { list: '[9,2,3,4,6,5,7]' }, say: 'Column 0 has these 3 numbers, so they become a list.', line: 'columns.get(columns.size() - 1).add(found.get(i)[0]);', heading: 'verticalTraversal([9,2,3,4,6,5,7])', meter: ['5 of 7', '3 columns'] },
  tabs: { 'Sort by place': '5 columns', 'Level by level': '5 columns', 'As they come': 'Wrong', 'Sorts by number': 'Wrong' },
  mistakes: { 'As they come': '6 and 5 are in the same place. They stay as they came, but the smaller one has to be first.', 'Sorts by number': '5 comes before 9, because it is smaller. But 9 is further up.' },
  ends: { 'Sort by place': 'Done. The tree has 5 columns.', 'Level by level': 'Done. The tree has 5 columns.', 'As they come': 'Wrong answer: column 0 has to be 9, 5, 6.', 'Sorts by number': 'Wrong answer: column 0 has to be 9, 5, 6.' },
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
    Random: ({ list }) => nodesOf(list).every(({ deep }) => deep < 4),
    'Full levels': ({ list }) => !list.includes(null),
    'Same places': ({ list }, n) => n < 5 || shared(list)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 13,
  longest: { list: [479, 3, 990, -95, 753, null, -95, 6, 484, 413, -91] }
});

test('in a small tree, both orders are the same', async ({ page }) => {
  await type(page, { list: '[1,2,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 columns', '3 columns', 'Right by luck', 'Right by luck']);
  await tab(page, 'Sort by place').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree has 3 columns.');
  await tab(page, 'As they come').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: in every place, the smaller number came first anyway. The tree has 3 columns.');
  await tab(page, 'Sorts by number').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the numbers were in that order already. The tree has 3 columns.');
});
