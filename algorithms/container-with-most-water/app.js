/* What is special about the input and the tabs of Container With Most Water. The rest is in ../shared/inputs.js. */
page({
  keep: 'container-with-most-water-visualizer',
  start: { kind: 'ends', list: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
  boxes: { list: numbers({ least: 2, most: 10, low: 0, high: 99 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 20)) }),
    hill: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => 1 + 3 * Math.min(i, n - 1 - i) + pick(0, 2)) }),        // low at both ends and high in the middle
    same(pick, n) { const v = pick(3, 12); return { list: Array.from({ length: n }, () => v) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'ends' || kind === 'each' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, looks }) => [`maxArea(${showList(list)})`, s.looks, looks, s.most],
  words: { left: 'greater', right: 'greater', most: 'less' },
  midway({ steps }) {                                 // the mistake, or the first look that is no better than the best one
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.looks > 1 && !s.lines.includes('most'));
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
