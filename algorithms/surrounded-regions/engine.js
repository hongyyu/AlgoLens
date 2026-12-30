/* Surrounded Regions, with no drawing in this file. trace(kind, { rows }) runs the real algorithm on a board of X and O, and records every step on a
   tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { border: {}, each: {}, direct: {}, corners: {} };

const SIDES_JAVA = '{ {-1, 0}, {0, 1}, {1, 0}, {0, -1} }';
const borderJava = kind => `import java.util.*;

class Solution {
    public void solve(char[][] board) {§root
        int m = board.length, n = board[0].length;
        Queue<int[]> queue = new ArrayDeque<>();§queue
        for (int r = 0; r < m; r++) {§rows
            for (int c = 0; c < n; c++) {§cols
                boolean border = r == 0 || c == 0 || r == m - 1 || c == n - 1;§border
                if (!border || board[r][c] == 'X') continue;
                // S is for safe
                board[r][c] = 'S';§mark
                queue.add(new int[] { r, c });§first
            }
        }
${kind === 'corners' ? `        // Mistake: two O that only touch at a corner are not one region
        int[][] steps = { {-1, 0}, {-1, 1}, {0, 1}, {1, 1}, {1, 0}, {1, -1}, {0, -1}, {-1, -1} };§steps` : `        int[][] steps = ${SIDES_JAVA};§steps`}
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            for (int[] step : steps) {§each
                int r = place[0] + step[0], c = place[1] + step[1];§beside
                if (r < 0 || c < 0 || r == m || c == n || board[r][c] != 'O') continue;§skip
                board[r][c] = 'S';§mark2
                queue.add(new int[] { r, c });§add
            }
        }
        // Whatever is still an O is surrounded
        for (char[] row : board) {§flip
            for (int c = 0; c < n; c++) row[c] = row[c] == 'S' ? 'O' : 'X';§back
        }
    }
}`;
const eachJava = `import java.util.*;

class Solution {
    public void solve(char[][] board) {§root
        int m = board.length, n = board[0].length;
        boolean[][] seen = new boolean[m][n];§seen
        int[][] steps = ${SIDES_JAVA};§steps
        for (int r = 0; r < m; r++) {§rows
            for (int c = 0; c < n; c++) {§cols
                if (board[r][c] == 'X' || seen[r][c]) continue;§known
                boolean open = false;§open
                // Nothing leaves this list, because the region can still turn into X
                List<int[]> region = new ArrayList<>();§region
                region.add(new int[] { r, c });§first
                seen[r][c] = true;§mark
                for (int i = 0; i < region.size(); i++) {§loop
                    int[] place = region.get(i);§take
                    for (int[] step : steps) {§each
                        int nr = place[0] + step[0], nc = place[1] + step[1];§beside
                        if (nr < 0 || nc < 0 || nr == m || nc == n) {§edge
                            open = true;§out
                        } else if (board[nr][nc] == 'O' && !seen[nr][nc]) {§skip
                            seen[nr][nc] = true;§mark2
                            region.add(new int[] { nr, nc });§add
                        }
                    }
                }
                if (open) continue;§safe
                for (int[] place : region) board[place[0]][place[1]] = 'X';§flip
            }
        }
    }§ret
}`;
const directJava = `class Solution {
    public void solve(char[][] board) {§root
        int m = board.length, n = board[0].length;
        for (int r = 1; r < m - 1; r++) {§rows
            for (int c = 1; c < n - 1; c++) {§cols
                if (board[r][c] == 'X') continue;§known
                // Mistake: this O can still hang together with one on the border
                board[r][c] = 'X';§flip
            }
        }
    }§ret
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : kind === 'direct' ? directJava : borderJava(kind));

// for every cell, whether it is an O that nobody can capture when a region goes on in these directions
function safeCells(rows, steps = SIDES) {
  const safe = rows.map(row => [...row].map(() => false)), [m, n] = [rows.length, rows[0].length];
  const spread = (r, c) => { if (rows[r]?.[c] !== 'O' || safe[r][c]) return; safe[r][c] = true; for (const [down, right] of steps) spread(r + down, c + right); };
  rows.forEach((row, r) => [...row].forEach((_, c) => { if (r === 0 || c === 0 || r === m - 1 || c === n - 1) spread(r, c); }));
  return safe;
}

function trace(kind, { rows }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), each = kind === 'each', direct = kind === 'direct';
  const grid = makeGrid(tape, 0, rows, { high: mark => mark === 'X' ? TALL : FLAT }), { m, n } = grid, all = grid.cells.filter(({ mark }) => mark === 'O'), onBorder = ({ r, c }) => r === 0 || c === 0 || r === m - 1 || c === n - 1;
  const safe = safeCells(rows), mine = kind === 'corners' ? safeCells(rows, AROUND) : safe, isSafe = ({ r, c }) => safe[r][c], stays = cell => direct ? onBorder(cell) : mine[cell.r][cell.c], right = all.every(cell => stays(cell) === isSafe(cell));
  const queue = direct ? null : makeQueue(tape, 1), seen = new Set, taken = new Set;
  const board = { sheets: [{ name: 'board', ...grid.sheet }, ...queue ? [{ name: each ? 'region' : 'queue', cols: 2, start: 1 }] : []] };
  const step = (lines, say, more) => snap(lines, say, { seen: seen.size, taken: taken.size, ...more }), list = cells => cells.map(cell => w(KEPT, placeOf(cell))).join(' '), show = () => { vars[each ? 'region' : 'queue'] = `[${queue.items.map(({ item }) => placeOf(item)).join(', ')}]`; };
  const add = (cell, lane = KEPT) => { seen.add(cell); if (!each) grid.write(cell, 'S'); at[cell.id].lane = lane; return queue.push(cell.id, cell, { lane, mark: shortPlace(cell) }); }, capture = cells => cells.forEach(cell => { taken.add(cell); grid.write(cell, 'X', TALL); });
  function finish(lines, luck) {
    for (const key of Object.keys(vars)) delete vars[key];
    all.forEach(cell => { grid.write(cell, stays(cell) ? 'O' : 'X', stays(cell) ? FLAT : TALL); at[cell.id].lane = stays(cell) === isSafe(cell) ? stays(cell) ? DONE : KEPT : BAD; });
    grid.cells.forEach(cell => { if (cell.mark === 'X') at[cell.id].lane = IN; });
    const odd = all.find(cell => stays(cell) !== isSafe(cell));
    step(lines, odd ? `Wrong answer: ${w(BAD, placeOf(odd))} ${isSafe(odd) ? 'was captured, but it is safe' : 'is still an O, but it is surrounded'}.` : luck || `Done. ${taken.size ? `${count(taken.size, 'cell was', 'cells were')} surrounded and ${taken.size === 1 ? 'is' : 'are'} X now.` : 'No O was surrounded.'}`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, rows, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: rows.map((row, r) => [...row].map((mark, c) => mark === 'O' && !stays({ r, c }) ? 'X' : mark).join('')), right, taken: taken.size };
  }

  step(['root'], all.length ? 'An O is captured, unless it hangs together with an O on the border. Corners do not count.' : 'There is no O at all.');

  if (direct) {
    let told = false;
    for (const cell of all.filter(cell => !onBorder(cell))) {
      const bar = tape.open(NOW, 1), odd = isSafe(cell) && !told, lane = odd ? BAD : NOW;
      told ||= odd;
      if (odd) bar.lane = BAD;
      seen.add(cell);
      capture([cell]);
      at[cell.id].lane = lane;
      vars.rows = `r = ${cell.r}`; vars.cols = `c = ${cell.c}`;
      step(['flip', 'cols', 'rows'], odd ? `${w(BAD, placeOf(cell))} becomes an X too. But it ${w(BAD, 'hangs together')} with an O on the border.` : `${w(NOW, placeOf(cell))} is not on the border, so this version turns it into an X.`, { bad: odd, ids: [cell.id] });
      at[cell.id].lane = DONE;
      tape.close(bar);
    }
    return finish(['ret'], 'Right by luck: every safe O was on the border itself.');
  }

  if (each) {
    for (const start of all) {
      if (seen.has(start)) continue;
      const bar = tape.open(KEPT, 1);
      let open = false, left = 0;
      all.forEach(cell => { at[cell.id].lane = seen.has(cell) ? DONE : IN; });
      vars.rows = `r = ${start.r}`; vars.cols = `c = ${start.c}`;
      const first = add(start, NOW);
      vars.open = 'open = false';
      show();
      step(['first', 'mark', 'region', 'open', 'cols', 'rows'], `${w(NOW, placeOf(start))} is an O that nobody has looked at, so a new region starts here.`, { ids: [start.id, first] });
      at[first].lane = KEPT;
      while (left < queue.size) {
        const { id, item: cell } = queue.items[left], next = grid.beside(cell).filter(other => other.mark === 'O' && !seen.has(other)), border = onBorder(cell), news = border && !open;
        at[cell.id].lane = at[id].lane = NOW;
        const ids = next.map(other => add(other));
        open ||= border;
        vars.loop = `i = ${left}`; vars.take = `place = ${placeOf(cell)}`; vars.open = `open = ${open}`;
        show();
        step([...news ? ['out', 'edge'] : [], ...next.length ? ['add', 'mark2'] : [], 'skip', 'beside', 'each', 'take', 'loop'],
          `${w(NOW, placeOf(cell))} is ${border ? 'on the border, so nobody can capture this region' : 'not on the border'}.${next.length ? ` ${next.length > 1 ? 'These join' : 'This joins'} it: ${list(next)}.` : ' No other O is beside it.'}`, { depth: 2, ids: [cell.id, id, ...next.map(({ id }) => id), ...ids] });
        at[cell.id].lane = at[id].lane = DONE;
        left++;
      }
      const cells = queue.items.map(({ item }) => item), ids = [...queue.ids];
      if (!open) capture(cells);
      cells.forEach(cell => { at[cell.id].lane = open ? DONE : KEPT; });
      while (queue.size) queue.shift();
      delete vars.loop; delete vars.take;
      step([open ? 'safe' : 'flip'], open ? `The region touches the border, so ${cells.length === 1 ? `${placeOf(cells[0])} stays O` : `all ${cells.length} cells stay O`}.` : `The region does not touch the border, so ${cells.length === 1 ? `${w(KEPT, placeOf(cells[0]))} becomes X` : `${w(KEPT, `all ${cells.length} cells`)} become X`}.`, { depth: 2, ids: [...cells.map(({ id }) => id), ...ids] });
      delete vars.region; delete vars.open;
      tape.close(bar);
    }
    return finish(['ret']);
  }

  const first = all.filter(onBorder);
  let bar, told = false;
  if (first.length) {
    bar = tape.open(NOW, 1);
    first.forEach(cell => add(cell));
    show();
    step(['first', 'mark', 'border', 'queue', 'cols', 'rows'], first.length === 1 ? `${w(KEPT, placeOf(first[0]))} is the only O on the border. Nobody can capture it, so it joins the queue as S for safe.` : `${w(KEPT, `${first.length} cells`)} with an O are on the border. They are safe, so they turn into S and join the queue.`, { ids: [...first.map(({ id }) => id), ...queue.ids] });
    tape.close(bar);
  } else {
    bar = tape.open(NOW, 1);
    step(['rows', 'cols', 'border', 'queue'], 'There is no O on the border, so nothing joins the queue.');
    tape.close(bar);
  }
  while (queue.size) {
    const cell = queue.shift(), next = grid.beside(cell, kind === 'corners' ? AROUND : SIDES).filter(other => other.mark === 'O' && !seen.has(other)), odd = told ? null : next.find(other => !isSafe(other));
    bar = tape.open(KEPT, 1);
    at[cell.id].lane = NOW;
    const ids = next.map(other => add(other, other === odd ? BAD : KEPT));
    if (odd) { told = true; bar.lane = BAD; }
    vars.take = `place = ${placeOf(cell)}`;
    show();
    step([...next.length ? ['add', 'mark2'] : ['skip'], 'beside', 'each', 'take', 'loop'], odd ? `${w(BAD, placeOf(odd))} only touches ${w(NOW, placeOf(cell))} ${w(BAD, 'at a corner')}, but this version calls it safe too.`
      : `${w(NOW, placeOf(cell))} leaves the queue. ${next.length ? `Every O beside it is safe too: ${list(next)}.` : 'No other O is beside it.'}`, { ids: [cell.id, ...next.map(({ id }) => id), ...ids], bad: !!odd });
    ids.forEach(id => { at[id].lane = KEPT; });
    next.forEach(({ id }) => { at[id].lane = KEPT; });
    at[cell.id].lane = DONE;
    tape.close(bar);
  }
  delete vars.take; delete vars.queue;
  capture(all.filter(cell => !seen.has(cell)));
  return finish(['back', 'flip'], kind === 'corners' ? 'Right by luck: no safe O touches a surrounded one at a corner.' : '');
}
