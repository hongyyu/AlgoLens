/* The input, the tabs and the numbers of Lowest Common Ancestor of a Binary Search Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);
const ups = node => node ? [node, ...ups(node.up)] : [], find = (list, v) => nodesOf(list).find(({ val }) => val === v);

visualizer('lowest-common-ancestor-of-a-binary-search-tree', {
  opens: { boxes: { list: '[6,2,8,0,4,7,9,null,null,3,5]', p: '4', q: '2' }, say: 'Both 4 and 2 are smaller than 6, so they are on the left.', line: 'if (p.val < root.val && q.val < root.val) root = root.left;', heading: 'lowestCommonAncestor(root, 4, 2)', meter: ['1 of 9', '5 nodes'] },
  tabs: { 'Down one way': 'At 2', 'Both ways': 'At 2', 'p has to be smaller': 'Error', 'Goes past p itself': 'Wrong' },
  mistakes: { 'p has to be smaller': 'p is larger than 2, so this version goes to the right. But this is q itself.', 'Goes past p itself': 'This is q itself, so the search has to end. But this version still goes on to the right.' },
  ends: {
    'Down one way': 'Done. The ways down to 4 and 2 part at 2.',
    'Both ways': 'Done. The ways down to 4 and 2 part at 2.',
    'p has to be smaller': 'Nothing is on the left of 3. So root is null now, and Java stops with an error.',
    'Goes past p itself': 'Wrong answer: 3. The ways down to 4 and 2 part at 2.'
  },
  typed: [[{ list: '5 2 8 1 4' }, { list: '[5,2,8,1,4]', p: '4', q: '2' }], [{ q: '8' }, { list: '[5,2,8,1,4]', p: '4', q: '8' }]],
  refused: [
    ['list', '[4]', 'Type 2 to 15 numbers. This tree has 1.'],
    ['list', '[4,2,3]', 'This is no binary search tree: 3 is on the right of 4, but smaller.'],
    ['p', '1', 'The tree has no node 1. p has to be one of its numbers.'],
    ['list', '[4,3]', 'The tree has no node 2. q has to be one of its numbers.'],
    ['q', '4', 'p and q have to be two different nodes.'],
    ['q', 'x', '"x" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, p, q }) => sorted(list) && p !== q && list.includes(p) && list.includes(q),
    'One above the other': ({ list, p, q }) => ups(find(list, q)).some(({ val }) => val === p) || ups(find(list, p)).some(({ val }) => val === q),
    'Far apart': ({ list, p, q }) => { const all = inOrder(nodesOf(list)[0]); return p + q === all[0] + all.at(-1); }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  least: 2, most: 15,
  longest: { list: [-62, -71, null, -85, -69, -93, -80, null, -66, -99, -87, -83, -78, null, -64], p: -69, q: -99 }
});

test('if p is the smaller one, and none is above the other, both mistakes find the right node', async ({ page }) => {
  await type(page, { p: '3', q: '5' });
  await expect(page.locator('#tabs small')).toHaveText(['At 4', 'At 4', 'Right by luck', 'Right by luck']);
  await tab(page, 'Down one way').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The ways down to 3 and 5 part at 4.');
  await tab(page, 'p has to be smaller').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: p is the smaller one. The ways down to 3 and 5 part at 4.');
  await tab(page, 'Goes past p itself').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: neither of them is above the other. The ways down to 3 and 5 part at 4.');
});
