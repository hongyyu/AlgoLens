/* What is special about the input and the tabs of Binary Tree Zigzag Level Order Traversal. The rest is in ../shared/inputs.js. */
page({
  keep: 'binary-tree-zigzag-level-order-traversal-visualizer',
  start: { kind: 'front', list: [3, 9, 20, 4, null, 15, 7] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    thin: (pick, n) => ({ list: anyTree(pick, n, 5, true) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, levels }) => kind === 'front' || kind === 'stacks' ? count(levels, 'level') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`zigzagLevelOrder([${list.map(String).join(',')}])`, s.done, list.filter(v => v !== null).length, s.made, s.made === 1 ? 'list' : 'lists'],
  words: { queue: 'less', now: 'less', next: 'less', level: 'less', levels: 'less', node: 'greater', toRight: 'greater' },
  midway({ steps }) {                                 // the mistake, or a node that joins the front of its list
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done === 3);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
