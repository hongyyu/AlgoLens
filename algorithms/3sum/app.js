/* What is special about the input and the tabs of 3Sum. The rest is in ../shared/inputs.js. */
page({
  keep: '3sum-visualizer',
  start: { kind: 'ends', list: [-1, 0, 1, 2, -1, -4] },
  boxes: { list: numbers({ least: 3, most: 10, low: -99, high: 99 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(-5, 5)) }),
    equal: (pick, n) => ({ list: Array.from({ length: n }, () => [-2, -1, 0, 1, 2][pick(0, n > 4 ? 4 : 2)]) }),
    none: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 20) * (pick(0, 5) ? 1 : -50)).map(v => Math.max(-99, v)) })             // a negative number is too far away for the others
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'ends' || kind === 'set' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, looks }) => [`threeSum(${showList(list)})`, s.looks, looks, s.found, s.found === 1 ? 'three' : 'threes'],
  words: { i: 'greater', j: 'greater', left: 'greater', right: 'greater', found: 'less' },
  midway({ steps }) {                                 // the mistake, or the first three that is found
    const bad = steps.findIndex(s => s.bad), hit = steps.findIndex(s => s.found);
    return bad >= 0 ? bad : hit >= 0 ? hit : Math.min(2, steps.length - 1);
  }
});
