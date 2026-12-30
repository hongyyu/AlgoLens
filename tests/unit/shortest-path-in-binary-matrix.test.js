/* Shortest Path in Binary Matrix without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRID } from './java.js';
import { pageTests, someGrids } from './page.js';

const site = visualizer('shortest-path-in-binary-matrix', 'trace, listing, KINDS, layout, rng, LANE'), { trace } = site;
const open = rows => rows.map((row, r) => r === 0 ? '0' + row.slice(1) : r === rows.length - 1 ? row.slice(0, -1) + '0' : row);
const inputs = [['01', '10'], ['000', '110', '110'], ['100', '110', '110'], ['00001', '11100', '00010', '01100', '00010'], ['0000000', '1111110', '0000000', '0111111', '0000000', '1111110', '0000000']]
  .concat(someGrids(site, 1091, { most: [7, 7], square: true, times: 60 }), someGrids(site, 1092, { most: [7, 7], least: 3, square: true, times: 240 }).map(open)).map(rows => ({ rows }));
// every free cell takes the best of its neighbours until nothing changes any more
function shortest({ rows }) {
  const n = rows.length, far = rows.map(() => Array(n).fill(Infinity)), free = (r, c) => rows[r]?.[c] === '0';
  if (free(0, 0)) far[0][0] = 1;
  for (let again = true; again;) {
    again = false;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (free(r, c) && free(y, x) && far[y][x] + 1 < far[r][c]) { far[r][c] = far[y][x] + 1; again = true; }
  }
  return Number.isFinite(far[n - 1][n - 1]) ? far[n - 1][n - 1] : -1;
}

pageTests(site, {
  inputs, want: shortest, solutions: ['queue', 'star'], mistakes: { deep: 60, four: 60 },
  java: { answer: 'static String answer(String line) { return "" + new Solution().shortestPathBinaryMatrix(Grid.numbers(line)); }', more: GRID, line: ({ rows }) => rows.join(' ') }
});

test('A* search never visits more cells than the plain queue, and the path at the end is a real one', () => {
  let less = 0;
  for (const { rows } of inputs) {
    const [plain, star] = ['queue', 'star'].map(kind => trace(kind, { rows })), n = rows.length, about = rows.join(' ');
    assert.ok(star.seen <= plain.seen, about);
    less += star.seen < plain.seen;
    for (const run of [plain, star, trace('deep', { rows }), trace('four', { rows })]) {
      if (run.answer < 0) continue;
      const path = run.steps.at(-1).ids;
      assert.deepEqual([path.length, path[0], path.at(-1)], [run.answer, 0, n * n - 1], about);
      path.forEach((id, i) => { const [r, c] = [Math.floor(id / n), id % n], [y, x] = i ? [Math.floor(path[i - 1] / n), path[i - 1] % n] : [r, c]; assert.ok(rows[r][c] === '0' && Math.abs(r - y) <= 1 && Math.abs(c - x) <= 1, about); });
    }
  }
  assert.ok(less > 60, `A* search visits fewer cells on ${less}`);
});
