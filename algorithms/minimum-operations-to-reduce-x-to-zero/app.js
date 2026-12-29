/* What is special about the input and the tabs of Minimum Operations to Reduce X to Zero. The rest is in ../shared/inputs.js. */
page({
  keep: 'reduce-x-to-zero-visualizer',
  start: { kind: 'middle', list: [3, 2, 20, 1, 1, 3], x: 10 },
  boxes: { list: numbers({ most: 12, low: 1, high: 999 }), x: number({ low: 1, high: 9999 }) },
  fills: {
    random(pick, n) { const list = Array.from({ length: n }, () => pick(1, 9)), left = pick(0, Math.ceil(n / 2)), right = pick(left ? 0 : 1, Math.floor((n - left) / 2)); return { list, x: [...list.slice(0, left), ...right ? list.slice(-right) : []].reduce((a, b) => a + b, 0) || list[0] }; },
    everything(pick, n) { const list = Array.from({ length: n }, () => pick(1, 9)); return { list, x: list.reduce((a, b) => a + b) }; },
    none(pick, n) { const list = Array.from({ length: n }, () => pick(2, 9) * 2); return { list, x: pick(1, n) * 2 + 1 }; }                // an odd x, which even numbers never make
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, moves }) => kind === 'middle' || kind === 'ends' ? count(moves, 'move') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, x }) => [`minOperations(${showList(list)}, ${x})`, s.done, list.length, s.best ?? '-', s.best === null ? '' : s.best === 1 ? 'number' : 'numbers'],
  words: { left: 'less', right: 'less', goal: 'less', x: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first time that it is just right
    const bad = steps.findIndex(s => s.bad), fits = steps.findIndex(s => s.i > 1 && s.i < steps.length - 1 && s.lines.includes('best'));
    return bad >= 0 ? bad : fits >= 0 ? fits : Math.min(2, steps.length - 1);
  }
});
