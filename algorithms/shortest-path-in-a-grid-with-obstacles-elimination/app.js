/* What is special about the input and the tabs of Shortest Path in a Grid with Obstacles Elimination. The rest is in ../shared/inputs.js. */
const ends = rows => rows.map((row, r) => [...row].map((mark, c) => r + c === 0 || r === rows.length - 1 && c === row.length - 1 ? '0' : mark).join(''));     // free at the start and at the goal
page({
  keep: 'shortest-path-in-a-grid-with-obstacles-elimination-visualizer',
  start: { kind: 'states', rows: ['01000', '00010', '00100', '11101', '00100'], k: 1 },
  boxes: { rows: cells({ rows: [1, 5], cols: [1, 6], allowed: '01', what: '0 for free and 1 for an obstacle' }), k: number({ low: 0, high: 3 }) },
  settle: ({ rows }) => rows[0][0] === '1' || rows.at(-1).at(-1) === '1' ? { box: 'rows', why: 'The first and the last cell have to be 0.' } : undefined,
  fills: {
    random: (pick, n) => ({ rows: ends(anyRows(n, n + 1, () => pick(0, 9) < 4 ? 1 : 0)), k: pick(1, 2) }),
    walls: (pick, n) => ({ rows: ends(anyRows(n, n + 1, (r, c) => c % 2)), k: pick(1, 3) }),
    winding: (pick, n) => ({ rows: ends(anyRows(n, n + 1, (r, c) => r % 2 === 0 || c === (r % 4 === 1 ? n : 0) ? 0 : 1)), k: 1 })
  },
  size: ({ rows }) => rows.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'states' || kind === 'best' ? answer < 0 ? 'No path' : count(answer, 'step') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { rows, k }) => [`shortestPath(${rows.length} × ${rows[0].length}, ${k})`, s.seen, rows.length * rows[0].length, s.steps, s.steps === 1 ? 'step' : 'steps'],
  words: { queue: 'less', seen: 'less', best: 'less', now: 'greater', steps: 'greater' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.steps === 3);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
