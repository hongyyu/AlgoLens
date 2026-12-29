/* Search a 2D Matrix II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('search-a-2d-matrix-ii', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(240), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), up = (a, b) => a - b;
function some(rows, cols, top) {
  const wide = Array.from({ length: rows }, () => Array.from({ length: cols }, () => whole(-2, top)).sort(up)), columns = wide[0].map((_, c) => wide.map(row => row[c]).sort(up));
  return wide.map((row, r) => row.map((_, c) => columns[c][r]));
}
const LEET = [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]];
const inputs = [[LEET, 5], [LEET, 20], [LEET, 16], [[[1]], 1], [[[1]], 2], [[[1, 2, 3]], 3], [[[1], [2], [3]], 3], [[[1, 1], [1, 1]], 1], [[[1, 4], [2, 5]], 2],
  ...Array.from({ length: 260 }, (_, i) => { const list = some(whole(1, 5), whole(1, 5), 6 + i % 30), all = list.flat(); return [list, i % 4 ? all[whole(0, all.length - 1)] : whole(-3, 30)]; })].map(([list, target]) => ({ list, target }));

pageTests(site, {
  inputs, want: ({ list, target }) => list.flat().includes(target), solutions: ['corner', 'each'], mistakes: { first: 70, flat: 40 }, counts: ['looks'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      int[][] matrix = Arrays.stream(part[1].split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
      return String.valueOf(new Solution().searchMatrix(matrix, Integer.parseInt(part[0])));
    }`,
    line: ({ list, target }) => `${target} ${list.map(row => row.join()).join(';')}`
  }
});

test('from the corner, every look rules out a row or a column, and never the target', () => {
  for (const input of inputs) {
    const { steps, looks } = trace('corner', input), rows = input.list.length, cols = input.list[0].length, about = JSON.stringify(input);
    assert.ok(looks < rows + cols, about);
    for (const step of steps.slice(0, -1)) {
      const blue = input.list.flat().filter((v, i) => LANE[step.at[i].lane] !== 'done');
      assert.equal(blue.includes(input.target), input.list.flat().includes(input.target), `step ${step.i}, ${about}`);
    }
  }
});

test('every number that was looked at stands in front, and a mistake is marked where it loses the last target', () => {
  for (const kind of ['corner', 'each', 'first', 'flat']) for (const input of inputs) {
    const run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`, n = input.list.flat().length;
    assert.equal(standing(run, run.steps.at(-1), 1).length, run.looks, about);
    const [marked] = run.steps.filter(step => step.bad);
    if (!marked) continue;
    assert.equal(run.steps.filter(step => step.bad).length, 2, about);
    const possible = step => input.list.flat().filter((_, i) => { const [r, c] = [Math.floor(i / input.list[0].length), i % input.list[0].length]; return (step.trays[0] || []).some(([, from, to, row]) => row === r && c >= from && c < to); });
    assert.ok(possible(run.steps[marked.i - 1]).includes(input.target) && !possible(marked).includes(input.target), about);
    assert.equal(marked.at.slice(0, n).filter(({ lane }) => LANE[lane] === 'equal').length, 1, about);
  }
});
