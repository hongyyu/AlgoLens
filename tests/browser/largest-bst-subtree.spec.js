/* The input, the tabs and the numbers of Largest BST Subtree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);

visualizer('largest-bst-subtree', {
  opens: { boxes: { list: '[10,5,15,1,8,7,20,null,2]' }, say: '5 is between 2 on its left and 8 on its right. So these 4 nodes are a search tree.', line: 'return new int[] { Math.min(left[0], node.val), Math.max(right[1], node.val), size };', heading: 'largestBSTSubtree([10,5,15,1,8,7,20,null,2])', meter: ['4 of 8', '4 nodes'] },
  tabs: { 'In one pass': '4 nodes', 'From every node': '4 nodes', 'Only the children': 'Wrong', 'A part is enough': 'Wrong' },
  mistakes: { 'Only the children': 'Both children of 10 fit. But 7 on its right side is not larger.', 'A part is enough': '7 is not larger than 10, so the right side is left out here. But it belongs to the subtree.' },
  ends: {
    'In one pass': 'Done. The largest search tree has 4 nodes, from 5 down.',
    'From every node': 'Done. The largest search tree has 4 nodes, from 5 down.',
    'Only the children': 'Wrong answer: 8 nodes. The largest search tree has only 4, from 5 down.',
    'A part is enough': 'Wrong answer: 5 nodes. The largest search tree has only 4, from 5 down.'
  },
  typed: [[{ list: '10 5 15 1 8 null 7' }, { list: '[10,5,15,1,8,null,7]' }], [{ list: '[3,3]' }, { list: '[3,3]' }]],
  refused: [
    ['list', '', 'Type 1 to 13 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14', 'Type 1 to 13 numbers. This tree has 14.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    Random: ({ list }) => list.length > 0,
    'Hidden further down': ({ list }) => list.length > 0,
    'All of it': ({ list }) => sorted(list)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 13,
  longest: { list: [-78, -80, -71, -91, null, -75, -69, -96, -81, null, null, null, -66, null, -92, -86] }
});

test('if the whole tree is a search tree, both mistakes find it', async ({ page }) => {
  await type(page, { list: '[2,1,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 nodes', '3 nodes', 'Right by luck', 'Right by luck']);
  await tab(page, 'In one pass').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The largest search tree has 3 nodes, from 2 down.');
  await tab(page, 'Only the children').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the children were enough. The largest search tree has 3 nodes, from 2 down.');
  await tab(page, 'A part is enough').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no such part was larger. The largest search tree has 3 nodes, from 2 down.');
});
