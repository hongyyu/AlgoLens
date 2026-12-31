/* Implement Queue using Stacks without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('implement-queue-using-stacks', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(232), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// some calls that never ask an empty queue for a number
function some(n) {
  const list = [];
  for (let size = 0; list.length < n;) {
    const what = whole(size ? 0 : 5, 9);
    if (what > 5) { list.push(['push', whole(-9, 30)]); size++; } else if (what > 4) list.push(['empty']); else if (what > 1) { list.push(['pop']); size--; } else list.push(['peek']);
  }
  return list;
}
const inputs = [[['push', 1], ['push', 2], ['peek'], ['pop'], ['empty']], [['empty']], [['push', 7]], [['push', 1], ['push', 2], ['push', 3], ['pop'], ['push', 4], ['peek'], ['pop'], ['empty']], [['push', 5], ['push', 5], ['pop'], ['push', 5], ['pop']],
  Array.from({ length: 16 }, (_, i) => ['push', i]), Array.from({ length: 16 }, (_, i) => i < 8 ? ['push', i] : ['pop']), ...Array.from({ length: 160 }, (_, i) => some(1 + i % 16))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
const queued = (list, i) => { const calls = list.slice(0, i); return calls.flatMap(([name, x]) => name === 'push' ? x : []).slice(calls.filter(([name]) => name === 'pop').length); };
const answers = list => list.map(([name], i) => name === 'push' ? undefined : name === 'empty' ? !queued(list, i).length : queued(list, i)[0]);

test('both solutions answer like a queue', () => {
  for (const kind of ['lazy', 'eager']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [answers(list), true, false], `${kind} on ${callList(list)}`);
  }
});

test('the mistake is called wrong exactly when an answer is', () => {
  for (const { list } of inputs) {
    const { answer, right, steps } = trace('always', { list }), want = answers(list);
    assert.equal(right, answer.every((value, i) => value === want[i]), callList(list));
    assert.equal(!!steps.at(-1).bad, !right);
    if (!right) assert.match(steps.find(step => step.bad).say, /although .* is older/);
  }
  assert.deepEqual(trace('always', inputs[3]).answer, [undefined, undefined, undefined, 1, undefined, 4, 4, false]);
});

test('after every call the two piles together have the queue: the second from its top, and then the first from its bottom', () => {
  for (const { list } of inputs) for (const kind of ['lazy', 'eager']) {
    const run = trace(kind, { list });
    list.forEach((_, i) => {
      const step = run.steps.findLast(step => step.call && step.done === i), pile = col => step.at.flatMap((place, id) => !place.gone && place.sheet === 0 && place.col === col ? [[place.level, run.blocks[id].marks[0]]] : []).sort(([a], [b]) => a - b).map(([, v]) => v);
      assert.deepEqual(kind === 'eager' ? pile(0).reverse() : [...pile(2).reverse(), ...pile(0)], queued(list, i + 1), `${kind}, call ${i} of ${callList(list)}`);
    });
    assert.equal(standing(run, run.steps[0], 0).length, 0);
  }
});

test('only the number that comes out next is blue and has the tag, and nothing else is called the oldest', () => every((kind, { list }, run, about) => run.steps.forEach((step, i) => {
  const here = step.at.flatMap(({ gone, sheet }, id) => gone || sheet ? [] : id), blue = here.filter(id => site.LANE[step.at[id].lane] === 'less'), oldest = here[0], next = step.tags.find(({ name }) => name === 'next')?.id, where = `step ${i}, ${about}`;
  assert.ok(blue.every(id => id === next), where);
  if (kind !== 'always' && next !== undefined) assert.equal(next, oldest, where);
  if (here.length && /oldest/.test(step.say)) assert.equal(next, step.call && /takes|looks/.test(step.say) ? next : oldest, where);
})));

test('it counts every time a number goes on a stack or off it', () => {
  for (const { list } of inputs) {
    let ahead = 0, eager = 0, lazy = 0, waiting = 0, turned = 0;
    for (const [name] of list) {
      if (name === 'push') { eager += 1 + 4 * ahead; lazy++; ahead++; waiting++; } else if (name !== 'empty') {
        if (!turned) { lazy += 2 * waiting; turned = waiting; waiting = 0; }
        if (name === 'pop') { eager++; lazy++; ahead--; turned--; }
      }
    }
    assert.deepEqual([trace('eager', { list }).used, trace('lazy', { list }).used], [eager, lazy], callList(list));
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, answers(input.list), site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, used }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.used, quiet.steps.length], [answer, used, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new MyQueue(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${callList(input.list)}`));
});

const pushes = (n, pick) => Array.from({ length: n }, () => `push ${pick(-99, 999)}`), look = ['peek', 'pop', 'empty'];
const full = ({ n }, pick) => [...pushes(n, pick), ...look, ...Array(n - 1).fill('pop'), ...pushes(n, pick), 'pop', 'empty'].join();            // first peek has to move everything over, and then pop
costTests(site, {
  inputs: { full, emptied: ({ n }, pick) => [...pushes(n, pick), 'peek', ...Array(n).fill('pop'), 'empty'].join(), busy: ({ n }, pick) => pushes(n, pick).flatMap((push, i) => i % 2 ? [push, 'peek', 'pop', 'pop', 'empty'] : push).join() }, slow: { lazy: full, always: full },
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new MyQueue(), line); }' }
});
