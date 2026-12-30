/* What is special about the input and the tabs of Maximum Depth of Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'maximum-depth-of-binary-tree-visualizer',
  start: { kind: 'deep', list: [3, 9, 20, null, null, 15, 7] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    thin: (pick, n) => ({ list: anyTree(pick, n, 5, true) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, levels }) => kind === 'deep' || kind === 'level' ? count(levels, 'level') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`maxDepth([${list.map(String).join(',')}])`, s.seen, list.filter(v => v !== null).length, s.deep, s.deep === 1 ? 'level' : 'levels'],
  words: { root: 'greater', node: 'greater', left: 'less', right: 'less', queue: 'less' },
  midway({ steps }) {                                 // the mistake, or a node that gets its second answer
    const bad = steps.findIndex(s => s.bad), some = Math.round(steps.length * .7);
    return bad >= 0 ? bad : Math.min(some, steps.length - 1);
  }
});
