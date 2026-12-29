/* Queues, lists side by side and sheets side by side, without a page: parts of algorithms/shared/board.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, makeQueue, makeLists, layout } = visualizer('binary-tree-level-order-traversal', 'makeTape, makeQueue, makeLists, layout');
const start = n => { const tape = makeTape(); return { tape, ids: Array.from({ length: n }, (_, col) => tape.add(col * 10, { col }, .9)) }; }, spot = ({ at }, id) => [at[id].sheet, at[id].col, at[id].row, at[id].gone];

test('what joins a queue stands at its end, and when the first one leaves, the others move up', () => {
  const { tape, ids } = start(3), queue = makeQueue(tape, 1), [a, b, c] = ids.map(id => queue.push(id, `item ${id}`, { lane: 1 }));
  assert.deepEqual([[a, b, c].map(id => spot(tape, id)), queue.size, queue.most, queue.ids], [[[1, 0, 0, false], [1, 1, 0, false], [1, 2, 0, false]], 3, 3, [a, b, c]]);
  assert.deepEqual([tape.at[a].h, tape.at[a].lane, tape.blocks[a].marks], [.5, 1, [0]], 'a copy of the block, but as tall as all in the queue');
  assert.equal(queue.shift(), 'item 0');
  assert.deepEqual([spot(tape, a), spot(tape, b), spot(tape, c), queue.size, queue.most], [[0, 0, 0, true], [1, 0, 0, false], [1, 1, 0, false], 2, 3], 'the first one is back in its block');
});

test('a queue can show more numbers for each item, go on in a second row, and be put in order', () => {
  const { tape, ids } = start(3), two = makeQueue(tape, 1, { col: 1, row: 2 });
  ids.forEach((id, i) => two.push(id, i, { mark: `n${i}`, more: [9 - i] }));
  const [, second] = two.items[1].ids;
  assert.deepEqual([spot(tape, second), tape.at[second].text, two.ids.length], [[1, 2, 3, false], 8, 6]);
  two.sort((a, b) => b - a);
  assert.deepEqual([two.items.map(({ item }) => item), spot(tape, second)[1], tape.at[two.items[0].id].col], [[2, 1, 0], 2, 1]);
  assert.deepEqual(two.items[0].ids.map(id => tape.at[id].h), [.5, .5]);
  two.shift();
  assert.ok(two.items.length === 2 && tape.at.filter(({ gone }) => gone).length === 2, 'all numbers of an item leave together');
  const long = makeQueue(tape, 0, { across: 2 });
  ids.forEach(id => long.push(id, id));
  assert.deepEqual(long.ids.map(id => spot(tape, id).slice(1, 3)), [[0, 0], [1, 0], [0, 1]]);
});

test('the blocks of a queue can be lower, or only those in front, so that they do not hide the row behind them', () => {
  const { tape, ids: [a] } = start(1), high = (options, more = [7]) => { const queue = makeQueue(tape, 1, options); queue.push(a, a, { more }); return queue.ids.map(id => tape.at[id].h); };
  assert.deepEqual([high({ high: .2 }), high({ front: .2 }), high({ high: .6 }, [])], [[.2, .2], [.5, .2], [.6]]);
});

test('lists stand side by side with a gap, each with as much room as it will need', () => {
  const { tape, ids } = start(4), lists = makeLists(tape, 1, [1, 2, 1], .5);
  assert.deepEqual([lists.sheet, lists.made, lists.size, lists.text()], [{ cols: 5 }, 0, 0, '[]']);
  lists.put(1, 1, ids[2], 2); lists.put(0, 0, ids[0]); lists.put(1, 0, ids[1], 2, 'x');
  assert.deepEqual([lists.made, lists.size, lists.text(), spot(tape, lists.ids[1][1]), tape.at[lists.ids[1][1]].lane], [2, 3, '[[0], [x, 20]]', [1, 2.5, 0, false], 2]);
});

test('a sheet can stand beside another one, just as high, and the next one starts in front of both', () => {
  const { tape } = start(2);
  tape.add('b', { sheet: 1 }); tape.add('q', { sheet: 2 });
  tape.snap(['x'], '');
  const run = { blocks: tape.blocks, steps: tape.steps, calls: [], board: { sheets: [{ name: 'a', cols: 2, rows: 2 }, { name: 'b', cols: 3, rows: 4, beside: true }, { name: 'q', cols: 1 }] } }, [a, b, q] = layout.sheets(run);
  assert.deepEqual([b.x > a.x + a.w, b.y, b.z, q.x, q.y < a.y, q.z], [true, a.y, a.z, 0, true, a.z + b.d]);
  const [, , other] = run.steps[0].at.map((_, id) => layout.place(run, run.steps[0], id)), names = layout.tags(run, run.steps[0]);
  assert.ok(other.x > b.x && other.x < b.x + b.w);
  assert.deepEqual(names.map(({ name, side }) => [name, side]), [['a', 'up'], ['b', 'up'], ['q', 'down']]);
});
