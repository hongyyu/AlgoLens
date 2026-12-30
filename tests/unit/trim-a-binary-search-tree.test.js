/* Trim a Binary Search Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('trim-a-binary-search-tree', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf, treeList'), { trace, treeOf, treeList } = site;
const inputs = [[5, 13], [9, 13], [15, 20], [7, 7], [1, 14]].map(([low, high]) => ({ list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], low, high })).concat(someSorted(site, 669, pick => { const [low, high] = [pick(0, 21), pick(0, 21)].sort((a, b) => a - b); return { low, high }; }));
// what is outside goes, and the side that can stay comes up
const trimmed = (node, low, high) => !node ? null : node.val < low ? trimmed(node.right, low, high) : node.val > high ? trimmed(node.left, low, high) : { val: node.val, left: trimmed(node.left, low, high), right: trimmed(node.right, low, high) };

pageTests(site, {
  inputs, want: ({ list, low, high }) => treeList(trimmed(treeOf(list)[0], low, high)), solutions: ['deep', 'loop'], mistakes: { whole: 110, once: 90 }, nested: ['deep', 'whole', 'once'], counts: ['left'],
  java: { answer: `static String answer(String line) { String[] part = line.split(" "); return TreeNode.text(new Solution().trimBST(TreeNode.make(part[0]), Integer.parseInt(part[1]), Integer.parseInt(part[2]))); }`, more: TREE_NODE, line: ({ list, low, high }) => `${list.map(String).join()} ${low} ${high}` }
});

test('the nodes keep their columns, and in the end each stands on the level that it has in the answer', () => {
  for (const input of inputs) for (const kind of ['deep', 'loop']) {
    const nodes = treeOf(input.list), run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`, [first] = run.steps, last = run.steps.at(-1), deep = new Map(treeOf(run.answer).map(({ val, deep }) => [val, deep]));
    for (const { at } of run.steps) nodes.forEach((_, id) => assert.equal(at[id].col, first.at[id].col, about));
    nodes.forEach(({ val }, id) => assert.deepEqual(last.at[id].gone ? undefined : last.at[id].row, deep.get(val), `${val}, ${about}`));
  }
});
