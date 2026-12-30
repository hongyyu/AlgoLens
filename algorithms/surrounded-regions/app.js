/* What is special about the input and the tabs of Surrounded Regions. The rest is in ../shared/inputs.js. */
page({
  keep: 'surrounded-regions-visualizer',
  start: { kind: 'border', rows: ['XOXXXX', 'XOXOOX', 'XXOXOX', 'XOXOXX', 'XOXXXX'] },
  boxes: { rows: cells({ rows: [1, 7], cols: [1, 8], allowed: 'XO', what: 'X and O' }) },
  fills: {
    random: (pick, n) => ({ rows: anyRows(n, n + 1, () => pick(0, 1) ? 'O' : 'X') }),
    ring: (pick, n) => ({ rows: anyRows(n, n + 1, (r, c) => r === 0 || c === 0 || r === n - 1 || c === n || pick(0, 2) === 0 ? 'X' : 'O') }),     // all of the border is X
    checks: (pick, n) => ({ rows: anyRows(n, n + 1, (r, c) => (r + c) % 2 ? 'O' : 'X') })
  },
  size: ({ rows }) => rows.length,
  run: trace,
  tab: ({ kind, right, taken }) => kind === 'border' || kind === 'each' ? `${taken} captured` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { rows }) => [`solve(${rows.length} × ${rows[0].length})`, s.seen, rows.join('').replaceAll('X', '').length, s.taken, s.taken === 1 ? 'cell' : 'cells'],
  words: { queue: 'less', region: 'less', place: 'greater', open: 'greater' },
  midway({ steps }) {                                 // the mistake, or some cells into it
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.seen >= 4);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
