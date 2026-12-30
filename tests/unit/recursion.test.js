/* The open calls of a recursion without a page: algorithms/shared/recursion.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, makeOpen, LANE } = visualizer('maximum-depth-of-binary-tree', 'makeTape, makeOpen, LANE');
const start = (n, rows, options) => { const tape = makeTape(), ids = Array.from({ length: n }, (_, col) => tape.add(col * 10, { col }, .9)); return { tape, ids, open: makeOpen(tape, 1, rows, options) }; };
const spot = ({ at }, id) => { const { sheet, col, row, gone, text, lane } = at[id]; return [sheet, col, row, gone, text, LANE[lane]]; };

test('a call is a column with what it was called with and empty places for what it will know', () => {
  const { tape, ids, open } = start(2, ['node', 'left', 'right']), first = open.push([ids[0]], 'a'), second = open.push([ids[1]], 'b');
  assert.deepEqual(first.map(id => spot(tape, id)), [[1, 1.3, 0, false, undefined, 'greater'], [1, 1.3, 1, false, '', 'in'], [1, 1.3, 2, false, '', 'in']]);
  assert.deepEqual([second.map(id => tape.at[id].col), first.map(id => tape.at[id].h), tape.blocks[second[0]].marks, open.size, open.top.item], [[2.3, 2.3, 2.3], [.5, .2, .2], [10], 2, 'b']);
  open.paint();
  assert.deepEqual([first[0], second[0], first[1]].map(id => LANE[tape.at[id].lane]), ['less', 'greater', 'in']);
  assert.deepEqual(open.sheet, { cols: 3.3, rows: 3, pitch: 1, print: [[.1, 'node', 0, 1.2], [.1, 'left', 1, 1.2], [.1, 'right', 2, 1.2]] });
});

test('when a call returns, its column goes into the place of its answer, and the last one goes back to its block', () => {
  const { tape, ids, open } = start(2, ['node', 'left', 'right']), first = open.push([ids[0]], 'a'), second = open.push([ids[1]], 'b');
  assert.equal(open.back(2, 7), 'b');
  assert.deepEqual(spot(tape, first[2]), [1, 1.3, 2, false, 7, 'less']);
  assert.deepEqual(second.map(id => spot(tape, id).slice(0, 4)), Array(3).fill([1, 1.3, 2, true]));
  open.tell(1, 3, 2);
  assert.deepEqual(spot(tape, first[1]).slice(4), [3, 'equal']);
  assert.equal(open.back(1, 9), 'a');
  assert.deepEqual([first.map(id => spot(tape, id).slice(0, 4)), open.size, open.most], [Array(3).fill([0, 0, 0, true]), 0, 2]);
});

test('a call can be about two blocks, or about something that a block does not say', () => {
  const { tape, ids, open } = start(2, ['a', 'b'], { given: 2 }), [a, b] = open.push([ids[0], [ids[1], 'null']], 'pair');
  assert.deepEqual([spot(tape, a), spot(tape, b)], [[1, 1.3, 0, false, undefined, 'greater'], [1, 1.3, 1, false, 'null', 'greater']]);
  assert.deepEqual([tape.at[b].h, open.sheet.pitch], [.5, 1.15]);
  open.back();
  assert.deepEqual([spot(tape, a).slice(0, 4), spot(tape, b).slice(0, 4)], [[0, 0, 0, true], [0, 1, 0, true]]);
});
