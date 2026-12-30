/* Delete Nodes And Return Forest without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('delete-nodes-and-return-forest', 'trace, listing, KINDS, layout, rng, LANE, onceTree, treeOf, treeList, mixed'), { trace, treeOf, treeList, rng, onceTree, mixed, LANE } = site;
const random = rng(1110), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ list: [1, 2, 3, 4, 5, 6, 7], gone: [3, 5] }, { list: [1, 2, 4, null, 3], gone: [3] }, { list: [1, 2, 3, 4, 5, 6, 7, null, null, null, null, 8, 9], gone: [3, 6] }, { list: [1], gone: [1] }, { list: [1, 2], gone: [7] }]
  .concat(Array.from({ length: 220 }, (_, i) => { const list = onceTree(pick, 1 + i % 15, 5, i % 3 === 0), all = mixed(pick, list.filter(v => v !== null)); return { list, gone: all.slice(0, Math.max(1, Math.min(6, pick(1, Math.ceil(all.length / 2))))) }; }));
// every node that stays, with those below it down to the next one that goes, if it is not below another one that stays
const forest = ({ list, gone }) => {
  const part = node => node && !gone.includes(node.val) ? { val: node.val, left: part(node.left), right: part(node.right) } : null;
  return treeOf(list).filter(node => !gone.includes(node.val) && (!node.up || gone.includes(node.up.val))).map(node => JSON.stringify(treeList(part(node)))).sort();
};
const sorted = answer => JSON.stringify(answer?.map(list => JSON.stringify(list)).sort());

pageTests(site, {
  inputs, want: forest, accepts: (input, answer) => sorted(answer) === JSON.stringify(forest(input)), solutions: ['deep', 'queue'], mistakes: { link: 150, early: 60 }, nested: ['deep', 'link', 'early'], counts: ['trees'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(";"); return new Solution().delNodes(TreeNode.make(part[0]), Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray()).stream().map(TreeNode::text).toList().toString().replace(" ", ""); }', more: TREE_NODE, line: ({ list, gone }) => `${list.map(String).join()};${gone.join()}` }
});

test('in the end, what stands in the picture are the trees that are left', () => {
  for (const { list, gone } of inputs) for (const kind of ['deep', 'queue']) {
    const run = trace(kind, { list, gone }), last = run.steps.at(-1), nodes = treeOf(list), there = nodes.filter((_, id) => !last.at[id].gone).map(({ val }) => val);
    assert.deepEqual(there, nodes.map(({ val }) => val).filter(v => !gone.includes(v)), `${kind} on ${JSON.stringify({ list, gone })}`);
    assert.equal(last.edges.length, there.length - run.trees);
    assert.ok(nodes.every((_, id) => last.at[id].gone || LANE[last.at[id].lane] === 'less'));
  }
});
