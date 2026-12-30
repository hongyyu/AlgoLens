/* Diameter of Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { callsShown, standing } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('diameter-of-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf, LANE } = site;
const inputs = [[1, 2, 3, 4, 5, null, null, 6, null, null, 7, 8, null, null, 9]].concat(someTrees(site, 543)).map(list => ({ list }));
const high = node => node ? 1 + Math.max(high(node.left), high(node.right)) : 0;
// by walking from every node to all others
const longest = ({ list }) => {
  const nodes = treeOf(list), beside = node => [node.up, node.left, node.right].filter(Boolean);
  return Math.max(...nodes.map(from => { const far = new Map([[from, 0]]); for (const node of far.keys()) for (const next of beside(node)) if (!far.has(next)) far.set(next, far.get(node) + 1); return Math.max(...far.values()); }));
};

pageTests(site, {
  inputs, want: longest, solutions: ['once', 'each'], mistakes: { top: 15, nodes: inputs.length }, nested: ['once', 'each', 'top', 'nodes'], counts: ['visits', 'links'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().diameterOfBinaryTree(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the open calls are the way down to a node, and know the heights of both of its sides', () => {
  for (const { list } of inputs) for (const kind of ['once', 'top', 'nodes']) callsShown(trace(kind, { list }), treeOf(list), node => [high(node.left), high(node.right)], `${kind} on ${list}`);
});

test('the best path so far only gets longer, and in the end it is the one in blue', () => {
  for (const { list } of inputs) {
    const run = trace('once', { list }), best = run.steps.slice(1).map(step => Number(standing(run, step, 2)[0])), last = run.steps.at(-1), blue = treeOf(list).filter((_, id) => LANE[last.at[id].lane] === 'less');
    assert.deepEqual(best, best.toSorted((a, b) => a - b), `on ${list}`);
    assert.deepEqual([best.at(-1), blue.length], [run.links, run.links + 1], `on ${list}`);
  }
});

test('asking every node for its heights takes more visits than one pass', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list);
    assert.deepEqual([trace('once', { list }).visits, trace('each', { list }).visits], [nodes.length, nodes.reduce((sum, { deep }) => sum + deep + 1, 0)], `on ${list}`);
  }
});
