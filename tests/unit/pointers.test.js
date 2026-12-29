/* What the two pointers pages share, without a page: algorithms/shared/pointers.js, and the cells and groups of algorithms/shared/board.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, makePair, makeCells, makeGroups, WINDOW, CLOSING, APART, LANE } = visualizer('two-sum-ii-input-array-is-sorted', 'makeTape, makePair, makeCells, makeGroups, WINDOW, CLOSING, APART, LANE');
const lanes = ({ at }, ids) => ids.map(id => LANE[at[id].lane]).join(' '), row = (tape, n) => Array.from({ length: n }, (_, col) => tape.add(col, { col }));
const start = (n, look, more) => { const tape = makeTape(), ids = row(tape, n); return { tape, ids, pair: makePair(tape, 0, ids, look, more) }; };

test('from both ends, the two are amber, and what lies outside of them is white', () => {
  const { tape, ids, pair } = start(5, CLOSING);
  pair.paint();
  assert.deepEqual([pair.left, pair.right, pair.size, lanes(tape, ids)], [0, 4, 5, 'greater in in in greater']);
  pair.to({ left: 1, right: 3 });
  assert.deepEqual([pair.size, pair.ids, lanes(tape, ids)], [3, [ids[1], ids[3]], 'done greater in greater done']);
  assert.deepEqual(pair.look(), { trays: { 0: [[LANE.indexOf('less'), 1, 4, 0]] }, tags: [['left', 1, 1], ['right', 3, 0]].map(([name, col, tier]) => ({ name, cell: [0, col, 0], side: 'up', lane: LANE.indexOf('greater'), tier })) });
  pair.to({ left: 2, right: 2 });
  assert.deepEqual([pair.size, pair.ids, lanes(tape, ids)], [1, [ids[2]], 'done done greater done done'], 'where they meet there is just one block');
});

test('a window is blue with its newest place in amber, and the longest one is remembered', () => {
  const { tape, ids, pair } = start(5, WINDOW);
  pair.to({ left: 0, right: 2 });
  assert.deepEqual([lanes(tape, ids), pair.keep(), pair.best, pair.kept], ['less less greater in in', true, 3, [0, 3]]);
  pair.to({ left: 1, right: 3 });
  assert.deepEqual([lanes(tape, ids), pair.keep(), pair.best, pair.kept], ['done less less greater in', false, 3, [0, 3]], 'one that is just as long changes nothing');
  assert.deepEqual([pair.only(pair.kept), lanes(tape, ids)], [{ tags: [], trays: { 0: [[LANE.indexOf('less'), 0, 3, 0]] }, ids: ids.slice(0, 3) }, 'less less less done done']);
  assert.deepEqual([pair.only([0, 0]), lanes(tape, ids)], [{ tags: [], trays: {}, ids: null }, 'done done done done done'], 'nothing is left in colour if there was none');
});

test('moving apart, what lies between them is blue, and they can go past both ends', () => {
  const { tape, ids, pair } = start(4, APART);
  pair.to({ left: 0, right: 3 });
  assert.equal(lanes(tape, ids), 'greater less less greater');
  pair.to({ left: -1, right: 2 });
  assert.deepEqual([lanes(tape, ids), pair.ids, pair.look().tags.map(({ name }) => name)], ['less less greater in', [ids[2]], ['right']]);
  pair.to({ left: 2, right: 1 });
  assert.deepEqual([pair.size, pair.look().trays], [0, {}], 'with nothing between them there is no tray');
});

test('a pair can have other names, and stand further right or in another row', () => {
  const { pair } = start(3, CLOSING, { col: 2, row: 1, names: ['i', 'j'], tint: 3 }), { tags, trays } = pair.look();
  assert.deepEqual([tags.map(({ name, cell }) => [name, ...cell]), trays], [[['i', 0, 2, 1], ['j', 0, 4, 1]], { 0: [[3, 2, 5, 1]] }]);
});

test('cells with a name stand side by side, with a gap for an empty one', () => {
  const tape = makeTape(), cells = makeCells(tape, 1, ['sum', '', 'target']), place = name => { const { sheet, col, text, gone } = tape.at[cells.ids[name]]; return [sheet, col, text, gone]; };
  assert.deepEqual([place('sum')[3], cells.sheet], [true, { cols: 3, print: [[0, 'sum', undefined, 1], [2, 'target', undefined, 1]] }]);
  cells.set('sum', 7, 1); cells.set('target', '-', 4);
  assert.deepEqual([place('sum'), place('target'), lanes(tape, [cells.ids.sum, cells.ids.target])], [[1, 0, '7', false], [1, 2, '-', false], 'less done']);
  cells.hide('sum');
  assert.deepEqual([place('sum')[3], place('target')[3]], [true, false]);
  const wide = makeCells(tape, 0, ['a', 'b'], { wide: 3, show: v => `${v}!` });
  wide.set('b', 5);
  assert.deepEqual([wide.sheet.cols, tape.at[wide.ids.b].col, tape.at[wide.ids.b].text], [6, 4, '5!'], 'a wide one is written in the middle');
});

test('groups of numbers stand side by side, and then in the next row', () => {
  const tape = makeTape(), ids = row(tape, 4), threes = makeGroups(tape, 1, 3, 4), spots = threes.sheet, put = () => threes.add(ids.slice(0, 3), 1).map(id => [tape.at[id].sheet, tape.at[id].col, tape.at[id].row]);
  assert.deepEqual(spots, { cols: 10, rows: 2 });
  assert.deepEqual([put(), put(), put(), put()], [[[1, 0, 0], [1, 1, 0], [1, 2, 0]], [[1, 3.5, 0], [1, 4.5, 0], [1, 5.5, 0]], [[1, 7, 0], [1, 8, 0], [1, 9, 0]], [[1, 0, 1], [1, 1, 1], [1, 2, 1]]]);
  assert.deepEqual([threes.groups.length, tape.at[ids[0]].sheet], [4, 0], 'the numbers they come from stay where they are');
  assert.deepEqual(makeGroups(tape, 1, 4, 5).sheet, { cols: 8.5, rows: 3 }, 'two fours are as wide as a row gets');
  assert.deepEqual(makeGroups(tape, 1, 3, 0).sheet, { cols: 3, rows: 1 }, 'there is room for one if there will be none');
});
