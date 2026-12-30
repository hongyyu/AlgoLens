/* Surrounded Regions without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRID } from './java.js';
import { pageTests, someGrids } from './page.js';

const site = visualizer('surrounded-regions', 'trace, listing, KINDS, layout, rng, LANE'), { trace } = site;
const inputs = [['XXXX', 'XOOX', 'XXOX', 'XOXX'], ['X'], ['XOXXXX', 'XOXOOX', 'XXOXOX', 'XOXOXX', 'XOXXXX'], ['XXXXX', 'XOOOX', 'XOXOX', 'XOOOX', 'XXXXX'], ['OOO', 'OOO', 'OOO']].concat(someGrids(site, 130, { most: [7, 8], marks: 'XO' })).map(rows => ({ rows }));
// takes the safe ones away as long as there are any beside an empty place or the outside
function captured({ rows }) {
  const board = rows.map(row => [...row]);
  for (let again = true; again;) {
    again = false;
    board.forEach((row, r) => row.forEach((mark, c) => { if (mark === 'O' && [board[r - 1]?.[c], board[r + 1]?.[c], row[c - 1], row[c + 1]].some(other => other === undefined || other === '.')) { row[c] = '.'; again = true; } }));
  }
  return board.map(row => row.map(mark => mark === '.' ? 'O' : 'X').join(''));
}

pageTests(site, {
  inputs, want: captured, solutions: ['border', 'each'], mistakes: { direct: 90, corners: 35 }, counts: ['taken'],
  java: { answer: 'static String answer(String line) { char[][] board = Grid.marks(line); new Solution().solve(board); return "[\\"" + Grid.text(board).replace(" ", "\\",\\"") + "\\"]"; }', more: GRID, line: ({ rows }) => rows.join(' ') }
});

test('an O turns into X once it is known that no O on the border hangs together with it, and never back', () => {
  for (const { rows } of inputs) for (const kind of ['border', 'each']) {
    const marks = rows.join(''), want = captured({ rows }).join(''), run = trace(kind, { rows });
    let before = marks;
    for (const { i, at, taken } of run.steps) {
      const now = [...marks].map((mark, id) => at[id].text ?? mark).join(''), about = `step ${i}, ${kind} on ${rows.join(' ')}`;
      assert.ok([...now].every((mark, id) => mark === 'X' ? want[id] === 'X' : before[id] !== 'X'), about);
      assert.equal([...now].filter((mark, id) => mark === 'X' && marks[id] === 'O').length, taken, about);
      before = now;
    }
    assert.equal(before, want);
  }
});
