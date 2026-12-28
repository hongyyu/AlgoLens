/* Ugly Number II without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('ugly-number-ii', 'trace, listing, KINDS, layout, LANE'), { trace, listing, KINDS } = site;
const kinds = Object.keys(KINDS), UGLY = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16], inputs = UGLY.map((_, i) => ({ n: i + 1 }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} with n = ${input.n}`); };

test('both solutions find the nth ugly number', () => {
  for (const kind of ['heap', 'three']) for (const { n } of inputs) {
    const { answer, right, steps } = trace(kind, { n });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [UGLY[n - 1], true, false], `${kind} with n = ${n}`);
  }
});

test('a number that is counted twice makes everything after it wrong', () => {
  for (const kind of ['twice', 'one']) for (const { n } of inputs) {
    const { answer, right, steps } = trace(kind, { n }), about = `${kind} with n = ${n}`;
    assert.deepEqual([right, !!steps.at(-1).bad], [answer === UGLY[n - 1], !right], about);
    assert.equal(right, n < 7, `6 is the first number that comes twice, ${about}`);
    if (!right) { assert.ok(steps.slice(0, -1).some(step => step.bad), about); assert.match(steps.at(-1).say, />6<\/b>/, about); }
  }
});

test('the ugly numbers stand on their sheet in the order in which they are found', () => every((kind, { n }, run, about) => {
  const heaped = kind === 'heap' || kind === 'twice', sheet = heaped ? 1 : 0;
  for (const step of run.steps.slice(0, -1)) {
    const row = standing(run, step, sheet);
    assert.equal(row.length, step.found, `step ${step.i}, ${about}`);
    assert.deepEqual(row, [...row].sort((a, b) => a - b), `step ${step.i}, ${about}`);
    if (kind === 'heap' || kind === 'three') assert.deepEqual(row, UGLY.slice(0, row.length), `step ${step.i}, ${about}`);
  }
  assert.ok(standing(run, run.steps.at(-1), 0).includes(run.answer), about);
}));

test('the heap has every number once if there is a set, and as many as the tab says at most', () => {
  for (const kind of ['heap', 'twice']) for (const { n } of inputs) {
    const run = trace(kind, { n }), sizes = run.steps.map(step => standing(run, step, 0).length), about = `${kind} with n = ${n}`;
    assert.equal(Math.max(...sizes), run.most, about);
    run.steps.forEach((step, i) => assert.equal(step.kept, sizes[i], `step ${i}, ${about}`));
    if (kind === 'heap') for (const step of run.steps) { const heap = standing(run, step, 0); assert.equal(new Set(heap).size, heap.length, `step ${step.i}, ${about}`); }
  }
  assert.deepEqual(['heap', 'twice'].map(kind => trace(kind, { n: 10 }).most), [12, 19]);
});

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, most }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.most, quiet.steps.length], [answer, right, most, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, 'public class Case { public static String run(String input) { return String.valueOf(new Solution().nthUglyNumber(Integer.parseInt(input))); } }', cases.map(([kind, { n }]) => [kind, `${n}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} with n = ${input.n}`));
});
