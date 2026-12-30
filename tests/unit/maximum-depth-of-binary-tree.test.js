/* Maximum Depth of Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { callsShown } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('maximum-depth-of-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf } = site;
const inputs = someTrees(site, 104).map(list => ({ list }));

pageTests(site, {
  inputs, want: ({ list }) => Math.max(...treeOf(list).map(({ deep }) => deep + 1)), solutions: ['deep', 'level'], mistakes: { sum: 150, links: inputs.length }, nested: ['deep', 'sum', 'links'], counts: ['levels'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().maxDepth(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the open calls are the way from the root down to a node, and each gets the depth of both of its sides', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list), run = trace('deep', { list }), high = node => node ? 1 + Math.max(high(node.left), high(node.right)) : 0;
    callsShown(run, nodes, node => [high(node.left), high(node.right)], `on ${list}`);
  }
});
