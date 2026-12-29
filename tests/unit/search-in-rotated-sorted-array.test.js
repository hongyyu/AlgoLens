/* Search in Rotated Sorted Array without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('search-in-rotated-sorted-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(33), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[4, 5, 6, 7, 0, 1, 2], 0], [[4, 5, 6, 7, 0, 1, 2], 3], [[1], 0], [[1], 1], [[3, 1], 1], [[3, 1], 3], [[1, 3], 3], [[5, 1, 3], 5], [[5, 1, 3], 2], [[10, 12, 13, 0, 1, 3, 5, 6, 8], 0],
  ...Array.from({ length: 260 }, (_, i) => { let v = whole(-9, 0); const n = 1 + i % 14, list = Array.from({ length: n }, () => v += whole(1, 3)), k = whole(0, n - 1), turned = [...list.slice(k), ...list.slice(0, k)]; return [turned, i % 5 ? turned[whole(0, n - 1)] : whole(-9, v + 1)]; })].map(([list, target]) => ({ list, target }));

pageTests(site, {
  inputs, want: ({ list, target }) => list.indexOf(target), solutions: ['once', 'start'], mistakes: { plain: 60, less: 8 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      return String.valueOf(new Solution().search(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
    }`,
    line: ({ list, target }) => `${target} ${list}`
  }
});

test('one search halves the list, and finding the start first takes about twice as long', () => {
  for (const input of inputs) {
    const most = Math.floor(Math.log2(input.list.length)) + 1;
    assert.ok(trace('once', input).rounds <= most, JSON.stringify(input));
    assert.ok(trace('start', input).rounds <= most * 2, JSON.stringify(input));
  }
});

test('a mistake is marked in the round that leaves the target behind', () => {
  for (const kind of ['plain', 'less']) for (const input of inputs) {
    const { steps, right } = trace(kind, input), marked = steps.filter(step => step.bad), at = input.list.indexOf(input.target);
    if (right) continue;
    assert.equal(marked.length, 2, JSON.stringify(input));
    const [low, high] = marked[0].vars.range.match(/-?\d+/g).map(Number), before = steps[marked[0].i - 1].vars.range.match(/-?\d+/g).map(Number);
    assert.ok(before[0] <= at && at <= before[1] && (at < low || at > high), JSON.stringify(input));
  }
});

test('the half that is sorted stays blue, and with the start known the list stands in order', () => {
  for (const input of inputs) for (const kind of ['once', 'start', 'plain', 'less']) {
    const run = trace(kind, input), { list } = input, n = list.length, about = `${kind} on ${JSON.stringify(input)}`, halves = run.steps.filter(step => step.lines[0] === 'left');
    for (const { at } of halves) {
      const blue = list.filter((_, i) => LANE[at[i].lane] === 'less');
      if (kind === 'once') assert.deepEqual(blue, [...blue].sort((a, b) => a - b), about);
      assert.equal(at.slice(0, n).filter(({ lane }) => LANE[lane] === 'greater').length, 1, about);
    }
    rangeShown({ steps: run.steps.filter(step => !halves.includes(step) && step.vars.range && (kind !== 'start' || step.depth === 2)) }, site, { n }, about);          // when it looks for the start, the last number is amber too
    if (kind !== 'start') continue;
    const last = run.steps.at(-1);
    assert.deepEqual(standing(run, last, 1), [...list].sort((a, b) => a - b), about);
    rangeShown({ steps: run.steps.filter(step => step.vars.again) }, site, { n, range: ['again'], mid: ['mid2'], first: n + 1 }, about);
  }
});
