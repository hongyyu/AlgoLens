/* Max Stack without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('max-stack', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(716), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// some calls that never ask an empty stack for a number, with few numbers so that they come again
function some(n, most) {
  const list = [];
  for (let size = 0; list.length < n;) {
    const what = whole(size ? 0 : 5, 9);
    list.push(what > 4 ? ['push', whole(-2, most)] : [['pop'], ['popMax'], ['popMax'], ['top'], ['peekMax']][what]);
    size += what > 4 ? 1 : what < 3 ? -1 : 0;
  }
  return list;
}
const inputs = [[['push', 5], ['push', 1], ['push', 5], ['top'], ['popMax'], ['top'], ['peekMax'], ['pop'], ['top']], [['push', 5], ['push', 1], ['popMax'], ['push', 3], ['popMax'], ['popMax']],
  [['push', 4], ['push', 9], ['push', 3], ['push', 6], ['top'], ['peekMax'], ['popMax'], ['peekMax'], ['pop'], ['top']], Array.from({ length: 16 }, (_, i) => i < 8 ? ['push', i ? i : 99] : ['popMax']), ...Array.from({ length: 200 }, (_, i) => some(1 + i % 16, 1 + i % 9))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
function model(list) {
  let stack = [];
  const states = [], answer = list.map(([name, x]) => {
    const most = Math.max(...stack), at = stack.lastIndexOf(most);
    const value = { push: undefined, pop: stack.at(-1), top: stack.at(-1), peekMax: most, popMax: most }[name];
    stack = name === 'push' ? [...stack, x] : name === 'pop' ? stack.slice(0, -1) : name === 'popMax' ? stack.filter((_, i) => i !== at) : stack;
    states.push(stack);
    return value;
  });
  return { answer, states };
}

test('both solutions give away the largest number, and the last one if there are two', () => {
  for (const kind of ['two', 'sorted']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [model(list).answer, true, false], `${kind} on ${callList(list)}`);
  }
});

test('the mistake is called wrong exactly when an answer is', () => {
  for (const { list } of inputs) {
    const { answer, right, steps } = trace('stale', { list }), want = model(list).answer;
    assert.equal(right, answer.every((value, i) => value === want[i]), callList(list));
    assert.equal(!!steps.at(-1).bad, !right);
  }
  assert.deepEqual(trace('stale', inputs[1]).answer, [undefined, undefined, 5, undefined, 5, 5]);
});

test('after every call the piles have the right numbers, and the second one is sorted or has the largest up to each place', () => {
  for (const { list } of inputs) for (const kind of ['two', 'sorted']) {
    const run = trace(kind, { list }), { states } = model(list);
    list.forEach((_, i) => {
      const stack = states[i], second = kind === 'sorted' ? [...stack].sort((a, b) => a - b) : stack.map((_, k) => Math.max(...stack.slice(0, k + 1)));
      assert.deepEqual(standing(run, run.steps.findLast(step => step.call && step.done === i), 0), [...stack, ...second], `${kind}, call ${i} of ${callList(list)}`);
    });
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, model(input.list).answer, site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, moves }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.moves, quiet.steps.length], [answer, moves, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new MaxStack(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${callList(input.list)}`));
});

// the largest number is at the bottom, so popMax has the longest way
const pushes = (n, value) => Array.from({ length: n }, (_, i) => `push ${value(i)}`), look = ['top', 'peekMax', 'popMax', 'pop'];
costTests(site, {
  inputs: Object.fromEntries(Object.entries({ falling: i => -i, growing: i => i, same: () => 7 }).map(([name, value]) => [name, ({ n }) => [...pushes(n, value), ...look, ...look].join()])),
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new MaxStack(), line); }' }
});
