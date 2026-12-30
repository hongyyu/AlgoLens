/* Binary Tree Zigzag Level Order Traversal without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('binary-tree-zigzag-level-order-traversal', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf } = site;
const inputs = someTrees(site, 103).map(list => ({ list }));
const levels = ({ list }) => treeOf(list).reduce((all, { val, deep }) => { (all[deep] ||= []).push(val); return all; }, []).map((level, k) => k % 2 ? level.reverse() : level);

pageTests(site, {
  inputs, want: levels, solutions: ['front', 'stacks'], mistakes: { children: 80, start: 150 }, counts: ['levels'],
  java: { answer: 'static String answer(String line) { return new Solution().zigzagLevelOrder(TreeNode.make(line)).toString().replace(" ", ""); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the first stack gets empty, and the next one has the children of all that came off', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list), run = trace('stacks', { list });
    for (const { i, vars, done, lines } of run.steps) if (lines[0] === 'way') {
      const deep = nodes[done].deep, level = nodes.filter(node => node.deep === deep).map(({ val }) => val);
      assert.deepEqual([JSON.parse(vars.queue), JSON.parse(vars.stack)], [deep % 2 ? level.reverse() : level, []], `step ${i} on ${list}`);
    }
  }
});
