/* 01 Matrix, with no drawing in this file. trace(kind, { rows }) runs the real algorithm on a grid of 0 and 1, and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { zeros: {}, passes: {}, first: {}, once: {} };

const zerosJava = kind => `import java.util.*;

class Solution {
    public int[][] updateMatrix(int[][] mat) {§root
        int m = mat.length, n = mat[0].length;
        Queue<int[]> queue = new ArrayDeque<>();§queue
        for (int r = 0; r < m; r++) {§rows
            for (int c = 0; c < n; c++) {§cols
${kind === 'first' ? `                // Mistake: another 0 can be nearer than the first one
                if (mat[r][c] == 0 && queue.isEmpty()) queue.add(new int[] { r, c });§first
                else mat[r][c] = -1;§wait` : `                if (mat[r][c] == 0) queue.add(new int[] { r, c });§first
                // No path has come here yet
                else mat[r][c] = -1;§wait`}
            }
        }
        int[][] steps = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§steps
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            for (int[] step : steps) {§each
                int r = place[0] + step[0], c = place[1] + step[1];§beside
                if (r < 0 || c < 0 || r == m || c == n || mat[r][c] != -1) continue;§skip
                mat[r][c] = mat[place[0]][place[1]] + 1;§far
                queue.add(new int[] { r, c });§add
            }
        }
        return mat;§ret
    }
}`;
const passesJava = kind => `class Solution {
    public int[][] updateMatrix(int[][] mat) {§root
        // No 0 is as far away as this
        int m = mat.length, n = mat[0].length, most = m + n;§most
        for (int r = 0; r < m; r++) {§rows
            for (int c = 0; c < n; c++) {§cols
                if (mat[r][c] == 0) continue;§zero
                int up = r > 0 ? mat[r - 1][c] : most;§up
                int left = c > 0 ? mat[r][c - 1] : most;§left
                mat[r][c] = Math.min(up, left) + 1;§far
            }
        }
${kind === 'once' ? `        // Mistake: the nearest 0 can also be further down or to the right
` : `        // The nearest 0 can also be further down or to the right
        for (int r = m - 1; r >= 0; r--) {§back
            for (int c = n - 1; c >= 0; c--) {§cols2
                int down = r < m - 1 ? mat[r + 1][c] : most;§down
                int right = c < n - 1 ? mat[r][c + 1] : most;§right
                mat[r][c] = Math.min(mat[r][c], Math.min(down, right) + 1);§less
            }
        }
`}        return mat;§ret
    }
}`;
const listing = kind => javaLines(kind === 'passes' || kind === 'once' ? passesJava(kind) : zerosJava(kind));

// how far every cell is from the nearest of these
function distances(rows, from) {
  const far = rows.map(row => [...row].map(() => -1)), queue = [...from];
  for (const [r, c] of queue) far[r][c] = 0;
  for (const [r, c] of queue) for (const [down, right] of SIDES) if (far[r + down]?.[c + right] === -1) { far[r + down][c + right] = far[r][c] + 1; queue.push([r + down, c + right]); }
  return far;
}

function trace(kind, { rows }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), first = kind === 'first', once = kind === 'once', twice = kind === 'passes', most = rows.length + rows[0].length;
  const zeros = rows.flatMap((row, r) => [...row].flatMap((mark, c) => mark === '0' ? [[r, c]] : [])), want = distances(rows, zeros), mat = rows.map(row => [...row].map(Number));
  // the numbers that two passes write, for the heights of the blocks
  const early = mat.map(row => [...row]);
  early.forEach((row, r) => row.forEach((v, c) => { if (v) row[c] = Math.min(r ? early[r - 1][c] : most, c ? row[c - 1] : most) + 1; }));
  const result = first ? distances(rows, zeros.slice(0, 1)) : once ? early : want, top = Math.max(...(twice ? early : result).flat()), right = result.every((row, r) => row.every((v, c) => v === want[r][c]));
  const high = v => v === 0 ? FLAT : v < 0 ? .45 : .45 + .5 * (v - 1) / Math.max(3, top - 1), grid = makeGrid(tape, 0, rows, { high: mark => high(Number(mark)), pitch: 1.2 }), { cells } = grid, queue = twice || once ? null : makeQueue(tape, 1);
  const board = { sheets: [{ name: 'mat', ...grid.sheet }, ...queue ? [{ name: 'queue', cols: 2, start: 1 }] : []] }, known = new Set;
  const step = (lines, say, more) => snap(lines, say, { done: known.size, far: Math.max(0, ...mat.flat().filter((_, i) => known.has(cells[i]))), ...more }), set = (cell, v) => { mat[cell.r][cell.c] = v; grid.write(cell, v, high(v)); }, list = cells => cells.map(cell => w(KEPT, placeOf(cell))).join(' ');
  function finish(lead = '') {
    for (const key of Object.keys(vars)) delete vars[key];
    cells.forEach(cell => { at[cell.id].lane = mat[cell.r][cell.c] === want[cell.r][cell.c] ? KEPT : BAD; });
    const odd = cells.find(({ r, c }) => mat[r][c] !== want[r][c]);
    step(['ret'], odd ? `Wrong answer: ${w(BAD, placeOf(odd))} is ${mat[odd.r][odd.c]}, but ${want[odd.r][odd.c] ? `the nearest 0 is only ${count(want[odd.r][odd.c], 'step')} away` : 'it was a 0 itself'}.` : `${lead || 'Done. Every cell has the number of steps to the nearest 0. '}The largest is ${Math.max(...want.flat())}.`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, rows, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: mat, right, far: Math.max(...want.flat()) };
  }

  step(['root'], 'Every cell gets the number of steps to the nearest 0. A step goes up, down, left or right.');

  if (twice || once) {
    const near = (cell, [down, right]) => grid.at(cell.r + down, cell.c + right), named = other => other ? `${mat[other.r][other.c]}` : `nothing (${most})`, value = other => other ? mat[other.r][other.c] : most;
    const ones = cells.filter(({ mark }) => mark === '1');
    let told = false, bar = ones.length ? tape.open(KEPT, 1) : null;
    cells.filter(({ mark }) => mark === '0').forEach(cell => known.add(cell));
    ones.forEach((cell, k) => {
      const [up, left] = [near(cell, [-1, 0]), near(cell, [0, -1])], v = Math.min(value(up), value(left)) + 1, odd = once && !told && v !== want[cell.r][cell.c], lane = odd ? BAD : NOW;
      const say = odd ? `${w(BAD, placeOf(cell))} gets ${v}. But the nearest 0 is only ${count(want[cell.r][cell.c], 'step')} away, ${w(BAD, 'further down or to the right')}.` : `Above ${w(NOW, placeOf(cell))} is ${named(up)}, and on its left is ${named(left)}. The smaller one plus 1 is ${w(NOW, v)}.`;
      told ||= odd;
      if (odd) bar.lane = BAD;
      cells.forEach(other => { at[other.id].lane = known.has(other) && other.mark === '1' ? DONE : IN; });
      [up, left].filter(Boolean).forEach(({ id }) => { at[id].lane = KEPT; });
      set(cell, v);
      known.add(cell);
      at[cell.id].lane = lane;
      vars.rows = `r = ${cell.r}`; vars.cols = `c = ${cell.c}`; vars.up = `up = ${value(up)}`; vars.left = `left = ${value(left)}`;
      step(['far', 'left', 'up', 'cols', 'rows'], say, { depth: k ? 2 : 1, ids: [cell, up, left].filter(Boolean).map(({ id }) => id), bad: odd });
    });
    if (bar) tape.close(bar);
    for (const key of Object.keys(vars)) delete vars[key];
    if (once || !ones.length) return finish(once ? 'Right by luck: no cell had a nearer 0 below it or on its right. ' : '');
    bar = tape.open(NOW, 1);
    const later = [];
    ones.toReversed().forEach((cell, k) => {
      const [down, right] = [near(cell, [1, 0]), near(cell, [0, 1])], old = mat[cell.r][cell.c], v = Math.min(old, Math.min(value(down), value(right)) + 1);
      cells.forEach(other => { at[other.id].lane = later.includes(other) ? DONE : IN; });
      [down, right].filter(Boolean).forEach(({ id }) => { at[id].lane = KEPT; });
      const say = `Below ${w(NOW, placeOf(cell))} is ${named(down)}, and on its right is ${named(right)}. ${v < old ? `So it gets ${w(NOW, v)} instead of ${old}.` : `So it stays ${w(NOW, v)}.`}`;
      set(cell, v);
      later.push(cell);
      at[cell.id].lane = NOW;
      vars.back = `r = ${cell.r}`; vars.cols2 = `c = ${cell.c}`; vars.down = `down = ${value(down)}`; vars.right = `right = ${value(right)}`;
      step(['less', 'right', 'down', 'cols2', 'back'], say, { depth: k ? 2 : 1, ids: [cell, down, right].filter(Boolean).map(({ id }) => id) });
    });
    tape.close(bar);
    return finish();
  }

  const show = () => { vars.queue = `[${queue.items.map(({ item }) => placeOf(item)).join(', ')}]`; }, add = (cell, lane = KEPT) => { known.add(cell); at[cell.id].lane = lane; return queue.push(cell.id, cell, { lane, mark: shortPlace(cell) }); };
  const [start, ...others] = zeros.map(([r, c]) => grid.at(r, c)), lost = first ? others : [];
  let bar = tape.open(lost.length ? BAD : KEPT, 1), level = -1;
  cells.forEach(cell => { if (cell.mark === '1' || lost.includes(cell)) set(cell, -1); });
  lost.forEach(({ id }) => { at[id].lane = BAD; });
  (first ? [start] : [start, ...others]).forEach(cell => add(cell));
  show();
  step(['first', 'wait', 'queue', 'cols', 'rows'], lost.length ? `Only ${w(KEPT, placeOf(start))} joins the queue, and ${w(BAD, lost.length === 1 ? 'the other 0 turns' : `the other ${lost.length} zeros turn`)} into -1, just like every 1.`
    : `${zeros.length === 1 ? `${w(KEPT, placeOf(start))} is the only 0 and joins the queue` : `${w(KEPT, `All ${zeros.length} zeros`)} join the queue at once`}. Every 1 turns into -1, for not reached yet.`, { bad: lost.length > 0, ids: [...known].map(({ id }) => id).concat(queue.ids) });
  lost.forEach(({ id }) => { at[id].lane = IN; });
  tape.close(bar);
  while (queue.size) {
    const cell = queue.shift(), v = mat[cell.r][cell.c], next = grid.beside(cell).filter(({ r, c }) => mat[r][c] === -1), fresh = v !== level;
    if (fresh) { if (level >= 0) tape.close(bar); bar = tape.open(KEPT, 1); level = v; }
    at[cell.id].lane = NOW;
    const ids = next.map(other => { set(other, v + 1); return add(other); });
    vars.take = `place = ${placeOf(cell)}`;
    show();
    step([...next.length ? ['add', 'far'] : ['skip'], 'beside', 'each', 'take', 'loop'], `${w(NOW, placeOf(cell))} is ${w(NOW, v)}. ${next.length ? `The cells beside it that were -1 get ${w(KEPT, v + 1)}: ${list(next)}.` : 'All cells beside it have their number already.'}`, { depth: fresh ? 1 : 2, ids: [cell.id, ...next.map(({ id }) => id), ...ids] });
    at[cell.id].lane = DONE;
  }
  tape.close(bar);
  return finish(first ? 'Right by luck: there is only one 0. ' : '');
}
