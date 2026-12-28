/* What is special about the input and the tabs of Moving Average from Data Stream. The rest is in ../shared/inputs.js. */
page({
  keep: 'moving-average-visualizer',
  start: { kind: 'queue', span: 3, list: [1, 10, 3, 5, 8] },
  boxes: { span: number({ low: 1, high: 10 }), list: numbers({ least: 1, most: 12, low: -99, high: 99 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),
    rising: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 40)).sort((a, b) => a - b) }),
    spike: (pick, n) => { const at = pick(0, n - 1), low = pick(1, 5); return { list: Array.from({ length: n }, (_, i) => i === at ? 90 : low) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, list, wrong }) => kind === 'queue' ? 'Moves up in line' : kind === 'ring' ? 'Stays in place' : wrong ? `${wrong} of ${list.length} wrong` : 'Right by luck',
  readout: (s, { list, size }) => [s.call || `MovingAverage(${size})`, s.done, list.length, s.sum],
  words: { val: 'greater', window: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the first number that leaves the window
    const bad = steps.findIndex(s => s.bad), out = steps.findIndex(s => s.lines[0] === (kind === 'ring' ? 'put' : 'poll') && /oldest|loses/.test(s.say));
    return bad >= 0 ? bad : out >= 0 ? out : 1;
  }
});
