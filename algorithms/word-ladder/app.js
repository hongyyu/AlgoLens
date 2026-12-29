/* What is special about the input and the tabs of Word Ladder. The rest is in ../shared/inputs.js. */
const POOL = 'bat bad bag bed bet big bit bog bud bug bus but cab cap car cat cog cop cot cow cub cup cut dad day den dig dim dip dog dot dug fan far fat fig fin fit fix fog fox fun gap gas gum gun gut hat hen hid hip hit hog hop hot hug hut jam jar jet jig job jog jug kid kit lab lap leg let lid lip log lot map mat men mix mop mud mug nap net nod not nut pan pat pen pet pig pin pit pop pot pup rag ram ran rat red rib rid rip rob rod rot row rub rug run sad sat set sit six sob son sun tan tap ten tin tip top toy tub tug van wag wax web wet wig win yes zip'.split(' ');
// n words from the pool. Each new one has to fit to those that are there
const grow = (pick, n, fits) => {
  for (let k = 0; ; k++) {
    const words = [POOL[pick(0, POOL.length - 1)]];
    while (words.length < n) { const more = POOL.filter(word => !words.includes(word) && fits(word, words)); if (!more.length) break; words.push(more[pick(0, more.length - 1)]); }
    if (words.length === n || k > 60) return words;
  }
};
const beside = (word, words) => nextTo(word, words).length;
const oneWord = letters({ least: 2, most: 4, allowed: 'a-z', what: 'small letters' });
page({
  keep: 'word-ladder-visualizer',
  start: { kind: 'queue', begin: 'hit', end: 'cog', list: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] },
  boxes: { begin: oneWord, end: oneWord, list: wordList({ least: 1, most: 9, long: 4 }) },
  settle(next, from) {
    const { begin, end } = next, list = next.list = [...new Set(next.list)], odd = [end, ...list].find(word => word.length !== begin.length);
    if (begin === end) return { box: from, why: 'The two words have to be different.' };
    if (odd) return { box: from, why: `All words have to be equally long. "${begin}" has ${begin.length} letters, and "${odd}" has ${odd.length}.` };
  },
  fills: {
    // the end is as far away as possible
    random(pick, n) {
      const words = grow(pick, n + 1, beside), [begin] = words, far = [begin];
      for (const word of far) for (const other of nextTo(word, words)) if (!far.includes(other)) far.push(other);
      return { begin, end: far.at(-1), list: mixed(pick, words.slice(1)) };
    },
    chain(pick, n) { const words = grow(pick, n + 1, (word, all) => beside(word, all) === 1 && differ(word, all.at(-1)) >= 0); return { begin: words[0], end: words.at(-1), list: mixed(pick, words.slice(1)) }; },
    apart(pick, n) { const words = grow(pick, n + 1, (word, all) => all.length === n ? !beside(word, all) : beside(word, all)); return { begin: words[0], end: words.at(-1), list: mixed(pick, words.slice(1)) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'both' ? answer ? count(answer, 'word') : 'No ladder' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { begin, end, list }) => [`ladderLength("${begin}", "${end}", ${showList(list)})`, s.done, new Set([begin, ...list]).size, s.length, s.length === 1 ? 'word' : 'words'],
  words: { queue: 'less', left: 'less', word: 'greater', length: 'greater', near: 'greater', far: 'less', found: 'less', next: 'less' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done >= 4);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
