/* What is special about the input and the tabs of Number of Islands. The rest is in ../shared/inputs.js. */
page({
  keep: 'number-of-islands-visualizer',
  start: { kind: 'queue', rows: ['11001', '10011', '01000', '01011'] },
  boxes: { rows: cells({ rows: [1, 7], cols: [1, 8], allowed: '01', what: '1 for land and 0 for water' }) },
  fills: {
    random: (pick, n) => ({ rows: anyRows(n, n + 1, () => pick(0, 1)) }),
    checks: (pick, n) => ({ rows: anyRows(n, n + 1, (r, c) => (r + c) % 2 ? 0 : 1) }),                         // every piece only touches others at a corner
    snake: (pick, n) => ({ rows: anyRows(n, n + 1, (r, c) => r % 2 === 0 || c === (r % 4 === 1 ? n : 0) ? 1 : 0) })
  },
  size: ({ rows }) => rows.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'deep' ? count(answer, 'island') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { rows }) => [`numIslands(${rows.length} × ${rows[0].length})`, s.seen, rows.join('').replaceAll('0', '').length, s.found, s.found === 1 ? 'island' : 'islands'],
  words: { count: 'less', queue: 'less', r: 'greater', c: 'greater', place: 'greater', nr: 'less', nc: 'less' },
  midway({ steps }) {                                 // the mistake, or the middle of the second island
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.found === 2 && s.lines[0] !== 'new' && s.lines[0] !== 'sink');
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(3, steps.length - 1);
  }
});
