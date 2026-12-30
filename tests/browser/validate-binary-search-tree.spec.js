/* The input, the tabs and the numbers of Validate Binary Search Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);
const numbers = list => list.filter(v => v !== null);

visualizer('validate-binary-search-tree', {
  opens: { boxes: { list: '[8,3,10,1,6,null,14,null,null,4,8,13]' }, say: '6 has to be between 3 and 8, and it is.', line: 'if (!fits(node.left, low, node.val)) return false;', heading: 'isValidBST([8,3,10,1,6,null,14,null,null,4,8,13])', meter: ['4 of 9', '3 calls'] },
  tabs: { 'With limits': 'false', 'In order': 'false', 'Only the children': 'Wrong', 'Equal is fine': 'Wrong' },
  mistakes: { 'Only the children': 'Both children of 6 fit. But 8 is also on the left side of 8, and not smaller.', 'Equal is fine': '8 has to be between 6 and 8. But it is equal to 8, and this version lets that pass.' },
  ends: {
    'With limits': 'Done. 8 is on the left side of 8, but not smaller. So the answer is false.',
    'In order': 'Done. In order, 8 comes after 8, but is not larger. So the answer is false.',
    'Only the children': 'Wrong answer: true. But 8 is on the left side of 8, and not smaller.',
    'Equal is fine': 'Wrong answer: true. But 8 is on the left side of 8, and not smaller.'
  },
  typed: [[{ list: '5 1 4 null null 3 6' }, { list: '[5,1,4,null,null,3,6]' }], [{ list: '[2,2,2]' }, { list: '[2,2,2]' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1000]', '"1000" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    'Search tree': ({ list }) => sorted(list),
    'Wrong further up': ({ list }) => list.length > 0,
    'A number twice': ({ list }) => sorted(list) || new Set(numbers(list)).size < numbers(list).length
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [-89, -92, -74, null, null, -85, -63, null, null, -63] }
});

test('in a search tree, there is nothing that the mistakes could miss', async ({ page }) => {
  await type(page, { list: '[2,1,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['true', 'true', 'Right by luck', 'Right by luck']);
  await tab(page, 'With limits').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Every number is between its limits, so this is a search tree.');
  await tab(page, 'Only the children').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: this is a search tree, so there was nothing to miss.');
  await tab(page, 'Equal is fine').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: this is a search tree, so there was nothing to miss.');
});
