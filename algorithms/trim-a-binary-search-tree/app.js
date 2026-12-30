/* What is special about the input and the tabs of Trim a Binary Search Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'trim-a-binary-search-tree-visualizer',
  start: { kind: 'deep', list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], low: 5, high: 13 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, sorted: true }), low: number({ low: -99, high: 999 }), high: number({ low: -99, high: 999 }) },
  settle: ({ low, high }, from) => low > high ? { box: from === 'high' ? 'high' : 'low', why: `low cannot be larger than high, but ${low} is larger than ${high}.` } : undefined,
  fills: {
    random: (pick, n) => { const [low, high] = [pick(1, 21), pick(1, 21)].sort((a, b) => a - b); return { list: sortedTree(pick, n, 5), low, high }; },
    // the range begins after the root, or ends before it
    root: (pick, n) => { const list = sortedTree(pick, n, 5), [v] = list; return { list, ...pick(0, 1) ? { low: v + 1, high: v + pick(3, 12) } : { low: v - pick(3, 12), high: v - 1 } }; },
    one: (pick, n) => { const list = sortedTree(pick, n, 5), all = list.filter(v => v !== null), v = all[pick(0, n - 1)]; return { list, low: v, high: v }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, left }) => kind === 'deep' || kind === 'loop' ? count(left, 'node') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, low, high }) => [`trimBST(root, ${low}, ${high})`, s.seen, list.filter(v => v !== null).length, s.kept, s.kept === 1 ? 'node' : 'nodes'],
  words: { root: 'greater', node: 'greater', low: 'less', high: 'less' },
  midway({ steps }) {                                 // the mistake, or the first nodes that are gone
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.kept < steps[0].kept);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
