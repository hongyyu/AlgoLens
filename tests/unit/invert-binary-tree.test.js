/* Invert Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('invert-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf, treeList'), { trace, treeOf, treeList } = site;
const inputs = [[4, 2, 7, 1, 3, 6, 9]].concat(someTrees(site, 226)).map(list => ({ list }));
const mirror = ({ list }) => { const turn = node => node && { val: node.val, left: turn(node.right), right: turn(node.left) }; return treeList(turn(treeOf(list)[0])); };

pageTests(site, {
  inputs, want: mirror, solutions: ['deep', 'queue'], mistakes: { lost: 190, numbers: 150 }, nested: ['deep', 'lost', 'numbers'], counts: ['swaps'],
  java: { answer: 'static String answer(String line) { return TreeNode.text(new Solution().invertTree(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the blocks go where the tree has its nodes, so in the end the picture is the mirror image of the first one', () => {
  for (const { list } of inputs) for (const kind of ['deep', 'queue']) {
    const run = trace(kind, { list }), n = treeOf(list).length, wide = run.board.sheets[0].cols - 1, order = ({ at }, turned) => at.slice(0, n).map(({ col, row }, id) => [row, turned ? wide - col : col, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([row, , id]) => [row, id]);
    assert.deepEqual(order(run.steps.at(-1)), order(run.steps[0], true), `${kind} on ${list}`);
  }
});
