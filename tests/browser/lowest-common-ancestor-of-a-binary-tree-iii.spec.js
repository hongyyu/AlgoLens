/* The input, the tabs and the numbers of Lowest Common Ancestor of a Binary Tree III. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const ups = node => node ? [node, ...ups(node.up)] : [], find = (list, v) => nodesOf(list).find(({ val }) => val === v);

visualizer('lowest-common-ancestor-of-a-binary-tree-iii', {
  opens: { boxes: { list: '[3,5,1,6,2,0,8,null,null,7,4]', p: '5', q: '4' }, say: 'a passes the root and is null, and b goes up to 5.', line: 'b = b == null ? p : b.parent;', heading: 'lowestCommonAncestor(5, 4)', meter: ['2 of 5', '4 nodes'] },
  tabs: { 'Two pointers': 'At 5', 'A set of one way': 'At 5', 'Never start over': 'Error', 'p left out': 'Wrong' },
  mistakes: { 'Never start over': 'a has passed the root, and b is still at 5. So they have passed each other.', 'p left out': 'This version starts above 5, at 3. But p itself is on the way up from 4.' },
  ends: {
    'Two pointers': 'Done. The ways up from 5 and 4 meet at 5.',
    'A set of one way': 'Done. The ways up from 5 and 4 meet at 5.',
    'Never start over': 'a is null and has no parent, so Java stops with an error.',
    'p left out': 'Wrong answer: 3. The ways up from 5 and 4 meet at 5.'
  },
  typed: [[{ list: '3 5 1 6 4' }, { list: '[3,5,1,6,4]', p: '5', q: '4' }], [{ p: '1' }, { list: '[3,5,1,6,4]', p: '1', q: '4' }]],
  refused: [
    ['list', '[3,5,3]', 'Every node needs a number of its own, but 3 comes twice.'],
    ['list', '[3]', 'Type 2 to 15 numbers. This tree has 1.'],
    ['p', '9', 'The tree has no node 9. p has to be one of its numbers.'],
    ['list', '[3,5]', 'The tree has no node 4. q has to be one of its numbers.'],
    ['q', 'x', '"x" won\'t work. Use a whole number from -99 to 999.'],
    ['p', '4', 'p and q have to be two different nodes.']
  ],
  fills: {
    Random: ({ list, p, q }) => p !== q && list.includes(p) && list.includes(q),
    'One above the other': ({ list, p, q }) => ups(find(list, q)).slice(1).some(({ val }) => val === p),
    'Same level': ({ list, p, q }, n) => n < 4 || find(list, p).deep === find(list, q).deep
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  least: 2, most: 15,
  longest: { list: [-93, 930, null, 994, 868, 979, 996, null, -91, 991, 650, 753, 658, null, 990], p: 991, q: 990 }
});

test('two nodes on the same level meet without starting over', async ({ page }) => {
  await type(page, { p: '6', q: '2' });
  await expect(page.locator('#tabs small')).toHaveText(['At 5', 'At 5', 'Right by luck', 'Right by luck']);
  await tab(page, 'Two pointers').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The ways up from 6 and 2 meet at 5.');
  await tab(page, 'Never start over').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: both started on the same level. The ways up from 6 and 2 meet at 5.');
  await tab(page, 'p left out').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: p was not the answer. The ways up from 6 and 2 meet at 5.');
});
