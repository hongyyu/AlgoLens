/* Maximum Average Subarray II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('maximum-average-subarray-ii', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(644), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1, 12, -5, -6, 50, 3], 4], [[5], 1], [[-5], 1], [[3, 3, 3], 2], [[7, -5, 11, 4, 3, 9, 5], 3], [[-1, -2, -3], 3], [[999, -99, 999, -99], 2], [[0, 0, 0, 1], 2],
  ...Array.from({ length: 200 }, (_, i) => { const n = 1 + i % 8; return [Array.from({ length: n }, () => whole(-10, [5, 20, 60][i % 3])), whole(1, n)]; })].map(([list, k]) => ({ list, k }));
const averages = ({ list }, least, most = list.length) => list.flatMap((_, from) => list.slice(from).flatMap((_, i) => i + 1 >= least && i < most ? [list.slice(from, from + i + 1).reduce((a, b) => a + b) / (i + 1)] : []));

pageTests(site, {
  // LeetCode takes an answer that is less than 0.00001 away
  inputs, accepts: (input, answer) => Math.abs(answer - Math.max(...averages(input, input.k))) <= 1.1e-5, solutions: ['search', 'each'], mistakes: { fixed: 12, short: 60 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      return String.valueOf(new Solution().findMaxAverage(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
    }`,
    line: ({ list, k }) => `${k} ${list}`
  }
});

test('with only k numbers, it finds the best average that these can have', () => {
  for (const input of inputs) assert.equal(trace('fixed', input).answer, Math.max(...averages(input, input.k, input.k)), JSON.stringify(input));
});

test('the numbers that are named reach mid, and what is left of every number stands in front of it', () => {
  for (const input of inputs) {
    const run = trace('search', input), about = JSON.stringify(input), n = input.list.length;
    for (const step of run.steps) {
      if (!step.vars.mid) continue;
      const mid = +step.vars.mid.match(/-?[\d.]+(e-?\d+)?$/)[0], left = standing(run, step, 1).map(Number);
      left.forEach((v, i) => assert.ok(Math.abs(input.list[i] - mid - v) < .0051, `step ${step.i}, ${about}`));
      if (step.lines[0] !== 'low') continue;
      const blue = input.list.filter((_, i) => LANE[step.at[i].lane] === 'less');
      assert.ok(blue.length >= input.k && blue.reduce((a, b) => a + b) / blue.length >= mid - 1e-5, `step ${step.i}, ${about}`);
      const from = step.at.slice(0, n).findIndex(({ lane }) => LANE[lane] === 'less');
      assert.deepEqual(blue, input.list.slice(from, from + blue.length), about);
    }
  }
});
