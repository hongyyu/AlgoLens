/* Set Matrix Zeroes, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a matrix, a list of rows, and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { sets: {}, marks: {}, spread: {}, down: {} };

const setsJava = `import java.util.*;

class Solution {
    public void setZeroes(int[][] matrix) {§root
        // Which rows and which columns have a zero
        Set<Integer> rows = new HashSet<>(), cols = new HashSet<>();§sets
        for (int r = 0; r < matrix.length; r++) {§loop
            for (int c = 0; c < matrix[0].length; c++) {§cell
                if (matrix[r][c] == 0) {§zero
                    rows.add(r);§row
                    cols.add(c);§col
                }
            }
        }
        for (int r = 0; r < matrix.length; r++) {§again
            for (int c = 0; c < matrix[0].length; c++) {
                if (rows.contains(r) || cols.contains(c)) matrix[r][c] = 0;§fill
            }
        }
    }§end
}`;
const marksJava = down => `class Solution {
    public void setZeroes(int[][] matrix) {§root
        int m = matrix.length, n = matrix[0].length;
        boolean firstCol = false;§first
        for (int r = 0; r < m; r++) {§loop
            if (matrix[r][0] == 0) firstCol = true;§firstZero
            for (int c = 1; c < n; c++) {§cell
                if (matrix[r][c] == 0) {§zero
                    // The first cell of the row and of the column are the marks
                    matrix[r][0] = 0;§row
                    matrix[0][c] = 0;§col
                }
            }
        }
${down ? `        // Mistake: row 0 is filled in first, and then the marks in it are lost
        for (int r = 0; r < m; r++) {§again` : `        // From the last row up, so the marks in row 0 stay until the end
        for (int r = m - 1; r >= 0; r--) {§again`}
            for (int c = 1; c < n; c++) {
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;§fill
            }
            if (firstCol) matrix[r][0] = 0;§last
        }
    }§end
}`;
const spreadJava = `class Solution {
    public void setZeroes(int[][] matrix) {§root
        for (int r = 0; r < matrix.length; r++) {§loop
            for (int c = 0; c < matrix[0].length; c++) {§cell
                if (matrix[r][c] == 0) {§zero
                    // Mistake: the new zeros are found later on, and make even more
                    for (int k = 0; k < matrix[0].length; k++) matrix[r][k] = 0;§row
                    for (int k = 0; k < matrix.length; k++) matrix[k][c] = 0;§col
                }
            }
        }
    }§end
}`;
const listing = kind => javaLines(kind === 'sets' ? setsJava : kind === 'spread' ? spreadJava : marksJava(kind === 'down'));

/* ---- what each version costs ---- */
const COSTS = {
  sets: {
    time: { worst: 'm · n', why: 'With m rows and n columns, each of the m · n cells is visited twice: once to look for zeros, and once to write the new ones.' },
    space: { worst: 'm + n', why: 'The two sets can get all m rows and all n columns.' }
  },
  marks: {
    time: { worst: 'm · n', why: 'With m rows and n columns, each of the m · n cells is visited twice: once to look for zeros, and once to write the new ones.' },
    space: { worst: '1', why: 'The marks stand in the matrix itself. Only firstCol is extra.' }
  },
  spread: {
    time: { worst: 'm · n · (m + n)', why: 'Every zero writes its whole row and column, which are m + n cells. The new zeros do that again, so it can happen for all m · n cells.' },
    space: { worst: '1', why: 'Only a few counters.' }
  },
  down: {
    time: { worst: 'm · n', why: 'The same as Marks in the matrix. Only the order of the rows is different.' },
    space: { worst: '1', why: 'The marks stand in the matrix itself. Only firstCol is extra.' }
  },
  note: 'With a copy of the matrix it would be easy, but that takes O(m · n) space. Two sets only need O(m + n), and Marks in the matrix O(1).'
};

