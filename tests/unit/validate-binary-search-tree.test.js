/* Validate Binary Search Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted, someTrees } from './page.js';

const site = visualizer('validate-binary-search-tree', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, anyTree, treeOf'), { trace, treeOf, LANE } = site;
// search trees, some of them with one other number, and any trees
const inputs = [[8, 3, 10, 1, 6, null, 14, null, null, 4, 8, 13], [5, 1, 4, null, null, 3, 6], [2, 2, 2], [1]].concat(someSorted(site, 98, (pick, all) => ({ k: pick(0, 2), at: pick(0, all.length - 1), v: pick(0, 21) })).map(({ list, k, at, v }) => {
  const places = list.flatMap((v, i) => v === null ? [] : i);
  return list.map((old, i) => k && i === places[at] ? k === 1 ? v : list[places[at >> 1]] : old);
}), someTrees(site, 980).slice(0, 60)).map(list => ({ list }));
const inOrder = node => node ? [...inOrder(node.left), node, ...inOrder(node.right)] : [], sorted = list => inOrder(treeOf(list)[0]).every((node, i, all) => !i || node.val > all[i - 1].val);

pageTests(site, {
  inputs, want: ({ list }) => sorted(list), solutions: ['range', 'order'], mistakes: { near: 25, equal: 25 }, nested: ['range', 'order', 'near', 'equal'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().isValidBST(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the call for a node has the nearest numbers above it on both sides as its limits', () => {
  for (const { list } of inputs) {
    const nodes = treeOf(list), run = trace('range', { list });
    for (const { at, i } of run.steps) {
      const on = k => at.map((place, id) => ({ ...place, v: place.text ?? run.blocks[id].marks[0] })).filter(place => !place.gone && place.sheet === 1 && place.row === k).sort((a, b) => a.col - b.col).map(({ v }) => String(v)), [ways, lows, highs] = [on(0), on(1), on(2)];
      if (!ways.length) continue;
      const node = nodes.find((_, id) => LANE[at[id].lane] === 'greater'), above = [];
      for (let n = node; n.up; n = n.up) above.push([n.up.val, n.up.right === n]);
      const limit = low => String(above.find(([, right]) => right === low)?.[0] ?? 'null');
      assert.deepEqual([ways.at(-1), ways.length, lows.at(-1), highs.at(-1)], [String(node.val), node.deep + 1, limit(true), limit(false)], `step ${i} on ${list}`);
    }
  }
});

test('the numbers come in order, and the tree stays as it is', () => {
  for (const { list } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const nodes = treeOf(list), run = trace(kind, { list }), order = inOrder(nodes[0]).map(({ val }) => val);
    for (const { at, i } of run.steps) {
      assert.ok(nodes.every((_, id) => !at[id].gone), `a node is gone in step ${i}, ${kind} on ${list}`);
      const row = at.map((place, id) => ({ ...place, v: run.blocks[id].marks[0] })).filter(place => !place.gone && place.sheet === 2).sort((a, b) => a.col - b.col).map(({ v }) => v);
      assert.deepEqual(row, order.slice(0, row.length), `the row in step ${i}, ${kind} on ${list}`);
    }
    assert.equal(run.steps.at(-1).open, 0, `${kind} on ${list}`);
  }
});
