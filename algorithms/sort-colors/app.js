/* What is special about the input and the tabs of Sort Colors. The rest is in ../shared/inputs.js. */
page({
  keep: 'sort-colors-visualizer',
  start: { kind: 'flag', list: [1, 0, 1, 2, 2, 1, 0, 2] },
  boxes: { list: numbers({ least: 1, most: 16, low: 0, high: 2 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 2)) }),
    reversed: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 2)).sort((a, b) => b - a) }),
    two: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 1) * 2) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, looks, right }) => kind === 'skip' ? right ? 'Right by luck' : 'Wrong' : count(looks, kind === 'count' ? 'look or write' : 'look', kind === 'count' ? 'looks and writes' : 'looks'),
  readout: (s, { list, looks }) => [`sortColors(${showList(list)})`, s.looks, looks, s.sorted, `of ${list.length}`],
  words: { low: 'equal', i: 'greater', num: 'greater', high: 'less' },
  midway({ steps }) {                                 // the mistake, or a swap that brings back a 0, which has to be checked too
    const bad = steps.findIndex(s => s.bad), back = steps.findIndex(s => s.back === 0 && s.i > 4);
    return bad >= 0 ? bad : back >= 0 ? back : Math.floor(steps.length * .4);
  }
});
