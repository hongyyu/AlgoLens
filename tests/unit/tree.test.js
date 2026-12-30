/* Binary trees on the board, without a page: algorithms/shared/tree.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, treeOf, treeList, seatTree, seatColumns, seatOrder, makeTree, makeDescent, makeWalk, anyTree, onceTree, sortedTree, fitPair, heightOf, wayDown, everyNode, wayUp, inOrder, LANE, rng } = visualizer('kth-smallest-element-in-a-bst', 'makeTape, treeOf, treeList, seatTree, seatColumns, seatOrder, makeTree, makeDescent, makeWalk, anyTree, onceTree, sortedTree, fitPair, heightOf, wayDown, everyNode, wayUp, inOrder, LANE, rng');          // any page that uses recursion.js too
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

test('heights, ways and all nodes below one', () => {
  const [root, two, three, four, five, six] = treeOf([1, 2, 3, N, 4, 5, N, N, N, N, 6]), values = nodes => nodes.map(({ val }) => val);
  assert.deepEqual([heightOf(root), heightOf(three), heightOf(four), heightOf(null)], [4, 3, 1, 0]);
  assert.deepEqual([values(wayDown(root)), values(wayDown(two)), wayDown(null)], [[1, 3, 5, 6], [2, 4], []]);
  assert.deepEqual([values(everyNode(root)), values(everyNode(two)), everyNode(null)], [[1, 2, 4, 3, 5, 6], [2, 4], []]);
  assert.deepEqual([values(wayUp(six)), values(wayUp(root)), values(wayUp(five))], [[6, 5, 3, 1], [1], [5, 3, 1]]);
});

test('when nodes get other children, all of them go where they belong now, on a sheet that is wide enough', () => {
  for (let i = 0; i < 120; i++) {
    const list = anyTree(pick, 1 + i % 15, 5, i % 3 === 0), nodes = treeOf(list), turn = node => { if (node) { [node.left, node.right] = [node.right, node.left]; turn(node.left); turn(node.right); } };
    turn(nodes[0]);
    const { cols: other } = seatTree(nodes[0]);
    turn(nodes[0]);
    const tape = makeTape(), tree = makeTree(tape, 0, nodes, { most: other }), before = tree.ids.map(id => tape.at[id].col);
    turn(nodes[0]);
    tree.arrange();
    const after = tree.ids.map(id => tape.at[id].col), end = tree.room.cols - 1;
    before.forEach((col, k) => assert.ok(Math.abs(col + after[k] - end) < 1e-9, `the mirror image of ${list}`));
    assert.ok([...before, ...after].every(col => col > -1e-9 && col < end + 1e-9), `${list}`);
  }
});

test('in columns, every node stands beside its parent, and those that share a place stand side by side', () => {
  for (let i = 0; i < 120; i++) {
    const nodes = treeOf(anyTree(pick, 1 + i % 13, 4, i % 3 === 0)), { cols, rows, seat, starts, widths } = seatColumns(nodes), at = nodes.map(seat), least = Math.min(...nodes.map(({ column }) => column));
    for (const node of nodes) assert.equal(node.column, node.up ? node.up.column + (node.up.left === node ? -1 : 1) : 0);
    assert.deepEqual([rows, at.map(({ row }) => row)], [Math.max(...nodes.map(({ deep }) => deep)) + 1, nodes.map(({ deep }) => deep)]);
    at.forEach(({ col, row }, k) => {
      const c = nodes[k].column - least;
      assert.ok(col - .4 > starts[c] - .5 - 1e-9 && col + .4 < starts[c] + widths[c] - .5 + 1e-9, 'inside of its column');
      for (const other of at.slice(k + 1)) assert.ok(other.row !== row || Math.abs(other.col - col) > .9);
    });
    assert.ok(Math.abs(starts.at(-1) + widths.at(-1) - cols) < 1e-9);
  }
});

test('some trees have every number once, and two nodes of a tree have to be in it', () => {
  for (let i = 0; i < 60; i++) { const values = onceTree(pick, 1 + i % 15, 5).filter(v => v !== null); assert.deepEqual([values.length, new Set(values).size], [1 + i % 15, 1 + i % 15]); }
  const list = [3, 5, N, 6];
  assert.equal(fitPair(list, 3, 6, 'list'), undefined);
  assert.deepEqual(fitPair(list, 4, 6, 'p'), { box: 'p', why: 'The tree has no node 4. p has to be one of its numbers.' });
  assert.deepEqual(fitPair(list, 3, 4, 'list'), { box: 'list', why: 'The tree has no node 4. q has to be one of its numbers.' });
  assert.deepEqual(fitPair(list, 3, 3, 'q'), { box: 'q', why: 'p and q have to be two different nodes.' });
});

test('in order, a binary search tree has its numbers from the smallest to the largest, and every node stands in a column of its own', () => {
  assert.deepEqual(inOrder(treeOf([8, 3, 10, 1, 6, N, 14, N, N, 4, 7, 13])[0]).map(({ val }) => val), [1, 3, 4, 6, 7, 8, 10, 13, 14]);
  for (let i = 0; i < 120; i++) {
    const n = 1 + i % 15, nodes = treeOf(sortedTree(pick, n, 5, i % 3 === 0)), order = inOrder(nodes[0]), { cols, rows, seat } = seatOrder(nodes);
    assert.ok(order.every(({ val }, k) => !k || val > order[k - 1].val), `${treeList(nodes[0])}`);
    assert.deepEqual([nodes.length, cols, rows], [n, n, Math.max(...nodes.map(({ deep }) => deep)) + 1]);
    order.forEach((node, k) => assert.deepEqual(seat(node), { col: k, row: node.deep }));
    // whatever is below a node stands side by side, with nothing else between
    for (const node of nodes) { const part = everyNode(node).map(one => seat(one).col).sort((a, b) => a - b); assert.equal(part.at(-1) - part[0], part.length - 1); }
  }
});

test('a search down one way has what is still possible in blue, in a tray around it', () => {
  const tape = makeTape(), nodes = treeOf([8, 3, 10, 1, 6]), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes), wide: 7 }), search = makeDescent(tape, tree), [eight, three, , , six] = nodes, lanes = () => nodes.map(({ id }) => LANE[tape.at[id].lane]);
  assert.deepEqual(search.look(eight, three), { trays: { 0: [[1, 1, 4, 1, 2]] }, ids: [eight.id, three.id] });
  assert.deepEqual([lanes(), search.left, search.seen], [['greater', 'less', 'done', 'less', 'less'], 3, 1]);
  assert.deepEqual(search.look(three, six), { trays: { 0: [[1, 3, 4, 2, 2]] }, ids: [three.id, six.id] });
  assert.deepEqual([search.look(six, null), lanes(), search.left, search.seen], [{ trays: {}, ids: [six.id] }, ['done', 'done', 'done', 'done', 'greater'], 0, 3]);
});

test('with a stack, the nodes come off in order, and each goes into the row below its column', () => {
  const tape = makeTape(), nodes = treeOf([8, 3, 10, 1, 6]), tree = makeTree(tape, 0, nodes, { seats: seatOrder(nodes) }), walk = makeWalk(tape, tree), got = [];
  for (let node = nodes[0]; node || walk.size; node = got.at(-1).right) {
    if (node) walk.push(node);
    got.push(walk.pop());
    if (got.length === 1) assert.deepEqual([walk.text, walk.size], ['[3, 8]', 2], 'the next one is the first in the text, as in Java');
  }
  assert.deepEqual([got.map(({ val }) => val), walk.row.nodes, walk.row.ids.map(id => [tape.at[id].sheet, tape.at[id].col])], [[1, 3, 6, 8, 10], got, [0, 1, 2, 3, 4].map(col => [2, col])]);
  assert.deepEqual(walk.sheets.map(({ name, beside }) => [name, !!beside]), [['stack', true], ['in order', false]]);
});
