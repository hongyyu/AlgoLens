/* 3Sum Closest without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('3sum-closest', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(16), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[-1, 2, 1, -4], 1], [[0, 0, 0], 1], [[6, 4, 0, 8, -3], 15], [[1, 1, 1, 0], -100], [[4, 0, 5, -5, 3, 3, 0, -4], -2], ...Array.from({ length: 240 }, (_, i) => [Array.from({ length: 3 + i % 6 }, () => whole(-9, 5 + i % 20)), whole(-15, 30)])].map(([list, target]) => ({ list, target }));
const sums = list => list.flatMap((a, i) => list.flatMap((b, j) => list.flatMap((c, k) => i < j && j < k ? [a + b + c] : [])));
const least = ({ list, target }) => Math.min(...sums(list).map(sum => Math.abs(sum - target)));

pageTests(site, {
  inputs, accepts: (input, answer) => sums(input.list).includes(answer) && Math.abs(answer - input.target) === least(input), solutions: ['ends', 'each'], mistakes: { size: 80, mixed: 50 }, counts: ['looks'],
  java: {
    answer: 'static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().threeSumClosest(Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1]))); }',
    line: ({ list, target }) => `${list.join()} ${target}`
  }
});

test('the best sum so far only gets closer, and in the end its three numbers are blue', () => {
  for (const { list, target } of inputs) for (const kind of ['ends', 'each']) {
    const run = trace(kind, { list, target }), about = `${kind} on ${list}, ${target}`;
    let before = Infinity;
    for (const { best } of run.steps) if (best !== null) { assert.ok(Math.abs(best - target) <= before, about); before = Math.abs(best - target); }
    const blue = run.steps.at(-1).at.slice(0, list.length).flatMap(({ lane }, i) => LANE[lane] === 'less' ? list[i] : []);
    assert.equal(blue.length, 3, about);
    assert.equal(blue.reduce((a, b) => a + b), run.answer, about);
  }
});
