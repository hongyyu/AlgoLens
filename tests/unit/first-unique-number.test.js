/* First Unique Number without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('first-unique-number', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(1429), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ nums: [2, 3, 5], list: [['show'], ['add', 5], ['show'], ['add', 2], ['show'], ['add', 3], ['show']] }, { nums: [7, 7, 7, 7, 7], list: [['show'], ['add', 7], ['add', 3], ['add', 3], ['add', 17], ['show']] },
  { nums: [809], list: [['show'], ['add', 809], ['show']] }, { nums: [], list: [['show']] }, { nums: [], list: [['add', 1]] }, { nums: [1, 2, 3, 4, 5], list: Array.from({ length: 12 }, () => ['show']) },
  ...Array.from({ length: 160 }, (_, i) => ({ nums: Array.from({ length: i % 6 }, () => whole(1, 3 + i % 7)), list: Array.from({ length: 1 + i % 12 }, () => random() < .5 ? ['show'] : ['add', whole(1, 3 + i % 7)]) }))];
const named = list => callList(list.map(([name, ...x]) => [name === 'show' ? 'showFirstUnique' : name, ...x])), text = ({ nums, list }) => `${nums};${named(list)}`;
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${text(input)}`); };
const unique = ({ nums, list }, i) => { const all = [...nums, ...list.slice(0, i).flatMap(([name, x]) => name === 'add' ? x : [])]; return all.filter(v => all.indexOf(v) === all.lastIndexOf(v)); };
const answers = input => input.list.map(([name], i) => name === 'add' ? undefined : unique(input, i)[0] ?? -1);

test('both solutions find the first number that came just once', () => {
  for (const kind of ['queue', 'linked']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [answers(input), true, false], `${kind} on ${text(input)}`);
  }
});

test('with poll in place of peek, an answer cannot be found a second time', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('taken', input), want = answers(input), given = answer.filter(value => value > 0);
    assert.equal(right, answer.every((value, i) => value === want[i]), text(input));
    assert.equal(!!steps.at(-1).bad, !right);
    given.forEach((value, i) => assert.ok(!given.slice(0, i).includes(value), text(input)));
    assert.equal(answer.find(value => value !== undefined), want.find(value => value !== undefined), 'the first call is still right');
  }
});

test('the set of two always has the numbers that came once, in the order they came', () => {
  for (const input of inputs) {
    const run = trace('linked', input);
    input.list.forEach((_, i) => assert.deepEqual(standing(run, run.steps.findLast(step => step.done === i), 0), unique(input, i + 1), `after call ${i} of ${text(input)}`));
  }
});

test('the queue has the answer in front, and the counts are how often each number came', () => {
  for (const input of inputs) {
    const run = trace('queue', input), want = answers(input);
    run.steps.filter(step => step.lines[0] === 'ret').forEach(step => assert.equal(standing(run, step, 0)[0] ?? -1, want[step.done], text(input)));
    const all = [...input.nums, ...input.list.flatMap(([name, x]) => name === 'add' ? x : [])], keys = [...new Set(all)];
    assert.deepEqual(standing(run, run.steps.at(-1), 1), [...keys, ...keys.map(key => all.filter(v => v === key).length)], text(input));
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, answers(input), site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, moves }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.moves, quiet.steps.length], [answer, moves, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception {
            String[] part = input.split(";");
            int[] nums = part[0].isEmpty() ? new int[0] : java.util.Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray();
            return Calls.run(new FirstUnique(nums), part[1]);
        }
    }`, cases.map(([kind, input]) => [kind, text(input)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${text(input)}`));
});

const show = 'showFirstUnique', adds = numbers => numbers.map(number => `add ${number}`), upTo = n => Array.from({ length: n }, (_, i) => i + 1);
const twice = ({ n }) => [...adds(upTo(n / 2)), ...adds(upTo(n / 2)), show, show].join();            // none is left, and all of them are thrown out at once
costTests(site, {
  inputs: { mixed: ({ n }, pick) => adds(upTo(n).map(() => pick(1, n))).flatMap((add, i) => i % 8 ? add : [add, show]).join(), different: ({ n }) => [...adds(upTo(n)), show, show].join(), twice }, slow: { queue: twice, taken: twice },
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new FirstUnique(new int[0]), line); }' }
});
