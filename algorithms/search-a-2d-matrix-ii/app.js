/* What is special about the input and the tabs of Search a 2D Matrix II. The rest is in ../shared/inputs.js. */
// sorted along every row, and then along every column, which leaves the rows sorted
const inOrder = rows => { const wide = rows.map(row => [...row].sort((a, b) => a - b)); for (const c of wide[0].keys()) { const column = wide.map(row => row[c]).sort((a, b) => a - b); wide.forEach((row, r) => { row[c] = column[r]; }); } return wide; };
const square = (pick, n) => inOrder(Array.from({ length: n }, () => Array.from({ length: n }, () => pick(1, n * n + 5))));
page({
  keep: 'search-matrix-2-visualizer',
  start: { kind: 'corner', list: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 16 },
  boxes: { list: matrix({ most: 5, low: -99, high: 999 }), target: number({ low: -99, high: 999 }) },
  settle(next) { if (showRows(inOrder(next.list)) !== showRows(next.list)) next.list = inOrder(next.list); },             // LeetCode promises a matrix that is sorted both ways
  fills: {
    random(pick, n) { const list = square(pick, n); return { list, target: list[pick(0, n - 1)][pick(0, n - 1)] }; },
    gone(pick, n) { const list = square(pick, n), all = list.flat(), free = Array.from({ length: n * n + 6 }, (_, i) => i).filter(v => !all.includes(v)); return { list, target: free[pick(0, free.length - 1)] }; },
    far(pick, n) { const list = square(pick, n); return { list, target: list[n - 1][0] }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'corner' || kind === 'each' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { target, looks }) => [`searchMatrix(matrix, ${target})`, s.looks, looks, s.left, s.left === 1 ? 'number' : 'numbers'],
  words: { low: 'less', high: 'less', mid: 'greater', v: 'greater', row: 'less', col: 'less' },
  midway({ steps }) {                                 // the mistake, or the third look
    const bad = steps.findIndex(s => s.bad), third = steps.findIndex(s => s.looks === 3 && s.depth === 2);
    return bad >= 0 ? bad : third >= 0 ? third : Math.min(1, steps.length - 1);
  }
});
