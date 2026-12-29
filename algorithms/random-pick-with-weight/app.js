/* What is special about the input and the tabs of Random Pick with Weight. The rest is in ../shared/inputs.js. */
page({
  keep: 'pick-with-weight-visualizer',
  start: { kind: 'prefix', list: [2, 1, 4, 3], picks: 4 },
  boxes: { list: numbers({ least: 1, most: 7, low: 1, high: 9 }), picks: number({ low: 1, high: 8 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 6)) }),
    equal(pick, n) { const v = pick(1, 3); return { list: Array.from({ length: n }, () => v) }; },
    heavy(pick, n) { const at = pick(0, n - 1); return { list: Array.from({ length: n }, (_, i) => i === at ? pick(7, 9) : 1) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'prefix' ? count(looks, 'round') : kind === 'walk' ? count(looks, 'step') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, picks }) => [s.done || s.vars.spot || s.line !== null ? 'pickIndex()' : `Solution(${showList(list)})`, s.done, picks, s.looks, s.looks === 1 ? 'step' : 'steps'],
  words: { low: 'less', high: 'less', mid: 'greater', ends: 'less', i: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first look at the end of a part
    const bad = steps.findIndex(s => s.bad), look = steps.findIndex(s => s.lines[0] === 'mid' || s.lines[0] === 'loop'), first = steps.findIndex(s => s.done === 1);
    return bad >= 0 ? bad : look >= 0 ? look : first >= 0 ? first : Math.min(1, steps.length - 1);
  }
});
