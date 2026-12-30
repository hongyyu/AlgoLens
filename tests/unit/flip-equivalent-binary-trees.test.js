/* Flip Equivalent Binary Trees without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('flip-equivalent-binary-trees', 'trace, listing, KINDS, layout, rng, LANE, onceTree, treeOf, treeList'), { trace, treeOf, treeList, rng, onceTree } = site;
// a tree and one that comes of it with some flips. In some, another number, a node more or a node in another place makes them different
function pairs(seed, times) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  return Array.from({ length: times }, (_, i) => {
    const one = onceTree(pick, 1 + i % 9, 4 + i % 2, i % 4 === 0), nodes = treeOf(one), some = nodes[pick(0, nodes.length - 1)];
    for (const node of nodes) if (i % 3 === 2 || pick(0, 1)) [node.left, node.right] = [node.right, node.left];
    if (i % 5 === 1) some.val += 40;
    if (i % 5 === 2 && some.up) { const { up } = some, side = up.left === some ? 'left' : 'right', other = nodes.find(node => node !== some && node !== up && !node.left && node.deep < 4 && !(function under(top) { return !!top && (top === node || under(top.left) || under(top.right)); })(some)); if (other) { up[side] = null; other.left = some; } }
    return { one, two: treeList(nodes[0]) };
  });
}
const inputs = [{ one: [1, 2, 3, 4, 5, 6, null, null, null, 7, 8], two: [1, 3, 2, null, 6, 4, 5, null, null, null, null, 8, 7] }, { one: [1, 2, 3], two: [1, 2, null, 3] }, { one: [1], two: [2] }, { one: [1, 2], two: [1, null, 2] }].concat(pairs(951, 220));
// as no number comes twice, all that counts is which number is above which
const same = ({ one, two }) => { const above = list => treeOf(list).map(({ val, up }) => `${up ? up.val : ''}>${val}`).sort().join(); return above(one) === above(two); };

pageTests(site, {
  inputs, want: same, solutions: ['deep', 'order'], mistakes: { all: 40, gaps: 60 }, nested: ['deep', 'all', 'gaps'], counts: ['flips'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(";"); return String.valueOf(new Solution().flipEquiv(TreeNode.make(part[0]), TreeNode.make(part[1]))); }', more: TREE_NODE, line: ({ one, two }) => [one, two].map(list => list.map(String).join()).join(';') }
});

test('if the trees fit, the blocks of both stand in the same order in the end', () => {
  for (const input of inputs) for (const kind of ['deep', 'order']) {
    const run = trace(kind, input), n = treeOf(input.one).length, order = ids => ids.map(id => run.steps.at(-1).at[id]).map((place, i) => [place.row, place.col, run.blocks[ids[i]].marks[0]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([row, , v]) => [row, v]);
    if (run.answer) assert.deepEqual(order(Array.from({ length: n }, (_, i) => i)), order(Array.from({ length: n }, (_, i) => n + i)), `${kind} on ${JSON.stringify(input)}`);
  }
});
