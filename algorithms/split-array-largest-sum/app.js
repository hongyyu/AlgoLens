/* What is special about the input and the tabs of Split Array Largest Sum. The rest is in ../shared/inputs.js. */
page({
  keep: 'split-array-visualizer',
  start: { kind: 'search', list: [2, 7, 10, 3, 8, 2, 5], k: 3 },
  boxes: { list: numbers({ least: 1, most: 8, low: 1, high: 12 }), k: number({ low: 1, high: 5 }) },
  settle(next, from) {                                // no more parts than numbers
    const n = next.list.length;
    if (next.k > n && from === 'k') return { box: 'k', why: `k can be at most ${n}, because the list has ${count(n, 'number')}.` };
    next.k = Math.min(next.k, n);
  },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 12)) }),
    rising(pick, n) { let v = 0; return { list: Array.from({ length: n }, () => Math.min(12, v += pick(1, 2))) }; },
    heavy(pick, n) { const at = pick(0, n - 1); return { list: Array.from({ length: n }, (_, i) => i === at ? 12 : pick(1, 4)) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'search' ? count(rounds, 'round') : kind === 'table' ? count(rounds, 'cell') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, rounds }) => [`splitArray(${showList(list)}, ${k})`, s.done, rounds, s.seen],
  words: { low: 'less', high: 'less', mid: 'greater', parts: 'greater', sum: 'greater', best: 'less', average: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first round, or a cell of the second row
    const bad = steps.findIndex(s => s.bad), packed = steps.findIndex(s => s.lines[0] === 'mid'), cell = steps.findIndex(s => s.lines[0] === 'try');
    return bad >= 0 ? bad : packed >= 0 ? packed : cell >= 0 ? Math.min(cell + 2, steps.length - 2) : Math.min(1, steps.length - 1);
  }
});
