/* Insert Delete GetRandom O(1) without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, randomJava, runJava, skip } from './java.js';

const site = visualizer('insert-delete-getrandom-o1', 'trace, listing, KINDS, COSTS, SEED, layout, rng, LANE'), { trace, listing, KINDS, SEED, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(380), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// some calls about a few numbers, with getRandom only when there is one
function some(n, most) {
  const list = [], there = new Set;
  while (list.length < n) {
    const what = whole(there.size ? 0 : 3, 9), x = whole(1, most);
    if (what > 5) { list.push(['insert', x]); there.add(x); } else if (what > 1 || !there.size) { list.push(['remove', x]); there.delete(x); } else list.push(['getRandom']);
  }
  return list;
}
const inputs = [[['insert', 1], ['remove', 2], ['insert', 2], ['getRandom'], ['remove', 1], ['insert', 2], ['getRandom']], [['remove', 1]], [['insert', 5], ['insert', 5], ['getRandom']], [['insert', 1], ['insert', 2], ['insert', 3], ['remove', 1], ['remove', 3]],
  [['insert', 4], ['insert', 7], ['insert', 2], ['remove', 4], ['getRandom'], ['insert', 9], ['remove', 9], ['insert', 9], ['remove', 2], ['getRandom']], [['insert', 1], ['insert', 2], ['remove', 2], ['insert', 3], ['remove', 2], ['getRandom']], Array.from({ length: 14 }, (_, i) => ['insert', i]),
  ...Array.from({ length: 260 }, (_, i) => some(1 + i % 14, 2 + i % 6))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
// the numbers that are really there before a call
const before = (list, i) => { const there = new Set; for (const [name, x] of list.slice(0, i)) if (name === 'insert') there.add(x); else if (name === 'remove') there.delete(x); return there; };
const fits = (list, i, value) => { const [name, x] = list[i], there = before(list, i); return name === 'insert' ? value === !there.has(x) : name === 'remove' ? value === there.has(x) : there.has(value); };

test('both solutions answer like a set, and only pick a number that is there', () => {
  for (const kind of ['swap', 'shift']) for (const { list } of inputs) {
    const { answer, right, broken, steps } = trace(kind, { list }), about = `${kind} on ${callList(list)}`;
    answer.forEach((value, i) => assert.ok(fits(list, i, value), `call ${i}, ${about}`));
    assert.deepEqual([answer.length, right, broken, steps.some(step => step.bad)], [list.length, true, false, false], about);
  }
});

test('a mistake is called wrong exactly when an answer is, or when it ends in an error', () => {
  const seen = { stale: new Set, back: new Set };
  for (const kind of ['stale', 'back']) for (const { list } of inputs) {
    const { answer, right, broken, steps } = trace(kind, { list }), about = `${kind} on ${callList(list)}`;
    const fine = answer.every((value, i) => value === undefined || fits(list, i, value));
    assert.deepEqual([right, broken, !!steps.at(-1).bad], [fine, answer.includes('error'), !fine], about);
    if (!fine) assert.ok(steps.slice(0, -1).some(step => step.bad), about);
    seen[kind].add(right ? 'right' : broken ? 'error' : 'wrong');
  }
  for (const kind of ['stale', 'back']) assert.deepEqual([...seen[kind]].sort(), ['error', 'right', 'wrong'], `${kind} is tried in every way it can end`);
});

test('the map always knows where every number is', () => {
  for (const { list } of inputs) {
    const run = trace('swap', { list });
    for (const step of run.steps.filter(step => !step.lines.includes('hole'))) {
      const nums = standing(run, step, 1), map = standing(run, step, 0), keys = map.slice(0, map.length / 2);
      assert.deepEqual([keys.length, map.slice(keys.length).map(place => nums[place])], [nums.length, keys], `step ${step.i} on ${callList(list)}`);
    }
  }
});

test('nothing in the map is blue if it is wrong about a place', () => {
  let pink = 0;
  for (const kind of ['swap', 'stale', 'back']) for (const { list } of inputs) {
    const run = trace(kind, { list });
    for (const step of run.steps) {
      const nums = standing(run, step, 1), of = row => step.at.flatMap((place, id) => !place.gone && place.sheet === 0 && place.row === row ? [[place.col, place.text ?? run.blocks[id].marks[0], LANE[place.lane]]] : []).sort((a, b) => a[0] - b[0]);
      const keys = of(0), places = of(1);
      keys.forEach(([, key, lane], k) => {
        if (lane === 'less') assert.equal(nums[places[k][1]], key, `step ${step.i}, ${kind} on ${callList(list)}`);
        if (lane === 'equal') pink++;
      });
    }
  }
  assert.ok(pink > 100);
});

test('with a map, no call takes longer when there are more numbers', () => {
  for (const { list } of inputs) {
    const { steps, work } = trace('swap', { list });
    assert.ok(work <= 2 * list.length, callList(list));
    assert.ok(steps.every((step, i) => !i || step.work - steps[i - 1].work <= 2), callList(list));
  }
  assert.deepEqual([trace('swap', inputs[6]).work, trace('shift', inputs[6]).work], [14, 105]);
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, run.want, site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, work }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.work, quiet.steps.length], [answer, right, work, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}${randomJava(SEED)}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new RandomizedSet(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => { const { answer, broken } = trace(kind, input); assert.deepEqual(got[i], broken ? answer.slice(0, answer.indexOf('error') + 1) : answer, `${kind} on ${callList(input.list)}`); });
});

const inserts = n => Array.from({ length: n }, (_, i) => `insert ${i}`);
costTests(site, {
  inputs: {
    full: ({ n }) => [...inserts(n), 'getRandom', 'remove 0', 'getRandom', `insert ${n - 1}`, `remove ${n >> 1}`].join(),
    emptied: ({ n }) => [...inserts(n), 'getRandom', ...Array.from({ length: n - 1 }, (_, i) => `remove ${i}`)].join()
  },
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new RandomizedSet(), line); }' }
});
