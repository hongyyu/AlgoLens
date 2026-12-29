/* For visualizers of grids, with board.js: a block for every cell, with the number of its row on the left and that of its column in front.
   A cell is { id, r, c, mark }, id being its block. rows are the texts that a cells() box of inputs.js gives, with one character for each cell, or
   lists of numbers. */
const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];                                                       // up, right, down, left
const TALL = .72, FLAT = .2;                                                                           // a cell that stands in the way, and one to walk on, which has its mark on top
const AROUND = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]];                  // and the corners too

// high(mark) is how tall the block of a cell is, and first the column that column 0 stands in, behind the numbers of the rows
function makeGrid(tape, sheet, rows, { high = () => .5, pitch = 1.04, first = .8 } = {}) {
  const cells = rows.flatMap((row, r) => [...row].map((mark, c) => ({ id: tape.add(mark, { sheet, row: r, col: c + first }, high(mark)), r, c, mark }))), [m, n] = [rows.length, rows[0].length];
  const at = (r, c) => r >= 0 && c >= 0 && r < m && c < n ? cells[r * n + c] : undefined;
  return {
    cells, m, n, at, sheet: { cols: n + first, rows: m, pitch, print: [...rows.map((_, r) => [first - .95, r, r]), ...Array.from({ length: n }, (_, c) => [c + first, c])] },
    // the cells beside one, in these directions, as long as they are in the grid
    beside: ({ r, c }, steps = SIDES) => steps.map(([down, right]) => at(r + down, c + right)).filter(Boolean),
    paint(lane, some = cells) { for (const { id } of some) tape.at[id].lane = lane; },
    // a new text for a cell, and how tall it is with that
    write(cell, text, h) { Object.assign(tape.at[cell.id], { text, ...h === undefined ? {} : { h } }); }
  };
}
const placeOf = ({ r, c }) => `(${r}, ${c})`, shortPlace = ({ r, c }) => `${r},${c}`;                  // in a sentence, and on a block of the queue
// m rows of n cells for the buttons that fill the box. mark(r, c) says what stands in a cell
const anyRows = (m, n, mark) => Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => mark(r, c)).join(''));
