/* Graphs on the board, without a page: algorithms/shared/graph.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, seatGraph, makeGraph, makeRow, besideOf, anyLinks, fitLinks, rng, LANE } = visualizer('course-schedule', 'makeTape, seatGraph, makeGraph, makeRow, besideOf, anyLinks, fitLinks, rng, LANE');
const random = rng(8), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), order = n => Array.from({ length: n }, (_, i) => [random(), i]).sort(([a], [b]) => a - b).map(([, i]) => i);
const turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
// how far a node is from a line between two others
const apart = (p, a, b) => { const [x, y] = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
const crossings = (p, links) => { let sum = 0; links.forEach(([a, b], i) => links.slice(i + 1).forEach(([c, d]) => { if (new Set([a, b, c, d]).size === 4 && turn(p[a], p[b], p[c]) * turn(p[a], p[b], p[d]) < 0 && turn(p[c], p[d], p[a]) * turn(p[c], p[d], p[b]) < 0) sum++; })); return sum; };

test('every node has a place of its own, and the same graph always looks the same', () => {
  for (let i = 0; i < 60; i++) {
    const n = 1 + i % 12, links = anyLinks(pick, n, n + pick(-2, 2)), seats = seatGraph(n, links);
    assert.deepEqual([seats.length, new Set(seats.map(String)).size, Math.min(...seats.map(([x]) => x)), Math.min(...seats.map(([, y]) => y))], [n, n, 0, 0], JSON.stringify([n, links]));
    assert.equal(seatGraph(n, links.map(link => [...link])), seats);
  }
});

test('no line runs under a node that it does not belong to, and trees have no lines that cross', () => {
  for (let i = 0; i < 60; i++) {
    const n = 3 + i % 8, tree = i % 2 === 0, links = tree ? anyLinks(pick, n, 0, { joined: true }) : anyLinks(pick, n, n + 1), p = seatGraph(n, links), about = JSON.stringify([n, links]);
    for (const [a, b] of links) for (let c = 0; c < n; c++) if (c !== a && c !== b) assert.ok(apart(p[c], p[a], p[b]) > .3, about);
    assert.ok(crossings(p, links) <= (tree ? 0 : 3), about);
  }
});

test('nearly all arrows of a directed graph lead to the right, unless they go round in a circle', () => {
  let all = 0, right = 0;
  for (let i = 0; i < 60; i++) { const n = 2 + i % 7, links = anyLinks(pick, n, n + 1, { order: order(n) }), p = seatGraph(n, links, { directed: true }); for (const [a, b] of links) { all++; right += p[b][0] > p[a][0]; } }
  assert.ok(right > all * .9, `${right} of ${all}`);
  const ring = seatGraph(3, [[0, 1], [1, 2], [2, 0]], { directed: true });
  assert.ok(ring[1][0] > ring[0][0], 'a circle starts on the left as well');
});

test('a graph has a line for every link between nodes that are there, with a head if it is directed', () => {
  const tape = makeTape(), links = [[0, 1], [1, 2], [2, 2]], plain = makeGraph(tape, 0, ['a', 'b', 'c'], links, { wide: 12 }), [a, b, c] = plain.ids, cols = plain.ids.map(id => tape.at[id].col);
  assert.deepEqual([plain.room.cols, plain.lines(), tape.blocks[b].marks], [12, [[a, b], [b, c]], ['b']], 'a link from a node to itself has no line');
  assert.ok(Math.abs(Math.min(...cols) + Math.max(...cols) - 11) < 1e-9, 'it stands in the middle');
  assert.deepEqual(plain.lines((x, y, i) => [2, null][i]), [[a, b, 2]], 'a line can have a colour, or not be there');
  const twin = makeGraph(tape, 1, ['a', 'b', 'c'], links, { directed: true, seats: plain.seats, hidden: true });
  assert.deepEqual(twin.lines(), []);
  twin.ids.forEach(id => { tape.at[id].gone = false; });
  assert.deepEqual(twin.lines(), [[twin.ids[0], twin.ids[1], 0, true], [twin.ids[1], twin.ids[2], 0, true]]);
  assert.deepEqual(twin.ids.map(id => tape.at[id].row), plain.ids.map(id => tape.at[id].row));
  twin.paint(1);
  assert.deepEqual(twin.ids.map(id => LANE[tape.at[id].lane]), ['less', 'less', 'less']);
});

test('the row in front of a graph has a number for every node, over its name', () => {
  const tape = makeTape(), names = ['x', 'y', 'z'], graph = makeGraph(tape, 0, names, [[0, 1]], { wide: 3 }), row = makeRow(tape, 1, graph, names, [0, 1, 0]), [first] = row.ids;
  assert.deepEqual(row.sheet.print.map(([col, name]) => [col, name]), row.ids.map((id, i) => [tape.at[id].col, names[i]]));
  assert.deepEqual([row.sheet.cols, tape.at[first].sheet, tape.blocks[row.ids[1]].marks], [graph.room.cols, 1, [1]]);
  row.set(1, 0); row.paint(3);
  assert.deepEqual([tape.at[row.ids[1]].text, tape.at[first].lane, tape.at[graph.ids[0]].lane], [0, 3, 0]);
});

test('links for the buttons are never twice, and can hang together or lead one way', () => {
  for (let i = 0; i < 100; i++) {
    const n = 1 + i % 9, joined = i % 2 === 0, line = order(n), links = anyLinks(pick, n, n + 2, { joined, order: line }), beside = besideOf(n, links), reached = [0];
    assert.equal(new Set(links.map(([a, b]) => `${Math.min(a, b)} ${Math.max(a, b)}`)).size, links.length);
    assert.ok(links.every(([a, b]) => a !== b && line[a] < line[b]));
    for (const a of reached) for (const b of beside[a]) if (!reached.includes(b)) reached.push(b);
    if (joined) assert.equal(reached.length, n);
  }
  assert.deepEqual([besideOf(3, [[0, 1], [2, 0]]), besideOf(3, [[0, 1], [2, 0]], true)], [[[1, 2], [0], [0]], [[1], [], [0]]]);
});

test('typed links are cleaned up, and a node that is not there is named', () => {
  assert.deepEqual(fitLinks([[0, 1], [1, 0], [2, 2], [0, 1], [1, 2]], 3), { links: [[0, 1], [1, 2]] });
  assert.deepEqual(fitLinks([[0, 1], [1, 0], [2, 2], [0, 1]], 3, true), { links: [[0, 1], [1, 0]] }, 'there and back are two arrows');
  assert.deepEqual([fitLinks([[0, 3]], 3), fitLinks([[1, 0]], 1), fitLinks([], 1)], [{ why: 'There is no node 3. With 3 nodes, they go from 0 to 2.' }, { why: 'There is no node 1. With 1 node, that is node 0.' }, { links: [] }]);
});
