/* Longest Consecutive Sequence without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests, LISTS, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('longest-consecutive-sequence', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(128), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[100, 4, 200, 1, 3, 2], [0, 3, 7, 2, 5, 8, 4, 6, 0, 1], [5, 3, 20, 8, 4, 7, 4, 6], [7], [2, 2], [1, 2, 0, 1], [-1, 0, 1], [9, 1, 5], Array.from({ length: 12 }, (_, i) => 12 - i), Array(12).fill(3),
  ...Array.from({ length: 160 }, (_, i) => Array.from({ length: 1 + i % 12 }, () => whole(-3, 3 + i % 17)))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}`); };
// every run, as [first, how long]
const runsOf = list => { const all = [...new Set(list)].sort((a, b) => a - b), runs = []; for (const x of all) if (runs.length && runs.at(-1)[0] + runs.at(-1)[1] === x) runs.at(-1)[1]++; else runs.push([x, 1]); return runs; };
const longest = list => Math.max(...runsOf(list).map(([, size]) => size));

test('both solutions find how long the longest run is, and so does counting from every number', () => {
  for (const kind of ['set', 'sort', 'every']) for (const { list } of inputs) {
    const { answer, right } = trace(kind, { list });
    assert.deepEqual([answer, right], [longest(list), true], `${kind} on ${list}`);
  }
});

test('when equal numbers end a run, the answer is wrong if that cuts the longest one', () => {
  for (const { list } of inputs) {
    // sorted, and cut before every number that is not one more than the one before it
    const sorted = [...list].sort((a, b) => a - b), pieces = sorted.reduce((all, x, i) => { if (i && x === sorted[i - 1] + 1) all[all.length - 1]++; else all.push(1); return all; }, []);
    const { answer, right, steps } = trace('equal', { list });
    assert.deepEqual([answer, right, !!steps.at(-1).bad], [Math.max(...pieces), Math.max(...pieces) === longest(list), Math.max(...pieces) !== longest(list)], `${list}`);
    assert.equal(steps.some(step => step.bad), new Set(list).size < list.length, `${list}`);
  }
  assert.equal(trace('equal', inputs[2]).answer, 5);
});

test('a run that is cut starts again with a pink block, and is blue as soon as it goes on', () => {
  let cut = 0;
  for (const { list } of inputs) {
    const run = trace('equal', { list }), runs = step => step.at.filter(place => !place.gone && place.sheet === 1 && place.row === 0).sort((a, b) => a.col - b.col).map(place => LANE[place.lane]);
    for (const step of run.steps.slice(0, -1)) {
      const lanes = runs(step), about = `step ${step.i} on ${list}`;
      if (step.bad) { cut++; assert.deepEqual(lanes, ['equal'], about); } else assert.ok(lanes.every(lane => lane === 'less'), about);
    }
  }
  assert.ok(cut > 20);
});

test('with a set, every number is looked at a few times, and from every number it takes far more', () => {
  for (const { list } of inputs) {
    const runs = runsOf(list), size = new Set(list).size, sum = f => runs.reduce((all, [, k]) => all + f(k), 0);
    assert.deepEqual([trace('set', { list }).looks, trace('every', { list }).looks], [2 * size, sum(k => k * (k + 1) / 2)], `${list}`);      // is the number before it there, and is the next one
  }
});

test('the longest run stands on the sheet in the end, number by number', () => every((kind, { list }, run, about) => {
  const last = run.steps.at(-1), on = last.at.flatMap(({ gone, sheet, row, lane, col }, id) => !gone && sheet === 1 && row === 1 ? [[col, run.blocks[id].marks[0], LANE[lane]]] : []).sort(([a], [b]) => a - b);
  assert.deepEqual(on.map(([col]) => col), on.map((_, i) => i + 1), about);
  assert.deepEqual(on.map(([, v]) => v), on.map((_, i) => on[0][1] + i), about);
  assert.deepEqual([on.length, [...new Set(on.map(([, , lane]) => lane))]], [run.answer, [run.right ? 'less' : 'equal']], about);
  assert.equal(standing(run, last, 1).length, run.answer, `nothing else is left there, ${about}`);
}));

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
  const got = runJava(programs, 'public class Case { public static String run(String input) { return String.valueOf(new Solution().longestConsecutive(java.util.Arrays.stream(input.split(",")).mapToInt(Integer::parseInt).toArray())); } }', cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list}`));
});

costTests(site, {
  inputs: { scattered: ({ n }, pick) => Array.from({ length: n }, () => pick(1, 50 * n)).join(), ...LISTS }, slow: { every: 'sorted' },
  java: { answer: `${READ_LIST} static void answer(String line) { new Solution().longestConsecutive(list(line)); }` }
});
