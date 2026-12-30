/* Implement Stack using Queues without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('implement-stack-using-queues', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(225), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// some calls that never ask an empty stack for a number
function some(n) {
  const list = [];
  for (let size = 0; list.length < n;) {
    const what = whole(size ? 0 : 6, 9);
    if (what > 6) { list.push(['push', whole(-9, 30)]); size++; } else if (what > 5) list.push(['empty']); else if (what > 2) { list.push(['pop']); size--; } else list.push(['top']);
  }
  return list;
}
const inputs = [[['push', 1], ['push', 2], ['top'], ['pop'], ['empty']], [['empty']], [['push', 7]], [['push', 7], ['pop'], ['empty']], [['push', 5], ['push', 5], ['pop'], ['top']],
  Array.from({ length: 16 }, (_, i) => ['push', i]), Array.from({ length: 16 }, (_, i) => i < 8 ? ['push', i] : ['pop']), ...Array.from({ length: 120 }, (_, i) => some(1 + i % 16))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
// the answers of something that takes from one end: the newest number for a stack, and the oldest for a queue
function model(list, oldest) {
  const held = [], next = () => oldest ? 0 : held.length - 1;
  return list.map(([name, x]) => name === 'push' ? void held.push(x) : name === 'pop' ? held.splice(next(), 1)[0] : name === 'top' ? held[next()] : held.length === 0);
}

test('both solutions answer like a stack', () => {
  for (const kind of ['turn', 'move']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [model(list), true, false], `${kind} on ${callList(list)}`);
  }
});

test('turned once too often, it answers like a queue', () => {
  for (const { list } of inputs) {
    const { answer, right, steps } = trace('over', { list }), stack = model(list);
    assert.deepEqual(answer, model(list, true), callList(list));
    assert.equal(right, answer.every((value, i) => value === stack[i]));
    assert.equal(!!steps.at(-1).bad, !right);
  }
  assert.match(trace('over', inputs[0]).steps.find(step => step.bad).say, /One turn too many/);
});

test('between two calls the queue has the whole stack, the newest number in front or at the back', () => {
  for (const kind of ['turn', 'move']) for (const { list } of inputs) {
    const run = trace(kind, { list });
    list.forEach((_, i) => {
      const held = [];
      for (const [name, x] of list.slice(0, i + 1)) if (name === 'push') held.push(x); else if (name === 'pop') held.pop();
      const queue = standing(run, run.steps.findLast(step => step.done === i), 0);
      assert.deepEqual(kind === 'turn' ? queue.reverse() : queue, held, `${kind} after call ${i} of ${callList(list)}`);
    });
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, model(input.list), site, about)));

test('it counts every time a number goes into a queue or out of it', () => {
  for (const { list } of inputs) {
    let size = 0, turn = 0, move = 0;
    for (const [name] of list) {
      if (name === 'push') { turn += 1 + 2 * size; move++; size++; } else if (name !== 'empty') { move += 2 * size - 1 + (name === 'top'); if (name === 'pop') { turn++; size--; } }
    }
    assert.deepEqual([trace('turn', { list }).used, trace('move', { list }).used], [turn, move], callList(list));
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, used }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.used, quiet.steps.length], [answer, used, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new MyStack(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${callList(input.list)}`));
});

const pushes = (n, pick) => Array.from({ length: n }, () => `push ${pick(-99, 999)}`), look = ['top', 'pop', 'empty'];
costTests(site, {
  inputs: {
    full: ({ n }, pick) => [...pushes(n, pick), ...look, ...look].join(), emptied: ({ n }, pick) => [...pushes(n, pick), ...Array(n - 1).fill('pop'), ...look].join(),
    busy: ({ n }, pick) => pushes(n, pick).flatMap((push, i) => i % 2 ? [push, ...look] : [push, push]).join()
  },
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new MyStack(), line); }' }
});
