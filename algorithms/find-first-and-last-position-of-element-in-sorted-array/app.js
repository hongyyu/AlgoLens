/* What is special about the input and the tabs of Find First and Last Position of Element in Sorted Array. The rest is in ../shared/inputs.js. */
const ordered = list => list.sort((a, b) => a - b);
page({
  keep: 'first-and-last-position-visualizer',
  start: { kind: 'twice', list: [1, 3, 4, 5, 5, 6, 6, 6, 6, 8], target: 6 },
  boxes: { list: numbers({ least: 0, most: 14, low: -99, high: 999, sorted: true }), target: number({ low: -99, high: 999 }) },
  fills: {
    random(pick, n) { const list = ordered(Array.from({ length: n }, () => pick(1, Math.ceil(n * .7)))); return { list, target: list[pick(0, n - 1)] }; },
    many(pick, n) { const v = pick(2, 9), low = pick(0, Math.floor(n / 4)), high = pick(0, Math.floor(n / 4)); return { list: Array.from({ length: n }, (_, i) => i < low ? v - 1 : i >= n - high ? v + 1 : v), target: v }; },              // one number fills most of the places
    gone(pick, n) { const target = pick(3, 12), list = ordered(Array.from({ length: n }, () => { const v = pick(1, 14); return v < target ? v : v + 1; })); return { list, target }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, stuck, rounds }) => kind === 'twice' || kind === 'keep' ? count(rounds, 'round') : stuck ? 'Never ends' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, rounds }) => [`searchRange(${showList(list)}, ${target})`, s.rounds, rounds, s.left, s.left === 1 ? 'place' : 'places'],
  words: { low: 'less', high: 'less', mid: 'greater', target: 'greater', x: 'greater', first: 'less', place: 'less' },
  midway({ steps }) {                                 // the mistake, or the second round
    const bad = steps.findIndex(s => s.bad), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
