/* The input, the tabs and the numbers of Kth Smallest Element in a BST. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);

visualizer('kth-smallest-element-in-a-bst', {
  opens: { boxes: { list: '[8,3,10,1,6,null,14,null,null,4,7,13]', k: '3' }, say: '4 comes next in order, as number 3. So this is the answer.', line: 'if (--k == 0) return root.val;', heading: 'kthSmallest([8,3,10,1,6,null,14,null,null,4,7,13], 3)', meter: ['3 of 3', '3 nodes'] },
  tabs: { 'In order': '4', 'Count the left side': '4', 'Node comes first': 'Wrong', 'Same k on the right': 'Error' },
  mistakes: { 'Node comes first': '8 is counted as number 1. But the 5 numbers on its left are smaller.', 'Same k on the right': '2 numbers come before the right side of 3. But this version still looks for number 3 there.' },
  ends: {
    'In order': 'Done. 4 is number 3 in order.',
    'Count the left side': 'Done. 4 is number 3 in order.',
    'Node comes first': 'Wrong answer: 1 is number 1 in order. Number 3 is 4.',
    'Same k on the right': 'Nothing is on the right of 7. So root is null in the next call, and Java stops with an error.'
  },
  typed: [[{ list: '5 3 8 1 4' }, { list: '[5,3,8,1,4]', k: '3' }], [{ k: '5' }, { list: '[5,3,8,1,4]', k: '5' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[5,3,5]', 'Every node needs a number of its own, but 5 comes twice.'],
    ['list', '[5,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '[5,3,8,1,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '[2,1]', 'This tree has 2 numbers, so k can be 2 at most.'],
    ['k', '10', 'This tree has 9 numbers, so k can be 9 at most.'],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 15.']
  ],
  fills: {
    Random: ({ list, k }) => sorted(list) && k >= 1 && k <= list.filter(v => v !== null).length,
    'The smallest': ({ list, k }) => sorted(list) && k === 1,
    'The largest': ({ list, k }) => sorted(list) && k === list.filter(v => v !== null).length
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [983, 961, 989, 960, 976, 987, 993, null, null, 969, 980, null, 988, null, null, 968, 970, 977, 982], k: 13 }
});

test('for the smallest one, the search never goes to the right', async ({ page }) => {
  await type(page, { k: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['1', '1', 'Wrong', 'Right by luck']);
  await tab(page, 'In order').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 1 is number 1 in order.');
  await tab(page, 'Node comes first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 8 is number 6 in order. Number 1 is 1.');
  await tab(page, 'Same k on the right').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the search never went to the right. 1 is number 1 in order.');
});
