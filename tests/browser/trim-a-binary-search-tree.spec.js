/* The input, the tabs and the numbers of Trim a Binary Search Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);

visualizer('trim-a-binary-search-tree', {
  opens: { boxes: { list: '[8,3,10,1,6,null,14,null,null,4,7,13]', low: '5', high: '13' }, say: '3 is too small, and so is 1 on its left. Its right side comes up, with 6 on top.', line: 'if (root.val < low) return trimBST(root.right, low, high);', heading: 'trimBST(root, 5, 13)', meter: ['2 of 9', '7 nodes'] },
  tabs: { 'With recursion': '5 nodes', 'With loops': '5 nodes', 'Whole side goes': 'Wrong', 'Only one look': 'Wrong' },
  mistakes: { 'Whole side goes': '3 is too small, so this version removes it with all below. But 6 and 7 could stay.', 'Only one look': '3 is too small, so 6 comes up without another look. But 4 has to go.' },
  ends: {
    'With recursion': 'Done. 5 of 9 nodes are left.',
    'With loops': 'Done. 5 of 9 nodes are left.',
    'Whole side goes': 'Wrong answer: 6, 7, 13 are gone, but have to stay.',
    'Only one look': 'Wrong answer: 4 is still there, but has to go.'
  },
  typed: [[{ list: '5 3 8 1 4' }, { list: '[5,3,8,1,4]', low: '5', high: '13' }], [{ low: '2', high: '4' }, { list: '[5,3,8,1,4]', low: '2', high: '4' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[5,3,5]', 'Every node needs a number of its own, but 5 comes twice.'],
    ['list', '[5,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '[5,3,8,1,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['low', '14', 'low cannot be larger than high, but 14 is larger than 13.'],
    ['high', '4', 'low cannot be larger than high, but 5 is larger than 4.'],
    ['low', 'x', '"x" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, low, high }) => sorted(list) && low <= high,
    'The root goes': ({ list: [root], low, high }) => low <= high && (root < low || root > high),
    'One stays': ({ list, low, high }) => sorted(list) && low === high && list.includes(low)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [260, null, 271, null, 824], low: 260, high: 848 }
});

test('if everything stays, nothing can go wrong', async ({ page }) => {
  await type(page, { low: '1', high: '14' });
  await expect(page.locator('#tabs small')).toHaveText(['9 nodes', '9 nodes', 'Right by luck', 'Right by luck']);
  await tab(page, 'With recursion').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. All 9 nodes stay.');
  await tab(page, 'Whole side goes').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing below them had to stay. All 9 nodes stay.');
  await tab(page, 'Only one look').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing that came up had to go. All 9 nodes stay.');
});
