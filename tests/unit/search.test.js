/* What the binary search pages share, without a page: algorithms/shared/search.js, and the blocks of algorithms/shared/board.js that change size. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, makeHunt, makeDial, tallness, span, barShape, layout, LANE } = visualizer('sqrtx', 'makeTape, makeHunt, makeDial, tallness, span, barShape, layout, LANE');
const lanes = ({ at }, ids) => ids.flat().map(id => LANE[at[id].lane]);
const row = (tape, n, more) => Array.from({ length: n }, (_, col) => tape.add(col, { col, ...more }));

test('what is still possible is blue and stands on a tray, and the middle is amber until it is over', () => {
  const tape = makeTape(), ids = row(tape, 7), hunt = makeHunt(tape, 0, ids), steps = [];
  hunt.paint(); hunt.note();
  assert.deepEqual([hunt.low, hunt.high, hunt.left(), tape.vars.range], [0, 6, 7, 'low = 0, high = 6']);
  hunt.round((lines, say, more) => steps.push({ lines, say, more, lanes: lanes(tape, ids), look: hunt.look(), mid: tape.vars.mid }), mid => ({ say: hunt.where(), ids: [ids[mid]] }), mid => ({ lines: ['low'], low: mid + 1, say: 'right' }));
  assert.deepEqual(steps.map(({ lines, say, mid }) => [lines, say, mid]), [[['mid', 'loop'], 'The middle of 0 and 6 is 3.', 'mid = 3'], [['low'], 'right', 'mid = 3']]);
  assert.deepEqual(steps.map(step => step.lanes.join(' ')), ['less less less greater less less less', 'done done done greater less less less']);
  assert.deepEqual(steps[1].look.trays, { 0: [[LANE.indexOf('less'), 4, 7, 0]] });
  assert.deepEqual(steps[1].look.tags.map(({ name, cell }) => [name, cell[1]]), [['mid', 3], ['low', 4], ['high', 6]]);
  assert.deepEqual([hunt.rounds, hunt.mid, tape.vars.mid, tape.vars.range, lanes(tape, ids)[3]], [1, null, undefined, 'low = 4, high = 6', 'done']);
  assert.equal(LANE[tape.calls.at(-1).lane], 'less', 'a round that goes on further right has a blue bar');
});

test('a mistake turns the middle and the bar pink, and with nothing left there is no tray', () => {
  const tape = makeTape(), ids = row(tape, 3), hunt = makeHunt(tape, 0, ids), steps = [];
  hunt.round(() => steps.push(lanes(tape, ids).join(' ')), () => ({ say: '' }), () => ({ lines: ['high'], high: -1, bad: true, say: '' }));
  assert.deepEqual(steps, ['less greater less', 'done equal done']);
  assert.deepEqual([hunt.left(), hunt.look().trays, hunt.look().tags.map(({ name }) => name), LANE[tape.calls.at(-1).lane]], [0, {}, ['low'], 'equal']);
});

test('places can start at another number, go on behind the last block, or be the rows of a matrix', () => {
  const tape = makeTape(), versions = makeHunt(tape, 0, row(tape, 4), { first: 1, col: 2 }), open = makeHunt(tape, 0, row(tape, 4), { more: 1 }), rows = makeHunt(tape, 0, [row(tape, 3), row(tape, 3)], { wide: 3 });
  assert.deepEqual([versions.low, versions.high, versions.look().trays[0][0].slice(1, 3)], [1, 4, [2, 6]]);
  assert.deepEqual([open.high, open.left(), open.look().tags.at(-1).cell[1]], [4, 5, 4]);
  rows.to({ low: 1 });
  assert.deepEqual([rows.look().trays[0][0].slice(1), rows.look().tags.map(({ cell }) => cell[2])], [[0, 3, 1, 1], [1, 1]]);
});

test('the rounds of a search that is a part of something larger are smaller bars', () => {
  const tape = makeTape(), hunt = makeHunt(tape, 0, row(tape, 3), { deep: true }), depths = [];
  hunt.round((lines, say, more) => depths.push(more.depth), () => ({ say: '' }), mid => ({ lines: ['high'], high: mid, say: '' }));
  assert.deepEqual([depths, tape.calls.at(-1).depth], [[2, 2], 2]);
});

test('when mid becomes low or high, its block goes there', () => {
  const tape = makeTape(), dial = makeDial(tape, 0, ['low', 'mid', 'high', '', 'sum']), seen = [];
  Object.assign(dial, { low: 0, high: 10 });
  dial.to({}); dial.set('sum', 7);
  const before = { ...dial.ids }, state = () => ['low', 'mid', 'high', 'sum'].map(name => { const { text, col, gone } = tape.at[dial.ids[name]]; return gone ? `${name} gone` : `${name} ${text} in ${col}`; }).join(', ');
  dial.round(() => seen.push(state()), () => ({ say: dial.where('') }), mid => ({ lines: ['high'], high: mid - 1, say: '' }));
  assert.deepEqual(seen, ['low 0 in 0, mid 5 in 1, high 10 in 2, sum 7 in 4', 'low 0 in 0, mid gone, high 4 in 2, sum 7 in 4']);
  assert.deepEqual([dial.ids.high, dial.ids.mid, dial.ids.low], [before.mid, before.high, before.low]);
  assert.deepEqual(dial.sheet, { cols: 5, print: [[0, 'low', undefined, 1], [1, 'mid', undefined, 1], [2, 'high', undefined, 1], [4, 'sum', undefined, 1]] });
});

test('a larger number is a taller block, and equal ones are equally tall', () => {
  const tall = tallness([5, -3, 9]);
  assert.ok(tall(-3) < tall(5) && tall(5) < tall(9) && tall(-3) >= .4 && tall(9) < 1.4);
  assert.equal(tallness([4, 4])(4), .7);
});

test('bars lie one behind the other, and a thin one has thin edges', () => {
  const [a, b] = [span(0, 3), span(3, 2)], end = ({ col, w }) => col + .5 + w / 2, start = ({ col, w }) => col + .5 - w / 2;
  assert.ok(Math.abs(start(b) - end(a) - .06) < 1e-9 && Math.abs(end(b) - 4.97) < 1e-9);
  for (const width of [.1, .2, .5, 1, 9]) { const { w, corner, edge } = barShape(width); assert.ok(w > 0 && w < width && corner * 2 < w && edge * 2 < w, `${width}`); }
  assert.deepEqual([barShape(2).long, barShape(2, 4).long], [undefined, 4]);
});

test('a block can change its size from step to step, and a copy starts with the size it has then', () => {
  const tape = makeTape(), id = tape.add(8, { col: 0 }, 1.2, { long: 2 });
  tape.snap(['a'], 'a');
  Object.assign(tape.at[id], { h: .6, w: 1.5 });
  const copy = tape.copy(id);
  tape.snap(['a'], 'b');
  const run = { steps: tape.steps, blocks: tape.blocks, board: { sheets: [{ cols: 3 }], fence: [1] } };
  assert.deepEqual(layout.blocks(run).map(({ h, long }) => [h, long]), [[1.2, 2], [1.2, 2]]);
  assert.deepEqual([0, 1].map(i => { const { w, h } = layout.place(run, tape.steps[i], id); return [w, h]; }), [[undefined, undefined], [1.5, .6]]);
  assert.deepEqual([tape.steps[1].at[copy].h, tape.steps[1].at[copy].w], [.6, 1.5]);
  assert.equal(layout.fence(run).length, 1);
  assert.equal(layout.fence({ ...run, plan: undefined, board: { sheets: [{ cols: 3 }, { cols: 3 }], fence: [1, 0] } }).length, 1, 'no pane where it is 0 high');
});
