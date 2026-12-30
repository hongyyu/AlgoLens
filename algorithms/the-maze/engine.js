/* The Maze, with no drawing in this file. trace(kind, { rows, start, destination }) runs the real algorithm on a maze of 0 for the floor and 1 for a
   wall, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, cells: {}, pass: {} };

const roll = pad => ['// It only stops when something is in its way', 'while (free(maze, r + way[0], c + way[1])) {§roll', '    r += way[0];§row', '    c += way[1];§col', '}'].map(line => pad + line).join('\n');
const free = `    private boolean free(int[][] maze, int r, int c) {
        return r >= 0 && c >= 0 && r < maze.length && c < maze[0].length && maze[r][c] == 0;§free
    }`;
const queueJava = kind => `import java.util.*;

class Solution {
    public boolean hasPath(int[][] maze, int[] start, int[] destination) {§root
        int[][] ways = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§ways
        boolean[][] seen = new boolean[maze.length][maze[0].length];§seen
        seen[start[0]][start[1]] = true;§one
        Queue<int[]> queue = new ArrayDeque<>();§queue
        queue.add(start);§first
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            if (Arrays.equals(place, destination)) return true;§ret
            for (int[] way : ways) {§each
${kind === 'cells' ? `                // Mistake: the ball cannot stop in the middle of the floor
                int r = place[0] + way[0], c = place[1] + way[1];§from
                if (!free(maze, r, c)) continue;§roll
` : `                int r = place[0], c = place[1];§from
${kind === 'pass' ? roll('                ').replace('    c += way[1];§col', `    c += way[1];§col
                    // Mistake: the ball only rolls past here, and it has to stop
                    if (r == destination[0] && c == destination[1]) return true;§past`) : roll('                ')}
`}                if (seen[r][c]) continue;§skip
                seen[r][c] = true;§mark
                queue.add(new int[] { r, c });§add
            }
        }
        return false;§none
    }

${free}
}`;
const deepJava = `class Solution {
    private final int[][] ways = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§ways

    public boolean hasPath(int[][] maze, int[] start, int[] destination) {§root
        boolean[][] seen = new boolean[maze.length][maze[0].length];§seen
        return stop(maze, start[0], start[1], destination, seen);§first
    }

    // Says if the ball can get from this stop to the destination
    private boolean stop(int[][] maze, int row, int col, int[] destination, boolean[][] seen) {§stop
        if (seen[row][col]) return false;§skip
        seen[row][col] = true;§mark
        if (row == destination[0] && col == destination[1]) return true;§ret
        for (int[] way : ways) {§each
            int r = row, c = col;§from
${roll('            ')}
            if (stop(maze, r, c, destination, seen)) return true;§next
        }
        return false;§none
    }

${free}
}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : queueJava(kind));

const WAY = ['up', 'right', 'down', 'left'];
// the cells that the ball rolls over in one direction, the last one being where it stops
function rollOver(rows, [r, c], [down, right]) {
  const over = [];
  while (rows[r + down]?.[c + right] === '0') over.push([r += down, c += right]);
  return over;
}

function trace(kind, { rows, start, destination }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), deep = kind === 'deep', cells = kind === 'cells', pass = kind === 'pass', name = ([r, c]) => `${r},${c}`;
  const onto = place => SIDES.map(way => { const over = rollOver(rows, place, way); return cells ? over.slice(0, 1) : over; });
  // where the ball can really stop
  const stops = new Set([name(start)]); { const wait = [start]; for (const place of wait) for (const way of SIDES) { const end = rollOver(rows, place, way).at(-1); if (end && !stops.has(name(end))) { stops.add(name(end)); wait.push(end); } } }
  const want = stops.has(name(destination)), reached = [name(start)]; for (const text of reached) for (const over of onto(text.split(',').map(Number))) if (over.length && !reached.includes(name(over.at(-1)))) reached.push(name(over.at(-1)));
  const right = want === (reached.includes(name(destination)) || pass && reached.some(text => onto(text.split(',').map(Number)).flat().some(place => name(place) === name(destination))));
  const grid = makeGrid(tape, 0, rows, { high: mark => mark === '1' ? TALL : FLAT, pitch: 1.04 }), cellAt = ([r, c]) => grid.at(r, c), goal = cellAt(destination), first = cellAt(start), queue = deep ? null : makeQueue(tape, 1);
  // the floor stays empty until the ball stops somewhere
  grid.cells.forEach(cell => { if (cell.mark === '0') { at[cell.id].gone = true; grid.write(cell, ''); } });
  at[first.id].gone = false; at[goal.id].gone = false;
  const board = { sheets: [{ name: 'maze', ...grid.sheet }, ...deep ? [] : [{ name: 'queue', cols: 2, start: 1 }]] }, tags = first === goal ? [{ name: 'start and goal', id: goal.id, side: 'up', lane: IN }] : [{ name: 'start', id: first.id, side: 'up', lane: IN }, { name: 'goal', id: goal.id, side: 'up', lane: IN }];
  const from = new Map([[first, null]]), edges = [], done = new Set;
  let answer = false, told = false;
  const step = (lines, say, more) => snap(lines, say, { stops: from.size, done: done.size, tags, edges: edges.map(edge => [...edge]), ...more }), seat = (cell, lane, h = FLAT) => Object.assign(at[cell.id], { gone: false, lane, h }), quiet = () => { grid.cells.forEach(cell => { if (from.has(cell)) seat(cell, done.has(cell) ? DONE : KEPT); }); edges.forEach(edge => { edge[2] = IN; }); };
  const arrow = (a, b, lane) => { const old = edges.find(([x, y]) => x === a.id && y === b.id); if (old) old[2] = lane; else edges.push([a.id, b.id, lane, true]); };
  function finish(lines, last) {
    for (const key of Object.keys(vars)) delete vars[key];
    const path = [];
    grid.cells.forEach(cell => { if (from.has(cell)) seat(cell, DONE); });
    edges.forEach(edge => { edge[2] = IN; });
    for (let cell = last; cell; cell = from.get(cell)) { path.unshift(cell); at[cell.id].lane = right ? KEPT : BAD; if (from.get(cell)) arrow(from.get(cell), cell, right ? KEPT : BAD); }
    vars[lines[0]] = String(answer);
    const real = want ? 'the ball can stop at the goal' : 'the ball can never stop at the goal';
    step(lines, right ? `${cells || pass ? 'Right by luck: ' : 'Done. '}${cells || pass ? real[0] : real[0].toUpperCase()}${real.slice(1)}${want && path.length > 1 ? `, for example after ${w(KEPT, count(path.length - 1, 'roll'))}` : ''}.` : `Wrong answer: ${w(BAD, answer)}. But ${real}.`, { bad: !right, ids: path.length ? path.map(({ id }) => id) : null });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, rows, start, destination, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, stops: from.size };
  }

  step(['root'], first === goal ? 'The ball stands at the goal already.' : 'The ball rolls until something is in its way. It has to stop at the goal, not just roll past.');

  if (deep) {
    const path = [];
    let bar = null;
    const go = (cell, by) => {
      if (bar) tape.close(bar);
      bar = tape.open(NOW, 1);
      quiet();
      from.set(cell, by);
      path.forEach(({ id }) => { at[id].lane = KEPT; });
      seat(cell, NOW, .5);
      if (by) arrow(by, cell, NOW);
      path.push(cell);
      vars.stop = `row = ${cell.r}, col = ${cell.c}`;
      const hit = cell === goal;
      step([...hit ? ['ret'] : [], 'mark', 'stop', by ? 'next' : 'first'], by ? `From ${w(KEPT, placeOf(by))}, the ball rolls ${WAY[SIDES.findIndex(([down, right]) => Math.sign(cell.r - by.r) === down && Math.sign(cell.c - by.c) === right)]} and stops at ${w(NOW, placeOf(cell))}.${hit ? ' That is the goal.' : ''}` : `The ball starts at ${w(NOW, placeOf(cell))}. It tries to roll up, right, down and left.`, { ids: [cell.id, ...by ? [by.id] : []] });
      if (hit) return true;
      for (const over of onto([cell.r, cell.c])) if (over.length) { const next = cellAt(over.at(-1)); if (!from.has(next) && go(next, cell)) return true; }
      done.add(cell);
      path.pop();
      quiet();
      path.forEach(({ id }) => { at[id].lane = KEPT; });
      seat(cell, NOW, .5);
      vars.stop = `row = ${cell.r}, col = ${cell.c}`;
      step(['none', 'each', 'stop'], `From ${w(NOW, placeOf(cell))}, the ball gets nowhere new any more${path.length ? `, so it is back to ${w(KEPT, placeOf(path.at(-1)))}` : ''}.`, { depth: 2, ids: [cell.id] });
      return false;
    };
    answer = go(first, null);
    tape.close(bar);
    return finish([answer ? 'ret' : 'none'], answer ? goal : null);
  }

  const add = cell => { seat(cell, KEPT); return queue.push(cell.id, cell, { lane: KEPT, mark: shortPlace(cell) }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => placeOf(item)).join(', ')}]`; };
  let bar = tape.open(KEPT, 1);
  add(first);
  show();
  step(['first', 'one', 'queue', 'seen'], `The ball starts at ${w(KEPT, placeOf(first))}, so this is the first place in the queue.`, { ids: [first.id, ...queue.ids] });
  tape.close(bar);
  while (queue.size) {
    const cell = queue.shift(), fresh = [], known = [], joined = [];
    bar = tape.open(KEPT, 1);
    done.add(cell);
    quiet();
    seat(cell, NOW, .5);
    vars.take = `place = ${placeOf(cell)}`;
    if (cell === goal) {
      answer = true;
      show();
      step(['ret', 'take', 'loop'], `${w(NOW, placeOf(cell))} is the goal, ${cells && !want ? 'and this version says that the ball can stop there' : 'and the ball can stop there'}.`, { ids: [cell.id] });
      tape.close(bar);
      return finish(['ret'], cell);
    }
    let past = null, odd = null;
    for (const [k, over] of onto([cell.r, cell.c]).entries()) {
      if (!over.length) continue;
      if (pass && over.some(place => name(place) === name(destination)) && !past) {
        past = WAY[k];
        if (name(over.at(-1)) === name(destination)) { past = null; from.set(goal, cell); answer = true; arrow(cell, goal, NOW); seat(goal, NOW, .5); break; }
        from.set(goal, cell);
        arrow(cell, goal, want ? KEPT : BAD);
        seat(goal, want ? KEPT : BAD);
        answer = true;
        break;
      }
      const next = cellAt(over.at(-1));
      if (from.has(next)) { known.push(next); if (from.get(next) === cell || from.get(cell) !== next) arrow(cell, next, KEPT); continue; }
      from.set(next, cell);
      fresh.push(next);
      joined.push(add(next));
      arrow(cell, next, KEPT);
      if (cells && !told && !right && !stops.has(name(over.at(-1)))) odd ||= next;
    }
    show();
    if (answer) {
      delete vars.queue;
      const bad = !want;
      if (bad) bar.lane = BAD;
      step(['past', 'col', 'row', 'roll', 'from', 'each', 'take', 'loop'], past ? `The ball rolls ${past} from ${w(NOW, placeOf(cell))} and ${w(bad ? BAD : KEPT, 'past the goal')}. For this version, that is enough.` : `The ball rolls from ${placeOf(cell)} to ${w(NOW, placeOf(goal))}. That is the goal, and it stops there.`, { ids: [cell.id, goal.id], bad });
      tape.close(bar);
      return finish(['past'], goal);
    }
    if (odd) { told = true; bar.lane = BAD; at[odd.id].lane = BAD; }
    const list = fresh.map(next => w(KEPT, placeOf(next))).join(' ');
    step([...fresh.length ? ['add', 'mark'] : ['skip'], 'roll', 'from', 'each', 'take', 'loop'], odd ? `This version lets the ball stop at ${w(BAD, placeOf(odd))}. But nothing is in its way there, so ${w(BAD, 'it rolls on')}.`
      : `From ${w(NOW, placeOf(cell))}, the ball ${fresh.length ? `can get to ${fresh.length === 1 ? 'one new stop' : `${fresh.length} new stops`}: ${list}.` : 'only gets to stops that are known already.'}`, { ids: [cell.id, ...fresh.map(({ id }) => id), ...joined], bad: !!odd });
    joined.forEach(id => { at[id].lane = KEPT; });
    tape.close(bar);
  }
  delete vars.take;
  return finish(['none'], null);
}