// how it should be: a cell is 0 if there was a zero in its row or in its column
const zeroed = list => list.map((row, r) => row.map((v, c) => row.includes(0) || list.some(other => other[c] === 0) ? 0 : v));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, m = list.length, n = list[0].length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, sets = kind === 'sets', down = kind === 'down', want = zeroed(list), all = tape.open(IN, 0);
  const GAP = 1.3, FRONT = m + .2, now = list.map(row => [...row]), cell = list.map((row, r) => row.map((v, c) => tape.add(v, { col: c + GAP, row: r })));
  const print = [...list.map((_, r) => [0, r, r]), ...list[0].map((_, c) => [c + GAP, c, FRONT])], board = { sheets: [{ name: 'matrix', cols: n + GAP, rows: FRONT + 1, pitch: 1.1, print }] };        // the numbers of the rows and of the columns stand along two sides
  let read = 0;
  const zeros = () => now.flat().filter(v => v === 0).length;
  const step = (lines, say, more) => snap(lines, say, { read, zeros: zeros(), ...more });
  // a cell becomes 0. It is pink if it should not
  const clear = (r, c) => { if (now[r][c] !== 0) { now[r][c] = 0; at[cell[r][c]].text = 0; } at[cell[r][c]].lane = want[r][c] === 0 ? KEPT : BAD; };
  const cross = (r, c) => ({ 0: [[KEPT, GAP, n + GAP, r], [KEPT, c + GAP, c + GAP + 1, 0, m - 1]] }), strip = r => ({ 0: [[KEPT, GAP, n + GAP, r]] });
  const columns = cols => cols.length === 1 ? `column ${cols[0]}` : `columns ${cols.slice(0, -1).join(', ')} and ${cols.at(-1)}`;

  function finish(say) {
    const right = now.every((row, r) => row.every((v, c) => v === want[r][c]));
    cell.forEach((ids, r) => ids.forEach((id, c) => { at[id].lane = now[r][c] ? DONE : want[r][c] === 0 ? KEPT : BAD; }));
    step(['end'], right ? say : `${w(BAD, 'Wrong answer')}: ${count(zeros(), 'cell is', 'cells are')} 0, but only ${want.flat().filter(v => v === 0).length} should be.`, { bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: now, right };
  }
  const none = 'there is no zero, so nothing changes.', luck = text => `Right by luck: ${text}`, enough = () => `Done. ${zeros()} of the ${m * n} cells are 0 now.`;

  const rule = 'A zero makes its whole row and its whole column 0.';
  step(['root', ...sets ? ['sets'] : kind === 'spread' ? [] : ['first']], `${rule} ${sets ? 'Two sets keep which ones.' : kind === 'spread' ? 'This version does it right away.' : 'Here, the matrix itself keeps which ones.'}`);
  if (!list.flat().includes(0)) { read = m * n; return finish(sets || kind === 'marks' ? `Done: ${none}` : luck(none)); }

  if (kind === 'spread') {
    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
      if (now[r][c] !== 0) continue;
      const row = now[r].flatMap((v, k) => v ? [[r, k]] : []), col = now.flatMap((line, k) => line[c] ? [[k, c]] : []), fresh = list[r][c] !== 0;
      if (!row.length && !col.length) continue;       // nothing is left that could change
      const bar = tape.open(fresh ? BAD : NOW, 1);
      read = r * n + c + 1;
      vars.loop = `r = ${r}`; vars.cell = `c = ${c}`;
      for (const [r, c] of [...row, ...col]) clear(r, c);
      at[cell[r][c]].lane = fresh ? BAD : NOW;
      step(['col', 'row', 'zero', 'cell', 'loop'], fresh ? `The ${w(BAD, 0)} in row ${r} and column ${c} ${w(BAD, 'was not there before')}. But its row and column become 0 as well.` : `There is a ${w(NOW, 0)} in row ${r} and column ${c}. Its row and its column become 0 right away.`, { trays: cross(r, c), ids: [cell[r][c], ...row, ...col].map(x => Array.isArray(x) ? cell[x[0]][x[1]] : x), bad: fresh });
      clear(r, c);                                    // back to the colour it has as a cell
      tape.close(bar);
    }
    read = m * n;
    delete vars.loop; delete vars.cell;
    return finish(luck('no new zero made anything else 0.'));
  }

  if (sets) {
    const rows = [], cols = [], marks = { row: [], col: [] };                // marks: the block of each number in a set, which stands beside its row or its column
    const edge = (side, from, v, place) => { const id = tape.copy(from, v); Object.assign(at[id], { ...place, lane: KEPT, gone: false }); marks[side][v] = id; return id; };
    const plain = () => [...marks.row, ...marks.col].forEach(id => { if (id !== undefined) at[id].lane = IN; });
    const note = () => { vars.sets = `rows = [${rows.join(', ')}], cols = [${cols.join(', ')}]`; };
    note();
    list.forEach((line, r) => line.forEach((v, c) => {
      if (v !== 0) return;
      const bar = tape.open(NOW, 1), id = cell[r][c], news = [...rows.includes(r) ? [] : ['row'], ...cols.includes(c) ? [] : ['col']], ids = [id];
      read = r * n + c + 1;
      vars.loop = `r = ${r}`; vars.cell = `c = ${c}`;
      plain();
      at[id].lane = NOW;
      if (news.includes('row')) { rows.push(r); ids.push(edge('row', id, r, { col: 0, row: r })); }
      if (news.includes('col')) { cols.push(c); ids.push(edge('col', id, c, { col: c + GAP, row: FRONT })); }
      note();
      step(['row', 'col', 'zero', 'cell', 'loop'], `There is a ${w(NOW, 0)} in row ${r} and column ${c}. ${news.length === 2 ? `So ${w(KEPT, r)} goes into rows, and ${w(KEPT, c)} into cols.` : news[0] === 'row' ? `So ${w(KEPT, r)} goes into rows. ${c} is in cols already.` : news.length ? `So ${w(KEPT, c)} goes into cols. ${r} is in rows already.` : 'Both are in the sets already.'}`, { trays: cross(r, c), ids });
      at[id].lane = KEPT;
      tape.close(bar);
    }));
    delete vars.loop; delete vars.cell;
    read = m * n;
    cols.sort((a, b) => a - b);
    for (let r = 0; r < m; r++) {
      const whole = rows.includes(r), bar = tape.open(whole ? KEPT : IN, 1);
      vars.again = `r = ${r}`;
      plain();
      (whole ? [marks.row[r]] : cols.map(c => marks.col[c])).forEach(id => { at[id].lane = KEPT; });
      for (let c = 0; c < n; c++) if (whole || cols.includes(c)) clear(r, c);
      step(['fill', 'again'], whole ? `${w(KEPT, r)} is in rows, so all of row ${r} becomes ${w(KEPT, 0)}.` : `${r} is not in rows. But ${columns(cols)} ${cols.length === 1 ? 'is' : 'are'} in cols, so there it becomes ${w(KEPT, 0)}.`, { trays: whole ? strip(r) : {}, ids: cell[r] });
      tape.close(bar);
    }
    delete vars.again;
    plain();
    return finish(enough());
  }

  // the first cell of a row or of a column is 0 if there is a zero in it
  let first = false;
  const note = () => { vars.first = `firstCol = ${first}`; };
  note();
  for (let r = 0; r < m; r++) {
    vars.loop = `r = ${r}`;
    if (now[r][0] === 0) {
      const bar = tape.open(NOW, 1), had = first;
      first = true;
      read = r * n + 1;
      note();
      at[cell[r][0]].lane = NOW;
      step(['firstZero', 'loop'], `Row ${r} starts with ${w(NOW, 0)}. ${had ? 'firstCol is true already.' : `That is a zero in column 0, so ${w(KEPT, 'firstCol')} is true.`}`, { trays: cross(r, 0), ids: [cell[r][0]] });
      at[cell[r][0]].lane = KEPT;
      tape.close(bar);
    }
    for (let c = 1; c < n; c++) {
      if (now[r][c] !== 0) continue;
      const bar = tape.open(NOW, 1), marks = [[r, 0], [0, c]], news = marks.filter(([r, c]) => now[r][c] !== 0);
      read = r * n + c + 1;
      vars.cell = `c = ${c}`;
      marks.forEach(([r, c]) => clear(r, c));
      at[cell[r][c]].lane = NOW;
      step(['row', 'col', 'zero', 'cell', 'loop'], `There is a ${w(NOW, 0)} in row ${r} and column ${c}. ${news.length ? `So the first cell of ${news.length === 2 ? 'both becomes' : news[0][1] ? 'the column becomes' : 'the row becomes'} ${w(KEPT, 0)}, as a mark.` : 'Its marks are there already.'}`, { trays: cross(r, c), ids: [cell[r][c], cell[r][0], cell[0][c]] });
      at[cell[r][c]].lane = KEPT;
      tape.close(bar);
    }
    delete vars.cell;
  }
  delete vars.loop;
  read = m * n;
  for (let k = 0; k < m; k++) {
    const r = down ? k : m - 1 - k, whole = now[r][0] === 0, marked = now[0].flatMap((v, c) => c && v === 0 ? c : []), bar = tape.open(whole ? KEPT : IN, 1), before = now[r].map(v => v);
    vars.again = `r = ${r}`;
    // row 0 has the marks of the columns. Once it is filled in, every column seems to have one
    const lost = down && !r && whole && now[0].some((v, c) => c && v !== 0);
    for (let c = 1; c < n; c++) if (whole || now[0][c] === 0) clear(r, c);
    if (first) clear(r, 0);
    const bad = now[r].some((v, c) => v === 0 && want[r][c] !== 0 && before[c] !== 0), changes = now[r].some((v, c) => v !== before[c]);
    if (bad || lost) bar.lane = BAD;
    step(['fill', ...first ? ['last'] : [], 'again'], lost ? `Row 0 has a mark, so all of it becomes ${w(KEPT, 0)}. But now ${w(BAD, 'every column seems to have a mark')}.`
      : bad ? `Every column seems to have a mark, so all of row ${r} becomes ${w(BAD, 0)}.` : whole ? `Row ${r} has a mark at its start, so all of it becomes ${w(KEPT, 0)}.`
      : !changes ? `Row ${r} has no mark, and what has to be 0 there is 0 already.` : marked.length ? `Row ${r} has no mark, but ${columns(marked)} ${marked.length === 1 ? 'does' : 'do'}, so there${first && before[0] !== 0 ? ' and at the start' : ''} it becomes ${w(KEPT, 0)}.`
      : `Row ${r} has no mark. But firstCol is true, so its first cell becomes ${w(KEPT, 0)}.`, { trays: whole ? strip(r) : {}, ids: cell[r], bad: bad || lost });
    tape.close(bar);
  }
  delete vars.again;
  return finish(down ? luck('no mark was lost that still made a difference.') : enough());
}
