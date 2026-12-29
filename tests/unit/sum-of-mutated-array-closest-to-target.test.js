/* Sum of Mutated Array Closest to Target without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('sum-of-mutated-array-closest-to-target', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, layout } = site;
const random = rng(1300), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), sum = (list, value = Infinity) => list.reduce((total, num) => total + Math.min(num, value), 0);
const inputs = [[[4, 9, 3], 10], [[2, 3, 5], 10], [[60864, 25176, 27249, 21296, 20204], 56803], [[1], 1], [[5], 1], [[5], 9], [[3, 3, 3], 4], [[1, 1, 1], 2], [[6, 1, 8, 4, 7], 22], [[2, 2, 9], 9],
  ...Array.from({ length: 260 }, (_, i) => { const list = Array.from({ length: 1 + i % 10 }, () => whole(1, 3 + i % 25)); return [list, whole(1, Math.ceil(sum(list) * 1.15))]; })].map(([list, target]) => ({ list, target }));
const best = ({ list, target }) => { let found = 0; for (let v = 1; v <= Math.max(...list); v++) if (Math.abs(sum(list, v) - target) < Math.abs(sum(list, found) - target)) found = v; return found; };

pageTests(site, {
  inputs: inputs.filter(({ list }) => Math.max(...list) < 100), want: best, solutions: ['search', 'sort'], mistakes: { next: 40, even: 80 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      return String.valueOf(new Solution().findBestValue(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
    }`,
    line: ({ list, target }) => `${target} ${list}`
  }
});

test('the third example of LeetCode, with large numbers', () => {
  for (const kind of ['search', 'sort']) assert.equal(trace(kind, inputs[2]).answer, 11361);
});

test('every number stands there as it is cut, as tall as it is large, and the sum is that of the scene', () => {
  for (const kind of ['search', 'sort', 'next', 'even']) for (const input of inputs) {
    const run = trace(kind, input), n = input.list.length, about = `${kind} on ${JSON.stringify(input)}`;
    for (const step of run.steps) {
      const now = standing(run, step, 0), places = step.at.slice(0, n).map((_, id) => layout.place(run, step, id)), tall = places.map(({ h }, id) => h ?? run.blocks[id].h);
      now.sort((a, b) => a - b).forEach((v, i) => i && assert.ok(v >= now[i - 1]));
      places.forEach(({ marks: [v] }, i) => places.forEach(({ marks: [x] }, j) => assert.equal(Math.sign(v - x), Math.sign(+(tall[i] - tall[j]).toFixed(9)), `step ${step.i}, ${about}`)));
      if (step.lines[0] === 'mid') assert.match(step.say, RegExp(`the sum is <b class="greater">${now.reduce((a, b) => a + b)}</b>`), about);
    }
  }
});

test('forgetting the next value is wrong exactly when that comes closer', () => {
  for (const input of inputs) {
    const { answer, right } = trace('next', input), off = v => Math.abs(sum(input.list, v) - input.target), top = Math.max(...input.list);
    assert.equal(right, answer === top || off(answer + 1) >= off(answer), JSON.stringify(input));
  }
});
