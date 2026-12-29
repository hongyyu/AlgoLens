/* What is special about the input and the tabs of Shortest Path in Binary Matrix. The rest is in ../shared/inputs.js. */
page({
  keep: 'shortest-path-in-binary-matrix-visualizer',
  start: { kind: 'queue', rows: ['00001', '11100', '00010', '01100', '00010'] },
  boxes: { rows: cells({ rows: [1, 7], cols: [1, 7], allowed: '01', what: '0 for free and 1 for blocked', square: true }) },
  fills: {
    random: (pick, n) => ({ rows: anyRows(n, n, (r, c) => r + c === 0 || r + c === 2 * n - 2 || pick(0, 9) < 6 ? 0 : 1) }),
    free: (pick, n) => ({ rows: anyRows(n, n, () => 0) }),
    winding: (pick, n) => ({ rows: anyRows(n, n, (r, c) => r % 2 === 0 || c === (r % 4 === 1 ? n - 1 : 0) || r === n - 1 ? 0 : 1) })
  },
  size: ({ rows }) => rows.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'star' ? answer < 0 ? 'No path' : count(answer, 'cell') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { rows }) => [`shortestPathBinaryMatrix(${rows.length} × ${rows.length})`, s.seen, rows.join('').replaceAll('1', '').length, s.length, s.length === 1 ? 'cell' : 'cells'],
  words: { queue: 'less', best: 'less', place: 'greater', length: 'greater' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.length >= 5);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
