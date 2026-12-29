/* What is special about the input and the tabs of 3Sum Closest. The rest is in ../shared/inputs.js. */
page({
  keep: '3sum-closest-visualizer',
  start: { kind: 'ends', list: [6, 4, 0, 8, -3], target: 15 },
  boxes: { list: numbers({ least: 3, most: 8, low: -99, high: 999 }), target: number({ low: -999, high: 2999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(-10, 20)), target: pick(-5, 30) }),
    exact(pick, n) { const list = Array.from({ length: n }, () => pick(-10, 20)); return { list, target: list[0] + list[n >> 1] + list[n - 1] }; },
    far: (pick, n) => ({ list: Array.from({ length: n }, () => pick(-10, 20)), target: pick(80, 99) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'ends' || kind === 'each' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, looks }) => [`threeSumClosest(${showList(list)}, ${target})`, s.looks, looks, s.best ?? '-'],
  words: { i: 'greater', j: 'greater', k: 'greater', left: 'greater', right: 'greater', best: 'less' },
  midway({ steps }) {                                 // the mistake, or the first better sum
    const bad = steps.findIndex(s => s.bad), closer = steps.findIndex(s => s.lines.includes('closer'));
    return bad >= 0 ? bad : closer >= 0 ? closer : Math.min(2, steps.length - 1);
  }
});
