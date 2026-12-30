/* Spiral Matrix, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a matrix, list being its rows, and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { walls: {}, turn: {}, back: {} };

const wallsJava = back => `import java.util.*;

class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {§root
        List<Integer> order = new ArrayList<>();§order
        int top = 0, bottom = matrix.length - 1;§rows
        int left = 0, right = matrix[0].length - 1;§cols

        while (top <= bottom && left <= right) {§loop
            for (int c = left; c <= right; c++) order.add(matrix[top][c]);§east
            top++;§topMove
            for (int r = top; r <= bottom; r++) order.add(matrix[r][right]);§south
            right--;§rightMove

${back ? `            // Mistake: there may be no row or column left for the way back
            for (int c = right; c >= left; c--) order.add(matrix[bottom][c]);§west
            bottom--;§bottomMove
            for (int r = bottom; r >= top; r--) order.add(matrix[r][left]);§north
            left++;§leftMove` : `            // The way back needs a row, and then a column, that is left
            if (top <= bottom) {§rowLeft
                for (int c = right; c >= left; c--) order.add(matrix[bottom][c]);§west
                bottom--;§bottomMove
            }
            if (left <= right) {§colLeft
                for (int r = bottom; r >= top; r--) order.add(matrix[r][left]);§north
                left++;§leftMove
            }`}
        }
        return order;§ret
    }
}`;
const turnJava = `import java.util.*;

class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {§root
        int rows = matrix.length, cols = matrix[0].length;§rows
        boolean[][] seen = new boolean[rows][cols];§seen
        // Right, down, left, up
        int[] down = { 0, 1, 0, -1 }, across = { 1, 0, -1, 0 };§ways
        int r = 0, c = 0, way = 0;§start

        List<Integer> order = new ArrayList<>();§order
        while (order.size() < rows * cols) {§loop
            order.add(matrix[r][c]);§read
            seen[r][c] = true;§mark
            int nextR = r + down[way], nextC = c + across[way];§next
            if (nextR < 0 || nextR == rows || nextC < 0 || nextC == cols || seen[nextR][nextC]) {§wall
                way = (way + 1) % 4;§turn
            }
            r += down[way];§goR
            c += across[way];§goC
        }
        return order;§ret
    }
}`;
const listing = kind => javaLines(kind === 'turn' ? turnJava : wallsJava(kind === 'back'));

/* ---- what each version costs ---- */
const COSTS = {
  walls: {
    time: { worst: 'm · n', why: 'With m rows and n columns, there are m · n numbers, and each of them is read once.' },
    space: { worst: 'm · n', why: 'order is the answer, and it holds all m · n numbers. Besides that, there are only the four walls.' }
  },
  turn: {
    time: { worst: 'm · n', why: 'With m rows and n columns, there are m · n numbers, and one round for each of them.' },
    space: { worst: 'm · n', why: 'order is the answer, and it holds all m · n numbers. seen has a mark for each of them as well.' }
  },
  back: {
    time: { worst: 'm · n', why: 'The same as Four walls. At most it reads the last row or column twice.' },
    space: { worst: 'm · n', why: 'order holds all m · n numbers, and some of them can be in it twice.' }
  },
  note: 'Without the answer, Four walls needs only O(1) space. Turn at a wall still needs O(m · n) for its marks.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, rows = list.length, cols = list[0].length, total = rows * cols, READ = LESS, NEW = GREATER, BAD = EQUAL, WIDE = 12;
  const cell = list.map((values, row) => values.map((v, col) => tape.add(v, { col, row }))), board = { sheets: [{ name: 'matrix', cols, rows, pitch: 1.2 }] }, all = tape.open(IN, 0);
  const order = [], ids = [], taken = new Set;
  let twice = 0;
  const step = (lines, say, more) => snap(lines, say, { done: order.length, ...more });

  // the block goes from the matrix to the order. Read a second time, another one comes out of the same place
  function read(r, c) {
    const again = taken.has(cell[r][c]), id = again ? tape.add(list[r][c], { col: c, row: r, gone: true }) : cell[r][c];
    ids.slice(-1).forEach(last => { if (at[last].lane === NEW) at[last].lane = READ; });
    Object.assign(at[id], { sheet: 1, col: order.length % WIDE, row: Math.floor(order.length / WIDE), lane: again ? BAD : NEW, gone: false });
    taken.add(id); ids.push(id); order.push(list[r][c]);
    if (again) twice++;
    return again;
  }
  function finish() {
    ids.forEach(id => { if (at[id].lane === NEW) at[id].lane = READ; });
    board.sheets.push({ name: 'order', cols: Math.min(WIDE, Math.max(order.length, 4)), rows: Math.ceil(order.length / WIDE), start: 1 });
    vars.ret = count(order.length, 'number');
    step(['ret'], twice ? `Wrong answer: ${order.length} numbers instead of ${total}. ${count(twice, 'of them was', 'of them were')} ${w(BAD, 'read twice')}.`
      : kind === 'back' ? 'Right by luck: in a matrix of this size, nothing is read twice.' : total === 1 ? 'Done. The only number came out.' : `Done. All ${total} numbers came out in spiral order.`, { on: 1, bad: twice > 0 });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: order, right: !twice, twice };
  }

  step(['root'], `Read ${total === 1 ? 'the only number' : `all ${total} numbers`}, going round from the outside to the middle.`);

  if (kind === 'turn') {
    const down = [0, 1, 0, -1], across = [1, 0, -1, 0], WAY = ['right', 'down', 'left', 'up'], out = (r, c) => r < 0 || r === rows || c < 0 || c === cols;
    let r = 0, c = 0, way = 0, bar = tape.open(NEW, 1);
    vars.start = 'r = 0, c = 0'; vars.ways = 'right';
    step(['start', 'ways', 'seen'], 'Start in the corner and go to the right. Every place that is read gets a mark.', { tags: [{ name: 'here', cell: [0, 0, 0], side: 'up', lane: NEW }] });
    while (order.length < total) {
      const v = list[r][c];
      read(r, c);
      const nextR = r + down[way], nextC = c + across[way], edge = out(nextR, nextC), wall = edge || taken.has(cell[nextR][nextC]), before = WAY[way];
      if (wall) way = (way + 1) % 4;
      r += down[way]; c += across[way];
      const last = order.length === total;
      vars.start = `r = ${r}, c = ${c}`; vars.ways = WAY[way]; vars.wall = `${wall}`; vars.order = count(order.length, 'number');
      step(wall ? ['turn', 'read', 'mark', 'next', 'wall', 'goR', 'goC'] : ['read', 'mark', 'next', 'wall', 'goR', 'goC'], last ? `Read ${w(NEW, v)}. That was the last number.` : !wall ? `Read ${w(NEW, v)}, and go on ${way === 0 || way === 2 ? 'to the ' : ''}${WAY[way]}.`
        : `Read ${w(NEW, v)}. ${edge ? 'The matrix ends there' : 'The next place was read before'}, so turn: ${WAY[way]} instead of ${before}.`, { on: 1, ids: [ids.at(-1), ...last ? [] : [cell[r][c]]], tags: last ? [] : [{ name: 'here', cell: [0, c, r], side: 'up', lane: NEW }] });
      if (wall && !last) { tape.close(bar); bar = tape.open(way % 2 ? READ : NEW, 1); }
    }
    tape.close(bar);
    delete vars.wall; delete vars.start; delete vars.ways;
    return finish();
  }

  let top = 0, bottom = rows - 1, left = 0, right = cols - 1;
  const note = () => { vars.rows = `top ${top}, bottom ${bottom}`; vars.cols = `left ${left}, right ${right}`; vars.order = order.length ? count(order.length, 'number') : 'empty'; };
  const area = () => ({ 0: top <= bottom && left <= right ? [[NEW, left, right + 1, top, bottom]] : [] });
  const go = (lines, say, more) => step(lines, say, { trays: area(), ...more });
  note();
  go(['rows', 'cols', 'order'], 'Four walls stand round the numbers that are left. After each side, one of them moves in.');
  // one side of the spiral: its places, what is said about each, and the wall that moves in behind them, also if there were none
  function side(line, places, words, lane, wall, move, say) {
    if (!places.length) { move(); return note(); }
    const bar = tape.open(lane, 1);
    places.forEach(([r, c], i) => {
      const v = list[r][c], again = read(r, c);
      note();
      go(i ? [line] : [line, 'loop'], again ? `${line === 'west' ? 'No row is left' : 'No column is left'} for the way back, but this version reads ${w(BAD, v)} ${w(BAD, 'again')}.` : `${words}: ${w(NEW, v)}.`, { on: 1, depth: i ? 2 : 1, ids: [ids.at(-1)], bad: again });
    });
    move(); note();
    go([wall], say(), { depth: 2 });
    tape.close(bar);
  }
  const steps = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => i);
  while (top <= bottom && left <= right) {
    side('east', steps(left, right).map(i => [top, left + i]), 'Along the top row, to the right', NEW, 'topMove', () => { top++; }, () => `The top row is done, so the top wall moves down to ${top}.`);
    side('south', steps(top, bottom).map(i => [top + i, right]), 'Down the right column', READ, 'rightMove', () => { right--; }, () => `The right column is done, so the right wall moves in to ${right}.`);
    if (kind === 'back' || top <= bottom) side('west', steps(left, right).map(i => [bottom, right - i]), 'Back along the bottom row, to the left', NEW, 'bottomMove', () => { bottom--; }, () => `The bottom row is done, so the bottom wall moves up to ${bottom}.`);
    else go(['rowLeft'], `top is ${top} and bottom is ${bottom}, so no row is left. There is no way back.`);
    if (kind === 'back' || left <= right) side('north', steps(top, bottom).map(i => [bottom - i, left]), 'Up the left column', READ, 'leftMove', () => { left++; }, () => `The left column is done, so the left wall moves in to ${left}.`);
    else go(['colLeft'], `left is ${left} and right is ${right}, so no column is left. There is no way up.`);
  }
  for (const key of ['rows', 'cols', 'order']) delete vars[key];
  return finish();
}
