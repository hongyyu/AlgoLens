/* What is special about the input and the tabs of Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit. The rest is in
   ../shared/inputs.js. */
page({
  keep: 'longest-subarray-with-limit-visualizer',
  start: { kind: 'heaps', list: [2, 4, 1, 9, 5, 4, 3, 7], limit: 4 },
  boxes: { list: numbers({ least: 1, most: 12, low: -99, high: 999 }), limit: number({ low: 0, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 15)), limit: pick(3, 7) }),
    jump(pick, n) { const low = pick(1, 9); return { list: Array.from({ length: n }, (_, i) => i ? low + pick(0, 4) : low + pick(20, 40)), limit: 4 }; },           // only the first number is far away
    stairs(pick, n) { let v = pick(1, 9); return { list: Array.from({ length: n }, () => v += pick(3, 4)), limit: 4 }; }                                                 // every step is small enough, but two of them are not
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'heaps' || kind === 'deques' ? count(answer, 'number') : `${answer}, ${right ? 'right by luck' : 'wrong'}`,
  readout: (s, { list, limit }) => [`nums = ${showList(list)}, limit = ${limit}`, s.seen, list.length, s.best, s.best === 1 ? 'number' : 'numbers'],
  words: { max: 'greater', min: 'less', best: 'less' },
  midway({ steps }) {                                 // the mistake, or the first time that left moves on
    const bad = steps.findIndex(s => s.bad), left = steps.findIndex(s => s.lines[0] === 'left');
    return bad >= 0 ? bad : left >= 0 ? left : Math.min(2, steps.length - 1);
  }
});
