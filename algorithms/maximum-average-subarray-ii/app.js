/* What is special about the input and the tabs of Maximum Average Subarray II. The rest is in ../shared/inputs.js. */
page({
  keep: 'maximum-average-visualizer',
  start: { kind: 'search', list: [7, -5, 11, 4, 3, 9, 5], k: 3 },
  boxes: { list: numbers({ least: 1, most: 8, low: -99, high: 999 }), k: number({ low: 1, high: 8 }) },
  settle(next, from) {                                // no more numbers in a row than there are
    const n = next.list.length;
    if (next.k > n && from === 'k') return { box: 'k', why: `k can be at most ${n}, because the list has ${count(n, 'number')}.` };
    next.k = Math.min(next.k, n);
  },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(-9, 20)), k: pick(1, Math.max(1, n - 1)) }),
    peaks(pick, n) { return { list: Array.from({ length: n }, (_, i) => i % 3 === 1 ? pick(12, 20) : pick(-6, 3)), k: Math.min(n, pick(2, 4)) }; },
    negative: (pick, n) => ({ list: Array.from({ length: n }, () => pick(-30, -1)), k: pick(1, Math.max(1, n - 1)) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'search' ? count(rounds, 'round') : kind === 'each' ? count(rounds, 'average') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, rounds }) => [`findMaxAverage(${showList(list)}, ${k})`, s.done, rounds, s.top],
  words: { low: 'less', high: 'less', mid: 'greater', best: 'less', sum: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first numbers that are good enough
    const bad = steps.findIndex(s => s.bad), yes = steps.findIndex(s => s.lines[0] === 'low'), some = steps.findIndex(s => s.done === 2);
    return bad >= 0 ? bad : yes >= 0 ? yes : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
