/* Binary Tree Level Order Traversal without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('binary-tree-level-order-traversal', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf } = site;
const inputs = someTrees(site, 102).map(list => ({ list }));
const levels = ({ list }) => treeOf(list).reduce((all, { val, deep }) => { (all[deep] ||= []).push(val); return all; }, []);

pageTests(site, {
  inputs, want: levels, solutions: ['queue', 'deep'], mistakes: { size: 120, nulls: inputs.length }, nested: ['deep'], counts: ['levels'],
  java: { answer: 'static String answer(String line) { return new Solution().levelOrder(TreeNode.make(line)).toString().replace(" ", ""); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the queue always has the nodes that come next, in their order', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list), run = trace('queue', { list });
    for (const { i, vars, done } of run.steps) if (vars.queue) assert.deepEqual(JSON.parse(vars.queue), nodes.filter(node => nodes.indexOf(node) >= done && (!node.up || nodes.indexOf(node.up) < done)).map(({ val }) => val), `step ${i} on ${list}`);
  }
});
