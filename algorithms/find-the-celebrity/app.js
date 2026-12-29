/* What is special about the input and the tabs of Find the Celebrity. The rest is in ../shared/inputs.js. */
const table = (n, cell) => Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => a === b ? 1 : cell(a, b)));
// everyone knows c, and c knows nobody
const famous = (pick, n, c) => table(n, (a, b) => b === c ? 1 : a === c ? 0 : pick(0, 1));
page({
  keep: 'find-the-celebrity-visualizer',
  start: { kind: 'ends', list: [[1, 1, 0, 1, 0], [0, 1, 1, 1, 0], [1, 0, 1, 1, 1], [0, 0, 0, 1, 0], [1, 0, 1, 1, 1]] },
  boxes: { list: matrix({ most: 6, low: 0, high: 1, like: '[[1,1,0],[0,1,0],[1,1,1]]' }) },
  settle(next) {
    const n = next.list.length;
    if (n < 2 || next.list[0].length !== n) return { box: 'list', why: 'Type 2 to 6 rows with as many numbers in each, like [[1,1,0],[0,1,0],[1,1,1]].' };
    if (next.list.some((row, i) => !row[i])) next.list = table(n, (a, b) => next.list[a][b]);        // everyone knows themselves
  },
  fills: {
    random: (pick, n) => ({ list: famous(pick, n, pick(0, n - 1)) }),
    none(pick, n) { const list = table(n, () => pick(0, 1)), next = pick(1, n - 1); return { list: table(n, (a, b) => (a + next) % n === b ? 1 : list[a][b]) }; },         // everyone knows someone
    nearly(pick, n) { const c = pick(0, n - 1), other = (c + pick(1, n - 1)) % n, list = famous(pick, n, c); list[other][c] = 0; return { list }; }                             // one does not know them
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, asked }) => kind === 'ends' || kind === 'pass' ? count(asked, 'question') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, asked }) => [`findCelebrity(${list.length})`, s.asked, asked, s.celebrity],
  words: { left: 'greater', right: 'greater', candidate: 'greater', i: 'greater' },
  midway({ steps }) {                                 // the mistake, or the end of the check
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : steps.length - 2;
  }
});
