/* Missing Element in Sorted Array without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('missing-element-in-sorted-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(1060), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const missing = ({ list, k }) => { let v = list[0]; for (let left = k; left; ) if (!list.includes(++v)) left--; return v; };
const inputs = [[[4, 7, 9, 10], 1], [[4, 7, 9, 10], 3], [[1, 2, 4], 3], [[5], 1], [[5], 9], [[1, 2, 3], 1], [[4, 5, 7, 9, 10, 13, 14], 4], [[999], 2],
  ...Array.from({ length: 300 }, (_, i) => { let v = i % 3 ? whole(1, 9) : 1; const n = 1 + i % 12; return [Array.from({ length: n }, (_, j) => v += j ? 1 + (whole(0, 1) && whole(0, 3)) : 0), whole(1, 9)]; })].map(([list, k]) => ({ list, k })).filter(input => Math.max(input.list.at(-1), missing(input)) - input.list[0] <= 16);

pageTests(site, {
  inputs, want: missing, solutions: ['search', 'walk'], mistakes: { one: 80, late: 50 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      return String.valueOf(new Solution().missingElement(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
    }`,
    line: ({ list, k }) => `${k} ${list}`
  }
});

test('on the line, the tinted places are the numbers that are missing before the one in the middle', () => {
  for (const input of inputs) {
    const { steps } = trace('search', input), about = JSON.stringify(input);
    for (const step of steps.filter(({ lines }) => lines[0] === 'missing')) {
      const tinted = (step.trays[0] || []).reduce((sum, [, from, to]) => sum + to - from, 0);
      assert.equal(tinted, step.found, `step ${step.i}, ${about}`);
      assert.equal(step.vars.missing, `missing = ${tinted}`, about);
    }
  }
});

test('the list and the line have the same colours, and in the end the answer stands in a gap', () => {
  for (const kind of ['search', 'walk', 'one', 'late']) for (const input of inputs) {
    const run = trace(kind, input), n = input.list.length, about = `${kind} on ${JSON.stringify(input)}`, last = run.steps.at(-1);
    if (kind !== 'walk') {
      rangeShown({ steps: run.steps.map(step => ({ ...step, left: step.vars.range ? step.vars.range.match(/\d+/g).reduce((low, high) => Math.max(0, high - low + 1)) : 0 })).filter(({ lines }) => lines[0] === 'mid') }, site, { n, first: n }, about);
      for (const step of run.steps.slice(0, -1)) assert.deepEqual(step.at.slice(0, n).map(({ lane }) => LANE[lane]), step.at.slice(n, n * 2).map(({ lane }) => LANE[lane]), `step ${step.i}, ${about}`);
    }
    assert.deepEqual(standing(run, last, 0), [...input.list, missing(input)].sort((a, b) => a - b), about);
  }
});
