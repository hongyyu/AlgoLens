/* What is special about the input and the tabs of Longest Repeating Character Replacement. The rest is in ../shared/inputs.js. */
page({
  keep: 'character-replacement-visualizer',
  start: { kind: 'window', s: 'ABBCCCA', k: 2 },
  boxes: { s: letters({ most: 12, allowed: 'A-Z', what: 'capital letters' }), k: number({ low: 1, high: 9 }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'ABC'[pick(0, n > 4 ? 2 : 1)]).join('') }),
    two: (pick, n) => ({ s: Array.from({ length: n }, () => 'AB'[pick(0, 1)]).join('') }),
    late(pick, n) { const at = pick(1, Math.max(1, Math.ceil(n / 3))); return { s: Array.from({ length: n }, (_, i) => i < at ? 'BCD'[pick(0, 2)] : 'A').join('') }; }              // the letters to replace come first
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, moves }) => kind === 'window' || kind === 'letter' ? count(moves, 'move') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, k, whole }) => [`characterReplacement("${text}", ${k})`, s.done, whole, s.best, s.best === 1 ? 'letter' : 'letters'],
  words: { left: 'less', right: 'less', others: 'greater', counts: 'less' },
  midway({ steps }) {                                 // the mistake, or the first letter that is too many
    const bad = steps.findIndex(s => s.bad), over = steps.findIndex(s => s.lines.includes('while'));
    return bad >= 0 ? bad : over >= 0 ? over : Math.min(1, steps.length - 1);
  }
});
