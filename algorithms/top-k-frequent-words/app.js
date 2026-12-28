/* What is special about the input and the tabs of Top K Frequent Words. The rest is in ../shared/inputs.js. */
const POOL = 'dog cat fish bird cow pig ant bee fox owl hen rat bat elk'.split(' ');
const draw = (pick, all, n = all.length) => { const left = [...all]; return Array.from({ length: n }, () => left.splice(pick(0, left.length - 1), 1)[0]); };        // n of them, in any order
page({
  keep: 'top-k-frequent-words-visualizer',
  start: { kind: 'heap', list: 'cow ant pig dog cow ant cow pig ant cow dog'.split(' '), k: 3 },
  boxes: { list: wordList({ least: 1, most: 14, long: 8 }), k: number({ low: 1, high: 5 }) },
  settle(next, from) {                                // there cannot be more than there are different words
    const n = counts(next.list).size;
    if (next.k > n && from === 'k') return { box: 'k', why: `k can be at most ${n}, because there ${n === 1 ? 'is just one word' : `are ${n} different words`}.` };
    next.k = Math.min(next.k, n);
  },
  fills: {
    random(pick, n) { const some = draw(pick, POOL, 6); return { list: Array.from({ length: n }, () => some[pick(0, 5)]) }; },
    tie(pick, n, { k }) {                             // two words are equally frequent, but just one of them is among the first k
      const c = Math.max(1, Math.floor(n / (k + 1))), some = draw(pick, POOL, k + 2), list = some.slice(0, k + 1).flatMap(word => Array(c).fill(word)).slice(0, n);
      while (list.length < n) list.push(some[k > 1 ? 0 : 2]);
      return { list: draw(pick, list) };
    },
    once: (pick, n) => ({ list: draw(pick, POOL, n) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, size, k }) => kind === 'heap' ? `${Math.min(size, k + 1)} at most in the heap` : kind === 'sort' ? `All ${size} are sorted` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, kind, size }) => [`words = [${list.join(', ')}], k = ${k}`, s.seen, size, s.done || s.kept, s.done ? 'in the result' : kind === 'sort' ? 'in the list' : 'in the heap'],
  words: { word: 'greater', count: 'less', heap: 'less', top: 'less' },
  midway({ steps, kind }) {                           // the mistake, or the first time that a word leaves, or the sorted list
    const bad = steps.findIndex(s => s.bad), leaves = steps.findIndex(s => s.lines[0] === (kind === 'sort' ? 'sort' : 'poll'));
    return bad >= 0 ? bad : leaves >= 0 ? leaves : Math.min(3, steps.length - 1);
  }
});
