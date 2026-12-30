/* What is special about the input and the tabs of Alien Dictionary. The rest is in ../shared/inputs.js. */
// n words with letters of a made up alphabet, sorted by it
const sortedWords = (pick, n, alphabet, long = 4) => {
  const words = new Set;
  for (let i = 0; i < 80 && words.size < n; i++) words.add(Array.from({ length: pick(2, long) }, () => alphabet[pick(0, alphabet.length - 1)]).join(''));
  const key = word => [...word].map(c => String.fromCharCode(97 + alphabet.indexOf(c))).join('');
  return [...words].sort((a, b) => key(a) < key(b) ? -1 : 1);
};
const someLetters = (pick, n) => mixed(pick, [...'abcdefghklmnoprstuwxyz']).slice(0, n);
page({
  keep: 'alien-dictionary-visualizer',
  start: { kind: 'queue', list: ['wrt', 'wrf', 'ert', 'etw', 'rfk'] },
  boxes: { list: wordList({ least: 1, most: 7, long: 5 }) },
  settle({ list }) {
    const { letters } = readWords(list);
    if (letters.length > 10) return { box: 'list', why: `These words have ${letters.length} different letters. Up to 10 fit in the picture.` };
  },
  fills: {
    random: (pick, n) => ({ list: sortedWords(pick, n, someLetters(pick, Math.min(8, n + 2))) }),
    // the last word starts with the same letter as the first, but others are between them. Two words can only be wrong if the second is the start of the first
    circle(pick, n) { const all = someLetters(pick, 7), tail = () => mixed(pick, all).slice(0, pick(1, 2)).join(''), word = all[0] + tail(); return { list: n < 3 ? [word, word.slice(0, -1)] : Array.from({ length: n }, (_, i) => all[i === n - 1 ? 0 : i % 6] + tail()) }; },
    // a word and then its own start, which would have to come first
    prefix(pick, n) { const list = sortedWords(pick, n, someLetters(pick, Math.min(7, n + 2))), k = pick(0, n - 2); list[k + 1] = list[k].slice(0, -1); return { list }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'deep' ? answer || 'No alphabet' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, letters }) => [`alienOrder(${showList(list)})`, s.read, list.length, s.filled, `of ${count(letters, 'letter')}`],
  words: { queue: 'less', after: 'less', needs: 'less', state: 'less', order: 'less', c: 'greater', x: 'greater', y: 'greater', next: 'less', a: 'less', b: 'less' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.filled >= 3);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
