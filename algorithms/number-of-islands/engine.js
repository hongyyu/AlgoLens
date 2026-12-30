/* Number of Islands, with no drawing in this file. trace(kind, { rows }) runs the real algorithm on a grid of 1 for land and 0 for water, and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, corners: {}, down: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public int numIslands(char[][] grid) {§root
        ${kind === 'corners' ? `// Mistake: two pieces of land that only touch at a corner are not one island
        int[][] steps = { {-1, 0}, {-1, 1}, {0, 1}, {1, 1}, {1, 0}, {1, -1}, {0, -1}, {-1, -1} };§steps` : kind === 'down' ? `// Mistake: an island can also go on to the left or up
        int[][] steps = { {0, 1}, {1, 0} };§steps` : `int[][] steps = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§steps`}
        int count = 0;§count
        for (int r = 0; r < grid.length; r++) {§rows
            for (int c = 0; c < grid[0].length; c++) {§cols
                if (grid[r][c] == '0') continue;§water
                count++;§new
                Queue<int[]> queue = new ArrayDeque<>();§queue
                queue.add(new int[] { r, c });§first
                grid[r][c] = '0';§sink
                while (!queue.isEmpty()) {§loop
                    int[] place = queue.remove();§take
                    for (int[] step : steps) {§each
                        int nr = place[0] + step[0], nc = place[1] + step[1];§beside
                        if (nr < 0 || nc < 0 || nr == grid.length || nc == grid[0].length || grid[nr][nc] == '0') continue;§skip
                        // It turns into water right away, so it joins the queue only once
                        grid[nr][nc] = '0';§sink2
                        queue.add(new int[] { nr, nc });§add
                    }
                }
            }
        }
        return count;§ret
    }
}`;
const deepJava = `class Solution {
    public int numIslands(char[][] grid) {§root
        int count = 0;§count
        for (int r = 0; r < grid.length; r++) {§rows
            for (int c = 0; c < grid[0].length; c++) {§cols
                if (grid[r][c] == '0') continue;§water
                count++;§new
                sink(grid, r, c);§first
            }
        }
        return count;§ret
    }

    // Turns this land and all land that hangs together with it into water
    private void sink(char[][] grid, int r, int c) {§call
        if (r < 0 || c < 0 || r == grid.length || c == grid[0].length || grid[r][c] == '0') return;§skip
        grid[r][c] = '0';§sink
        sink(grid, r - 1, c);§up
        sink(grid, r, c + 1);§right
        sink(grid, r + 1, c);§below
        sink(grid, r, c - 1);§left
    }
}`;
const listing = kind => javaLines(kind === 'deep' ? deepJava : queueJava(kind));

const STEPS = { corners: AROUND, down: [[0, 1], [1, 0]] };
// the number of its island for every piece of land, 0 for water, when an island goes on in these directions
function islands(rows, steps = SIDES) {
  const number = rows.map(row => [...row].map(() => 0));
  let found = 0;
  const spread = (r, c) => { if (rows[r]?.[c] !== '1' || number[r][c]) return; number[r][c] = found; for (const [down, right] of steps) spread(r + down, c + right); };
  rows.forEach((row, r) => [...row].forEach((mark, c) => { if (mark === '1' && !number[r][c]) { found++; spread(r, c); } }));
  return { number, found };
}

function trace(kind, { rows }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), deep = kind === 'deep', real = islands(rows), mine = islands(rows, STEPS[kind]), right = mine.found === real.found;
  const grid = makeGrid(tape, 0, rows, { high: mark => mark === '1' ? TALL : FLAT }), queue = deep ? null : makeQueue(tape, 1), land = grid.cells.filter(({ mark }) => mark === '1'), sunk = new Set, islandOf = ({ r, c }) => real.number[r][c];
  const board = { sheets: [{ name: 'grid', ...grid.sheet }, ...deep ? [] : [{ name: 'queue', cols: 2, start: 1 }]] };
  let found = 0, seen = 0, told = false;
  const step = (lines, say, more) => snap(lines, say, { seen, found, ...more });
  const sink = (cell, lane) => { sunk.add(cell); grid.write(cell, '0', FLAT); at[cell.id].lane = lane; };
  const rest = () => { grid.cells.forEach(cell => { at[cell.id].lane = sunk.has(cell) ? DONE : IN; }); };
  const show = () => { vars.count = `count = ${found}`; if (queue) vars.queue = `[${queue.items.map(({ item }) => placeOf(item)).join(', ')}]`; };
  const add = (cell, lane = KEPT) => { sink(cell, lane); return queue.push(cell.id, cell, { lane, mark: shortPlace(cell) }); };
  function finish() {
    for (const key of Object.keys(vars)) delete vars[key];
    vars.ret = `${found}`;
    // the land comes up again, and every piece has the number of its island
    grid.cells.forEach(cell => { const k = islandOf(cell); grid.write(cell, k ? k : cell.mark, k ? TALL : FLAT); at[cell.id].lane = k ? KEPT : IN; });
    const all = `There ${real.found === 1 ? 'is' : 'are'} ${count(real.found, 'island')}`, luck = kind === 'corners' ? 'no two islands touch at a corner' : 'no island goes on to the left or up';
    step(['ret'], !right ? `Wrong answer: ${w(BAD, count(found, 'island'))}. There ${real.found === 1 ? 'is' : 'are'} ${real.found}, and every piece of land has the number of its own.` : STEPS[kind] ? `Right by luck: ${luck}. ${all}.` : `Done. ${all}${real.found ? ', and every piece of land has the number of its own' : ''}.`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, rows, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: found, right };
  }

  step(['root'], land.length ? 'Land that hangs together is one island. Only its four sides count, and not its corners.' : 'There is no land at all.');
  for (const start of land) {
    if (sunk.has(start)) continue;
    const bar = tape.open(KEPT, 1), again = kind === 'down' && !told && [...sunk].some(cell => islandOf(cell) === islandOf(start));
    told ||= again;
    found++;
    rest();
    if (again) bar.lane = BAD;
    vars.rows = `r = ${start.r}`; vars.cols = `c = ${start.c}`;
    const lead = again ? `${w(BAD, placeOf(start))} counts as a new island. But it ${w(BAD, 'belongs to one')} that was found already.` : `There is land at ${w(NOW, placeOf(start))}, so this is island number ${found}.`;

    if (deep) {
      const path = [];
      const go = (cell, line) => {
        seen++;
        path.forEach(({ id }) => { at[id].lane = KEPT; });
        sink(cell, NOW);
        const from = path.at(-1);
        path.push(cell);
        vars.call = `r = ${cell.r}, c = ${cell.c}`;
        show();
        step(['sink', 'call', line, ...from ? [] : ['new', 'cols', 'rows']], from ? `The land at ${w(NOW, placeOf(cell))} beside ${w(KEPT, placeOf(from))} is next. It turns into water.` : `${lead} It turns into water.`, { depth: from ? 2 : 1, ids: [cell.id, ...from ? [from.id] : []] });
        ['up', 'right', 'below', 'left'].forEach((line, k) => { const next = grid.at(cell.r + SIDES[k][0], cell.c + SIDES[k][1]); if (next && next.mark === '1' && !sunk.has(next)) go(next, line); });
        path.pop();
        at[cell.id].lane = DONE;
      };
      go(start, 'first');
      delete vars.call;
      tape.close(bar);
      continue;
    }

    const first = add(start, again ? BAD : NOW);
    show();
    step(['new', 'first', 'sink', 'queue', 'cols', 'rows'], `${lead}`, { ids: [start.id, first], bad: again });
    at[first].lane = KEPT;
    while (queue.size) {
      const cell = queue.shift(), next = grid.beside(cell, STEPS[kind]).filter(other => other.mark === '1' && !sunk.has(other)), odd = kind === 'corners' && !told ? next.find(other => islandOf(other) !== islandOf(cell)) : null;
      seen++;
      rest();
      queue.items.forEach(({ item }) => { at[item.id].lane = KEPT; });
      at[cell.id].lane = NOW;
      const ids = next.map(other => add(other, other === odd ? BAD : KEPT));
      if (odd) { told = true; bar.lane = BAD; }
      vars.take = `place = ${placeOf(cell)}`;
      show();
      step([...next.length ? ['add', 'sink2'] : ['skip'], 'beside', 'each', 'take', 'loop'], odd ? `${w(BAD, placeOf(odd))} only touches ${w(NOW, placeOf(cell))} ${w(BAD, 'at a corner')}, but it joins the queue too.`
        : `${w(NOW, placeOf(cell))} leaves the queue. ${next.length ? `The land beside it joins: ${next.map(other => w(KEPT, placeOf(other))).join(' ')}.` : 'There is no more land beside it.'}`, { depth: 2, ids: [cell.id, ...next.map(({ id }) => id), ...ids], bad: !!odd });
      ids.forEach(id => { at[id].lane = KEPT; });
    }
    delete vars.take;
    tape.close(bar);
  }
  return finish();
}
