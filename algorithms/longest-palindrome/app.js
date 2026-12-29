/* What is special about the input and the tabs of Longest Palindrome. The rest is in ../shared/inputs.js. */
page({
  keep: 'longest-palindrome-visualizer',
  start: { kind: 'pairs', s: 'bananas' },
  boxes: { s: letters({ most: 14, allowed: 'a-zA-Z', what: 'letters' }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'abcde'[pick(0, Math.min(4, Math.ceil(n / 2)))]).join('') }),
    paired(pick, n) { const s = Array.from({ length: n }, (_, i) => 'abcdefg'[Math.floor(i / 2)]); for (let i = n - 1; i > 0; i--) { const j = pick(0, i); [s[i], s[j]] = [s[j], s[i]]; } return { s: s.join('') }; },          // two of each, so nothing is left over if n is even
    once(pick, n) { const s = [...'abcdefghijklmn'].slice(0, n); for (let i = n - 1; i > 0; i--) { const j = pick(0, i); [s[i], s[j]] = [s[j], s[i]]; } return { s: s.join('') }; }
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right }) => kind === 'pairs' ? 'Two passes' : kind === 'set' ? 'One pass' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text }) => [`longestPalindrome("${text}")`, s.used, text.length, s.pairs, s.pairs === 1 ? 'pair' : 'pairs'],
  words: { c: 'greater', size: 'less', middle: 'greater' },
  midway({ steps }) {                                 // the mistake, or some pairs into it
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.used >= 4);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
