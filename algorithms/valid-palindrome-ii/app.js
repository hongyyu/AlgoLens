/* What is special about the input and the tabs of Valid Palindrome II. The rest is in ../shared/inputs.js. */
const mirrored = (pick, n, from) => { const half = Array.from({ length: Math.ceil(n / 2) }, () => from[pick(0, from.length - 1)]); return [...half, ...half.toReversed().slice(n % 2)]; };
page({
  keep: 'valid-palindrome-ii-visualizer',
  start: { kind: 'both', s: 'acuppucua' },
  boxes: { s: letters({ most: 14, allowed: 'a-z', what: 'small letters' }) },
  fills: {
    random(pick, n) { const text = mirrored(pick, n - (n > 1), 'abcdn'); if (n > 1) text.splice(pick(0, n - 1), 0, 'abcdn'[pick(0, 4)]); return { s: text.join('') }; },        // one letter too many
    fits: (pick, n) => ({ s: mirrored(pick, n, 'abcden').join('') }),
    two(pick, n) { const text = mirrored(pick, n, 'abcd'); text.forEach((_, i) => { if (i < 2 && i < Math.floor(n / 2)) text[i] = 'xy'[i]; }); return { s: text.join('') }; }          // more than one pair does not fit
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, answer, looks }) => kind === 'both' ? `${answer}, ${count(looks, 'look')}` : kind === 'each' ? `${answer}, ${count(looks, 'text')}` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, looks }) => [`validPalindrome("${text}")`, s.looks, looks, s.gone],
  words: { left: 'greater', right: 'greater', i: 'greater' },
  midway({ steps }) {                                 // the mistake, or a try with one letter less
    const bad = steps.findIndex(s => s.bad), tried = steps.findIndex(s => s.gone !== '-');
    return bad >= 0 ? bad : tried >= 0 ? tried : Math.min(1, steps.length - 1);
  }
});
