/* Pacific Atlantic Water Flow without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('pacific-atlantic-water-flow', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(417), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]], [[1]], [[1, 2, 3], [8, 9, 4], [7, 6, 5]], [[3, 3], [3, 3]], [[1, 2, 1, 2, 1]], [[4], [0], [4]]]
  .concat(Array.from({ length: 220 }, (_, i) => { const m = pick(1, 6), n = pick(1, 6), most = [3, 9, 99][i % 3]; return Array.from({ length: m }, () => Array.from({ length: n }, () => pick(0, most))); })).map(list => ({ list }));
// spreads two marks up the slopes until nothing changes any more
function both({ list }) {
  const [m, n] = [list.length, list[0].length], sets = [(r, c) => r === 0 || c === 0, (r, c) => r === m - 1 || c === n - 1].map(shore => list.map((row, r) => row.map((_, c) => shore(r, c))));
  for (let again = true; again;) {
    again = false;
    for (const set of sets) list.forEach((row, r) => row.forEach((v, c) => { if (!set[r][c] && [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(([y, x]) => set[y]?.[x] && list[y][x] <= v)) set[r][c] = again = true; }));
  }
  return list.flatMap((row, r) => row.flatMap((_, c) => sets.every(set => set[r][c]) ? [[r, c]] : []));
}

pageTests(site, {
  inputs, want: both, solutions: ['oceans', 'each'], mistakes: { down: 90, equal: 60 },
  java: { answer: 'static String answer(String line) { int[][] heights = Arrays.stream(line.split("/")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new); return new Solution().pacificAtlantic(heights).toString().replace(" ", ""); }', line: ({ list }) => list.map(String).join('/') }
});

test('in the end, both solutions show the same oceans for every cell', () => {
  for (const { list } of inputs) {
    const [a, b] = ['oceans', 'each'].map(kind => { const run = trace(kind, { list }); return standing(run, run.steps.at(-1), 1); }), about = JSON.stringify(list);
    assert.deepEqual(a, b, about);
    assert.equal(a.filter(text => text === 'PA').length, both({ list }).length, about);
  }
});
