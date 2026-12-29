/* What is special about the input and the tabs of 4Sum. The rest is in ../shared/inputs.js. */
page({
  keep: '4sum-visualizer',
  start: { kind: 'ends', list: [2, -2, 0, 1, -1, -2], target: -3 },
  boxes: { list: numbers({ least: 4, most: 8, low: -99, high: 99 }), target: number({ low: -396, high: 396 }) },
  fills: {
    random(pick, n) { const list = Array.from({ length: n }, () => pick(-5, 5)); return { list, target: list[0] + list[1] + list[n - 1] + list[n - 2] }; },
    equal(pick, n) { const list = Array.from({ length: n }, () => [-2, 2, 2, 3][pick(0, 3)]); return { list, target: list[0] + list[1] + list[n - 1] + list[n - 2] }; },
    below(pick, n) { const list = Array.from({ length: n }, () => pick(-9, 1)); return { list, target: list[0] + list[1] + list[n - 1] + list[n - 2] }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'ends' || kind === 'down' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, looks }) => [`fourSum(${showList(list)}, ${target})`, s.looks, looks, s.found, s.found === 1 ? 'four' : 'fours'],
  words: { i: 'greater', j: 'greater', left: 'greater', right: 'greater', goal: 'greater', target: 'greater', found: 'less' },
  midway({ steps }) {                                 // the mistake, or the first four that is found
    const bad = steps.findIndex(s => s.bad), hit = steps.findIndex(s => s.found);
    return bad >= 0 ? bad : hit >= 0 ? hit : Math.min(2, steps.length - 1);
  }
});
