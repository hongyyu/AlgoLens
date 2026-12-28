/* What is special about the input and the tabs of Kth Smallest Element in a Sorted Matrix. The rest is in ../shared/inputs.js. */
// sorted along every row, and then along every column, which leaves the rows sorted
const inOrder = rows => { const wide = rows.map(row => [...row].sort((a, b) => a - b)); for (const c of wide[0].keys()) { const column = wide.map(row => row[c]).sort((a, b) => a - b); wide.forEach((row, r) => { row[c] = column[r]; }); } return wide; };
const square = (n, value) => ({ list: inOrder(Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => value(r * n + c)))) });
page({
  keep: 'kth-smallest-in-matrix-visualizer',
  start: { kind: 'heap', list: [[1, 5, 7], [8, 10, 13], [11, 14, 15]], k: 6 },
  boxes: { list: matrix({ most: 5, low: -99, high: 999 }), k: number({ low: 1, high: 25 }) },
  settle(next, from) {                                // LeetCode promises a square matrix that is sorted both ways
    const { list } = next, n = list.length;
    if (list[0].length !== n) return { box: 'list', why: `The matrix has to be square. This one has ${count(n, 'row')} and ${count(list[0].length, 'column')}.` };
    if (next.k > n * n && from === 'k') return { box: 'k', why: `k can be at most ${n * n}, because the matrix has ${count(n * n, 'number')}.` };
    if (showRows(inOrder(list)) !== showRows(list)) next.list = inOrder(list);
    next.k = Math.min(next.k, n * n);
  },
  fills: {
    random: (pick, n) => square(n, () => pick(1, 30)),
    gaps(pick, n) { const all = Array.from({ length: n * n }, (_, i) => i * 6 + pick(1, 2)); return square(n, () => all.splice(pick(0, all.length - 1), 1)[0]); },            // no two of them are close
    equal(pick, n) { const some = [pick(1, 5), pick(6, 10), pick(11, 15)]; return square(n, () => some[pick(0, 2)]); }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, most, rounds }) => kind === 'heap' ? `${most} at most in the heap` : kind === 'search' ? count(rounds, 'round') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { k, kind, rounds }) => [`kthSmallest(matrix, ${k})`, s.done, kind === 'heap' || kind === 'twice' ? k : rounds, s.looks, s.looks === 1 ? 'cell' : 'cells'],
  words: { heap: 'less', cell: 'greater', low: 'less', high: 'less', mid: 'greater', count: 'greater' },
  midway({ steps, kind }) {                           // the mistake, or a few numbers in, or the first count
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done > 2 && /goes into the heap/.test(s.say)), counted = steps.findIndex(s => s.lines[0] === 'count');
    return bad >= 0 ? bad : some >= 0 ? some : counted >= 0 ? counted : Math.min(2, steps.length - 1);
  }
});
