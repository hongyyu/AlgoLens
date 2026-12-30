/* The input, the tabs and the numbers of Lowest Common Ancestor of a Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const ups = node => node ? [node, ...ups(node.up)] : [], find = (list, v) => nodesOf(list).find(({ val }) => val === v);

visualizer('lowest-common-ancestor-of-a-binary-tree', {
  opens: { boxes: { list: '[3,5,1,6,2,0,8,null,null,7,4]', p: '6', q: '4' }, say: 'One of them is on the left of 5, and one on the right. So they meet at 5.', line: 'if (left != null && right != null) return root;', heading: 'lowestCommonAncestor(…, 6, 4)', meter: ['6 of 9', '2 of 2'] },
  tabs: { 'With recursion': 'At 5', 'Up from both': 'At 5', 'Left side wins': 'Wrong', 'As if it was sorted': 'Error' },
  mistakes: { 'Left side wins': 'The left side of 5 has found 6, and this version stops. But 4 is on the right side.', 'As if it was sorted': '6 and 4 are larger than 3, so this version goes to the right. But the tree is not sorted.' },
  ends: {
    'With recursion': 'Done. The ways up from 6 and 4 meet at 5.',
    'Up from both': 'Done. The ways up from 6 and 4 meet at 5.',
    'Left side wins': 'Wrong answer: 6. The ways up from 6 and 4 meet at 5.',
    'As if it was sorted': 'Nothing is on the left of 8. So root is null in the next call, and Java stops with an error.'
  },
  typed: [[{ list: '3 5 1 6 4' }, { list: '[3,5,1,6,4]', p: '6', q: '4' }], [{ q: '1' }, { list: '[3,5,1,6,4]', p: '6', q: '1' }]],
  refused: [
    ['list', '[3,5,3]', 'Every node needs a number of its own, but 3 comes twice.'],
    ['list', '[3]', 'Type 2 to 15 numbers. This tree has 1.'],
    ['p', '9', 'The tree has no node 9. p has to be one of its numbers.'],
    ['list', '[4,5]', 'The tree has no node 6. p has to be one of its numbers.'],
    ['q', 'x', '"x" won\'t work. Use a whole number from -99 to 999.'],
    ['p', '4', 'p and q have to be two different nodes.']
  ],
  fills: {
    Random: ({ list, p, q }) => p !== q && list.includes(p) && list.includes(q),
    'One above the other': ({ list, p, q }) => ups(find(list, q)).slice(1).some(({ val }) => val === p),
    'Far apart': ({ list, p, q }) => { const tops = [p, q].map(v => ups(find(list, v)).at(-2)?.val), [root] = nodesOf(list); return !root.left || !root.right || tops[0] !== tops[1]; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  least: 2, most: 15,
  longest: { list: [182, 996, null, -93, -88, 410, null, 570, -96, 306, null, 999, 250, -89, 982], p: -88, q: -96 }
});

test('with one node on each side, they meet at the root', async ({ page }) => {
  await type(page, { p: '5', q: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['At 3', 'At 3', 'Wrong', 'Right by luck']);
  await tab(page, 'With recursion').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The ways up from 5 and 1 meet at 3.');
  await tab(page, 'Left side wins').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 5. The ways up from 5 and 1 meet at 3.');
  await tab(page, 'As if it was sorted').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the numbers led the right way. The ways up from 5 and 1 meet at 3.');
});
