/* What is special about the input and the tabs of Palindromic Substrings. The rest is in ../shared/inputs.js. */
page({
  keep: 'palindromic-substrings-visualizer',
  start: { kind: 'grow', s: 'abaab' },
  boxes: { s: letters({ most: 8, allowed: 'a-zA-Z0-9', what: 'letters and numbers' }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'ab'[pick(0, 1)]).join('') }),
    same: (pick, n) => ({ s: 'abcde'[pick(0, 4)].repeat(n) }),
    once(pick, n) { const s = [...'abcdefgh'].slice(0, n); for (let i = n - 1; i > 0; i--) { const j = pick(0, i); [s[i], s[j]] = [s[j], s[i]]; } return { s: s.join('') }; }
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'grow' || kind === 'each' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, whole }) => [`countSubstrings("${text}")`, s.done, whole, s.total, s.total === 1 ? 'palindrome' : 'palindromes'],
  words: { left: 'greater', right: 'greater', i: 'greater', j: 'greater', count: 'less', found: 'less' },
  midway({ steps }) {                                 // the mistake, or the first one that grows
    const bad = steps.findIndex(s => s.bad), grows = steps.findIndex(s => /beside it are/.test(s.say)), some = steps.findIndex(s => s.total === 4);
    return bad >= 0 ? bad : grows >= 0 ? grows : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
