/* Pacific Atlantic Water Flow, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the heights of an island, and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { oceans: {}, each: {}, down: {}, equal: {} };

const oceansJava = kind => `import java.util.*;

class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] heights) {§root
        int m = heights.length, n = heights[0].length;
        Queue<int[]> west = new ArrayDeque<>(), east = new ArrayDeque<>();§queues
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (r == 0 || c == 0) west.add(new int[] { r, c });§west
                if (r == m - 1 || c == n - 1) east.add(new int[] { r, c });§east
            }
        }
        boolean[][] pacific = climb(heights, west);§pacific
        boolean[][] atlantic = climb(heights, east);§atlantic
        List<List<Integer>> both = new ArrayList<>();§both
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (pacific[r][c] && atlantic[r][c]) both.add(List.of(r, c));§sum
            }
        }
        return both;§ret
    }

    // Finds all cells whose water gets to one of these
    private boolean[][] climb(int[][] heights, Queue<int[]> queue) {§queue
        int[][] steps = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§steps
        boolean[][] seen = new boolean[heights.length][heights[0].length];§seen
        for (int[] place : queue) seen[place[0]][place[1]] = true;§first
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            for (int[] step : steps) {§each
                int r = place[0] + step[0], c = place[1] + step[1];§beside
                if (r < 0 || c < 0 || r == heights.length || c == heights[0].length || seen[r][c]) continue;§skip
                ${kind === 'down' ? `// Mistake: this goes against the flow, so the way leads up and not down
                if (heights[r][c] > heights[place[0]][place[1]]) continue;§low` : kind === 'equal' ? `// Mistake: water also flows on to a cell that is just as high
                if (heights[r][c] <= heights[place[0]][place[1]]) continue;§low` : `// This goes against the flow, so the way never leads down
                if (heights[r][c] < heights[place[0]][place[1]]) continue;§low`}
                seen[r][c] = true;§mark
                queue.add(new int[] { r, c });§add
            }
        }
        return seen;§done
    }
}`;
const eachJava = `import java.util.*;

class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] heights) {§root
        List<List<Integer>> both = new ArrayList<>();§both
        for (int r = 0; r < heights.length; r++) {§rows
            for (int c = 0; c < heights[0].length; c++) {§cols
                if (flow(heights, r, c)) both.add(List.of(r, c));§sum
            }
        }
        return both;§ret
    }

    // Follows the water of one cell, and says if it gets to both oceans
    private boolean flow(int[][] heights, int row, int col) {§flow
        int m = heights.length, n = heights[0].length;
        int[][] steps = { {-1, 0}, {0, 1}, {1, 0}, {0, -1} };§steps
        boolean[][] seen = new boolean[m][n];§seen
        seen[row][col] = true;§mark
        Queue<int[]> queue = new ArrayDeque<>();§queue
        queue.add(new int[] { row, col });§first
        boolean pacific = false, atlantic = false;§oceans
        while (!queue.isEmpty()) {§loop
            int[] place = queue.remove();§take
            if (place[0] == 0 || place[1] == 0) pacific = true;§pacific
            if (place[0] == m - 1 || place[1] == n - 1) atlantic = true;§atlantic
            for (int[] step : steps) {§each
                int r = place[0] + step[0], c = place[1] + step[1];§beside
                if (r < 0 || c < 0 || r == m || c == n || seen[r][c]) continue;§skip
                if (heights[r][c] > heights[place[0]][place[1]]) continue;§low
                seen[r][c] = true;§mark2
                queue.add(new int[] { r, c });§add
            }
        }
        return pacific && atlantic;§done
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : oceansJava(kind));

const goesOn = { oceans: (from, to) => to >= from, down: (from, to) => to <= from, equal: (from, to) => to > from };

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), each = kind === 'each', m = list.length, n = list[0].length, high = tallness(list.flat());
  const land = makeGrid(tape, 0, list, { high, pitch: 1.2 }), reach = makeGrid(tape, 1, list.map(row => row.map(() => '')), { high: () => FLAT, pitch: 1.2 }), queue = each ? null : makeQueue(tape, 2), { cells } = land, twin = ({ r, c }) => reach.at(r, c);
  const shores = [({ r, c }) => r === 0 || c === 0, ({ r, c }) => r === m - 1 || c === n - 1], names = ['Pacific', 'Atlantic'];
  const search = (starts, on) => { const seen = new Set(starts), wait = [...starts]; for (const cell of wait) for (const other of land.beside(cell)) if (!seen.has(other) && on(cell.mark, other.mark)) { seen.add(other); wait.push(other); } return seen; };
  const real = shores.map(shore => search(cells.filter(shore), goesOn.oceans)), mine = each ? real : shores.map(shore => search(cells.filter(shore), goesOn[kind])), inBoth = sets => cells.filter(cell => sets.every(set => set.has(cell))), want = inBoth(real), answer = inBoth(mine), right = want.length === answer.length && want.every((cell, i) => cell === answer[i]);
  const board = { sheets: [{ name: 'heights', ...land.sheet }, { name: 'reaches', ...reach.sheet, beside: true }, ...each ? [] : [{ name: 'queue', cols: 2, start: 1 }]] };
  let both = 0, told = false;
  const known = [new Set, new Set], sea = cell => (known[0].has(cell) ? 'P' : '') + (known[1].has(cell) ? 'A' : ''), write = cell => { reach.write(twin(cell), sea(cell)); }, paint = (cell, lane) => { at[cell.id].lane = at[twin(cell).id].lane = lane; };
  const step = (lines, say, more) => snap(lines, say, { done: known.reduce((sum, set) => sum + set.size, 0), both, ...more }), shoreTrays = (k, lane = KEPT) => { const first = .3; return { trays: { 0: k ? [[lane, first, first + n, m - 1], [lane, first + n - 1, first + n]] : [[lane, first, first + n, 0], [lane, first, first + 1]] } }; };
  function finish(lines) {
    for (const key of Object.keys(vars)) delete vars[key];
    cells.forEach(cell => paint(cell, answer.includes(cell) ? want.includes(cell) ? KEPT : BAD : want.includes(cell) ? BAD : DONE));
    both = answer.length;
    vars.ret = `[${answer.map(({ r, c }) => `[${r}, ${c}]`).join(', ')}]`;
    const extra = answer.find(cell => !want.includes(cell)), lost = want.find(cell => !answer.includes(cell)), lucky = kind === 'down' ? 'Right by luck: both ways lead to the same cells here.' : kind === 'equal' ? 'Right by luck: no cell needs one that is just as high.' : '';
    step(lines, right ? lucky || `Done. The water of ${w(KEPT, count(answer.length, 'cell'))} gets to both oceans.` : extra ? `Wrong answer: ${w(BAD, placeOf(extra))} is in the list, but its water does not get to both oceans.` : `Wrong answer: ${w(BAD, placeOf(lost))} is missing, but its water gets to both oceans.`, { bad: !right });
    tape.close(whole);
    if (queue) board.sheets[2].cols = Math.max(2, queue.most);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: answer.map(({ r, c }) => [r, c]), right };
  }

  step(['root'], 'The Pacific is behind and on the left, the Atlantic in front and on the right of the island.');

  if (each) {
    for (const cell of cells) {
      const bar = tape.open(NOW, 1), over = search([cell], (from, to) => to <= from), seas = shores.map(shore => [...over].some(shore));
      cells.forEach(other => paint(other, over.has(other) ? KEPT : known.some(set => set.has(other)) ? DONE : IN));
      cells.forEach(other => { at[twin(other).id].lane = other === cell ? NOW : known.some(set => set.has(other)) ? DONE : IN; });
      at[cell.id].lane = NOW;
      seas.forEach((there, k) => { if (there) known[k].add(cell); });
      write(cell);
      if (seas.every(Boolean)) both++;
      vars.rows = `r = ${cell.r}`; vars.cols = `c = ${cell.c}`; vars.done = `${seas.every(Boolean)}`;
      vars.both = `[${cells.slice(0, cells.indexOf(cell) + 1).filter(other => known.every(set => set.has(other))).map(({ r, c }) => `[${r}, ${c}]`).join(', ')}]`;
      step([...seas.every(Boolean) ? ['sum'] : ['done'], 'flow', 'cols', 'rows'], `The water of ${w(NOW, placeOf(cell))} ${over.size > 1 ? `flows on over ${w(KEPT, count(over.size - 1, 'cell'))} and ` : ''}${seas.every(Boolean) ? 'gets to both oceans' : seas.some(Boolean) ? `only gets to the ${names[seas.indexOf(true)]}` : 'stays on the island'}.`, { on: 1, ids: [cell.id, twin(cell).id, ...[...over].map(({ id }) => id)] });
      tape.close(bar);
    }
    return finish(['ret']);
  }

  shores.forEach((shore, k) => {
    const start = cells.filter(shore), bar = tape.open(k ? NOW : KEPT, 1), set = known[k], add = (cell, lane = KEPT) => { set.add(cell); write(cell); if (k && known[0].has(cell)) both++; paint(cell, lane); return queue.push(cell.id, cell, { lane, mark: shortPlace(cell) }); }, show = () => { vars.queue = `[${queue.items.map(({ item }) => placeOf(item)).join(', ')}]`; };
    cells.forEach(cell => paint(cell, IN));
    start.forEach(cell => add(cell));
    show();
    step(['first', 'queue', k ? 'atlantic' : 'pacific', k ? 'east' : 'west'], `The ${names[k]} touches ${w(KEPT, count(start.length, 'cell'))}. Their water gets there, so they join the queue.`, { on: 2, ids: queue.ids, ...shoreTrays(k) });
    while (queue.size) {
      const cell = queue.shift(), near = land.beside(cell).filter(other => !set.has(other)), next = near.filter(other => goesOn[kind](cell.mark, other.mark)), better = near.filter(other => goesOn.oceans(cell.mark, other.mark));
      const extra = next.find(other => !better.includes(other)), lost = better.find(other => !next.includes(other)), odd = right || told ? null : extra || lost;
      paint(cell, NOW);
      const ids = next.map(other => add(other, other === odd ? BAD : KEPT)), list = next.map(other => w(KEPT, placeOf(other))).join(' ');
      if (odd) { told = true; bar.lane = BAD; paint(odd, BAD); }
      vars.take = `place = ${placeOf(cell)}`;
      show();
      step([...odd && odd === lost ? ['low'] : [], ...next.length ? ['add', 'mark'] : odd ? [] : ['skip'], ...odd && odd === extra ? ['low'] : [], 'beside', 'each', 'take', 'loop'], !odd ? `${w(NOW, placeOf(cell))} is ${w(NOW, cell.mark)}. ${next.length ? kind === 'down' ? `This version goes on to ${list}.` : `The water of ${list} can flow there.` : kind === 'down' ? 'Every new cell beside it is higher, or there is none.' : kind === 'equal' ? 'No new cell beside it is higher.' : 'No new water can flow there.'}`
        : odd === extra ? `${w(BAD, placeOf(odd))} is only ${odd.mark}. Its water ${w(BAD, 'cannot flow up')} to ${w(NOW, placeOf(cell))}, which is ${cell.mark}, but it joins the queue.`
        : `${w(BAD, placeOf(odd))} is ${odd.mark}${odd.mark === cell.mark ? ' too' : ''}, so its water can flow to ${w(NOW, placeOf(cell))}. But this version ${w(BAD, 'leaves it out')}.`, { depth: 2, on: 2, ids: [cell.id, ...next.map(({ id }) => id), ...ids, ...odd ? [odd.id] : []], bad: !!odd });
      if (odd) paint(odd, set.has(odd) ? KEPT : IN);
      ids.forEach(id => { at[id].lane = KEPT; });
      paint(cell, DONE);
    }
    delete vars.take; delete vars.queue;
    tape.close(bar);
  });
  return finish(['ret']);
}
