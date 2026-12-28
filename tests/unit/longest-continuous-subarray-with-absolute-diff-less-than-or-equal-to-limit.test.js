/* Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit without its page: both solutions, both mistakes, and the Java
   shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(1438), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[8, 2, 4, 7], 4], [[10, 1, 2, 4, 7, 2], 5], [[4, 2, 2, 2, 4, 4, 2, 2], 0], [[2, 4, 1, 9, 5, 4, 3, 7], 4], [[5], 0], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 20], [[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 3],
  ...Array.from({ length: 240 }, (_, i) => [Array.from({ length: 1 + i % 12 }, () => whole(i % 4 ? 1 : -9, 4 + i % 23)), whole(0, 3 + i % 11)])].map(([list, limit]) => ({ list, limit }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list} with ${input.limit}`); };
const apart = list => Math.max(...list) - Math.min(...list), best = ({ list, limit }) => { let most = 0; list.forEach((_, l) => list.slice(l).forEach((_, k) => { if (apart(list.slice(l, l + k + 1)) <= limit) most = Math.max(most, k + 1); })); return most; };

test('both solutions find the longest window', () => {
  for (const kind of ['heaps', 'deques']) for (const input of inputs) {
    const { answer, right, steps, found } = trace(kind, input), about = `${kind} on ${input.list} with ${input.limit}`;
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [best(input), true, false], about);
    assert.ok(found[1] - found[0] === answer && apart(input.list.slice(...found)) <= input.limit, about);
  }
});

test('comparing neighbours finds too much, and old numbers on top too little', () => {
  const seen = { next: 0, stay: 0 };
  for (const kind of ['next', 'stay']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), want = best(input), about = `${kind} on ${input.list} with ${input.limit}`;
    assert.deepEqual([right, !!steps.at(-1).bad], [answer === want, answer !== want], about);
    assert.ok(kind === 'next' ? answer >= want : answer <= want, about);
    if (!right) { seen[kind]++; assert.ok(steps.slice(0, -1).some(step => step.bad), about); }
  }
  assert.ok(seen.next > 30 && seen.stay > 40, JSON.stringify(seen));
  assert.deepEqual(['next', 'stay'].map(kind => trace(kind, inputs[3]).answer), [5, 3], 'the numbers that the page opens with');
});

test('the largest number of the window is amber and the smallest blue, on top of the heaps or at the front of the rows', () => {
  for (const kind of ['heaps', 'deques']) for (const { list, limit } of inputs) {
    const run = trace(kind, { list, limit }), n = list.length;
    for (const step of run.steps.slice(1, -1)) {
      const left = +step.vars.start.match(/left = (\d+)/)[1], window = list.slice(left, step.seen), about = `step ${step.i}, ${kind} on ${list} with ${limit}`, value = id => run.blocks[id].marks[0];
      const of = lane => step.at.flatMap((place, id) => !place.gone && LANE[place.lane] === lane ? [[id, value(id)]] : []), high = of('greater'), low = of('less');
      assert.deepEqual(step.trays[0].map(tray => tray.slice(1, 3)), [[left, step.seen]], about);
      if (window.length > 1 && Math.max(...window) > Math.min(...window)) assert.ok(high.every(([, v]) => v === Math.max(...window)) && low.every(([, v]) => v === Math.min(...window)) && high.length === 2 && low.length === 2, about);
      assert.ok(high.concat(low).filter(([id]) => id < n).every(([id]) => id >= left && id < step.seen), about);
    }
  }
});

test('in the end the longest window is blue, or pink if it is not that', () => every((kind, { list }, run, about) => {
  const lanes = run.steps.at(-1).at.slice(0, list.length).map(({ lane }) => LANE[lane]);
  assert.deepEqual(lanes, list.map((_, i) => i >= run.found[0] && i < run.found[1] ? run.right ? 'less' : 'equal' : 'done'), about);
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
        public static String run(String input) {
            String[] part = input.split(" ");
            return String.valueOf(new Solution().longestSubarray(java.util.Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
        }
    }`, cases.map(([kind, { list, limit }]) => [kind, `${limit} ${list}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list} with ${input.limit}`));
});
