/* What is special about the input and the tabs of Longest Repeating Substring. The rest is in ../shared/inputs.js. */
const textOf = (n, letter) => Array.from({ length: n }, (_, i) => letter(i)).join('');
page({
  keep: 'repeating-substring-visualizer',
  start: { kind: 'search', s: 'banana' },
  boxes: { s: letters({ least: 1, most: 10, allowed: 'a-z', what: 'small letters' }) },
  fills: {
    random: (pick, n) => ({ s: textOf(n, () => 'abc'[pick(0, 2)]) }),
    overlap(pick, n) { const part = ['a', 'ab', 'na', 'abc', 'aab'][pick(0, 4)]; return { s: textOf(n, i => part[i % part.length]) }; },
    none(pick, n) { const all = [...'abcdefghijklmnop']; return { s: textOf(n, () => all.splice(pick(0, all.length - 1), 1)[0]) }; }
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'search' ? count(rounds, 'round') : kind === 'table' ? count(rounds, 'row') : right ? 'Right by luck' : 'Wrong',
  readout: (step, { s, rounds }) => [`longestRepeatingSubstring("${s}")`, step.done, rounds, step.best, step.best === 1 ? 'letter' : 'letters'],
  words: { low: 'less', high: 'less', mid: 'greater', seen: 'less', same: 'less', best: 'less' },
  midway({ steps }) {                                 // the mistake, or the first text that comes twice
    const bad = steps.findIndex(s => s.bad), again = steps.findIndex(s => s.lines[0] === 'add' && /already/.test(s.say)), equal = steps.findIndex(s => /equal too/.test(s.say));
    return bad >= 0 ? bad : again >= 0 ? again : equal >= 0 ? equal : Math.min(2, steps.length - 1);
  }
});
