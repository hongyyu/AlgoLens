/* Lowest Common Ancestor of a Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, somePairs } from './page.js';

const site = visualizer('lowest-common-ancestor-of-a-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, onceTree, treeOf, mixed'), { trace, treeOf, LANE } = site;
const inputs = [[6, 4], [5, 4], [5, 1], [4, 5]].map(([p, q]) => ({ list: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p, q })).concat(somePairs(site, 236));
// the deepest node that has both among the ones below it, itself included
const lowest = ({ list, p, q }) => {
  const below = node => node ? [node.val, ...below(node.left), ...below(node.right)] : [];
  return treeOf(list).filter(node => [p, q].every(v => below(node).includes(v))).sort((a, b) => b.deep - a.deep)[0].val;
};

pageTests(site, {
  inputs, want: lowest, solutions: ['deep', 'ways'], mistakes: { first: 70, order: 80 }, nested: ['deep', 'first', 'order'], counts: ['seen'],
  java: { answer: `static TreeNode find(TreeNode node, int val) { if (node == null || node.val == val) return node; TreeNode left = find(node.left, val); return left != null ? left : find(node.right, val); }
        static String answer(String line) { String[] part = line.split(";"); TreeNode root = TreeNode.make(part[0]); return String.valueOf(new Solution().lowestCommonAncestor(root, find(root, Integer.parseInt(part[1])), find(root, Integer.parseInt(part[2]))).val); }`, more: TREE_NODE, line: ({ list, p, q }) => `${list.map(String).join()};${p};${q}` }
});

test('in the end, the blue nodes are the ways from p and q up to where they meet', () => {
  for (const { list, p, q } of inputs) for (const kind of ['deep', 'ways']) {
    const run = trace(kind, { list, p, q }), nodes = treeOf(list), blue = nodes.filter((_, id) => LANE[run.steps.at(-1).at[id].lane] === 'less'), top = blue[0];
    assert.equal(top.val, run.answer);
    assert.ok([p, q].every(v => blue.some(({ val }) => val === v)) && blue.every(node => node === top || blue.includes(node.up)), `${kind} on ${JSON.stringify({ list, p, q })}`);
    assert.ok(blue.every(node => [p, q].includes(node.val) || blue.some(({ up }) => up === node)), 'no node is blue that is on neither way');
  }
});
