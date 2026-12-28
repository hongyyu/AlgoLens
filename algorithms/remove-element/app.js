/* What is special about the input and the tabs of Remove Element. The rest is in ../shared/inputs.js. */
page({
  keep: 'remove-element-visualizer',
  start: { kind: 'copy', list: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 },
  boxes: { list: numbers({ least: 1, most: 16, low: 0, high: 50 }), val: number({ low: 0, high: 100 }) },
  fills: {
    random: (pick, n) => { const list = Array.from({ length: n }, () => pick(0, 5)); return { list, val: list[pick(0, n - 1)] }; },
    many(pick, n) {                                   // six out of ten are val, in any places
      const val = pick(1, 9), list = [];
      for (let i = 0; i < n; i++) list.splice(pick(0, i), 0, i < n * .6 ? val : (val + pick(1, 9)) % 10);
      return { list, val };
    },
    end: (pick, n) => { const val = pick(5, 9), cut = Math.ceil(n / 2); return { list: Array.from({ length: n }, (_, i) => i >= cut || i === 0 ? val : pick(0, 4)), val }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, writes, right }) => `${count(writes, 'write')}${kind === 'skip' ? right ? ', right by luck' : ', wrong' : ''}`,
  readout: (s, { list, val }) => [s.i ? `k = ${s.k}` : `removeElement(${showList(list)}, ${val})`, s.read, list.length, s.writes, s.writes === 1 ? 'write' : 'writes'],
  words: { k: 'less', i: 'greater', val: 'equal' },
  midway({ steps }) {                                 // the mistake, or the first number that moves to another place
    const bad = steps.findIndex(s => s.bad), moves = steps.findIndex(s => s.moves);
    return bad >= 0 ? bad : Math.max(0, moves);
  }
});
