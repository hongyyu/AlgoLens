/* Kth Smallest Element in a Sorted Matrix, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on a square matrix
   and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { heap: {}, search: {}, twice: {}, mid: {} };

const heapJava = twice => `import java.util.*;

class Solution {
    public int kthSmallest(int[][] matrix, int k) {§root
        int n = matrix.length;
        // Cells as { row, column }, with the smallest number on top
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(matrix[a[0]][a[1]], matrix[b[0]][b[1]]));§heap
        ${twice ? 'heap.offer(new int[] { 0, 0 });' : 'for (int r = 0; r < n; r++) heap.offer(new int[] { r, 0 });'}§first
        for (int i = 1; i < k; i++) {§loop
            int[] cell = heap.poll();§poll
            int r = cell[0], c = cell[1];§cell
${twice ? `            // Mistake: a cell is reached from above and from the left, so it can come in twice
            if (r + 1 < n) heap.offer(new int[] { r + 1, c });§down
` : ''}            if (c + 1 < n) heap.offer(new int[] { r, c + 1 });§next
        }
        int[] top = heap.peek();
        return matrix[top[0]][top[1]];§ret
    }
}`;
const searchJava = mid => `class Solution {
    public int kthSmallest(int[][] matrix, int k) {§root
        int n = matrix.length, low = matrix[0][0], high = matrix[n - 1][n - 1];§range
        while (low < high) {§loop
            int mid = low + (high - low) / 2, count = 0;§mid
            // How many numbers are at most mid? The row below never has more than this one
            for (int r = 0, c = n - 1; r < n; r++) {§row
                while (c >= 0 && matrix[r][c] > mid) c--;§back
                count += c + 1;§count
            }
${mid ? `            // Mistake: k numbers are at most mid, but mid need not be one of them
            if (count == k) return mid;§equal
` : ''}            if (count < k) low = mid + 1;§low
            else high = mid;§high
        }
        return low;§ret
    }
}`;
const listing = kind => javaLines(kind === 'heap' || kind === 'twice' ? heapJava(kind === 'twice') : searchJava(kind === 'mid'));
const nth = k => `${k}${['th', 'st', 'nd', 'rd'][k % 10 < 4 && (k < 10 || k > 20) ? k % 10 : 0]}`;

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, heaped = kind === 'heap' || kind === 'twice', want = list.flat().sort((a, b) => a - b)[k - 1], all = tape.open(IN, 0);
  const cell = list.map((row, r) => row.map((v, c) => tape.add(v, { sheet: 0, row: r, col: c }))), cells = cell.flat();
  let board, looks = 0, done = 0, most = 0, rounds = 0;
  const end = (answer, more = {}) => { tape.close(all); return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right: answer === want, looks, ...more }; };

  if (!heaped) {
    board = { close: 24, sheets: [{ name: 'matrix', cols: n, rows: n }, { cols: 5, start: 1, print: [[0, 'low'], [1, 'mid'], [2, 'high'], [4, 'count']] }] };
    let low = list[0][0], high = list[n - 1][n - 1], mid;
    const [LOW, MID, HIGH, COUNT] = [0, 1, 2, 4].map(col => tape.add('', { sheet: 1, col, gone: true })), show = (id, v, lane = IN) => { Object.assign(at[id], { text: v, lane, gone: false }); };
    const step = (lines, say, more) => snap(lines, say, { done, looks, on: 1, ...more }), note = () => { vars.range = `low = ${low}, high = ${high}`; };
    step(['root'], `The matrix is sorted both ways, so it is easy to count how many numbers are at most ${list[0][0] + Math.trunc((list[n - 1][n - 1] - list[0][0]) / 2)}.`, { on: 0 });
    show(LOW, low, KEPT); show(HIGH, high, KEPT);
    note();
    step(['range'], low === high ? `The smallest and the largest number are both ${w(KEPT, low)}.` : `The answer is between ${w(KEPT, low)}, the smallest number, and ${w(KEPT, high)}, the largest.`, { ids: [LOW, HIGH] });
    while (low < high) {
      const bar = tape.open(rounds++ % 2 ? KEPT : NOW, 1);
      mid = low + Math.trunc((high - low) / 2);
      cells.forEach(id => { at[id].lane = IN; });
      show(LOW, low, KEPT); show(HIGH, high, KEPT); show(MID, mid, NOW); at[COUNT].gone = true;
      note(); vars.mid = `mid = ${mid}`; delete vars.count;
      step(['mid', 'loop'], `${w(NOW, mid)} is in the middle between ${w(KEPT, low)} and ${w(KEPT, high)}. How many numbers are at most that large?`, { ids: [LOW, MID, HIGH] });
      const reach = [];
      let total = 0;
      for (let r = 0, c = n - 1; r < n; r++) { while (c >= 0) { looks++; if (list[r][c] <= mid) break; c--; } total += c + 1; reach.push(c + 1); }
      reach.forEach((far, r) => cell[r].forEach((id, c) => { at[id].lane = c < far ? KEPT : IN; }));
      show(COUNT, total, NOW);
      vars.count = `count = ${total}`;
      const trays = { 0: reach.flatMap((far, r) => far ? [[LESS, 0, far, r, r]] : []) };
      step(['count', 'back', 'row'], `Row by row ${n > 1 ? `it is ${reach.slice(0, -1).join(', ')} and ${reach.at(-1)}` : `it is ${reach[0]}`}, so ${w(NOW, total)} ${total === 1 ? 'number is' : 'numbers are'} at most ${mid}.`, { depth: 2, on: 0, trays, ids: [COUNT, ...cells.filter((_, i) => i % n < reach[Math.floor(i / n)])] });
      if (kind === 'mid' && total === k) {
        const right = mid === want;
        show(MID, mid, right ? KEPT : BAD);
        done = rounds;
        vars.ret = undefined; delete vars.ret;
        step(['equal'], right ? `That is k, so this version returns ${w(KEPT, mid)}. ${low === mid && low === high ? '' : 'It happens to be in the matrix.'}` : `That is k, so this version returns ${w(BAD, mid)}. But ${w(BAD, `${mid} is not in the matrix`)}.`, { depth: 2, ids: [MID, COUNT], trays, bad: !right });
        tape.close(bar);
        delete vars.mid; delete vars.count; delete vars.range;
        cells.forEach((id, i) => { at[id].lane = list[Math.floor(i / n)][i % n] === want ? KEPT : IN; });
        step(['equal'], right ? `Right by luck: ${mid} is the ${nth(k)} smallest number.` : `Wrong answer: the ${nth(k)} smallest number is ${w(KEPT, want)}, and not ${w(BAD, mid)}.`, { on: 0, bad: !right });
        return end(mid, { rounds });
      }
      const less = total < k;
      if (less) low = mid + 1; else high = mid;
      done = rounds;
      note();
      show(less ? LOW : HIGH, less ? low : high, KEPT);
      step([less ? 'low' : 'high', 'loop'], less ? `${total} is less than ${k}, so the answer is larger than ${mid}. low goes up to ${w(KEPT, low)}.` : `${total} is not less than ${k}, so the answer is at most ${mid}. high comes down to ${w(KEPT, high)}.`, { depth: 2, ids: [LOW, MID, HIGH, COUNT], trays });
      tape.close(bar);
    }
    delete vars.mid; delete vars.count;
    at[MID].gone = at[COUNT].gone = true;
    vars.ret = `${low}`;
    cells.forEach((id, i) => { at[id].lane = list[Math.floor(i / n)][i % n] === want ? KEPT : IN; });
    step(['ret'], kind === 'mid' ? `Right by luck: the count was never just ${k}, so nothing was returned too early.` : `Done. low and high have met at ${w(KEPT, low)}, so that is the ${nth(k)} smallest number.`, { on: 0 });
    return end(low, { rounds });
  }

  const twice = kind === 'twice', less = (a, b) => a.v < b.v, start = twice ? [[0, 0]] : list.map((_, r) => [r, 0]), around = ([r, c]) => [...twice && r + 1 < n ? [[r + 1, c]] : [], ...c + 1 < n ? [[r, c + 1]] : []];
  // how many cells there will be in the heap at most, so the tree has room for all of them
  { const dry = makeHeap(tape, 1, less), put = p => dry.offer({ v: list[p[0]][p[1]], p, ids: [] }); start.forEach(put); most = dry.size; for (let i = 1; i < k; i++) { around(dry.poll().p).forEach(put); most = Math.max(most, dry.size); } }
  const heap = makeHeap(tape, 1, less, { most, cols: n }), taken = [];
  board = { close: 24, sheets: [{ name: 'matrix', cols: n, rows: n }, { name: 'heap', ...heap.room, start: 1 }] };
  const step = (lines, say, more) => snap(lines, say, { done, looks, on: 1, edges: heap.edges, ...more });
  const offer = p => { const [r, c] = p, id = tape.copy(cell[r][c], list[r][c]); Object.assign(at[id], { gone: false }); heap.offer({ v: list[r][c], p, ids: [id] }); looks++; return id; };
  const paint = () => {
    cells.forEach(id => { at[id].lane = IN; });
    taken.forEach(([r, c]) => { at[cell[r][c]].lane = DONE; });
    heap.items.forEach(({ p: [r, c], ids: [id] }) => { at[id].lane = at[cell[r][c]].lane = KEPT; });
  };
  step(['heap', 'root'], twice ? 'Whenever a cell leaves the heap, this version puts in the ones below and beside it.' : 'Every row is sorted, so the heap only needs the first number that is left of each.', { on: 0 });
  start.forEach(offer);
  paint();
  step(['first', 'heap'], twice ? `${w(KEPT, list[0][0])} in the corner is the smallest number of all.` : n > 1 ? `The first number of every row goes into the heap. The smallest of them is on top.` : 'There is just one number.', { ids: heap.ids });
  const seen = new Set(start.map(String));
  for (let i = 1; i < k; i++) {
    const bar = tape.open(NOW, 1), { v, p, ids: [id] } = heap.poll(), again = taken.some(q => `${q}` === `${p}`);
    at[id].gone = true;
    taken.push(p);
    done = i;
    paint();
    at[cell[p[0]][p[1]]].lane = again ? BAD : NOW;
    vars.loop = `i = ${i}`; vars.cell = `r = ${p[0]}, c = ${p[1]}`;
    step(['poll', 'loop'], again ? `${w(BAD, v)} is on top once more, so the same cell ${w(BAD, 'is counted again')}.` : `${w(NOW, v)} is on top of the heap, so it is ${twice ? 'counted as' : ''} the ${nth(i)} smallest number.`.replace('is  the', 'is the'), { on: 0, ids: [cell[p[0]][p[1]], ...heap.ids], bad: again });
    const next = around(p), double = next.filter(q => seen.has(`${q}`)), ids = next.map(offer);
    next.forEach(q => seen.add(`${q}`));
    paint();
    at[cell[p[0]][p[1]]].lane = again ? BAD : NOW;
    next.forEach((q, j) => { if (double.includes(q)) at[ids[j]].lane = at[cell[q[0]][q[1]]].lane = BAD; });
    const names = next.map(q => w(double.includes(q) ? BAD : KEPT, list[q[0]][q[1]])).join(' and ');
    step(next.length ? [next.length > 1 || twice && next[0][0] > p[0] ? 'down' : 'next', ...next.length > 1 ? ['next'] : [], 'loop'] : ['next', 'loop'], !next.length ? twice ? 'It is in the last corner, so nothing comes after it.' : `It was the last number of its row, so the heap gets smaller.`
      : double.length ? `${names} ${next.length > 1 ? 'come' : 'comes'} in. But ${double.map(q => w(BAD, list[q[0]][q[1]])).join(' and ')} ${double.length > 1 ? 'were' : 'was'} reached before, and ${double.length > 1 ? 'are' : 'is'} there ${w(BAD, 'twice')} now.`
      : twice ? `${names} ${next.length > 1 ? 'come' : 'comes'} into the heap.` : `${names} is next in its row, and goes into the heap.`, { depth: 2, ids: [cell[p[0]][p[1]], ...heap.ids], bad: double.length > 0 });
    tape.close(bar);
  }
  delete vars.loop; delete vars.cell;
  const { v: answer, p: [r, c], ids: [top] } = heap.top, right = answer === want;
  done = k;
  paint();
  at[top].lane = at[cell[r][c]].lane = right ? KEPT : BAD;
  heap.ids.slice(1).forEach(id => { at[id].lane = IN; });
  heap.items.slice(1).forEach(({ p }) => { at[cell[p[0]][p[1]]].lane = IN; });
  at[cell[r][c]].lane = right ? KEPT : BAD;
  vars.ret = `${answer}`;
  step(['ret'], right ? twice ? `Right by luck: ${seen.size === taken.length + heap.size ? 'no cell came in twice until here' : `${answer} is in the matrix more than once`}.` : `Done. ${k === 1 ? 'Nothing has to leave' : `${count(k - 1, 'number')} left before it`}, so ${w(KEPT, answer)} on top is the ${nth(k)} smallest.`
    : `Wrong answer: the ${nth(k)} smallest number is ${want}, and not ${w(BAD, answer)}. A cell was counted twice.`, { ids: heap.ids, bad: !right });
  return end(answer, { most });
}
