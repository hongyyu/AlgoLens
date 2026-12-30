/* Shortest Path in Binary Matrix, with no drawing in this file. trace(kind, { rows }) runs the real algorithm on a square grid of 0 for free and 1 for
   blocked, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, star: {}, deep: {}, four: {} };

const WAYS_JAVA = '{ {-1, 0}, {-1, 1}, {0, 1}, {1, 1}, {1, 0}, {1, -1}, {0, -1}, {-1, -1} }';
const queueJava = kind => `import java.util.*;

class Solution {
    public int shortestPathBinaryMatrix(int[][] grid) {§root
        int n = grid.length;
        if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;§shut
${kind === 'four' ? `        // Mistake: a path can also go on diagonally
        int[][] steps = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§steps` : `        int[][] steps = ${WAYS_JAVA};§steps`}
        Queue<int[]> queue = new ArrayDeque<>();§queue
        queue.add(new int[] { 0, 0 });§first
        // A free cell gets the length of the path that comes there first
        grid[0][0] = 1;§one
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            int length = grid[place[0]][place[1]];§length
            if (place[0] == n - 1 && place[1] == n - 1) return length;§ret
            for (int[] step : steps) {§each
                int r = place[0] + step[0], c = place[1] + step[1];§beside
                if (r < 0 || c < 0 || r == n || c == n || grid[r][c] != 0) continue;§skip
                grid[r][c] = length + 1;§far
                queue.add(new int[] { r, c });§add
            }
        }
        return -1;§none
    }
}`;
const starJava = `import java.util.*;

class Solution {
    public int shortestPathBinaryMatrix(int[][] grid) {§root
        int n = grid.length;
        if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;§shut
        int[][] steps = ${WAYS_JAVA};§steps
        int[][] best = new int[n][n];§best
        // { r, c, length, total }. The smallest total comes first, and if two are equal, the longer path
        PriorityQueue<int[]> queue = new PriorityQueue<>((a, b) -> a[3] != b[3] ? a[3] - b[3] : b[2] - a[2]);§queue
        queue.add(new int[] { 0, 0, 1, n });§first
        best[0][0] = 1;§one
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            int length = place[2];§length
            if (place[0] == n - 1 && place[1] == n - 1) return length;§ret
            if (length > best[place[0]][place[1]]) continue;§old
            for (int[] step : steps) {§each
                int r = place[0] + step[0], c = place[1] + step[1];§beside
                if (r < 0 || c < 0 || r == n || c == n || grid[r][c] == 1) continue;§out
                if (best[r][c] != 0 && best[r][c] <= length + 1) continue;§skip
                best[r][c] = length + 1;§far
                // So many cells are still missing if nothing is in the way
                int ahead = Math.max(n - 1 - r, n - 1 - c);§ahead
                queue.add(new int[] { r, c, length + 1, length + 1 + ahead });§add
            }
        }
        return -1;§none
    }
}`;
const deepJava = `class Solution {
    private final int[][] steps = ${WAYS_JAVA};§steps

    public int shortestPathBinaryMatrix(int[][] grid) {§root
        return walk(grid, 0, 0, 1);§first
    }

    private int walk(int[][] grid, int r, int c, int length) {§walk
        int n = grid.length;
        if (r < 0 || c < 0 || r == n || c == n || grid[r][c] != 0) return -1;§skip
        grid[r][c] = length;§far
        if (r == n - 1 && c == n - 1) return length;§ret
        for (int[] step : steps) {§each
            int found = walk(grid, r + step[0], c + step[1], length + 1);§next
            // Mistake: the path that is found first need not be the shortest
            if (found != -1) return found;§found
        }
        return -1;§none
    }
}`;
const listing = kind => javaLines(kind === 'star' ? starJava : kind === 'deep' ? deepJava : queueJava(kind));

// the length of the shortest path to every cell, 0 where none goes, and the cell that each comes from
function lengths(rows, steps = AROUND) {
  const n = rows.length, far = rows.map(() => Array(n).fill(0)), queue = rows[0][0] === '0' ? [[0, 0]] : [];
  if (queue.length) far[0][0] = 1;
  for (const [r, c] of queue) for (const [down, right] of steps) if (rows[r + down]?.[c + right] === '0' && !far[r + down][c + right]) { far[r + down][c + right] = far[r][c] + 1; queue.push([r + down, c + right]); }
  return far;
}
// the length of the first path that a walk finds, or -1
function firstWalk(rows, been = rows.map(row => [...row]), r = 0, c = 0, length = 1) {
  if (been[r]?.[c] !== '0') return -1;
  been[r][c] = 'x';
  if (r === rows.length - 1 && c === r) return length;
  for (const [down, right] of AROUND) { const found = firstWalk(rows, been, r + down, c + right, length + 1); if (found > 0) return found; }
  return -1;
}

function trace(kind, { rows }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), n = rows.length, star = kind === 'star', four = kind === 'four', deep = kind === 'deep', steps = four ? SIDES : AROUND;
  const real = lengths(rows), shut = rows[0][0] === '1' || rows[n - 1][n - 1] === '1', want = shut ? -1 : real[n - 1][n - 1] || -1, answer = shut ? -1 : four ? lengths(rows, SIDES)[n - 1][n - 1] || -1 : deep ? firstWalk(rows) : want, right = answer === want;
  const grid = makeGrid(tape, 0, rows, { high: mark => mark === '1' ? TALL : FLAT }), goal = grid.at(n - 1, n - 1), start = grid.at(0, 0), from = new Map, length = new Map, done = new Set;
  const line = deep ? null : makeQueue(tape, 1, { col: star ? 1.5 : 0 }), sooner = (a, b) => a.total !== b.total ? a.total < b.total : a.length > b.length, heap = star ? makeHeap(tape, 1, sooner) : null;
  const board = { sheets: [{ name: 'grid', ...grid.sheet }, ...deep ? [] : [{ name: 'queue', cols: 2, start: 1, ...star ? { rows: 2, pitch: 1, print: [[.2, 'cell', 0, 1.4], [.2, 'total', 1, 1.4]] } : {} }]] }, tags = [{ name: 'goal', id: goal.id, side: 'up', lane: IN }];
  const step = (lines, say, more) => snap(lines, say, { seen: done.size, length: Math.max(0, ...length.values()), tags, ...more }), list = cells => cells.map(cell => w(KEPT, placeOf(cell))).join(' '), reach = (cell, v, by) => { length.set(cell, v); from.set(cell, by); grid.write(cell, v); };
  function finish(lines) {
    for (const key of Object.keys(vars)) delete vars[key];
    const path = [];
    if (answer > 0) for (let cell = goal; cell; cell = from.get(cell)) path.unshift(cell);
    grid.cells.forEach(cell => { at[cell.id].lane = path.includes(cell) ? right ? KEPT : BAD : length.has(cell) ? DONE : IN; });
    if (path.length) vars[lines[0]] = `${answer}`;
    const cells = count(answer, 'cell');
    step(lines, right ? answer < 0 ? `${four ? 'Right by luck: ' : deep ? 'Right by luck: ' : 'Done. '}${four || deep ? 'no' : 'No'} path leads to the goal, so the answer is -1.` : `${four ? 'Right by luck: no shorter path goes on diagonally. ' : deep ? 'Right by luck: the first path was a shortest one. ' : 'Done. '}The shortest path has ${w(KEPT, cells)}.`
      : `Wrong answer: ${answer < 0 ? `this version finds ${w(BAD, 'no path')}` : `this path has ${w(BAD, cells)}`}, but the shortest one has ${want}.`, { bad: !right, ids: path.length ? path.map(({ id }) => id) : null });
    tape.close(whole);
    if (line) board.sheets[1].cols = Math.max(2, line.most) + (star ? 1.5 : 0);
    return { kind, rows, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, seen: done.size };
  }

  step(['root'], 'A path goes over free cells from one corner to the goal, and can also go on diagonally.');
  if (shut && !deep || deep && start.mark === '1') return finish([deep ? 'skip' : 'shut']);

  if (deep) {
    const bar = tape.open(KEPT, 1), path = [];
    let told = false, k = 0;
    const walk = (cell, by) => {
      const v = path.length + 1, late = !right && !told && v > real[cell.r][cell.c], lane = late ? BAD : NOW;
      told ||= late;
      if (late) bar.lane = BAD;
      path.forEach(({ id }) => { at[id].lane = KEPT; });
      path.push(cell);
      done.add(cell);
      reach(cell, v, by);
      at[cell.id].lane = lane;
      vars.walk = `r = ${cell.r}, c = ${cell.c}, length = ${v}`;
      step(['far', 'walk', ...by ? ['next', 'each'] : ['first']], late ? `${w(BAD, placeOf(cell))} becomes cell number ${v} of this path. But a shorter path gets there ${w(BAD, `with ${real[cell.r][cell.c]} cells`)}.` : by ? `${w(NOW, placeOf(cell))} is free, so the walk goes on there. It is cell number ${v} of this path.` : `The walk starts at ${w(NOW, placeOf(cell))}, and always goes on to the first free cell it finds.`, { depth: k++ ? 2 : 1, ids: [cell.id, ...by ? [by.id] : []], bad: late });
      if (cell === goal) return true;
      for (const [down, right] of steps) { const next = grid.at(cell.r + down, cell.c + right); if (next && next.mark === '0' && !length.has(next) && walk(next, cell)) return true; }
      path.pop();
      path.forEach(({ id }) => { at[id].lane = KEPT; });
      at[cell.id].lane = DONE;
      const back = path.at(-1);
      if (back) { at[back.id].lane = NOW; vars.walk = `r = ${back.r}, c = ${back.c}, length = ${path.length}`; }
      step(['none', 'each'], back ? `No new cell is free around ${placeOf(cell)}, so the walk goes back to ${w(NOW, placeOf(back))}.` : `No new cell is free around ${placeOf(cell)} either, so the walk ends.`, { depth: 2, ids: [cell.id, ...back ? [back.id] : []] });
      return false;
    };
    const arrived = walk(start, null);
    tape.close(bar);
    return finish([arrived ? 'ret' : 'none']);
  }

  // the priority queue stands in the order in which its cells would leave
  const ahead = ({ r, c }) => Math.max(n - 1 - r, n - 1 - c), seat = () => { const rest = makeHeap(tape, 1, sooner), order = []; rest.items.push(...heap.items); while (rest.size) order.push(rest.poll()); line.sort((a, b) => order.indexOf(a) - order.indexOf(b)); };
  const add = cell => {
    const v = length.get(cell), item = { cell, length: v, total: v + ahead(cell), ids: [] };
    at[cell.id].lane = KEPT;
    line.push(cell.id, item, { lane: KEPT, mark: shortPlace(cell), more: star ? [item.total] : [] });
    const { ids } = line.items.at(-1);
    if (star) { heap.offer(item); seat(); }
    return ids;
  };
  const take = () => { const item = line.shift(); if (star) { heap.poll(); seat(); } return item; };
  const show = () => { vars.queue = star ? `[${line.items.map(({ item }) => `${placeOf(item.cell)} ${item.total}`).join(', ')}]` : `[${line.items.map(({ item }) => placeOf(item.cell)).join(', ')}]`; };
  let bar = tape.open(KEPT, 1), level = 0, told = false;
  reach(start, 1, null);
  const ids = add(start);
  show();
  step(['first', 'one', 'queue'], star ? `${w(KEPT, placeOf(start))} joins the queue. A path needs at least ${count(n, 'cell')}, so its total is ${w(KEPT, n)}.` : `${w(KEPT, placeOf(start))} joins the queue. It is cell number 1 of every path.`, { ids: [start.id, ...ids] });
  tape.close(bar);
  while (line.size) {
    const { cell, length: v } = take(), fresh = star || v !== level;
    if (fresh) { if (level && !star) tape.close(bar); bar = tape.open(KEPT, 1); level = v; }
    vars.take = `place = ${placeOf(cell)}`; vars.length = `length = ${v}`;
    line.items.forEach(({ item }) => { at[item.cell.id].lane = KEPT; });
    if (star && v > length.get(cell)) {
      show();
      step(['old', 'length', 'take', 'loop'], `${placeOf(cell)} leaves the queue again, but it is known already that only ${length.get(cell)} cells lead there.`, { ids: [cell.id] });
      tape.close(bar);
      continue;
    }
    done.add(cell);
    at[cell.id].lane = NOW;
    if (cell === goal) {
      show();
      step(['ret', 'length', 'take', 'loop'], `${w(NOW, placeOf(cell))} is the goal, and it is cell number ${w(NOW, v)} of its path.`, { depth: fresh ? 1 : 2, ids: [cell.id] });
      tape.close(bar);
      return finish(['ret']);
    }
    const next = grid.beside(cell, steps).filter(other => other.mark === '0' && (star ? !length.has(other) || length.get(other) > v + 1 : !length.has(other)));
    const missed = !right && !told ? grid.beside(cell, AROUND).find(other => other.mark === '0' && !length.has(other) && !next.includes(other) && real[other.r][other.c] === v + 1) : null;
    const ids = next.flatMap(other => { reach(other, v + 1, cell); return add(other); });
    if (missed) { told = true; bar.lane = BAD; at[missed.id].lane = BAD; }
    show();
    step([...next.length ? ['add', 'far'] : ['skip'], 'beside', 'each', 'length', 'take', 'loop'], missed ? `${w(BAD, placeOf(missed))} is free, and ${w(NOW, placeOf(cell))} touches it ${w(BAD, 'at a corner')}. But this version does not look there.`
      : `${w(NOW, placeOf(cell))} is cell number ${w(NOW, v)}. ${next.length ? `${next.length === 1 ? 'This free cell' : 'These free cells'} around it ${next.length === 1 ? 'gets' : 'get'} ${w(KEPT, v + 1)}: ${list(next)}.` : 'No free cell around it is new.'}`, { depth: fresh ? 1 : 2, ids: [cell.id, ...next.map(({ id }) => id), ...ids], bad: !!missed });
    if (missed) at[missed.id].lane = IN;
    at[cell.id].lane = DONE;
    if (star) tape.close(bar);
  }
  if (!star) tape.close(bar);
  return finish(['none']);
}
