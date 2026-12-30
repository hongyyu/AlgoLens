/* What is special about the input and the tabs of Invert Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'invert-binary-tree-visualizer',
  start: { kind: 'deep', list: [4, 2, 7, 1, 3, 6, 9] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    thin: (pick, n) => ({ list: anyTree(pick, n, 5, true) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, swaps }) => kind === 'deep' || kind === 'queue' ? count(swaps, 'swap') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`invertTree([${list.map(String).join(',')}])`, s.done, list.filter(v => v !== null).length, s.swaps, s.swaps === 1 ? 'time' : 'times'],
  words: { root: 'greater', node: 'greater', left: 'less', queue: 'less' },
  midway({ steps }) {                                 // the mistake, or the second node whose sides change places
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.swaps === 2);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
