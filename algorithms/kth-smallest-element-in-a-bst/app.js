/* What is special about the input and the tabs of Kth Smallest Element in a BST. The rest is in ../shared/inputs.js. */
page({
  keep: 'kth-smallest-element-in-a-bst-visualizer',
  start: { kind: 'stack', list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], k: 3 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, sorted: true }), k: number({ low: 1, high: 15 }) },
  settle({ list, k }, from) { const n = list.filter(v => v !== null).length; if (k > n) return { box: from, why: `This tree has ${count(n, 'number')}, so k can be ${n} at most.` }; },
  fills: {
    random: (pick, n) => ({ list: sortedTree(pick, n, 5), k: pick(1, n) }),
    first: (pick, n) => ({ list: sortedTree(pick, n, 5), k: 1 }),
    last: (pick, n) => ({ list: sortedTree(pick, n, 5), k: n })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, broken, answer }) => broken ? 'Error' : kind === 'stack' || kind === 'count' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k }) => [`kthSmallest([${list.map(String).join(',')}], ${k})`, s.counted, k, s.seen, s.seen === 1 ? 'node' : 'nodes'],
  words: { stack: { root: 'greater', stack: 'less' }, front: { root: 'greater', stack: 'less' }, count: { root: 'greater', left: 'less' }, same: { root: 'greater', left: 'less' } },
  midway({ kind, steps }) {                           // the mistake, the answer in the row, or the second node on the way
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : kind === 'count' ? Math.min(2, steps.length - 2) : steps.length - 2;
  }
});
