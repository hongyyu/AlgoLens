/* What is special about the input and the tabs of Max Consecutive Ones III. The rest is in ../shared/inputs.js. */
page({
  keep: 'max-consecutive-ones-visualizer',
  start: { kind: 'window', list: [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k: 2 },
  boxes: { list: numbers({ least: 1, most: 16, low: 0, high: 1 }), k: number({ low: 1, high: 9 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 9) < 6 ? 1 : 0) }),
    zeros: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 9) < 3 ? 1 : 0) }),
    ones: (pick, n) => { const at = pick(0, n - 1); return { list: Array.from({ length: n }, (_, i) => i === at ? 0 : 1), k: pick(1, 3) }; }                 // there is one zero, so everything can be a one
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, moves }) => kind === 'window' || kind === 'queue' ? count(moves, 'move') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k }) => [`longestOnes(${showList(list)}, ${k})`, s.seen, list.length, s.best, s.best === 1 ? 'number' : 'numbers'],
  words: { left: 'less', right: 'less', zeros: 'greater', run: 'less' },
  midway({ steps }) {                                 // the mistake, or the first zero that is too many
    const bad = steps.findIndex(s => s.bad), over = steps.findIndex(s => /too many/.test(s.say));
    return bad >= 0 ? bad : over >= 0 ? over : Math.min(1, steps.length - 1);
  }
});
