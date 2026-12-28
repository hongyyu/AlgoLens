/* What calls return, on the board without a page: makeSeries in algorithms/shared/calls.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, makeSeries, LANE } = visualizer('min-stack', 'makeTape, makeSeries, LANE');
// plays calls of which each gives got[i], and gives back the series, its sheet and where every answer stands
function play(list, wants, got, wrap) {
  const tape = makeTape(), series = makeSeries(tape, 1, list, wants, wrap), ids = [];
  list.forEach((call, i) => { series.begin(1, call[0]); tape.snap(['x'], '', series.now); if (wants[i] !== undefined) ids.push(series.give(got[i])); series.end(); });
  return { series, ids, sheet: series.sheet(series.count), stands: ids.map(({ id }) => `${tape.at[id].col},${tape.at[id].row}`), lanes: ids.map(({ id }) => LANE[tape.at[id].lane]) };
}
const list = [['put'], ['get'], ['size'], ['get'], ['put'], ['get'], ['get']], wants = [undefined, 1, 2, 3, undefined, 4, 5];

test('only calls that return something get a place, and a wrong answer is pink', () => {
  const { series, sheet, stands, lanes, ids } = play(list, wants, [undefined, 1, 2, 9, undefined, 4, 5]);
  assert.deepEqual([series.count, stands], [5, ['0,0', '1,0', '2,0', '3,0', '4,0']]);
  assert.deepEqual([lanes, ids.map(({ right }) => right), series.wrong()], [['less', 'less', 'equal', 'less', 'less'], [true, true, false, true, true], 1]);
  assert.deepEqual([sheet.cols, sheet.rows, sheet.print], [5, undefined, [[0, 'get'], [1, 'size'], [2, 'get'], [3, 'get'], [4, 'get']]]);
  assert.deepEqual(series.got, [undefined, 1, 2, 9, undefined, 4, 5]);
});

test('with more answers than fit in a row, the rest stand in the next one, each with its name in front', () => {
  const { sheet, stands } = play(list, wants, wants, 3), places = stands.map(place => place.split(',').map(Number));
  assert.deepEqual(places.map(([col]) => col), [0, 1, 2, 0, 1]);
  assert.ok(places[3][1] > 1 && places[4][1] === places[3][1] && places[2][1] === 0);
  assert.equal(sheet.cols, 3);
  sheet.print.forEach(([col, name, row], k) => {
    assert.deepEqual([col, name], [places[k][0], ['get', 'size', 'get', 'get', 'get'][k]]);
    assert.ok(row > places[k][1] && row < places[k][1] + 1 && row < sheet.rows, `the name of answer ${k} stands in front of it, on the sheet`);
  });
  assert.deepEqual(play(list.slice(0, 4), wants.slice(0, 4), wants, 3).sheet, play(list.slice(0, 4), wants.slice(0, 4), wants).sheet, 'as many as fit in a row need no second one');
});

test('no names if all answers come from the same call', () => {
  const same = play([['get'], ['get']], [1, 2], [1, 2]), wrapped = play([['get'], ['get'], ['get']], [1, 2, 3], [1, 2, 3], 2);
  assert.deepEqual([same.sheet.print, wrapped.sheet.print, wrapped.sheet.cols], [[], [], 2]);
});
