/* What is special about the input and the tabs of Minimum Window Substring. The rest is in ../shared/inputs.js. */
page({
  keep: 'minimum-window-visualizer',
  start: { kind: 'window', s: 'ABDDBADBA', t: 'AAB' },
  boxes: { s: letters({ most: 14, allowed: 'a-zA-Z', what: 'letters' }), t: letters({ most: 5, allowed: 'a-zA-Z', what: 'letters' }) },
  fills: {
    random(pick, n) { const s = Array.from({ length: n }, () => 'ABCDE'[pick(0, 4)]), at = pick(0, n - 1), far = n > 5 ? 2 : 1; return { s: s.join(''), t: Array.from({ length: Math.min(3, n) }, (_, i) => s[(at + i * far) % n]).join('') }; },
    twice: (pick, n) => ({ s: Array.from({ length: n }, () => 'AABCD'[pick(0, 4)]).join(''), t: n > 3 ? 'AAB' : 'A' }),
    none: (pick, n) => ({ s: Array.from({ length: n }, () => 'ABCD'[pick(0, 3)]).join(''), t: 'ABX' })
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, moves }) => kind === 'window' || kind === 'places' ? count(moves, 'move') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, t }) => [`minWindow("${text}", "${t}")`, s.seen, text.length, s.best ?? '-', s.best === null ? '' : s.best === 1 ? 'letter' : 'letters'],
  words: { left: 'less', right: 'less', first: 'less', need: 'greater', missing: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first window that has everything
    const bad = steps.findIndex(s => s.bad), full = steps.findIndex(s => s.lines[0] === 'best');
    return bad >= 0 ? bad : full >= 0 ? full : Math.min(2, steps.length - 1);
  }
});
