/* What is special about the input and the tabs of Longest Substring with At Most K Distinct Characters. The rest is in ../shared/inputs.js. */
page({
  keep: 'at-most-k-distinct-visualizer',
  start: { kind: 'window', s: 'abaccc', k: 2 },
  boxes: { s: letters({ most: 14, allowed: 'a-zA-Z0-9', what: 'letters and numbers' }), k: number({ low: 1, high: 9 }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'abcde'[pick(0, Math.min(4, Math.ceil(n / 3)))]).join('') }),
    runs(pick, n) { let s = ''; while (s.length < n) { const c = 'abcde'[pick(0, 4)]; if (c !== s.at(-1)) s += c.repeat(pick(1, 4)); } return { s: s.slice(0, n) }; },
    few(pick, n, { k }) { return { s: Array.from({ length: n }, (_, i) => 'abcdefghi'[i < k ? i : pick(0, k - 1)]).join('') }; }            // never more than k different letters
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, broken, moves }) => kind === 'window' || kind === 'last' ? count(moves, 'move') : broken ? 'Error' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, k }) => [`lengthOfLongestSubstringKDistinct("${text}", ${k})`, s.seen, text.length, s.best, s.best === 1 ? 'letter' : 'letters'],
  words: { left: 'less', right: 'greater', counts: 'less', last: 'less' },
  midway({ steps }) {                                 // the mistake, or the first time that something has to leave
    const bad = steps.findIndex(s => s.bad), over = steps.findIndex(s => /too many/.test(s.say));
    return bad >= 0 ? bad : over >= 0 ? over : Math.min(1, steps.length - 1);
  }
});
