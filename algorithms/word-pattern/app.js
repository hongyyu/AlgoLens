/* What is special about the input and the tabs of Word Pattern. The rest is in ../shared/inputs.js. */
const WORDS = 'dog cat fish bird cow pig ant bee fox owl hen rat'.split(' ');
const take = (pick, all) => all.splice(pick(0, all.length - 1), 1)[0];
// n letters from a on, a new one only after all before it: abba, not cbbc
const draw = (pick, n, most) => { const out = []; let top = 0; while (out.length < n) { const k = pick(0, Math.min(top, most - 1)); if (k === top) top++; out.push('abcdefgh'[k]); } return out; };
page({
  keep: 'word-pattern-visualizer',
  start: { kind: 'two', pattern: 'abbaca', list: ['dog', 'cat', 'cat', 'dog', 'dog', 'dog'] },
  boxes: { pattern: letters({ least: 1, most: 10, allowed: 'a-z', what: 'small letters' }), list: wordList({ least: 1, most: 10, long: 6 }) },
  fills: {
    fits(pick, n) { const pattern = draw(pick, n, 4), all = [...WORDS], word = {}; return { pattern: pattern.join(''), list: pattern.map(c => word[c] ||= take(pick, all)) }; },
    shared(pick, n) {                                 // two letters for one word, so one map alone is always wrong
      const pattern = draw(pick, n, 3), all = [...WORDS], word = {};
      if (n > 1 && !pattern.includes('b')) pattern[n - 1] = 'b';
      if (n > 1) word.a = word.b = take(pick, all);
      return { pattern: pattern.join(''), list: pattern.map(c => word[c] ||= take(pick, all)) };
    },
    longer(pick, n) {                                 // a word too many
      const pattern = draw(pick, Math.max(1, n - 1), 3), all = [...WORDS], word = {}, list = pattern.map(c => word[c] ||= take(pick, all));
      return { pattern: pattern.join(''), list: n > 1 ? [...list, take(pick, all)] : list };
    }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'two' || kind === 'last' ? `${answer}` : right ? `${answer}, right by luck` : `${answer}, wrong`,
  readout: (s, { pattern, list }) => [`pattern = "${pattern}", s = "${list.join(' ')}"`, s.done, list.length, s.size, s.size === 1 ? 'letter' : 'letters'],
  words: { c: 'greater', wordOf: 'less', letterOf: 'less', lastLetter: 'less', lastWord: 'less', a: 'greater', b: 'greater' },
  midway({ steps }) {                                 // the mistake, or what does not fit, or a pair that comes again
    const bad = steps.findIndex(s => s.bad), stops = steps.findIndex(s => s.lines[0].startsWith('check') && s.vars[s.lines[0]] === 'false'), again = steps.findIndex(s => /what comes here too|go together/.test(s.say));
    return bad >= 0 ? bad : stops >= 0 ? stops : again >= 0 ? again : Math.min(2, steps.length - 1);
  }
});
