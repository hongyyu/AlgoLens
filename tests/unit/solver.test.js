/* home/solver.js, the cube on the main page as numbers: turns that do what they do on a real cube, and a way back from any mix-up. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from '../load.js';

const { PLACES, SOLVED, turned, undo, axisOf, layerOf, quarters, solve, add, mix } = load(['home/solver.js'], 'PLACES, SOLVED, turned, undo, axisOf, layerOf, quarters, solve, add, mix');
const TURNS = [...Array(18).keys()], after = (turns, state = SOLVED) => turns.reduce((state, turn) => turned(state, turn), state);
const same = (a, b) => a.every((v, i) => v === b[i]);
const finish = steps => { let step; do step = steps.next(); while (!step.done); return step.value; };
const RIGHT = 3, TOP = 9, FRONT = 15;                  // a quarter of each

test('a turn moves the 20 stickers of its layer, and no other', () => {
  assert.equal(PLACES.length, 48);                     // the six in the middle of a side never move
  for (const turn of TURNS) {
    const moved = turned(SOLVED, turn).slice(0, 48).flatMap((sticker, place) => sticker === place ? [] : place);
    assert.equal(moved.length, 20);
    assert.ok(moved.every(place => PLACES[place].at[axisOf(turn)] === (layerOf(turn) % 2 ? 1 : -1)));
  }
});

test('a turn can be undone, four quarters are none, and two are a half', () => {
  for (const turn of TURNS) {
    assert.ok(same(after([turn, undo(turn)]), SOLVED));
    assert.ok(same(after(Array(4).fill(turn)), SOLVED));
    if (quarters(turn) === 1) assert.ok(same(after([turn, turn]), turned(SOLVED, turn + 1)));
  }
});

test('turns done over and over come back as often as on a real cube', () => {
  const times = turns => { let state = SOLVED, n = 0; do { state = after(turns, state); n++; } while (!same(state, SOLVED)); return n; };
  assert.equal(times([RIGHT, TOP, undo(RIGHT), undo(TOP)]), 6);
  assert.equal(times([RIGHT, TOP]), 105);
  assert.equal(times([RIGHT, undo(TOP)]), 63);
  assert.equal(times([RIGHT + 1, TOP + 1]), 6);
});

test('every mixed cube is solved, in 45 turns or fewer', () => {
  for (let i = 0; i < 60; i++) {
    const mess = mix(22), state = after(mess), way = finish(solve(state));
    assert.ok(same(after(way, state), SOLVED), `not solved after ${mess}`);
    assert.ok(way.length <= 45, `${way.length} turns after ${mess}`);                 // the most this way of solving can take
    way.forEach((turn, k) => assert.ok(!k || layerOf(turn) !== layerOf(way[k - 1]), `a layer turns twice in a row after ${mess}`));
  }
});

test('a solved cube is left alone, and one turn is undone with few', () => {
  assert.deepEqual(finish(solve(SOLVED)), []);
  for (const turn of TURNS) assert.ok(same(after(finish(solve(turned(SOLVED, turn))), turned(SOLVED, turn)), SOLVED));
});

test('turns of one layer are put together, also past the layer across from it', () => {
  const path = (...turns) => turns.reduce((path, turn) => { add(path, turn); return path; }, []), BOTTOM = 6;
  assert.deepEqual(path(RIGHT, RIGHT), [RIGHT + 1]);
  assert.deepEqual(path(RIGHT, RIGHT + 1), [undo(RIGHT)]);
  assert.deepEqual(path(FRONT, RIGHT, undo(RIGHT)), [FRONT]);
  assert.deepEqual(path(TOP, BOTTOM, TOP), [TOP + 1, BOTTOM]);
  assert.deepEqual(path(TOP, FRONT, TOP), [TOP, FRONT, TOP]);
});

test('mixing never turns about the same axis twice in a row', () => {
  const turns = mix(500);
  assert.equal(turns.length, 500);
  assert.ok(turns.every((turn, i) => TURNS.includes(turn) && (!i || axisOf(turn) !== axisOf(turns[i - 1]))));
  assert.equal(new Set(turns).size, 18);
});
