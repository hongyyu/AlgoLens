/* The input, the tabs and the numbers of All Nodes Distance K in Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };

visualizer('all-nodes-distance-k-in-binary-tree', {
  opens: { boxes: { list: '[3,5,1,6,2,0,8,null,null,7,4]', target: '5', k: '2' }, say: 'From 5, 1 link leads to 6, 2, 3, so these are 1 link away.', line: 'if (next != null && seen.add(next)) queue.add(next);', heading: 'distanceK(…, 5, 2)', meter: ['4 of 9', '0 nodes'] },
  tabs: { 'With a queue': '7 4 1', 'With recursion': '7 4 1', 'Only downwards': 'Wrong', 'Goes back': 'Wrong' },
  mistakes: { 'Only downwards': 'Below 5, that is all. But 1 is 2 links away as well, and the way goes up.', 'Goes back': '5 joins. But 5 was visited before, so the way goes back.' },
  ends: {
    'With a queue': 'Done. 3 nodes are 2 links away from 5.',
    'With recursion': 'Done. 3 nodes are 2 links away from 5.',
    'Only downwards': 'Wrong answer: 1 is missing. The way there goes up first.',
    'Goes back': 'Wrong answer: 6 nodes, but only 3 nodes are 2 links away.'
  },
  typed: [[{ list: '3 5 1 6 4', k: '1' }, { list: '[3,5,1,6,4]', target: '5', k: '1' }], [{ target: '1' }, { list: '[3,5,1,6,4]', target: '1', k: '1' }]],
  refused: [
    ['list', '[3,5,3]', 'Every node needs a number of its own, but 3 comes twice.'],
    ['target', '9', 'The tree has no node 9. The target has to be one of its numbers.'],
    ['list', '[3,1]', 'The tree has no node 5. The target has to be one of its numbers.'],
    ['k', '5', '"5" won\'t work. Use a whole number from 0 to 4.'],
    ['k', 'x', '"x" won\'t work. Use a whole number from 0 to 4.']
  ],
  fills: {
    Random: ({ list, target }) => list.includes(target),
    'From the root': ({ list, target }) => list[0] === target,
    'From a leaf': ({ list, target }) => { const node = nodesOf(list).find(({ val }) => val === target); return !node.left && !node.right; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [-99, 987, 993, null, null, 106, 476, -88, 994, 56, 979, null, null, null, 980, -93, 292, -96], target: -93, k: 4 }
});

test('at distance 0 there is only the target itself', async ({ page }) => {
  await type(page, { k: '0' });
  await expect(page.locator('#tabs small')).toHaveText(['5', '5', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 1 node is 0 links away from 5.');
  await tab(page, 'Only downwards').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no way up was needed. 1 node is 0 links away from 5.');
  await tab(page, 'Goes back').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no step was needed. 1 node is 0 links away from 5.');
});
