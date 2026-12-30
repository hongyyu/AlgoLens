/* Vertical Order Traversal of a Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('vertical-order-traversal-of-a-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf } = site;
const inputs = [[9, 2, 3, 4, 6, 5, 7], [1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 6, 5, 7]].concat(someTrees(site, 987, { most: 13, deep: 4, value: pick => pick(1, 12) })).map(list => ({ list }));
const place = node => node.up ? place(node.up) + (node.up.left === node ? -1 : 1) : 0;
// row by row, and the numbers of a row from small to large
const columns = ({ list }) => {
  const nodes = treeOf(list), all = new Map;
  for (const node of nodes.toSorted((a, b) => a.deep - b.deep || a.val - b.val)) all.set(place(node), [...all.get(place(node)) || [], node.val]);
  return [...all].sort(([a], [b]) => a - b).map(([, values]) => values);
};

pageTests(site, {
  inputs, want: columns, solutions: ['sort', 'levels'], mistakes: { order: 25, values: 90 }, nested: ['sort', 'order', 'values'], counts: ['columns'],
  java: { answer: 'static String answer(String line) { return new Solution().verticalTraversal(TreeNode.make(line)).toString().replace(" ", ""); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('no two nodes stand in the same place, and the columns go from left to right', () => {
  for (const { list } of inputs) {
    const run = trace('sort', { list }), nodes = treeOf(list), at = nodes.map((node, id) => ({ ...run.steps[0].at[id], column: place(node) }));
    for (const a of at) for (const b of at) if (a !== b) assert.ok(a.row !== b.row || Math.abs(a.col - b.col) > .9, `on ${list}`);
    for (const a of at) for (const b of at) if (a.column < b.column) assert.ok(a.col < b.col, `on ${list}`);
  }
});
