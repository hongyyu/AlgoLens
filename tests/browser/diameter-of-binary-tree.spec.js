/* The input, the tabs and the numbers of Diameter of Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const high = node => node ? 1 + Math.max(high(node.left), high(node.right)) : 0;
// how many links the longest path from here on down has
const longest = node => node ? Math.max(high(node.left) + high(node.right), longest(node.left), longest(node.right)) : 0;

visualizer('diameter-of-binary-tree', {
  opens: { boxes: { list: '[1,2,3,4,5,null,null,6,null,null,7,8,null,null,9]' }, say: 'Through 2, a path has 3 + 3 = 6 links, the most so far. 2 has the height 4.', line: 'best = Math.max(best, left + right);', heading: 'diameterOfBinaryTree([1,2,3,4,5,null,null,6,null,null,7,8,null,null,9])', meter: ['8 of 9', '6 links'] },
  tabs: { 'In one pass': '6 links', 'From every node': '6 links', 'Only through the root': 'Wrong', 'Counts the nodes': 'Wrong' },
  mistakes: { 'Only through the root': 'Through the root, the longest path has 4 + 1 = 5 links. But there is one with 6 below it.', 'Counts the nodes': 'This version counts 0 + 0 + 1 = 1 for 8. But that is a node, and no link.' },
  ends: {
    'In one pass': 'Done. The longest path has 6 links.',
    'From every node': 'Done. The longest path has 6 links.',
    'Only through the root': 'Wrong answer: 5 links. The longest path has 6 links, but it does not go through the root.',
    'Counts the nodes': 'Wrong answer: 7 links. That is how many nodes the path has, but it only has 6 links.'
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
    Random: ({ list }) => nodesOf(list).every(({ deep }) => deep < 5),
    'Full levels': ({ list }) => !list.includes(null),
    'Below the root': ({ list }, n) => { const [root] = nodesOf(list); return n < 6 || high(root.left) + high(root.right) < longest(root); }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [-97, 7, null, 988, 2, 987, 9, null, 4, 991, 981, 990, 981] }
});

test('a single node has no links, but it counts as one', async ({ page }) => {
  await type(page, { list: '[1]' });
  await expect(page.locator('#tabs small')).toHaveText(['0 links', '0 links', 'Right by luck', 'Wrong']);
  await tab(page, 'In one pass').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The longest path has 0 links.');
  await tab(page, 'Only through the root').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: a longest path goes through the root. The longest path has 0 links.');
  await tab(page, 'Counts the nodes').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 1 link. That is how many nodes the path has, but it only has 0 links.');
});
