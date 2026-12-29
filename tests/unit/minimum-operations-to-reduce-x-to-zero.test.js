/* Minimum Operations to Reduce X to Zero without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('minimum-operations-to-reduce-x-to-zero', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(1658), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), sum = list => list.reduce((a, b) => a + b, 0);
const inputs = [[[1, 1, 4, 2, 3], 5], [[5, 6, 7, 8, 9], 4], [[3, 2, 20, 1, 1, 3], 10], [[3], 3], [[3], 5], [[3, 2], 5], [[1, 1, 1, 1], 9], [[9, 1, 9], 1],
  ...Array.from({ length: 260 }, (_, i) => { const list = Array.from({ length: 1 + i % 12 }, () => whole(1, 2 + i % 9)), left = whole(0, list.length), right = whole(0, list.length - left); return [list, Math.max(1, i % 5 ? sum([...list.slice(0, left), ...list.slice(list.length - right)]) : whole(1, 40))]; })].map(([list, x]) => ({ list, x }));
const fewest = ({ list, x }) => { let best = Infinity; for (let l = 0; l <= list.length; l++) for (let r = 0; l + r <= list.length; r++) if (sum(list.slice(0, l)) + sum(list.slice(list.length - r)) === x) best = Math.min(best, l + r); return best === Infinity ? -1 : best; };

pageTests(site, {
  inputs, want: fewest, solutions: ['middle', 'ends'], mistakes: { greedy: 60, empty: 15 }, counts: ['moves'],
  java: {
    answer: 'static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().minOperations(Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1]))); }',
    line: ({ list, x }) => `${list.join()} ${x}`
  }
});

test('an empty middle is only taken for no answer if everything has to go', () => {
  for (const { list, x } of inputs) assert.equal(trace('empty', { list, x }).right, sum(list) !== x, `${list}, ${x}`);
});

test('the sum is that of the numbers in the window, or of those that are taken', () => {
  for (const { list, x } of inputs) for (const kind of ['middle', 'ends', 'empty']) {
    const run = trace(kind, { list, x });
    for (const step of run.steps.slice(kind === 'ends' ? 1 : 2, -1)) if (!step.bad && !/from both sides/.test(step.say)) {        // a number that is taken from both sides counts twice for a moment
      const blue = step.at.slice(0, list.length).flatMap(({ lane }, i) => ['less', 'greater'].includes(LANE[lane]) ? i : []), about = `step ${step.i}, ${kind} on ${list}, ${x}`;
      assert.equal(+standing(run, step, 1)[0], sum(blue.map(i => list[i])), about);
    }
  }
});

test('in the end the numbers that go are blue, and they make x', () => {
  for (const { list, x } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const blue = trace(kind, { list, x }).steps.at(-1).at.slice(0, list.length).flatMap(({ lane }, i) => LANE[lane] === 'less' ? list[i] : []), want = fewest({ list, x });
    assert.equal(blue.length, Math.max(0, want), `${kind} on ${list}, ${x}`);
    if (want >= 0) assert.equal(sum(blue), x);
  }
});
