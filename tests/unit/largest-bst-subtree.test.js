/* Largest BST Subtree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted, someTrees } from './page.js';

const site = visualizer('largest-bst-subtree', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, anyTree, treeOf'), { trace, treeOf, LANE } = site;
// search trees in which two numbers have changed places, or one is another one, and any trees
const inputs = [[10, 5, 15, 1, 8, 7, 20, null, 2], [10, 5, 15, 1, 8, null, 7], [4, 2, 7, 2, 3, 5, null, 2, null, null, null, null, null, 1], [1]].concat(someSorted(site, 333, (pick, all) => ({ a: all[pick(0, all.length - 1)], b: pick(0, 3) ? all[pick(0, all.length - 1)] : pick(0, 21), k: pick(0, 3) }), { most: 13 })
  .map(({ list, a, b, k }) => k ? list.map(v => v === a ? b : v === b ? a : v) : list), someTrees(site, 3330, { most: 13 }).slice(0, 60)).map(list => ({ list }));
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [], sorted = node => inOrder(node).every((v, i, all) => !i || v > all[i - 1]), size = node => inOrder(node).length;

pageTests(site, {
  inputs, want: ({ list }) => Math.max(...treeOf(list).filter(sorted).map(size)), solutions: ['once', 'each'], mistakes: { near: 15, part: 90 }, nested: ['once', 'each', 'near', 'part'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().largestBSTSubtree(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('in the end, exactly the largest search tree is blue, and the calls know how large both sides are', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list);
    for (const kind of ['once', 'each']) {
      const run = trace(kind, { list }), { at } = run.steps.at(-1), blue = nodes.filter((_, id) => LANE[at[id].lane] === 'less'), top = blue.find(({ up }) => !blue.includes(up));
      assert.deepEqual([blue.length, size(top), sorted(top)], [run.answer, run.answer, true], `${kind} on ${list}`);
    }
    for (const { at, i, vars } of trace('once', { list }).steps) {
      if (!vars.left) continue;
      const node = nodes.find((_, id) => LANE[at[id].lane] === 'greater'), say = kid => !kid ? '0' : sorted(kid) ? String(size(kid)) : 'null';
      assert.deepEqual([vars.left, vars.right], [`left = ${say(node.left)}`, `right = ${say(node.right)}`], `step ${i} on ${list}`);
    }
  }
});
