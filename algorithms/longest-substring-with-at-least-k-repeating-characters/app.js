/* What is special about the input and the tabs of Longest Substring with At Least K Repeating Characters. The rest is in ../shared/inputs.js. */
page({
  keep: 'at-least-k-repeating-visualizer',
  start: { kind: 'split', s: 'abadcccb', k: 2 },
  boxes: { s: letters({ most: 12, allowed: 'a-z', what: 'small letters' }), k: number({ low: 1, high: 9 }) },
  fills: {
    random: (pick, n) => ({ s: Array.from({ length: n }, () => 'abcd'[pick(0, n > 6 ? 3 : 2)]).join('') }),
    runs(pick, n) { let s = ''; while (s.length < n) { const c = 'abcd'[pick(0, 3)]; if (c !== s.at(-1)) s += c.repeat(pick(1, 4)); } return { s: s.slice(0, n) }; },
    rare(pick, n) { const s = Array.from({ length: n }, (_, i) => 'abcdefghijkl'[i]); for (let i = n - 1; i > 0; i--) { const j = pick(0, i); [s[i], s[j]] = [s[j], s[i]]; } return { s: s.join('') }; }           // every letter is there once
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, work }) => kind === 'split' ? count(work, 'part') : kind === 'window' ? count(work, 'move') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, k, whole }) => [`longestSubstring("${text}", ${k})`, s.done, whole, s.best, s.best === 1 ? 'letter' : 'letters'],
  words: { left: 'less', right: 'less', counts: 'less' },
  midway({ steps }) {                                 // the mistake, or the first letter that is too rare
    const bad = steps.findIndex(s => s.bad), rare = steps.findIndex(s => s.lines[0] === 'rare' || s.lines[0] === 'left');
    return bad >= 0 ? bad : rare >= 0 ? rare : Math.min(1, steps.length - 1);
  }
});
