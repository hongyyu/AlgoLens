/* Binary Tree Maximum Path Sum without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('binary-tree-maximum-path-sum', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf, sumText'), { trace, treeOf, LANE, sumText } = site;
const inputs = [[5, -9, 20, null, null, 15, 2], [-10, 9, 20, null, null, 15, 7], [-3], [-3, -2, -5]].concat(someTrees(site, 124, { most: 13, value: pick => pick(-12, 15) })).map(list => ({ list }));
// by walking from every node to all others and adding up
const most = ({ list }) => {
  const nodes = treeOf(list), beside = node => [node.up, node.left, node.right].filter(Boolean);
  return Math.max(...nodes.map(from => { const sums = new Map([[from, from.val]]); for (const node of sums.keys()) for (const next of beside(node)) if (!sums.has(next)) sums.set(next, sums.get(node) + next.val); return Math.max(...sums.values()); }));
};

pageTests(site, {
  inputs, want: most, solutions: ['once', 'levels'], mistakes: { fork: 50, minus: 50 }, nested: ['once', 'fork', 'minus'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().maxPathSum(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('in the end, the blue nodes are a path that adds up to the answer', () => {
  for (const { list } of inputs) for (const kind of ['once', 'levels']) {
    const run = trace(kind, { list }), last = run.steps.at(-1), nodes = treeOf(list), blue = nodes.filter((_, id) => LANE[last.at[id].lane] === 'less'), links = blue.filter(node => blue.includes(node.up)).length;
    assert.deepEqual([blue.reduce((sum, { val }) => sum + val, 0), links, standing(run, last, 2)], [run.answer, blue.length - 1, [String(run.answer)]], `${kind} on ${list}`);
    assert.ok(blue.every(node => [node.left, node.right].filter(kid => blue.includes(kid)).length < 2 || !blue.includes(node.up)), `it splits, ${kind} on ${list}`);
  }
});

test('a sum is written with its signs and without what is 0', () => assert.deepEqual([sumText([5, -9, 35]), sumText([-4, 0, 0]), sumText([20, 0, -2])], ['5 - 9 + 35', '-4', '20 - 2']));
