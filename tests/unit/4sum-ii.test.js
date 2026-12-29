/* 4Sum II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('4sum-ii', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, layout } = site;
const random = rng(454), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1, 2], [-2, -1], [-1, 2], [0, 2]], [[0], [0], [0], [0]], [[-1, 0], [1, 2], [-1, 2], [0, 1]], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], [[1], [1], [1], [1]],
  ...Array.from({ length: 240 }, (_, i) => { const far = 1 + i % 5; return Array.from({ length: 4 }, () => Array.from({ length: 1 + i % 3 }, () => whole(-far, far))); })].map(list => ({ list }));
const ways = ({ list: [a, b, c, d] }) => a.flatMap(w => b.flatMap(x => c.flatMap(y => d.filter(z => w + x + y + z === 0)))).length;
// what a sheet shows in a step: the texts of the blocks in a row, from left to right
const row = (run, step, sheet, row) => step.at.map((place, id) => ({ ...place, mark: Number(layout.place(run, step, id).marks[0]) })).filter(place => !place.gone && place.sheet === sheet && place.row === row).sort((a, b) => a.col - b.col).map(({ mark }) => mark);

pageTests(site, {
  inputs, want: ways, solutions: ['pairs', 'ends'], mistakes: { once: 80, sign: 90 }, counts: ['looks'],
  java: {
    answer: 'static String answer(String line) { int[][] n = Arrays.stream(line.split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new); return String.valueOf(new Solution().fourSumCount(n[0], n[1], n[2], n[3])); }',
    line: ({ list }) => list.join(';')
  }
});

test('the map has every sum of the first two rows with its count, and the sorted sums are all there', () => {
  for (const { list } of inputs) {
    const sums = (a, b) => a.flatMap(x => b.map(y => x + y)), first = sums(list[0], list[1]), about = JSON.stringify(list);
    const pairs = trace('pairs', { list }), full = pairs.steps[first.length], keys = row(pairs, full, 1, 0), counts = row(pairs, full, 1, 1);
    assert.deepEqual(keys.map((key, i) => [key, counts[i]]), [...new Set(first)].map(sum => [sum, first.filter(v => v === sum).length]), about);
    const ends = trace('ends', { list });
    [first, sums(list[2], list[3])].forEach((all, k) => assert.deepEqual(row(ends, ends.steps[2], 1, k), all.sort((a, b) => a - b), about));
  }
});
