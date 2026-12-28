/* Merge Sorted Array without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('merge-sorted-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(88), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top) => Array.from({ length: n }, () => whole(-3, top)).sort((a, b) => a - b);
const inputs = [[[1, 2, 3], [2, 5, 6]], [[1], []], [[], [1]], [[2, 5, 7, 9], [1, 3, 8]], [[4, 5, 6], [1, 2, 3]], [[1, 2, 3], [4, 5, 6]], [[0, 0], [0]], [[2, 2, 2], [2, 2]], [[-1, 0, 0], [0, 1]],
  ...Array.from({ length: 220 }, (_, i) => { const size = 1 + i % 14, m = whole(0, size); return [some(m, 2 + i % 15), some(size - m, 2 + i % 15)]; })].map(([own, other]) => ({ list: [...own, ...other.map(() => 0)], other }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on [${input.list}] and [${input.other}]`); };
const merged = ({ list, other }) => [...list.slice(0, list.length - other.length), ...other].sort((a, b) => a - b);

test('both solutions merge the numbers in order, and only one of them needs a copy', () => {
  for (const kind of ['back', 'copy']) for (const input of inputs) {
    const { answer, right, steps, extra, m } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad), extra], [merged(input), true, false, kind === 'copy' ? m : 0], `${kind} on [${input.list}] and [${input.other}]`);
  }
});

test('the rest of nums2 is forgotten exactly when its first number is the smallest', () => {
  let wrong = 0;
  for (const input of inputs) {
    const { answer, right, steps, m, n } = trace('rest', input), left = input.other.filter(v => !m || v < input.list[0]).length, about = `[${input.list}] and [${input.other}]`;
    assert.deepEqual([right, steps.filter(step => step.bad).length], [answer.join() === merged(input).join(), right ? 0 : 2], about);
    if (n && left) { assert.deepEqual(answer.slice(left), merged(input).slice(left), about); if (m) wrong += !right; } else assert.ok(right, about);
  }
  assert.ok(wrong > 40, `${wrong}`);
});

test('from the front, a step is marked when it writes over a number that was not read yet', () => {
  let wrong = 0;
  for (const input of inputs) {
    const { answer, right, steps } = trace('front', input), about = `[${input.list}] and [${input.other}]`;
    assert.deepEqual([right, !!steps.at(-1).bad], [answer.join() === merged(input).join(), !right], about);
    if (!right) { wrong++; assert.ok(steps.slice(0, -1).some(step => step.bad), about); assert.doesNotMatch(steps.at(-1).say, />0 numbers/, about); }
  }
  assert.ok(wrong > 100);
  assert.deepEqual(trace('front', inputs[3]).answer, [1, 1, 1, 1, 1, 3, 8]);
});

test('nums1 always shows what the array has, and in the end every number that is wrong is pink', () => every((kind, input, run, about) => {
  for (const step of run.steps) {
    const nums = standing(run, step, 0);
    assert.equal(nums.length, input.list.length, `step ${step.i}, ${about}`);
    if (step.vars.root) assert.equal(`[${nums.join(', ')}]`, step.vars.root, `step ${step.i}, ${about}`);
    if (kind === 'back') assert.deepEqual(nums.slice(nums.length - step.done), merged(input).slice(nums.length - step.done), `step ${step.i}, ${about}`);
  }
  const last = run.steps.at(-1), lanes = last.at.filter(place => !place.gone && !place.sheet).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]), want = merged(input);
  assert.deepEqual(lanes, run.answer.map((v, i) => v === want[i] ? 'less' : 'equal'), about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, extra }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.extra, quiet.steps.length], [answer, right, extra, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `import java.util.*;
    public class Case {
        static int[] read(String text) { return text.isEmpty() ? new int[0] : Arrays.stream(text.split(",")).mapToInt(Integer::parseInt).toArray(); }
        public static String run(String input) {
            String[] part = input.split(";", -1);
            int[] nums1 = read(part[0]), nums2 = read(part[1]);
            new Solution().merge(nums1, nums1.length - nums2.length, nums2, nums2.length);
            return Arrays.toString(nums1);
        }
    }`, cases.map(([kind, { list, other }]) => [kind, `${list};${other}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on [${input.list}] and [${input.other}]`));
});
