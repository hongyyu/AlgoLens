/* Shortest Path in a Grid with Obstacles Elimination without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRID } from './java.js';
import { pageTests, someGrids } from './page.js';

const site = visualizer('shortest-path-in-a-grid-with-obstacles-elimination', 'trace, listing, KINDS, layout, rng, LANE'), { trace } = site;
const open = rows => rows.map((row, r) => [...row].map((mark, c) => r + c === 0 || r === rows.length - 1 && c === row.length - 1 ? '0' : mark).join(''));
const inputs = [{ rows: ['000', '110', '000', '011', '000'], k: 1 }, { rows: ['011', '111', '100'], k: 1 }, { rows: ['01000', '00010', '00100', '11101', '00100'], k: 1 }]
  .concat(['01011 00111 11000 00010', '01101 00110 11000 00010', '01101 00101 11000 00010', '01110 00100 11000 00010', '01110 11100 00110 11000', '01101 11111 01110 00100'].map((text, i) => ({ rows: text.split(' '), k: i < 4 ? 1 : 2 })))       // where a later path with more left is needed
  .concat(someGrids(site, 1293, { most: [5, 6], marks: '01' }).map((rows, i) => ({ rows: open(rows), k: i % 4 })));
// for every number of obstacles that go, the cells take the best of their neighbours until nothing changes any more
function shortest({ rows, k }) {
  const [m, n] = [rows.length, rows[0].length], far = Array.from({ length: k + 1 }, () => rows.map(() => Array(n).fill(Infinity)));
  far[0][0][0] = 0;
  for (let again = true; again;) {
    again = false;
    far.forEach((layer, gone) => layer.forEach((row, r) => row.forEach((v, c) => { for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) { const before = far[gone - rows[r][c]]?.[y]?.[x]; if (before + 1 < layer[r][c]) { layer[r][c] = before + 1; again = true; } } })));
  }
  const best = Math.min(...far.map(layer => layer[m - 1][n - 1]));
  return Number.isFinite(best) ? best : -1;
}

pageTests(site, {
  inputs, want: shortest, solutions: ['states', 'best'], mistakes: { cell: 7, few: 60 },
  java: { answer: 'static String answer(String line) { String[] part = line.split("/"); return "" + new Solution().shortestPath(Grid.numbers(part[0]), Integer.parseInt(part[1])); }', more: GRID, line: ({ rows, k }) => `${rows.join(' ')}/${k}` }
});

test('the version with the most left never needs more steps of its own than the other one', () => {
  let fewer = 0;
  for (const input of inputs) { const [states, best] = ['states', 'best'].map(kind => trace(kind, input).steps.length); assert.ok(best <= states, JSON.stringify(input)); fewer += best < states; }
  assert.ok(fewer > 60, `${fewer}`);
});
