/* What is special about the input and the tabs of Longest Palindromic Substring. The rest is in ../shared/inputs.js. */
page({
  keep: 'longest-palindromic-substring-visualizer',
  start: { kind: 'grow', s: 'dabbacbbad' },
  boxes: { s: letters({ most: 10, allowed: 'a-zA-Z0-9', what: 'letters and numbers' }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'abc'[pick(0, 2)]).join('') }),
    whole(pick, n) { const half = Array.from({ length: Math.ceil(n / 2) }, () => 'abcde'[pick(0, 4)]); return { s: [...half, ...half.toReversed().slice(n % 2)].join('') }; },
    same: (pick, n) => ({ s: 'abcde'[pick(0, 4)].repeat(n) })
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'grow' || kind === 'table' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, whole }) => [`longestPalindrome("${text}")`, s.done, whole, s.best, s.best === 1 ? 'letter' : 'letters'],
  words: { left: 'greater', right: 'greater', best: 'less', i: 'greater', j: 'greater' },
  midway({ steps }) {                                 // the mistake, or the longest one while it grows
    const bad = steps.findIndex(s => s.bad), grows = steps.findLastIndex(s => s.lines.includes('best') && s.i < steps.length - 1);
    return bad >= 0 ? bad : grows >= 0 ? grows : Math.min(1, steps.length - 1);
  }
});
