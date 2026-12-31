/* Min Stack without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('min-stack', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(155), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// some calls that never ask an empty stack for a number, with few numbers so that they come again
function some(n, most) {
  const list = [];
  for (let size = 0; list.length < n;) {
    const what = whole(size ? 0 : 6, 9);
    if (what > 5) { list.push(['push', whole(-2, most)]); size++; } else if (what > 2) list.push(['getMin']); else if (what) { list.push(['pop']); size--; } else list.push(['top']);
  }
  return list;
}
const inputs = [[['push', -2], ['push', 0], ['push', -3], ['getMin'], ['pop'], ['top'], ['getMin']], [['push', 3], ['push', 3], ['pop'], ['getMin'], ['top'], ['pop'], ['push', 4], ['getMin']], [['push', 1], ['pop'], ['push', 5], ['getMin']],
  [['push', 500], ['push', 500], ['pop'], ['getMin']], [['push', 2], ['push', 1], ['push', 1], ['pop'], ['pop'], ['getMin']], [['push', 5], ['push', 1], ['push', 1], ['pop'], ['push', 5], ['pop'], ['getMin']],
  Array.from({ length: 16 }, (_, i) => ['push', i % 3]), ...Array.from({ length: 200 }, (_, i) => some(1 + i % 16, 1 + i % 5))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
// what is on the stack after the first i calls
const held = (list, i) => list.slice(0, i).reduce((stack, [name, x]) => name === 'push' ? [...stack, x] : name === 'pop' ? stack.slice(0, -1) : stack, []);
const answers = list => list.map(([name], i) => name === 'top' ? held(list, i).at(-1) : name === 'getMin' ? [...held(list, i)].sort((a, b) => a - b)[0] : undefined);

test('both solutions always know the smallest number', () => {
  for (const kind of ['two', 'pair']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [answers(list), true, false], `${kind} on ${callList(list)}`);
  }
});

test('each mistake is called wrong exactly when an answer is', () => {
  for (const kind of ['less', 'one']) for (const { list } of inputs) {
    const { answer, right, steps, broken } = trace(kind, { list }), want = answers(list);
    assert.equal(right, answer.every((value, i) => value === want[i]), `${kind} on ${callList(list)}`);
    assert.equal(!!steps.at(-1).bad, !right);
    assert.equal(broken, answer.includes('error'));
  }
  assert.equal(trace('less', inputs[1]).answer[3], 'error', 'with one of two equal numbers left out, mins runs empty');
});

test('the second pile has the smallest number up to each place, or each new one of them', () => {
  for (const { list } of inputs) for (const kind of ['two', 'pair']) {
    const run = trace(kind, { list });
    run.steps.filter(step => step.call).forEach((step, i) => {
      const stack = held(list, i + 1), least = stack.map((_, k) => Math.min(...stack.slice(0, k + 1)));
      assert.deepEqual(standing(run, step, 0), [...stack, ...kind === 'pair' ? least : stack.filter((v, k) => v === least[k])], `${kind}, call ${i} of ${callList(list)}`);
    });
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, answers(input.list), site, about)));

test('the smallest number is only called that if it is', () => every((kind, { list }, run, about) => run.steps.forEach((step, i) => {
  const on = step.at.flatMap(({ gone, sheet, col }, id) => gone || sheet || col ? [] : run.blocks[id].marks[0]), [, said] = step.say.match(/smallest (?:is still|really is|is) <b class="less">(-?\d+)/) || [];
  if (said !== undefined) assert.equal(+said, Math.min(...on), `step ${i}, ${about}`);
  if (/still <b class="less">/.test(step.say) && on.length) assert.equal(+said, Math.min(...run.steps[i - 1].at.flatMap(({ gone, sheet, col }, id) => gone || sheet || col ? [] : run.blocks[id].marks[0])), `step ${i}, ${about}`);
})));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new MinStack(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => {
    const { answer, broken } = trace(kind, input), made = broken ? answer.slice(0, answer.indexOf('error') + 1) : answer;
    assert.deepEqual(got[i], made.map(value => value ?? null), `${kind} on ${callList(input.list)}`);
  });
});

const pushes = (n, value) => Array.from({ length: n }, (_, i) => `push ${value(i)}`), look = ['top', 'getMin', 'pop'];
costTests(site, {
  inputs: {
    mixed: ({ n }, pick) => [...pushes(n, () => pick(-999, 999)), ...look, ...look].join(), growing: ({ n }) => [...pushes(n, i => i), ...look, ...look].join(), falling: ({ n }) => [...pushes(n, i => -i), ...look, ...look].join(),
    same: ({ n }) => [...pushes(n, () => 7), ...look, ...look].join()
  },
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new MinStack(), line); }' }
});
