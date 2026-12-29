/* Search a 2D Matrix, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm on a matrix and records every step on a
   tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { long: {}, rows: {}, mixed: {}, last: {} };

function longJava(kind) {
  const by = kind === 'mixed' ? 'rows' : 'cols';
  return `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {§root
        int ${kind === 'mixed' ? 'rows = matrix.length, low = 0, high = rows * matrix[0].length - 1' : 'cols = matrix[0].length, low = 0, high = matrix.length * cols - 1'};§range
${kind === 'last' ? `        // Mistake: the last number that is left is never looked at
        while (low < high) {§loop` : `        while (low <= high) {§loop`}
            int mid = low + (high - low) / 2;§mid
${kind === 'mixed' ? `            // Mistake: a row has as many numbers as there are columns, and not as there are rows` : `            // All rows behind each other are one long sorted row, and this is where its number stands`}
            int v = matrix[mid / ${by}][mid % ${by}];§cell
            if (v == target) return true;§hit
            if (v < target) low = mid + 1;§low
            else high = mid - 1;§high
        }
        return false;§none
    }
}`;
}
const rowsJava = `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {§root
        // The last row that starts with a number up to target
        int low = 0, high = matrix.length - 1;§range
        while (low < high) {§loop
            int mid = low + (high - low + 1) / 2;§mid
            if (matrix[mid][0] <= target) low = mid;§low
            else high = mid - 1;§high
        }
        int[] row = matrix[low];§row
        low = 0;
        high = row.length - 1;§again
        while (low <= high) {§loop2
            int mid = low + (high - low) / 2;§mid2
            if (row[mid] == target) return true;§hit
            if (row[mid] < target) low = mid + 1;§low2
            else high = mid - 1;§high2
        }
        return false;§none
    }
}`;
const listing = kind => javaLines(kind === 'rows' ? rowsJava : longJava(kind));

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, rows = list.length, cols = list[0].length, flat = list.flat(), n = flat.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), want = flat.indexOf(target), seen = target;
  const cell = list.map((row, r) => row.map((v, col) => tape.add(v, { row: r, col }))), cells = cell.flat(), spot = i => `row ${Math.floor(i / cols)} and column ${i % cols}`;
  const line = flat.map((v, i) => tape.copy(cells[i])), board = { sheets: [{ name: 'matrix', cols, rows }, kind === 'rows' ? { name: 'row', cols, index: true } : { name: 'as one row', cols: n, index: true }] };
  let hunt;
  const step = (lines, say, more) => snap(lines, say, { rounds: hunt.rounds, left: hunt.left(), ...hunt.look(), ...more });
  const end = more => { tape.close(all); return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: hunt.rounds, broken: false, ...more }; };
  function finish(answer, lines, say) {
    const right = answer === want >= 0;
    for (const key of ['range', 'again', 'row']) delete vars[key];
    hunt.mid = null;
    cells.forEach((id, i) => { at[id].lane = i === want ? KEPT : DONE; });
    line.forEach((id, i) => { at[id].lane = i === want ? KEPT : DONE; });
    const r = Math.floor(want / cols), c = want % cols;
    step(lines, say, { on: 0, bad: !right, left: want < 0 ? 0 : 1, ids: want < 0 ? null : [cells[want]], trays: want < 0 ? {} : { 0: [[KEPT, c, c + 1, r, r]] }, tags: [] });
    return end({ answer, right });
  }
  const done = i => finish(true, ['hit'], `Done. ${w(KEPT, target)} stands in ${spot(i)}.`), none = () => finish(false, ['none'], `Done. Nothing is left, so ${seen} is not in the matrix.`);
  // what is still possible in the matrix: a part of its rows
  const inMatrix = () => list.flatMap((_, r) => { const from = Math.max(hunt.low, r * cols), to = Math.min(hunt.high, r * cols + cols - 1); return from <= to ? [[LESS, from - r * cols, to - r * cols + 1, r, r]] : []; });

  if (kind === 'rows') {
    hunt = makeHunt(tape, 0, cell, { wide: cols });
    line.forEach(id => { at[id].gone = true; });
    hunt.paint(); hunt.note();
    step(['range', 'root'], rows > 1 ? `Which row can have ${seen}? The first number of every row is larger than all of the rows before.` : `There is only one row, so ${seen} can only be there.`);
    while (hunt.low < hunt.high) hunt.round(step, mid => ({ say: `The middle of rows ${hunt.low} to ${hunt.high} is row ${mid}. It starts with ${w(NOW, list[mid][0])}.`, ids: cell[mid] }), mid => {
      const v = w(NOW, list[mid][0]);
      return list[mid][0] <= target ? { lines: ['low'], low: mid, up: true, say: `${v} is not larger than ${seen}, so the row is row ${mid} or a later one.` } : { lines: ['high'], high: mid - 1, say: `${v} is larger than ${seen}, so the row comes before row ${mid}. high goes to ${mid - 1}.` };
    }, { mid: hunt.low + Math.ceil((hunt.high - hunt.low) / 2) });
    const r = hunt.low, ids = line.slice(r * cols, r * cols + cols), { rounds } = hunt;
    ids.forEach((id, col) => { Object.assign(at[id], { sheet: 1, row: 0, col, gone: false }); });
    delete vars.range;
    hunt.paint();
    hunt = Object.assign(makeHunt(tape, 1, ids, { range: 'again' }), { rounds });
    hunt.paint(); hunt.note();
    const go = (lines, say, more) => { cell[r].forEach((id, c) => { at[id].lane = at[ids[c]].lane; }); step(lines, say, more); };             // the row looks the same in the matrix
    vars.row = `row ${r}`;
    step(['row', 'again'], `Only row ${r} is left. A normal binary search looks for ${seen} in it.`, { on: 1 });
    while (hunt.low <= hunt.high) {
      const { hit } = hunt.round(go, mid => ({ on: 1, say: `${hunt.where('column')} The number there is ${w(NOW, list[r][mid])}.`, ids: [ids[mid], cell[r][mid]] }), mid => {
        const v = list[r][mid];
        return v === target ? { lines: ['hit'], hit: true, say: `${w(NOW, v)} is the target.` } : v < target ? { lines: ['low2'], low: mid + 1, say: `${w(NOW, v)} is smaller than ${seen}, so low goes to ${mid + 1}.` } : { lines: ['high2'], high: mid - 1, say: `${w(NOW, v)} is larger than ${seen}, so high goes to ${mid - 1}.` };
      }, { line: 'mid2', loop: 'loop2' });
      if (hit) return done(want);
    }
    return none();
  }

  hunt = makeHunt(tape, 1, line);
  line.forEach((id, col) => { Object.assign(at[id], { sheet: 1, row: 0, col, gone: false }); });
  const both = () => { hunt.paint(); cells.forEach((id, i) => { at[id].lane = at[line[i]].lane; }); }, trays = () => ({ ...hunt.look().trays, 0: inMatrix() }), by = kind === 'mixed' ? rows : cols;
  // with the wrong divisor, other numbers are read than those in the middle. Sometimes the search still ends right
  const lucky = () => { for (let low = 0, high = n - 1; low <= high;) { const mid = low + Math.trunc((high - low) / 2), v = list[Math.floor(mid / rows)]?.[mid % rows]; if (v === undefined) return false; if (v === target) return true; if (v < target) low = mid + 1; else high = mid - 1; } return want < 0; };
  const astray = kind === 'mixed' && !lucky();
  both(); hunt.note();
  step(['root'], rows > 1 ? `Every row goes on where the one before ends, so this is one long sorted row of ${count(n, 'number')}.` : 'The matrix has only one row, so this is a normal binary search.', { on: 0, trays: trays() });
  while (kind === 'last' ? hunt.low < hunt.high : hunt.low <= hunt.high) {
    const { hit, stop } = hunt.round((lines, say, more) => { both(); if (more.read !== undefined) { if (more.bad) at[line[hunt.mid]].lane = NOW; at[cells[more.read]].lane = more.bad ? BAD : NOW; } step(lines, say, { ...more, trays: trays() }); }, mid => {
      const r = Math.floor(mid / by), c = mid % by, v = list[r]?.[c], read = v === undefined ? undefined : r * cols + c, bad = astray && v !== undefined && read !== mid;
      return { on: 1, read, bad, say: v === undefined ? `${hunt.where()} That would be row ${mid} / ${by} = ${r} and column ${mid} % ${by} = ${c}.` : bad ? `Row ${mid} / ${by} = ${r} and column ${mid} % ${by} = ${c} have ${w(BAD, v)}. But number ${mid} of the long row ${w(BAD, `is ${flat[mid]}`)}.`
        : `${hunt.where()} That is row ${mid} / ${by} = ${r} and column ${mid} % ${by} = ${c}, where ${w(NOW, v)} stands.`, ids: [line[mid], ...read === undefined ? [] : [cells[read]]] };
    }, mid => {
      const r = Math.floor(mid / by), c = mid % by, v = list[r]?.[c], read = r * cols + c;
      if (v === undefined) return { lines: ['cell'], bad: true, stop: true, read: undefined, say: `The matrix has ${r >= rows ? `no row ${r}` : `no column ${c}`}, so Java stops with ${w(BAD, 'an error')}.` };
      if (v === target) return { lines: ['hit'], hit: read, say: `${w(NOW, v)} is the target.` };
      const bad = astray && read !== mid;
      return { lines: [v < target ? 'low' : 'high'], ...v < target ? { low: mid + 1 } : { high: mid - 1 }, bad, say: `${w(bad ? BAD : NOW, v)} is ${v < target ? 'smaller' : 'larger'} than ${seen}, so ${v < target ? `low goes to ${mid + 1}` : `high goes to ${mid - 1}`}.` };
    });
    if (hit !== undefined) return kind === 'long' ? done(hit) : finish(true, ['hit'], `Right by luck: ${kind === 'mixed' ? rows === cols ? 'there are as many rows as columns' : 'the numbers that were read led the right way' : `${target} was found before just one number was left`}.`);
    if (!stop) continue;
    step(['cell'], `The error ends the program. A row has ${w(BAD, count(cols, 'number'))}, so ${cols} is what it takes, and not ${rows}.`, { bad: true, trays: trays() });
    return end({ answer: null, right: false, broken: true });
  }
  if (kind === 'long') return none();
  if (kind === 'last') {
    const only = hunt.low === hunt.high ? hunt.low : null, missed = only !== null && only === want;
    if (missed) { both(); at[line[only]].lane = at[cells[only]].lane = BAD; step(['loop'], `low and high are both ${only}, so the loop ends. But number ${only} was not looked at, and ${w(BAD, `it is ${target}`)}.`, { on: 1, bad: true, ids: [line[only], cells[only]], trays: trays() }); }
    return finish(false, ['none'], missed ? `Wrong answer: false. But ${w(KEPT, target)} stands in ${spot(want)}.` : `Right by luck: ${seen} is not in the matrix anyway.`);
  }
  return finish(false, ['none'], want < 0 ? `Right by luck: ${seen} is not in the matrix anyway.` : `Wrong answer: false. But ${w(KEPT, target)} stands in ${spot(want)}.`);
}
