/* What is special about the input and the tabs of Top K Frequent Elements. The rest is in ../shared/inputs.js. */
const draw = (pick, all) => { const left = [...all]; return Array.from({ length: all.length }, () => left.splice(pick(0, left.length - 1), 1)[0]); };        // in any order
page({
  keep: 'top-k-frequent-elements-visualizer',
  start: { kind: 'heap', list: [4, 1, 2, 1, 5, 4, 2, 1, 3, 4, 2, 1], k: 3 },
  boxes: { list: numbers({ least: 1, most: 14, low: -99, high: 999 }), k: number({ low: 1, high: 5 }) },
  settle(next, from) {                                // there cannot be more than there are different numbers
    const n = counts(next.list).size;
    if (next.k > n && from === 'k') return { box: 'k', why: `k can be at most ${n}, because the list has ${count(n, 'different number')}.` };
    next.k = Math.min(next.k, n);
  },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 6)) }),
    small(pick, n) {                                  // the smaller a number, the more often it is there
      const list = [];
      for (let v = 1; list.length < n; v = v % 5 + 1) for (let i = 0; i < 6 - v && list.length < n; i++) list.push(v);
      return { list: draw(pick, list) };
    },
    equal(pick, n) { const start = pick(1, 5), some = Math.max(1, Math.min(4, Math.floor(n / 2))); return { list: draw(pick, Array.from({ length: n }, (_, i) => start + i % some)) }; }          // all of them about equally often
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, size, k }) => kind === 'heap' ? `${Math.min(size, k + 1)} at most in the heap` : kind === 'bucket' ? 'No sorting at all' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, kind, size }) => [`nums = ${showList(list)}, k = ${k}`, s.seen, size, s.done || s.kept, s.done ? 'in the result' : kind === 'heap' || kind === 'value' ? 'in the heap' : 'in the buckets'],
  words: { num: 'greater', count: 'less', heap: 'less', buckets: 'less', top: 'less' },
  midway({ steps }) {                                 // the mistake, or the first time that a number leaves the heap or a bucket has two
    const bad = steps.findIndex(s => s.bad), leaves = steps.findIndex(s => s.lines[0] === 'poll' || / too\.$/.test(s.say));
    return bad >= 0 ? bad : leaves >= 0 ? leaves : Math.min(3, steps.length - 1);
  }
});
