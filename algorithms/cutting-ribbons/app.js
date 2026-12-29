/* What is special about the input and the tabs of Cutting Ribbons. The rest is in ../shared/inputs.js. */
page({
  keep: 'cutting-ribbons-visualizer',
  start: { kind: 'search', list: [11, 8, 7, 5], k: 3 },
  boxes: { list: numbers({ least: 1, most: 6, low: 1, high: 12 }), k: number({ low: 1, high: 40 }) },
  fills: {
    random(pick, n) { const list = Array.from({ length: n }, () => pick(3, 12)); return { list, k: pick(1, n * 3) }; },
    equal(pick, n) { const v = pick(5, 12); return { list: Array.from({ length: n }, () => v), k: n * pick(1, 3) }; },
    many(pick, n) { const list = Array.from({ length: n }, () => pick(1, 5)); return { list, k: Math.min(40, list.reduce((a, b) => a + b) + pick(1, 5)) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'search' ? count(rounds, 'round') : kind === 'each' ? count(rounds, 'length') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, rounds }) => [`maxLength(${showList(list)}, ${k})`, s.done, rounds, s.pieces, s.pieces === 1 ? 'piece' : 'pieces'],
  words: { low: 'less', high: 'less', mid: 'greater', length: 'greater', pieces: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first cuts
    const bad = steps.findIndex(s => s.bad), cut = steps.findIndex(s => s.done === 1);
    return bad >= 0 ? bad : cut >= 0 ? cut : Math.min(1, steps.length - 1);
  }
});
