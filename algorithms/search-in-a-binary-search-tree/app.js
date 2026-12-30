/* What is special about the input and the tabs of Search in a Binary Search Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'search-in-a-binary-search-tree-visualizer',
  start: { kind: 'loop', list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], val: 6 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, sorted: true }), val: number({ low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => { const list = sortedTree(pick, n, 5), all = list.filter(v => v !== null); return { list, val: all[pick(0, n - 1)] }; },
    leaf: (pick, n) => { const list = sortedTree(pick, n, 5), ends = treeOf(list).filter(({ left, right }) => !left && !right); return { list, val: ends[pick(0, ends.length - 1)].val }; },
    // a number between two others, or beside all of them
    gone: (pick, n) => { const list = sortedTree(pick, n, 5), free = Array.from({ length: 22 }, (_, i) => i).filter(v => !list.includes(v)); return { list, val: free[pick(0, free.length - 1)] }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer, size }) => kind === 'loop' || kind === 'deep' ? answer.length ? count(size, 'node') : 'null' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, val }) => [`searchBST([${list.map(String).join(',')}], ${val})`, s.seen, list.filter(v => v !== null).length, s.left, s.left === 1 ? 'node' : 'nodes'],
  words: { root: 'greater' },
  midway({ steps }) {                                 // the mistake, or the second comparison
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : Math.min(2, steps.length - 1);
  }
});
