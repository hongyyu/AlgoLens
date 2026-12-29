/* Find Leaves of Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('find-leaves-of-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace, treeOf } = site;
const inputs = [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5, null, null, 6]].concat(someTrees(site, 366)).map(list => ({ list }));
// picks the leaves of a real tree until nothing is left
function picked({ list }) {
  const rounds = [];
  for (let nodes = treeOf(list); nodes.length;) { const leaves = nodes.filter(node => !nodes.some(({ up }) => up === node)); rounds.push(leaves.map(({ val }) => val)); nodes = nodes.filter(node => !leaves.includes(node)); }
  return rounds;
}
const sorted = rounds => JSON.stringify(rounds.map(round => round.toSorted((a, b) => a - b)));

pageTests(site, {
  inputs, accepts: (input, answer) => sorted(answer) === sorted(picked(input)), solutions: ['queue', 'height'], mistakes: { depth: 100, min: 100 }, nested: ['height', 'min'], counts: ['rounds'],
  java: { answer: 'static String answer(String line) { return new Solution().findLeaves(TreeNode.make(line)).toString().replace(" ", ""); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('what was picked is not in the tree any more, and only leaves are ever picked', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list), run = trace('queue', { list });
    let before = nodes.map(() => true);
    for (const { i, at, done } of run.steps.slice(0, -1)) {
      const there = nodes.map((_, id) => !at[id].gone), about = `step ${i} on ${list}`;
      assert.equal(there.filter(Boolean).length, nodes.length - done, about);
      nodes.forEach((node, id) => { if (before[id] && !there[id]) assert.ok([node.left, node.right].every(kid => !kid || !before[nodes.indexOf(kid)]), about); });
      before = there;
    }
  }
});
