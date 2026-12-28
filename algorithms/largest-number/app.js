/* What is special about the input and the tabs of Largest Number. The rest is in ../shared/inputs.js. */
page({
  keep: 'largest-number-visualizer',
  start: { kind: 'join', list: [3, 30, 34, 5, 9] },
  boxes: { list: numbers({ least: 1, most: 10, low: 0, high: 9999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 1) ? pick(1, 9) : pick(10, 99)) }),
    alike: (pick, n) => { const d = pick(1, 9), like = [d, d * 10, d * 11, d * 10 + pick(1, 9), d * 100 + pick(0, 99), d * 111]; return { list: Array.from({ length: n }, () => like[pick(0, 5)]) }; },
    zeros: (pick, n) => ({ list: Array.from({ length: n }, () => 0) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => `${answer.length > 12 ? answer.slice(0, 11) + '…' : answer}${kind === 'join' ? '' : right ? ', right by luck' : ', wrong'}`,
  readout: (s, { list, looks }) => [s.spelled ? `"${s.spelled}"` : `largestNumber(${showList(list)})`, s.looks, looks, s.spelled.length, s.spelled.length === 1 ? 'digit' : 'digits'],
  words: { cur: 'greater', a: 'greater' },
  midway({ steps }) {                                 // the first wrong turn, or the first time the smaller number goes in front
    const bad = steps.findIndex(s => s.bad), odd = steps.findIndex(s => s.lines[0] === 'rule' && s.i > 4);
    return Math.max(0, bad >= 0 ? bad : odd >= 0 ? odd : steps.findIndex(s => s.lines[0] === 'rule'));
  }
});
