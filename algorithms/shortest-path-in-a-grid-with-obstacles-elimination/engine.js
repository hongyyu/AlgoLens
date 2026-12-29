/* Shortest Path in a Grid with Obstacles Elimination, with no drawing in this file. trace(kind, { rows, k }) runs the real algorithm on a grid of 0 for
   free and 1 for an obstacle, of which k can go, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { states: {}, best: {}, cell: {}, few: {} };

const listing = kind => { const best = kind === 'best', cell = kind === 'cell', few = kind === 'few'; return javaLines(`import java.util.*;

class Solution {
    public int shortestPath(int[][] grid, int k) {§root
        int m = grid.length, n = grid[0].length;
        int[][] ways = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§ways
${best ? `        // How many obstacles can still go for the best path that came to a cell
        int[][] best = new int[m][n];§seen
        for (int[] row : best) Arrays.fill(row, -1);§fill
        best[0][0] = k;§one` : cell ? `        // Mistake: a longer path can come to a cell with more left, and only that one may get to the goal
        boolean[][] seen = new boolean[m][n];§seen
        seen[0][0] = true;§one` : `        // To be in a cell with 1 left is something else than to be there with 0 left
        boolean[][][] seen = new boolean[m][n][k + 1];§seen
        seen[0][0][k] = true;§one`}
        Queue<int[]> queue = new ArrayDeque<>();§queue
        queue.add(new int[] { 0, 0, k });§first
        for (int steps = 0; !queue.isEmpty(); steps++) {§loop
            for (int size = queue.size(); size > 0; size--) {§for
                int[] now = queue.remove();§take
                if (now[0] == m - 1 && now[1] == n - 1) return steps;§ret
                for (int[] way : ways) {§each
                    int r = now[0] + way[0], c = now[1] + way[1];§beside
                    if (r < 0 || c < 0 || r == m || c == n) continue;§out
                    int left = now[2] - grid[r][c];§left
${best ? `                    if (left <= best[r][c]) continue;§skip
                    best[r][c] = left;§mark` : `${few ? `                    // Mistake: with 0 left, a path can still go on over free cells
                    if (left <= 0) continue;§short` : `                    if (left < 0) continue;§short`}
                    if (seen[r][c]${cell ? '' : '[left]'}) continue;§skip
                    seen[r][c]${cell ? '' : '[left]'} = true;§mark`}
                    queue.add(new int[] { r, c, left });§add
                }
            }
        }
        return -1;§none
    }
}`); };

// how many steps the shortest path has when k obstacles can go, or -1. walk() says if a version goes to a cell with so many left
function shortest(rows, k, walk) {
  const m = rows.length, n = rows[0].length;
  let now = [[0, 0, k]];
  for (let steps = 0; now.length; steps++) {
    if (now.some(([r, c]) => r === m - 1 && c === n - 1)) return steps;
    now = now.flatMap(([r, c, left]) => SIDES.flatMap(([down, right]) => { const mark = rows[r + down]?.[c + right], rest = left - mark; return mark !== undefined && walk(r + down, c + right, rest) ? [[r + down, c + right, rest]] : []; }));
  }
  return -1;
}
// what each version remembers, and whether it goes on to a cell with so many left
function memory(kind, k) {
  const seen = new Map, name = (r, c) => `${r},${c}`, at = (r, c) => seen.get(name(r, c)) || [];
  const walk = (r, c, left) => {
    const old = at(r, c);
    if (left < 0 || kind === 'few' && left === 0 || (kind === 'best' ? old.some(v => v >= left) : kind === 'cell' ? old.length : old.includes(left))) return false;
    seen.set(name(r, c), kind === 'best' ? [left] : [...old, left].sort((a, b) => b - a));
    return true;
  };
  seen.set(name(0, 0), [k]);
  return { at, walk };
}

function trace(kind, { rows, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), best = kind === 'best', few = kind === 'few', once = kind === 'cell';
  const want = shortest(rows, k, memory('states', k).walk), answer = shortest(rows, k, memory(kind, k).walk), right = answer === want, seen = memory(kind, k), m = rows.length, n = rows[0].length;
  const grid = makeGrid(tape, 0, rows, { high: mark => mark === '1' ? TALL : FLAT }), known = makeGrid(tape, 1, rows.map(row => [...row].map(() => best ? -1 : '')), { high: () => FLAT }), goal = grid.at(m - 1, n - 1), queue = makeQueue(tape, 2, { col: 1.3, front: FLAT }), visited = new Set;
  const board = { sheets: [{ name: 'grid', ...grid.sheet }, { name: best ? 'best' : 'seen', ...known.sheet, beside: true }, { name: 'queue', cols: 3, rows: 2, pitch: 1, start: 1, print: [[.1, 'cell', 0, 1.2], [.1, 'left', 1, 1.2]] }] }, tags = [{ name: 'goal', id: goal.id, side: 'up', lane: IN }];
  let steps = 0, told = false;
  const step = (lines, say, more) => snap(lines, say, { seen: visited.size, steps, tags, ...more }), twin = ({ r, c }) => known.at(r, c), note = (cell, lane) => { const other = twin(cell), all = seen.at(cell.r, cell.c); known.write(other, once ? 'yes' : all.join(' ')); at[other.id].lane = lane; return other.id; };
  const show = () => { vars.queue = `[${queue.items.map(({ item: { cell, left } }) => `${placeOf(cell)} ${left}`).join(', ')}]`; }, paint = () => { grid.cells.forEach(cell => { const lane = visited.has(cell) ? DONE : IN; at[cell.id].lane = at[twin(cell).id].lane = lane; }); queue.items.forEach(({ item: { cell } }) => { at[cell.id].lane = at[twin(cell).id].lane = KEPT; }); };
  const add = (cell, left, from) => { queue.push(cell.id, { cell, left, from }, { lane: KEPT, mark: shortPlace(cell), more: [left] }); at[cell.id].lane = KEPT; return [cell.id, note(cell, KEPT), ...queue.items.at(-1).ids]; };
  function finish(lines, last) {
    for (const key of Object.keys(vars)) delete vars[key];
    const path = [];
    for (let now = last; now; now = now.from) path.unshift(now.cell);
    paint();
    queue.items.forEach(({ item: { cell } }) => { at[cell.id].lane = at[twin(cell).id].lane = DONE; });
    path.forEach(cell => { at[cell.id].lane = right ? KEPT : BAD; });
    if (last) vars[lines[0]] = `${answer}`;
    const gone = path.filter(({ mark }) => mark === '1').length, luck = once ? 'Right by luck: no longer path with more left was needed. ' : 'Right by luck: this path has some left at the end. ';
    step(lines, right ? answer < 0 ? `${once || few ? 'Right by luck: no' : 'Done. No'} path gets to the goal, so the answer is -1.` : once || few ? `${luck}The shortest one has ${w(KEPT, count(answer, 'step'))}.` : `Done. The shortest path has ${w(KEPT, count(answer, 'step'))}${gone ? `, and ${count(gone, 'obstacle has', 'obstacles have')} to go` : ''}.`
      : `Wrong answer: ${answer < 0 ? `this version finds ${w(BAD, 'no path')}` : `this path has ${w(BAD, count(answer, 'step'))}`}, but the shortest one has ${want}.`, { bad: !right, ids: path.length ? path.map(({ id }) => id) : null });
    tape.close(whole);
    board.sheets[2].cols = Math.max(2, queue.most) + 1.3;
    return { kind, rows, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }

  step(['root'], `A step goes up, down, left or right. On the whole path, only ${count(k, 'obstacle')} can be taken away.`);
  let bar = tape.open(KEPT, 1);
  const ids = add(grid.at(0, 0), k, null);
  show();
  step(['first', 'one', 'queue', 'seen'], `${w(KEPT, '(0, 0)')} joins the queue with ${w(KEPT, `${k} left`)}, because no obstacle had to go so far.`, { on: 2, ids });
  tape.close(bar);
  for (; queue.size; steps++) {
    bar = tape.open(KEPT, 1);
    for (let i = 0, size = queue.size; i < size; i++) {
      const now = queue.shift(), { cell, left } = now, depth = i ? 2 : 1;
      visited.add(cell);
      paint();
      at[cell.id].lane = at[twin(cell).id].lane = NOW;
      vars.loop = `steps = ${steps}`; vars.take = `now = ${placeOf(cell)}, ${left} left`;
      if (cell === goal) {
        show();
        step(['ret', 'take', 'for', 'loop'], `${w(NOW, placeOf(cell))} is the goal. This path came here first, after ${w(NOW, count(steps, 'step'))}.`, { depth, on: 2, ids: [cell.id] });
        tape.close(bar);
        return finish(['ret'], now);
      }
      const next = [], joined = [];
      let odd = null;
      for (const other of grid.beside(cell)) {
        const rest = left - other.mark, old = seen.at(other.r, other.c);
        if (seen.walk(other.r, other.c, rest)) { next.push(`${w(KEPT, placeOf(other))} ${rest}`); joined.push(...add(other, rest, now)); }
        else if (!right && !told && !odd && (once ? rest > old[0] : few && rest === 0)) odd = { other, rest, old: old[0] };
      }
      show();
      if (odd) { told = true; bar.lane = BAD; at[odd.other.id].lane = BAD; }
      const lines = [...next.length ? ['add', 'mark'] : [], ...odd ? [once ? 'skip' : 'short'] : next.length ? [] : ['skip'], 'left', 'beside', 'each', 'take', 'for', 'loop'], lead = `${w(NOW, placeOf(cell))} with ${w(NOW, `${left} left`)} leaves the queue.`;
      step(lines, odd ? once ? `${w(BAD, placeOf(odd.other))} was seen already, so this version skips it. But then with ${odd.old} left, and now with ${w(BAD, `${odd.rest} left`)}.` : `With 0 left, this version does not go to ${w(BAD, placeOf(odd.other))}. But ${w(BAD, '0 left is enough')} to go over free cells.`
        : `${lead} ${next.length ? `${next.length === 1 ? 'This joins' : 'These join'}: ${next.join(', ')}.` : 'Nothing new is beside it.'}`, { depth, on: 2, ids: [cell.id, ...joined, ...odd ? [odd.other.id] : []], bad: !!odd });
    }
    tape.close(bar);
  }
  return finish(['none'], null);
}
