/* Grids on the board, without a page: algorithms/shared/grid.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { makeTape, makeGrid, anyRows, placeOf, shortPlace, AROUND, TALL, FLAT } = visualizer('number-of-islands', 'makeTape, makeGrid, anyRows, placeOf, shortPlace, AROUND, TALL, FLAT');

test('every cell has a block in its row and column, as tall as its mark says', () => {
  const tape = makeTape(), grid = makeGrid(tape, 0, ['110', '001'], { high: mark => mark === '1' ? TALL : FLAT }), { cells } = grid;
  assert.deepEqual([grid.m, grid.n, cells.map(({ r, c, mark }) => `${r}${c}${mark}`)], [2, 3, ['001', '011', '020', '100', '110', '121']]);
  assert.deepEqual(cells.map(({ id }) => [tape.at[id].row, tape.at[id].col, tape.blocks[id].h]), [[0, .8, TALL], [0, 1.8, TALL], [0, 2.8, FLAT], [1, .8, FLAT], [1, 1.8, FLAT], [1, 2.8, TALL]]);
  assert.deepEqual(grid.sheet.print.map(([, name, row]) => row === undefined ? `c${name}` : `r${name}${row}`), ['r00', 'r11', 'c0', 'c1', 'c2'], 'the numbers of the rows and of the columns');
  assert.deepEqual([grid.at(1, 2), grid.at(2, 0), grid.at(0, -1), grid.at(0, 3)], [cells[5], undefined, undefined, undefined]);
});

test('it knows the cells on four sides or all around, clockwise from the one above', () => {
  const grid = makeGrid(makeTape(), 0, [[1, 2, 3], [4, 5, 6], [7, 8, 9]]), marks = (r, c, steps) => grid.beside(grid.at(r, c), steps).map(({ mark }) => mark).join('');
  assert.deepEqual([marks(1, 1), marks(0, 0), marks(2, 1), marks(1, 1, AROUND), marks(0, 2, AROUND)], ['2684', '24', '597', '23698741', '652']);
});

test('cells can be painted and get another text and height', () => {
  const tape = makeTape(), grid = makeGrid(tape, 0, ['11']), [a, b] = grid.cells;
  grid.paint(1, [b]);
  grid.write(a, 0, FLAT); grid.write(b, 'x');
  assert.deepEqual([tape.at[a.id].lane, tape.at[b.id].lane, tape.at[a.id].text, tape.at[a.id].h, tape.at[b.id].text, tape.at[b.id].h], [0, 1, 0, FLAT, 'x', undefined]);
  assert.deepEqual([placeOf(b), shortPlace(b)], ['(0, 1)', '0,1']);
  assert.deepEqual(anyRows(2, 3, (r, c) => r + c), ['012', '123']);
});
