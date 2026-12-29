/* 01 Matrix without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRID } from './java.js';
import { pageTests, someGrids } from './page.js';

const site = visualizer('01-matrix', 'trace, listing, KINDS, layout, rng, LANE'), { trace } = site;
const inputs = [['000', '010', '000'], ['000', '010', '111'], ['11101', '11111', '01111', '11110'], ['1111111', '1111111', '1111111', '1111111', '1111111', '1111110']].concat(someGrids(site, 542, { most: [6, 7], marks: '10' }).filter(rows => rows.join('').includes('0'))).map(rows => ({ rows }));
// the smallest number of steps to any 0, for every cell by itself
const nearest = ({ rows }) => { const zeros = rows.flatMap((row, r) => [...row].flatMap((mark, c) => mark === '0' ? [[r, c]] : [])); return rows.map((row, r) => [...row].map((_, c) => Math.min(...zeros.map(([y, x]) => Math.abs(y - r) + Math.abs(x - c))))); };

pageTests(site, {
  inputs, want: nearest, solutions: ['zeros', 'passes'], mistakes: { first: 200, once: 130 }, counts: ['far'],
  java: { answer: 'static String answer(String line) { return Arrays.deepToString(new Solution().updateMatrix(Grid.numbers(line))).replace(" ", ""); }', more: GRID, line: ({ rows }) => rows.join(' ') }
});

test('from the zeros, no number ever changes again, and they come in order', () => {
  for (const { rows } of inputs) {
    const run = trace('zeros', { rows }), want = nearest({ rows }).flat(), about = rows.join(' ');
    let last = 0;
    for (const { i, at, vars, lines } of run.steps.slice(1)) {
      want.forEach((v, id) => { const text = Number(at[id].text ?? run.blocks[id].marks[0]); if (text !== -1 && i) assert.equal(text, v, `step ${i} on ${about}`); });
      if (lines.includes('take')) { const [r, c] = vars.take.match(/\d+/g).map(Number), v = want[r * rows[0].length + c]; assert.ok(v >= last, `step ${i} on ${about}`); last = v; }
    }
  }
});
