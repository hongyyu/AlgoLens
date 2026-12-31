/* Intersection of Two Arrays II without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('intersection-of-two-arrays-ii', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(350), some = (n, most) => Array.from({ length: n }, () => Math.floor(random() * most) - 2);
const inputs = [[[1, 2, 2, 1], [2, 2]], [[4, 9, 5], [9, 4, 9, 8, 4]], [[4, 9, 5, 4, 2], [9, 4, 9, 8, 4, 2]], [[1], [1]], [[1], [2]], [[3, 3, 3], [3]], [[3], [3, 3, 3]], [[-2, 0], [0, -2]], [Array(10).fill(7), Array(10).fill(7)],
  ...Array.from({ length: 160 }, (_, i) => [some(1 + i % 10, 3 + i % 14), some(1 + i * 7 % 10, 3 + i % 14)])].map(([list, other]) => ({ list, other }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list} and ${input.other}`); };
const often = (list, x) => list.filter(y => y === x).length, inOrder = list => [...list].sort((a, b) => a - b), numbers = ({ list, other }) => [...new Set([...list, ...other])];
// how often a number should be in the result
const both = ({ list, other }, x) => Math.min(often(list, x), often(other, x));

test('both solutions take every number as often as it is in both arrays', () => {
  for (const kind of ['map', 'sorted']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list} and ${input.other}`;
    for (const x of numbers(input)) assert.equal(often(answer, x), both(input, x), `${x}, ${about}`);
    assert.deepEqual([right, steps.some(step => step.bad)], [true, false], about);
    assert.deepEqual(inOrder(answer), kind === 'sorted' ? answer : inOrder(answer), about);
  }
});

test('a set takes every number once, and with a count that stays nums2 decides how often', () => {
  for (const kind of ['set', 'keep']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list} and ${input.other}`;
    for (const x of numbers(input)) assert.equal(often(answer, x), !both(input, x) ? 0 : kind === 'set' ? 1 : often(input.other, x), `${x}, ${about}`);
    const fine = numbers(input).every(x => often(answer, x) === both(input, x));
    assert.deepEqual([right, !!steps.at(-1).bad, steps.some(step => step.bad)], [fine, !fine, !fine], about);
  }
});

test('the counts are what nums1 has left', () => {
  for (const { list, other } of inputs) {
    const run = trace('map', { list, other });
    for (const step of run.steps.slice(1, -1)) {
      const counted = list.slice(0, step.seen), asked = other.slice(0, Math.max(0, step.seen - list.length)), keys = [...new Set(counted)];
      assert.deepEqual(standing(run, step, 0), [...keys, ...keys.map(x => Math.max(0, often(counted, x) - often(asked, x)))], `step ${step.i} on ${list} and ${other}`);
    }
  }
});

test('the result stands on the last sheet, in the order it was found', () => every((kind, input, run, about) => {
  assert.deepEqual(standing(run, run.steps.at(-1), run.board.sheets.length - 1), run.answer, about);
  assert.ok(run.steps.every(step => step.seen <= input.list.length + input.other.length), about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `public class Case {
    static int[] list(String text) { return java.util.Arrays.stream(text.split(",")).mapToInt(Integer::parseInt).toArray(); }
    public static String run(String input) { String[] part = input.split(" "); return java.util.Arrays.toString(new Solution().intersect(list(part[0]), list(part[1]))); }
  }`, cases.map(([kind, { list, other }]) => [kind, `${list} ${other}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${input.list} and ${input.other}`));
});

const two = value => ({ m, n }, pick) => [m, n].map((length, i) => Array.from({ length }, () => value(pick, m + n, i)).join()).join(';');
costTests(site, {
  inputs: { mixed: two((pick, all) => pick(1, all)), same: two(() => 7), 'nothing shared': two((pick, all, i) => 2 * pick(1, 9999) + i) }, sizes: [[64, 48], [100, 256], [1024, 900], [1024, 400]].map(([m, n]) => ({ m, n })),
  java: { answer: `${READ_LIST} static void answer(String line) { String[] part = line.split(";"); new Solution().intersect(list(part[0]), list(part[1])); }` }
});
