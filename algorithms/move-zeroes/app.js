/* What is special about the input and the tabs of Move Zeroes. The rest is in ../shared/inputs.js. */
page({
  keep: 'move-zeroes-visualizer',
  start: { kind: 'swap', list: [0, 1, 0, 3, 12] },
  boxes: { list: numbers({ most: 14, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 2) ? pick(1, 20) : 0) }),
    zeros: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 3) ? 0 : pick(1, 20)) }),
    none: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 20)) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, writes }) => kind === 'swap' || kind === 'fill' ? count(writes, 'write') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`moveZeroes(${showList(list)})`, s.read, list.length, s.writes, s.writes === 1 ? 'write' : 'writes'],
  words: { k: 'less', i: 'greater', left: 'greater', right: 'greater', num: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first number that goes past a zero
    const bad = steps.findIndex(s => s.bad), moved = steps.findIndex(s => /change places|written to/.test(s.say));
    return bad >= 0 ? bad : moved >= 0 ? moved : Math.min(1, steps.length - 1);
  }
});
