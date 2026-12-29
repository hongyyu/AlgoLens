/* What is special about the input and the tabs of Longest Substring Without Repeating Characters. The rest is in ../shared/inputs.js. */
page({
  keep: 'longest-without-repeating-visualizer',
  start: { kind: 'set', s: 'abcbdab' },
  boxes: { s: letters({ most: 14, allowed: 'a-zA-Z0-9', what: 'letters and numbers' }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'abcdefg'[pick(0, Math.min(6, Math.ceil(n * .55)))]).join('') }),
    mirror(pick, n) { const half = Array.from({ length: Math.ceil(n / 2) }, () => 'abcdef'[pick(0, 5)]); return { s: [...half, ...half.toReversed().slice(n % 2)].join('') }; },      // the same forwards and backwards, so left would go back often
    same(pick, n) { return { s: 'abcdefg'[pick(0, 6)].repeat(n) }; }
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, moves }) => kind === 'set' || kind === 'jump' ? count(moves, 'move') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text }) => [`lengthOfLongestSubstring("${text}")`, s.seen, text.length, s.best, s.best === 1 ? 'letter' : 'letters'],
  words: { left: 'less', right: 'greater', seen: 'less', last: 'less' },
  midway({ steps }) {                                 // the mistake, or the first letter that is there already
    const bad = steps.findIndex(s => s.bad), old = steps.findIndex(s => /already|right behind/.test(s.say));
    return bad >= 0 ? bad : old >= 0 ? old : Math.min(1, steps.length - 1);
  }
});
