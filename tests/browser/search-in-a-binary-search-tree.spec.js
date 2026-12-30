/* The input, the tabs and the numbers of Search in a Binary Search Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);

visualizer('search-in-a-binary-search-tree', {
  opens: { boxes: { list: '[8,3,10,1,6,null,14,null,null,4,7,13]', val: '6' }, say: '6 is larger than 3, so it can only be on the right.', line: 'root = val < root.val ? root.left : root.right;', heading: 'searchBST([8,3,10,1,6,null,14,null,null,4,7,13], 6)', meter: ['2 of 9', '3 nodes'] },
  tabs: { 'With a loop': '3 nodes', 'With recursion': '3 nodes', 'Answer gets lost': 'Wrong', 'Wrong way round': 'Wrong' },
  mistakes: { 'Answer gets lost': 'The right side of 3 has found 6. But this version returns null here.', 'Wrong way round': '6 is smaller than 8, but this version goes to the right. Smaller numbers are on the left.' },
  ends: {
    'With a loop': 'Done. The answer is the part from 6 down, with 3 nodes.',
    'With recursion': 'Done. The answer is the part from 6 down, with 3 nodes.',
    'Answer gets lost': 'Wrong answer: null. But 6 is in the tree, and one of the calls has found it.',
    'Wrong way round': 'Wrong answer: null. But 6 is in the tree, on the left of 8.'
  },
  typed: [[{ list: '5 3 8 1 4', val: '3' }, { list: '[5,3,8,1,4]', val: '3' }], [{ val: '-7' }, { list: '[5,3,8,1,4]', val: '-7' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[5,3,5]', 'Every node needs a number of its own, but 5 comes twice.'],
    ['list', '[5,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '[5,3,8,1,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.'],
    ['val', 'x', '"x" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, val }) => sorted(list) && list.includes(val),
    'A leaf': ({ list, val }) => { const node = nodesOf(list).find(node => node.val === val); return sorted(list) && !node.left && !node.right; },
    'Not in the tree': ({ list, val }) => sorted(list) && !list.includes(val)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [997, 990, null, 976, 993, 966, 986, null, 995, 960, 972, 981, 988], val: 981 }
});

test('if the number is nowhere, null is the right answer, however it comes about', async ({ page }) => {
  await type(page, { val: '5' });
  await expect(page.locator('#tabs small')).toHaveText(['null', 'null', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a loop').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The answer is null, because 5 is not in the tree.');
  await tab(page, 'Answer gets lost').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: 5 is not in the tree anyway, so the answer is null.');
  await tab(page, 'Wrong way round').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: 5 is not in the tree anyway, so the answer is null.');
});
