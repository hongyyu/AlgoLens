/* Number of Islands without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRID } from './java.js';
import { pageTests, someGrids } from './page.js';

const site = visualizer('number-of-islands', 'trace, listing, KINDS, layout, rng, LANE'), { trace, LANE } = site;
const inputs = [['11110', '11010', '11000', '00000'], ['11000', '11000', '00100', '00011'], ['11001', '10011', '01000', '01011'], ['1010101', '0101010', '1010101'], ['11111', '00001', '11111', '10000', '11111']].concat(someGrids(site, 200, { most: [7, 8] })).map(rows => ({ rows }));
// joins every piece of land with the ones beside it until nothing changes, and counts the names that are left
function islands({ rows }) {
  const name = rows.map((row, r) => [...row].map((mark, c) => mark === '1' ? r * 10 + c : -1));
  for (let again = true; again;) {
    again = false;
    name.forEach((row, r) => row.forEach((mine, c) => { for (const other of [name[r - 1]?.[c], name[r + 1]?.[c], row[c - 1], row[c + 1]]) if (mine >= 0 && other >= 0 && other < row[c]) { row[c] = other; again = true; } }));
  }
  return new Set(name.flat().filter(v => v >= 0)).size;
}

pageTests(site, {
  inputs, want: islands, solutions: ['queue', 'deep'], mistakes: { corners: 80, down: 70 },
  java: { answer: 'static String answer(String line) { return "" + new Solution().numIslands(Grid.marks(line)); }', more: GRID, line: ({ rows }) => rows.join(' ') }
});

test('all land turns into water once, and the blue pieces are the ones in the queue', () => {
  for (const { rows } of inputs) {
    const run = trace('queue', { rows }), marks = rows.join(''), n = rows[0].length, land = [...marks].filter(mark => mark === '1').length;
    for (const { i, at, vars, seen } of run.steps.slice(1, -1)) {
      const waiting = (vars.queue.match(/\d+, \d+/g) || []).map(place => { const [r, c] = place.split(', ').map(Number); return r * n + c; }), about = `step ${i} on ${rows.join(' ')}`;
      if (at.some(({ lane }) => LANE[lane] === 'equal')) continue;
      assert.deepEqual(waiting.sort((a, b) => a - b), [...marks].flatMap((_, id) => LANE[at[id].lane] === 'less' || LANE[at[id].lane] === 'greater' && at[id].text === '0' && run.steps[i].lines[0] === 'new' ? [id] : []), about);
      assert.equal([...marks].filter((_, id) => (at[id].text ?? marks[id]) === '1').length, land - seen - waiting.length, about);
    }
    assert.equal(run.steps.at(-2)?.seen ?? 0, land, rows.join(' '));
  }
});
