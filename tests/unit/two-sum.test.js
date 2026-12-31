/* Two Sum without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('two-sum', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(1), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[2, 7, 11, 15], 9], [[3, 2, 4], 6], [[3, 3], 6], [[1, 5, 8, 4, 2, 11], 10], [[0, 4, 3, 0], 0], [[-3, 4, -3], -6], [[1, 2], 9], [[5, 1, 5], 10], [[0, 0, 0], 1], [[99, -99, 99], 198],
  ...Array.from({ length: 160 }, (_, i) => { const n = 2 + i % 11, list = Array.from({ length: n }, () => whole(-9, 9 + i % 12)); return [list, i % 5 ? list[whole(0, n - 1)] + list[whole(0, n - 1)] : whole(-20, 30)]; })].map(([list, target]) => ({ list, target }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}, target ${input.target}`); };
const makes = ({ list, target }, [i, j]) => i !== j && list[i] + list[j] === target, possible = ({ list, target }) => list.some((a, i) => list.some((b, j) => i < j && a + b === target));

test('both solutions find a pair if there is one', () => {
  for (const kind of ['map', 'sorted']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list}, target ${input.target}`;
    assert.ok(possible(input) ? makes(input, answer) : !answer.length, about);
    assert.deepEqual([right, steps.some(step => step.bad)], [true, false], about);
  }
});

test('a mistake is called wrong exactly when its answer is, and shown where it happens', () => {
  for (const kind of ['self', 'lost']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list}, target ${input.target}`;
    assert.equal(right, possible(input) ? answer.length > 0 && makes(input, answer) : !answer.length, about);
    assert.deepEqual([!!steps.at(-1).bad, steps.filter(step => step.bad).length], [!right, right ? 0 : 2], about);
  }
  assert.deepEqual([trace('self', inputs[1]).answer, trace('lost', inputs[1]).answer], [[0, 0], [0, 2]]);
});

test('the map has the numbers that came before, each with its last place', () => {
  for (const { list, target } of inputs) {
    const run = trace('map', { list, target });
    for (const step of run.steps.filter(step => step.lines[0] === 'put')) {
      const seen = new Map(list.slice(0, step.seen).map((v, i) => [v, i])), order = [...new Set(list.slice(0, step.seen))];
      assert.deepEqual(standing(run, step, 0), [...order, ...order.map(v => seen.get(v))], `step ${step.i} on ${list}, target ${target}`);
    }
  }
});

test('the sorted version keeps every number with its place, and the pointers only leave out what cannot be in a pair', () => {
  for (const input of inputs) {
    const run = trace('sorted', input), n = input.list.length, on = standing(run, run.steps[1], 0);
    assert.deepEqual(on.slice(0, n), [...input.list].sort((a, b) => a - b));
    assert.deepEqual(on.slice(n).map(i => input.list[i]), on.slice(0, n));
    assert.equal(new Set(on.slice(n)).size, n);
    assert.ok(run.looks < n);
  }
});

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, looks }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.looks, quiet.steps.length], [answer, right, looks, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `public class Case { public static String run(String input) {
    String[] part = input.split(" ");
    return java.util.Arrays.toString(new Solution().twoSum(java.util.Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1])));
  } }`, cases.map(([kind, { list, target }]) => [kind, `${list} ${target}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${input.list}, target ${input.target}`));
});

// 1 and 3 are the only two that make 4, and all others are even
const evens = (n, pick) => Array.from({ length: n - 2 }, () => 2 * pick(3, 9999));
costTests(site, {
  inputs: { 'far apart': ({ n }, pick) => `1,${evens(n, pick)},3;4`, none: ({ n }, pick) => `6,${evens(n, pick)},8;5`, 'side by side': ({ n }, pick) => `1,3,${evens(n, pick)};4` },
  java: { answer: `${READ_LIST} static void answer(String line) { String[] part = line.split(";"); new Solution().twoSum(list(part[0]), Integer.parseInt(part[1])); }` }
});
