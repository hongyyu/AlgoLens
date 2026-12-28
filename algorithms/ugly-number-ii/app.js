/* What is special about the input and the tabs of Ugly Number II. The rest is in ../shared/inputs.js. */
page({
  keep: 'ugly-number-ii-visualizer',
  start: { kind: 'heap', n: 10 },
  boxes: { n: number({ low: 1, high: 12 }) },
  fills: { slider: (pick, n) => ({ n }) },
  size: ({ n }) => n,
  run: trace,
  tab: ({ kind, right, most }) => kind === 'heap' ? `${most} at most in the heap` : kind === 'three' ? 'No heap, no set' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { n, kind }) => [`nthUglyNumber(${n})`, s.found, n, s.kept, kind === 'heap' || kind === 'twice' ? 'in the heap' : 'to choose from'],
  words: { ugly: 'less', heap: 'less', seen: 'less', two: 'less', three: 'less', five: 'less', a: 'greater', b: 'greater', c: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first number that comes more than once
    const bad = steps.findIndex(s => s.bad), twice = steps.findIndex(s => /there before|comes twice/.test(s.say));
    return bad >= 0 ? bad : twice >= 0 ? twice : Math.min(2, steps.length - 1);
  }
});
