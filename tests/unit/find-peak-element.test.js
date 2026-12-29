/* Find Peak Element without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('find-peak-element', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(162), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const some = (n, top) => { const list = []; while (list.length < n) { const v = whole(-3, top); if (v !== list.at(-1)) list.push(v); } return list; };
const inputs = [[1, 2, 3, 1], [1, 2, 1, 3, 5, 6, 4], [5], [1, 2], [2, 1], [1, 2, 3], [3, 2, 1], [4, 6, 3, 1, 2, 5, 7, 9], [9, 7, 5, 3, 2, 1], ...Array.from({ length: 240 }, (_, i) => some(1 + i % 14, 1 + i % 17))].map(list => ({ list }));
const peak = (list, i) => i >= 0 && i < list.length && [i - 1, i + 1].every(j => j < 0 || j >= list.length || list[j] < list[i]);

pageTests(site, {
  inputs, accepts: ({ list }, i) => peak(list, i), solutions: ['uphill', 'each'], mistakes: { ends: 60, down: 200 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) { return String.valueOf(new Solution().findPeakElement(Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray())); }`,
    line: ({ list }) => list.join()
  }
});

test('without a check of the ends, it is an error exactly when the middle comes to an end of the list', () => {
  for (const { list } of inputs) {
    const { broken, steps } = trace('ends', { list }), middles = steps.flatMap(step => step.vars.mid ? +step.vars.mid.match(/\d+/)[0] : []);
    assert.equal(broken, middles.some(mid => mid === 0 || mid === list.length - 1), `[${list}]`);
  }
});

test('going downhill ends in a valley, unless there is just one number', () => {
  for (const { list } of inputs) {
    const { answer, right } = trace('down', { list });
    assert.equal(right, list.length === 1, `[${list}]`);
    assert.ok([answer - 1, answer + 1].every(i => i < 0 || i >= list.length || list[i] > list[answer]), `[${list}]`);
  }
});

test('there is always a peak in what is still possible, and that is blue', () => {
  for (const kind of ['uphill', 'each', 'ends', 'down']) for (const { list } of inputs) {
    const run = trace(kind, { list }), about = `${kind} on [${list}]`, late = run.steps.filter(step => step.depth === 2);
    if (kind === 'uphill') for (const { vars } of run.steps) if (vars.range) { const [low, high] = vars.range.match(/\d+/g).map(Number); assert.ok(list.some((_, i) => i >= low && i <= high && peak(list, i)), about); }
    if (kind !== 'each') rangeShown({ steps: late }, site, { n: list.length }, about);
  }
});
