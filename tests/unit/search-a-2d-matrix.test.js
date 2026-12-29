/* Search a 2D Matrix without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('search-a-2d-matrix', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(74), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 20], [[[1]], 1], [[[1]], 0], [[[1, 2, 3, 4, 5]], 5], [[[1], [2], [3], [4]], 3], [[[1, 2], [3, 4]], 5],
  ...Array.from({ length: 280 }, (_, i) => {
    let rows, cols, v = whole(-9, 0);
    do { rows = whole(1, 5); cols = whole(1, 5); } while (rows * cols > 16);
    const list = Array.from({ length: rows }, () => Array.from({ length: cols }, () => v += whole(1, 3))), all = list.flat();
    return [list, i % 4 ? all[whole(0, all.length - 1)] : whole(-9, v + 2)];
  })].map(([list, target]) => ({ list, target }));

pageTests(site, {
  inputs, want: ({ list, target }) => list.flat().includes(target), solutions: ['long', 'rows'], mistakes: { mixed: 80, last: 50 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      int[][] matrix = Arrays.stream(part[1].split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
      return String.valueOf(new Solution().searchMatrix(matrix, Integer.parseInt(part[0])));
    }`,
    line: ({ list, target }) => `${target} ${list.map(row => row.join()).join(';')}`
  }
});

test('as many rows as columns is where dividing by the rows does no harm', () => {
  for (const input of inputs) if (input.list.length === input.list[0].length) assert.ok(trace('mixed', input).right, JSON.stringify(input));
});

test('the matrix and the long row have the same numbers in the same colours', () => {
  for (const kind of ['long', 'last']) for (const input of inputs) {
    const run = trace(kind, input), n = input.list.flat().length, about = `${kind} on ${JSON.stringify(input)}`;
    rangeShown(run, site, { n, first: n }, about);
    for (const step of run.steps) {
      assert.deepEqual([standing(run, step, 0), standing(run, step, 1)], [input.list.flat(), input.list.flat()], about);
      assert.deepEqual(step.at.slice(0, n).map(({ lane }) => LANE[lane]), step.at.slice(n).map(({ lane }) => LANE[lane]), `step ${step.i}, ${about}`);
    }
  }
});

test('with the row known, only that row is searched', () => {
  for (const input of inputs) {
    const run = trace('rows', input), about = JSON.stringify(input), rows = input.list.length, cols = input.list[0].length;
    assert.ok(run.rounds <= Math.ceil(Math.log2(rows)) + Math.floor(Math.log2(cols)) + 1, about);
    assert.ok(input.list.some(row => `${row}` === `${standing(run, run.steps.at(-1), 1)}`), about);
  }
});
