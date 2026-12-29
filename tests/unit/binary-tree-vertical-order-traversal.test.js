/* Binary Tree Vertical Order Traversal without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('binary-tree-vertical-order-traversal', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf, layout } = site, N = null;
const inputs = [[3, 9, 8, 4, 0, 1, 7, N, N, N, 2, 5], [3, 9, 8, 4, 0, 1, 7], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]].concat(someTrees(site, 314, { most: 13, deep: 4 })).map(list => ({ list }));
function columns({ list }) {
  const found = new Map, queue = [[treeOf(list)[0], 0]];
  for (const [node, column] of queue) { found.set(column, [...found.get(column) || [], node.val]); if (node.left) queue.push([node.left, column - 1]); if (node.right) queue.push([node.right, column + 1]); }
  return [...found].sort(([a], [b]) => a - b).map(([, column]) => column);
}

pageTests(site, {
  inputs, want: columns, solutions: ['queue', 'sort'], mistakes: { deep: 30, values: 100 }, nested: ['sort', 'deep'], counts: ['columns'],
  java: { answer: 'static String answer(String line) { return new Solution().verticalOrder(TreeNode.make(line)).toString().replace(" ", ""); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('nodes of one column stand in front of each other, and every column is on the right of the one before', () => {
  for (const { list } of inputs) {
    const run = trace('queue', { list }), nodes = treeOf(list), middle = {};
    for (const node of nodes) node.column = node.up ? node.up.column + (node.up.left === node ? -1 : 1) : 0;
    nodes.forEach(({ column }, id) => { (middle[column] ||= []).push(layout.place(run, run.steps[0], id).x); });
    const all = Object.entries(middle).map(([column, xs]) => [+column, Math.min(...xs), Math.max(...xs)]).sort((a, b) => a[0] - b[0]);
    all.forEach(([, left], i) => assert.ok(!i || left > all[i - 1][2] + .9, `${list}`));
  }
});
