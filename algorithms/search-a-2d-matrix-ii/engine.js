/* Search a 2D Matrix II, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm on a matrix and records every step on
   a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { corner: {}, each: {}, first: {}, flat: {} };

const walkJava = first => `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {§root
${first ? `        // Mistake: from here, the numbers get larger to the right and further down as well
        int row = 0, col = 0;§start
        while (row < matrix.length && col < matrix[0].length) {§loop` : `        // From here, the numbers get smaller to the left and larger further down
        int row = 0, col = matrix[0].length - 1;§start
        while (row < matrix.length && col >= 0) {§loop`}
            if (matrix[row][col] == target) return true;§hit
${first ? `            if (matrix[row][col] < target) col++;§side` : `            if (matrix[row][col] > target) col--;§side`}
            else row++;§down
        }
        return false;§none
    }
}`;
const eachJava = `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {§root
        for (int[] row : matrix) {§each
            int low = 0, high = row.length - 1;§range
            while (low <= high) {§loop
                int mid = low + (high - low) / 2;§mid
                if (row[mid] == target) return true;§hit
                if (row[mid] < target) low = mid + 1;§low
                else high = mid - 1;§high
            }
        }
        return false;§none
    }
}`;
const flatJava = `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {§root
        // Mistake: a row can start with a smaller number than the one before ends with
        int cols = matrix[0].length, low = 0, high = matrix.length * cols - 1;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            int v = matrix[mid / cols][mid % cols];§cell
            if (v == target) return true;§hit
            if (v < target) low = mid + 1;§low
            else high = mid - 1;§high
        }
        return false;§none
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : kind === 'flat' ? flatJava : walkJava(kind === 'first'));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, rows = list.length, cols = list[0].length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), seen = target;
  const cell = list.map((row, r) => row.map((v, col) => tape.add(v, { row: r, col, lane: KEPT }))), cells = cell.flat(), there = list.flatMap((row, r) => row.flatMap((v, c) => v === target ? [[r, c]] : [])), spot = ([r, c]) => `row ${r} and column ${c}`;
  const most = Math.max(cols, { corner: rows + cols - 1, first: rows + cols - 1, each: rows * (Math.floor(Math.log2(cols)) + 1), flat: Math.floor(Math.log2(rows * cols)) + 1 }[kind]);
  const board = { sheets: [{ name: 'matrix', cols, rows }, { name: 'looked at', cols: most, start: 1 }] }, looked = [];
  // what is still possible is blue, row by row from one column to another
  let open = list.map(() => [0, cols - 1]);
  const possible = ([r, c]) => c >= open[r][0] && c <= open[r][1], left = () => open.reduce((sum, [from, to]) => sum + Math.max(0, to - from + 1), 0);
  const paint = () => cells.forEach((id, i) => { at[id].lane = possible([Math.floor(i / cols), i % cols]) ? KEPT : DONE; });
  const trays = () => ({ 0: open.flatMap(([from, to], r) => from <= to ? [[KEPT, from, to + 1, r, r]] : []) });
  const step = (lines, say, more) => snap(lines, say, { looks: looked.length, left: left(), trays: trays(), ...more });
  const look = (r, c) => { looked.forEach(id => { at[id].lane = DONE; }); const id = tape.copy(cell[r][c]); looked.push(id); Object.assign(at[id], { sheet: 1, row: 0, col: looked.length - 1, gone: false, lane: NOW }); at[cell[r][c]].lane = NOW; return [cell[r][c], id]; };
  const end = more => { tape.close(all); return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, looks: looked.length, ...more }; };
  function finish(answer, lines, say, at0 = there[0]) {
    const right = answer === there.length > 0;
    for (const key of ['start', 'range', 'each']) delete vars[key];
    cells.forEach((id, i) => { at[id].lane = at0 && i === at0[0] * cols + at0[1] ? KEPT : DONE; });
    looked.forEach(id => { at[id].lane = DONE; });
    step(lines, say, { bad: !right, left: at0 ? 1 : 0, ids: at0 ? [cell[at0[0]][at0[1]]] : null, trays: at0 ? { 0: [[KEPT, at0[1], at0[1] + 1, at0[0], at0[0]]] } : {} });
    return end({ answer, right });
  }
  const none = () => finish(false, ['none'], kind === 'corner' || kind === 'each' ? `Done. Nothing is left, so ${seen} is not in the matrix.` : there.length ? `Wrong answer: false. But ${w(KEPT, target)} stands in ${spot(there[0])}.` : `Right by luck: ${seen} is not in the matrix anyway.`);
  const found = p => finish(true, ['hit'], kind === 'corner' || kind === 'each' ? `Done. ${w(KEPT, target)} stands in ${spot(p)}, and it took ${count(looked.length, 'look')} to find it.` : `Right by luck: ${w(KEPT, target)} was found before it could be ruled out.`, p);
  // a mistake rules out the last one that could have been found
  const loses = before => there.some(before) && !there.some(possible) ? there.findLast(before) : null, was = () => { const old = open; return ([r, c]) => c >= old[r][0] && c <= old[r][1]; };

  if (kind === 'corner' || kind === 'first') {
    const first = kind === 'first';
    let r = 0, c = first ? 0 : cols - 1;
    const note = () => { vars.start = `row = ${r}, col = ${c}`; };
    note();
    step(['start', 'root'], first ? `This version starts in the top left corner, with the smallest number.` : `From the top right corner, every number on the left is smaller, and every one below is larger.`, { ids: [cell[r][c]], tags: [{ name: 'start', id: cell[r][c], side: 'up', lane: KEPT }] });
    while (r < rows && c >= 0 && c < cols) {
      const bar = tape.open(NOW, 1), v = list[r][c], ids = look(r, c), before = was();
      step(['loop'], `The number in row ${r} and column ${c} is ${w(NOW, v)}.`, { ids });
      if (v === target) { step(['hit'], `${w(NOW, v)} is the target.`, { depth: 2, ids }); tape.close(bar); return found([r, c]); }
      const side = first ? v < target : v > target, at0 = [r, c];
      if (side) { const gone = c; open = open.map(([from, to]) => first ? [Math.max(from, gone + 1), to] : [from, Math.min(to, gone - 1)]); c += first ? 1 : -1; } else { open = open.map((span, i) => i === r ? [0, -1] : span); r++; }
      const lost = first ? loses(before) : null;
      paint();
      at[cell[at0[0]][at0[1]]].lane = NOW;
      if (lost) at[cell[lost[0]][lost[1]]].lane = BAD;
      note();
      bar.lane = lost ? BAD : side ? NOW : KEPT;
      const where = side ? `column ${at0[1]}` : `row ${at0[0]}`, why = `${w(NOW, v)} is ${v < target ? 'smaller' : 'larger'} than ${seen}`;
      step([side ? 'side' : 'down', 'loop'], lost ? `${why}, so this version goes ${side ? 'right' : 'down'}. But ${w(BAD, `${target} stands in ${spot(lost)}`)}.`
        : first ? `${why}, so this version goes ${side ? 'right' : 'down'}.` : side ? `${why}, and everything below is larger still. So ${where} is ruled out.` : `${why}, and everything on the left is smaller still. So ${where} is ruled out.`, { depth: 2, ids: lost ? [...ids, cell[lost[0]][lost[1]]] : ids, bad: !!lost });
      tape.close(bar);
    }
    return none();
  }

  if (kind === 'each') {
    step(['root'], `Every row is sorted, so a binary search can look for ${seen} in each of them.`);
    let rounds = 0;
    for (let r = 0; r < rows; r++) {
      const hunt = Object.assign(makeHunt(tape, 0, cell[r], { row: r }), { rounds });
      open = open.map((span, i) => i < r ? [0, -1] : span);
      paint(); hunt.note();
      vars.each = `row ${r}`;
      step(['range', 'each'], `Now row ${r}.`, { ids: cell[r] });
      let hit = null;
      while (hunt.low <= hunt.high && hit === null) hit = hunt.round((lines, say, more) => { open[r] = [hunt.low, hunt.high]; paint(); at[cell[r][hunt.mid]].lane = NOW; step(lines, say, { ...more, tags: hunt.look().tags, ids: [cell[r][hunt.mid], looked.at(-1)] }); }, mid => { look(r, mid); return { say: `${hunt.where('column')} The number there is ${w(NOW, list[r][mid])}.` }; }, mid => {
        const v = list[r][mid];
        return v === target ? { lines: ['hit'], hit: mid, say: `${w(NOW, v)} is the target.` } : v < target ? { lines: ['low'], low: mid + 1, hit: null, say: `${w(NOW, v)} is smaller than ${seen}, so low goes to ${mid + 1}.` } : { lines: ['high'], high: mid - 1, hit: null, say: `${w(NOW, v)} is larger than ${seen}, so high goes to ${mid - 1}.` };
      }).hit;
      rounds = hunt.rounds;
      if (hit !== null) return found([r, hit]);
    }
    open = open.map(() => [0, -1]);
    return none();
  }

  // as one long row, which it is not
  let low = 0, high = rows * cols - 1;
  const note = () => { vars.range = `low = ${low}, high = ${high}`; }, spans = () => { open = list.map((_, r) => [Math.max(0, low - r * cols), Math.min(cols - 1, high - r * cols)]); };
  note();
  step(['root'], `This version takes the matrix for one long sorted row of ${count(rows * cols, 'number')}, as in question 74.`);
  while (low <= high) {
    const bar = tape.open(NOW, 1), mid = low + Math.trunc((high - low) / 2), r = Math.floor(mid / cols), c = mid % cols, v = list[r][c], ids = look(r, c), before = was();
    vars.mid = `mid = ${mid}`;
    step(['mid', 'cell', 'loop'], `The middle of ${low} and ${high} is ${mid}. That is row ${r} and column ${c}, where ${w(NOW, v)} stands.`, { ids });
    if (v === target) { step(['hit'], `${w(NOW, v)} is the target.`, { depth: 2, ids }); tape.close(bar); delete vars.mid; return found([r, c]); }
    if (v < target) low = mid + 1; else high = mid - 1;
    spans();
    const lost = loses(before);
    paint();
    at[cell[r][c]].lane = NOW;
    if (lost) at[cell[lost[0]][lost[1]]].lane = BAD;
    note();
    bar.lane = lost ? BAD : v < target ? KEPT : NOW;
    const to = v < target ? `low goes to ${low}` : `high goes to ${high}`;
    step([v < target ? 'low' : 'high'], `${w(NOW, v)} is ${v < target ? 'smaller' : 'larger'} than ${seen}, so ${to}.${lost ? ` But ${w(BAD, `${target} stands in ${spot(lost)}`)}.` : ''}`, { depth: 2, ids: lost ? [...ids, cell[lost[0]][lost[1]]] : ids, bad: !!lost });
    tape.close(bar);
    delete vars.mid;
  }
  return none();
}
