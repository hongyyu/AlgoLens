/* What is special about the input and the tabs of Spiral Matrix. The rest is in ../shared/inputs.js. */
const grid = (rows, cols) => ({ list: Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => r * cols + c + 1)) });
page({
  keep: 'spiral-matrix-visualizer',
  start: { kind: 'walls', ...grid(3, 4) },
  boxes: { list: matrix({ most: 6, low: -99, high: 999 }) },
  fills: {
    square: (pick, n) => grid(n, n),
    wide: (pick, n) => grid(Math.ceil(n / 2), n),
    tall: (pick, n) => grid(n, Math.ceil(n / 2))
  },
  size: ({ list }) => Math.max(list.length, list[0].length),
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'back' ? right ? 'Right by luck' : `${answer.length} numbers, wrong` : kind === 'walls' ? 'Needs no marks' : 'Marks every place',
  readout: (s, { list, answer }) => [`spiralOrder(${list.length} × ${list[0].length})`, s.done, answer.length, s.done ? answer[s.done - 1] : 'none'],
  words: { top: 'greater', bottom: 'greater', left: 'greater', right: 'greater', order: 'less', way: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or the way back along the bottom
    const bad = steps.findIndex(s => s.bad), back = steps.findIndex(s => kind === 'turn' ? s.vars.ways === 'left' : s.lines[0] === 'west');
    return bad >= 0 ? bad : back >= 0 ? back + 1 : 1;
  }
});
