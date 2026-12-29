/* Container With Most Water without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('container-with-most-water', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, layout } = site;
const random = rng(11), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[1, 8, 6, 2, 5, 4, 8, 3, 7], [1, 1], [0, 0], [0, 5, 0], [5, 5, 5], [1, 2, 4, 3], [4, 3, 2, 1, 4], ...Array.from({ length: 240 }, (_, i) => Array.from({ length: 2 + i % 9 }, () => whole(0, 1 + i % 30)))].map(list => ({ list }));
const holds = (list, i, j) => (j - i) * Math.min(list[i], list[j]), most = ({ list }) => Math.max(...list.flatMap((_, i) => list.flatMap((_, j) => i < j ? [holds(list, i, j)] : [])));

pageTests(site, {
  inputs, want: most, solutions: ['ends', 'each'], mistakes: { higher: 90, wide: 220 }, counts: ['looks'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().maxArea(Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray())); }', line: ({ list }) => list.join() }
});

test('the water stands between the middles of its two lines, as high as the lower one, and says how much it is', () => {
  for (const { list } of inputs) for (const kind of ['ends', 'each']) {
    const run = trace(kind, { list }), n = list.length;
    for (const step of run.steps) {
      const about = `step ${step.i}, ${kind} on ${list}`, [left, right] = ['left', 'right'].map(name => step.tags.find(tag => tag.name === name)?.cell[1]), water = step.at[n], { x, h, marks } = layout.place(run, step, n);
      if (left === undefined) { assert.ok(water.gone, about); continue; }
      const [a, b] = [left, right].map(i => layout.place(run, step, i).x);
      assert.ok(Math.abs(x - (a + b) / 2) < 1e-9 && water.w < b - a && water.w > b - a - .1, about);
      assert.equal(h, Math.min(run.blocks[left].h, run.blocks[right].h), about);
      assert.deepEqual(marks, [holds(list, left, right)], about);
    }
  }
});

test('from both ends, no pair that is left out holds more than what was found before', () => {
  for (const { list } of inputs) {
    const seen = trace('ends', { list }).steps.flatMap(({ tags }) => tags.length ? [tags.map(tag => tag.cell[1]).sort((a, b) => a - b)] : []);
    assert.equal(seen.length, list.length - 1, `${list}`);
    assert.equal(Math.max(...seen.map(([i, j]) => holds(list, i, j))), most({ list }), `${list}`);
  }
});
