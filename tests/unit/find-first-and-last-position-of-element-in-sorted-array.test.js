/* Find First and Last Position of Element in Sorted Array without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('find-first-and-last-position-of-element-in-sorted-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(34), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[5, 7, 7, 8, 8, 10], 8], [[5, 7, 7, 8, 8, 10], 6], [[], 0], [[1], 1], [[1], 2], [[2, 2], 2], [[2, 2], 3], [[1, 2], 2], [[-3, -3, -2], -3], [[1, 3, 4, 5, 5, 6, 6, 6, 6, 9], 6], [[4, 4, 4, 4, 4, 4, 4], 4],
  ...Array.from({ length: 220 }, (_, i) => { const list = Array.from({ length: i % 15 }, () => whole(-1, 1 + i % 9)).sort((a, b) => a - b); return [list, list.length && i % 4 ? list[whole(0, list.length - 1)] : whole(-2, 9)]; })].map(([list, target]) => ({ list, target }));

pageTests(site, {
  inputs, want: ({ list, target }) => [list.indexOf(target), list.lastIndexOf(target)], solutions: ['twice', 'keep'], mistakes: { far: 150, round: 90 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ", -1);
      int[] nums = part[1].isEmpty() ? new int[0] : Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray();
      return Arrays.toString(new Solution().searchRange(nums, Integer.parseInt(part[0])));
    }`,
    line: ({ list, target }) => `${target} ${list}`
  }
});

test('one place too far is wrong whenever the target is there', () => {
  for (const input of inputs) assert.equal(trace('far', input).right, !input.list.includes(input.target), JSON.stringify(input));
});

test('rounding down never ends if the first of two places is in the middle', () => {
  for (const input of inputs) {
    const { stuck, steps, rounds } = trace('round', input);
    if (stuck) { assert.match(steps.at(-1).say, /never ends/); assert.equal(steps.filter(step => step.bad).length, 2); }
    assert.ok(rounds <= 9);
  }
});

test('every search colours what is still possible, and compares the middle with the target in front of it', () => {
  for (const kind of ['twice', 'keep', 'far', 'round']) for (const input of inputs) {
    const run = trace(kind, input), n = input.list.length, about = `${kind} on ${JSON.stringify(input)}`;
    rangeShown(run, site, { n, range: ['range', 'again'], mid: ['mid', 'mid2'] }, about);
    for (const step of run.steps) {
      assert.deepEqual(standing(run, step, 0), input.list, about);
      const mid = step.vars.mid || step.vars.mid2;
      if (mid) assert.equal(step.at[n].col, +mid.match(/\d+/)[0], `step ${step.i}, ${about}`);
    }
    if (run.right && run.answer[0] >= 0) assert.equal(standing(run, run.steps.at(-1), 1)[0], input.target, about);
  }
});
