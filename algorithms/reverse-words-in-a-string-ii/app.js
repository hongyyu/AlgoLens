/* What is special about the input and the tabs of Reverse Words in a String II. The rest is in ../shared/inputs.js. */
const WORDS = [[], ['a', 'I'], ['is', 'to', 'we', 'up', 'my', 'it'], ['the', 'sky', 'sun', 'cat', 'run', 'and'], ['blue', 'tree', 'bird', 'word', 'moon'], ['green', 'water', 'apple', 'house'], ['orange', 'flower', 'summer'], ['rainbow', 'morning', 'pumpkin']];
// words with from low to high letters, which are n characters long together with the spaces
function sentence(pick, n, low, high) {
  const words = [];
  for (let left = n; left > 0;) {
    let long = Math.min(left, pick(low, high));
    if (left - long === 1) long += long < 7 ? 1 : -1;        // a single space cannot be left over
    words.push(WORDS[long][pick(0, WORDS[long].length - 1)]);
    left -= long + 1;
  }
  return words.join(' ');
}
page({
  keep: 'reverse-words-in-a-string-ii-visualizer',
  start: { kind: 'twice', s: 'the sky is blue' },
  boxes: { s: phrase({ most: 16, allowed: 'a-zA-Z0-9', what: 'letters, numbers and spaces' }) },
  settle(next) {
    next.s = next.s.trim();
    if (!next.s) return { box: 's', why: 'Type at least one word.' };
  },
  fills: {
    random: (pick, n) => ({ s: sentence(pick, n, 2, 5) }),
    short: (pick, n) => ({ s: sentence(pick, n, 1, 2) }),
    long: (pick, n) => ({ s: sentence(pick, n, 6, 7) })
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, s, right, moves }) => kind === 'twice' ? count(moves, 'swap') : kind === 'split' ? count(s.split(' ').length, 'new text') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text, moves }) => [`reverseWords("${text}")`, s.moves, moves, s.turned, s.turned === 1 ? 'word' : 'words'],
  words: { left: 'greater', right: 'greater', start: 'greater', end: 'greater', words: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first word that is turned around
    const bad = steps.findIndex(s => s.bad), first = steps.findIndex(s => s.turned === 1);
    return bad >= 0 ? bad : first >= 0 ? first : Math.min(1, steps.length - 1);
  }
});
