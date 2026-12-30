/* Symmetric Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('symmetric-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf, treeList'), { trace, treeOf, treeList, rng, LANE } = site;
// trees that are symmetric, and some that are only so but for one number or one gap
function almost(seed, times) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), turn = node => node && { val: node.val, left: turn(node.right), right: turn(node.left) }, all = node => node ? [node, ...all(node.left), ...all(node.right)] : [];
  return Array.from({ length: times }, (_, i) => {
    const [side] = treeOf(site.anyTree(pick, 1 + i % 7, 4, i % 2 === 0, () => pick(1, i % 4 === 3 ? 2 : 9))), root = { val: 1, left: side, right: turn(side) }, node = all(root.right)[pick(0, all(root.right).length - 1)];
    if (i % 3 === 1) node.val += 1;
    if (i % 3 === 2) [node.left, node.right] = [node.right, node.left];
    return treeList(root);
  });
}
const inputs = [[1, 2, 2, 3, 4, 4, 3, 5, null, null, 6, 6, null, null, 5], [1, 2, 2, null, 3, null, 3], [1, 2, 2, 3, 3, 4, 4]].concat(someTrees(site, 101, { value: pick => pick(1, 2) }), almost(7, 150)).map(list => ({ list }));
// every level reads the same from both sides, gaps included
const symmetric = ({ list }) => {
  for (let row = [treeOf(list)[0]]; row.some(Boolean); row = row.flatMap(node => node ? [node.left, node.right] : [null, null])) { const values = row.map(node => node && node.val); if (JSON.stringify(values) !== JSON.stringify(values.toReversed())) return false; }
  return true;
};

pageTests(site, {
  inputs, want: symmetric, solutions: ['deep', 'queue'], mistakes: { same: 30, alone: 30 }, nested: ['deep', 'same', 'alone'], counts: ['pairs'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().isSymmetric(TreeNode.make(line))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the two that are compared are in the same place on both sides of the mirror', () => {
  for (const { list } of inputs) for (const kind of ['deep', 'queue']) {
    const nodes = treeOf(list), way = node => node.up ? way(node.up) + (node.up.left === node ? 'l' : 'r') : '', turned = text => text.replace(/./g, c => c === 'l' ? 'r' : 'l');
    for (const step of trace(kind, { list }).steps.slice(1, -1)) {
      const now = nodes.filter((_, id) => LANE[step.at[id].lane] === 'greater').map(way);
      if (now.length === 2) assert.equal(turned(now[0]), now[1], `step ${step.i}, ${kind} on ${list}`);
    }
  }
});
