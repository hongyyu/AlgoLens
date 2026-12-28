/* What is special about the input and the tabs of Longest Consecutive Sequence. The rest is in ../shared/inputs.js. */
const mix = (pick, list) => Array.from({ length: list.length }, () => list.splice(pick(0, list.length - 1), 1)[0]);
page({
  keep: 'longest-consecutive-sequence-visualizer',
  start: { kind: 'set', list: [5, 3, 20, 8, 4, 7, 4, 6] },
  boxes: { list: numbers({ least: 1, most: 12, low: -99, high: 99 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, n + 4)) }),
    long(pick, n) { const from = pick(1, 40); return { list: mix(pick, Array.from({ length: n }, (_, i) => from + i)) }; },        // one run with every number
    twice(pick, n) {                                  // a run with a number in the middle that comes twice
      const size = Math.max(1, n - pick(1, Math.max(1, Math.ceil(n / 3)))), from = pick(1, 30), all = Array.from({ length: size }, (_, i) => from + i);
      while (all.length < n) all.push(from + (size > 2 ? pick(1, size - 2) : 0));
      return { list: mix(pick, all) };
    }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right, looks }) => kind === 'equal' ? right ? `${answer}, right by luck` : `${answer}, wrong` : kind === 'sort' ? `${answer}, after sorting` : `${answer}, with ${looks} looks`,
  readout: (s, { list }) => [`nums = ${showList(list)}`, s.done, s.total, s.best, s.best === 1 ? 'number' : 'numbers'],
  words: { num: 'greater', end: 'less', run: 'less' },
  midway({ steps, answer }) {                         // the mistake, or a run that is being counted
    const bad = steps.findIndex(s => s.bad), high = steps.findIndex(s => s.lines[0] === 'next' && s.run > answer / 2);
    return bad >= 0 ? bad : high >= 0 ? high : 2;
  }
});
