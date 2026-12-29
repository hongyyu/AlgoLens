/* What is special about the input and the tabs of Sum of Mutated Array Closest to Target. The rest is in ../shared/inputs.js. */
page({
  keep: 'mutated-array-visualizer',
  start: { kind: 'search', list: [6, 1, 8, 4, 7], target: 22 },
  boxes: { list: numbers({ least: 1, most: 10, low: 1, high: 99999 }), target: number({ low: 1, high: 99999 }) },
  fills: {
    random(pick, n) { const list = Array.from({ length: n }, () => pick(1, 12)), sum = list.reduce((a, b) => a + b, 0); return { list, target: Math.max(1, pick(Math.floor(sum * .4), Math.floor(sum * .9))) }; },
    small(pick, n) { const list = Array.from({ length: n }, (_, i) => i % 2 ? pick(9, 12) : pick(1, 2)), sum = list.reduce((a, b) => a + b, 0); return { list, target: Math.max(1, Math.floor(sum * pick(5, 8) / 10)) }; },
    enough(pick, n) { const list = Array.from({ length: n }, () => pick(1, 9)); return { list, target: list.reduce((a, b) => a + b, 0) + pick(1, 9) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'search' ? count(rounds, 'round') : kind === 'sort' ? count(rounds, 'number') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, rounds }) => [`findBestValue(${showList(list)}, ${target})`, s.done, rounds, s.sums, s.sums === 1 ? 'sum' : 'sums'],
  words: { low: 'less', high: 'less', mid: 'greater', share: 'greater', sum: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first cut
    const bad = steps.findIndex(s => s.bad), cut = steps.findIndex(s => s.lines[0] === 'mid' || s.lines[0] === 'enough');
    return bad >= 0 ? bad : cut >= 0 ? cut : Math.min(1, steps.length - 1);
  }
});
