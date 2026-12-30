/* Binary trees on the board, without a page: algorithms/shared/tree.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, treeOf, treeList, seatTree, makeTree, anyTree, rng } = visualizer('binary-tree-level-order-traversal', 'makeTape, treeOf, treeList, seatTree, makeTree, anyTree, rng');
const random = rng(3), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), N = null, seats = list => { const nodes = treeOf(list), { cols, rows, seat } = seatTree(nodes[0]); return { nodes, cols, rows, at: nodes.map(node => seat(node)) }; };

test('a list becomes real nodes the way LeetCode reads it, and a list again', () => {
  const nodes = treeOf([3, 9, 20, N, N, 15, 7]), [root, nine, twenty, fifteen, seven] = nodes;
  assert.deepEqual([root.left, root.right, twenty.left, twenty.right, nine.left, nine.right], [nine, twenty, fifteen, seven, null, null]);
  assert.deepEqual([nodes.map(({ deep }) => deep), fifteen.up, root.up], [[0, 1, 1, 2, 2], twenty, null]);
  for (const list of [[], [1], [1, 2, N, 3], [1, N, 2, 3], [1, N, 2, N, 3], [5, 4, 7, 3, N, 2, N, -1, N, 9]]) assert.deepEqual(treeList(treeOf(list)[0] || null), list, `${list}`);
  assert.deepEqual(treeList(treeOf([1, 2, N, N, N])[0]), [1, 2], 'empty places at the end are not needed');
});

test('a parent stands above the middle of its two children, or half a column beside an only one', () => {
  for (let i = 0; i < 200; i++) {
    const list = anyTree(pick, 1 + i % 15, 5, i % 3 === 0), { nodes, cols, rows, at } = seats(list), col = node => at[nodes.indexOf(node)].col;
    for (const node of nodes) {
      assert.equal(at[nodes.indexOf(node)].row, node.deep);
      if (node.left && node.right) assert.ok(Math.abs(col(node.left) + col(node.right) - 2 * col(node)) < 1e-9, `${list}`);
      else for (const [kid, side] of [[node.left, -.5], [node.right, .5]]) if (kid) assert.ok(Math.abs(col(kid) - col(node) - side) < 1e-9, `${list}`);
    }
    // on every level, they stand from left to right in the order of the list, and never closer than one column
    for (let row = 0; row < rows; row++) { const line = nodes.filter(({ deep }) => deep === row).map(col); line.forEach((x, k) => assert.ok(!k || x - line[k - 1] > 1 - 1e-9, `${list}`)); }
    assert.ok(Math.min(...at.map(({ col }) => col)) >= -1e-9 && Math.abs(Math.max(...at.map(({ col }) => col)) + 1 - cols) < 1e-9, `${list}`);
  }
});

test('on its sheet, a tree stands in the middle, and a line leads down to every node that is there', () => {
  const tape = makeTape(), nodes = treeOf([1, 2, 3, N, 4]), tree = makeTree(tape, 1, nodes, { wide: 9 }), cols = tree.ids.map(id => tape.at[id].col);
  assert.deepEqual([tree.root, tree.room.cols, tree.room.rows, tape.at[tree.ids[0]].sheet], [nodes[0], 9, 3, 1]);
  assert.ok(Math.abs(Math.min(...cols) + Math.max(...cols) - 8) < 1e-9, 'as much room on the left as on the right');
  const [one, two, three, four] = tree.ids;
  assert.deepEqual(tree.edges(), [[one, two], [one, three], [two, four]]);
  tape.at[two].gone = true;
  assert.deepEqual(tree.edges(node => node.val), [[one, three, 3]], 'the lines to a missing node are gone too, and one can have a colour');
  tree.paint(2);
  assert.ok(tree.ids.every(id => tape.at[id].lane === 2));
  assert.deepEqual(makeTree(tape, 0, treeOf([1, 2]), { hidden: true }).edges(), []);
});

test('a tree for the buttons has as many nodes as asked for, and is not deeper than allowed', () => {
  for (let i = 0; i < 200; i++) {
    const n = 1 + i % 15, thin = i % 2 === 0, list = anyTree(pick, n, 5, thin, () => 7), nodes = treeOf(list), deep = Math.max(...nodes.map(({ deep }) => deep));
    assert.deepEqual([nodes.length, treeList(nodes[0]), new Set(list.filter(v => v !== null)).size], [n, list, 1]);
    assert.ok(deep < 5 && (!thin || deep >= Math.min(n, 5) - 1), `${list}`);
  }
});
