/* What is special about the input and the tabs of Inorder Successor in BST. The rest is in ../shared/inputs.js. */
page({
  keep: 'inorder-successor-in-bst-visualizer',
  start: { kind: 'walk', list: [20, 8, 22, 4, 12, null, null, null, null, 10, 14], p: 10 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, sorted: true }), p: number({ low: -99, high: 999 }) },
  settle: ({ list, p }, from) => list.includes(p) ? undefined : { box: from, why: `The tree has no node ${p}. p has to be one of its numbers.` },
  fills: {
    random: (pick, n) => { const list = sortedTree(pick, n, 5), all = list.filter(v => v !== null); return { list, p: all[pick(0, n - 1)] }; },
    // so the answer is above it, if there is one
    none: (pick, n) => { const list = sortedTree(pick, n, 5), all = inOrder(treeOf(list)[0]).filter(({ right }) => !right), some = all.length > 1 ? all.slice(0, -1) : all; return { list, p: some[pick(0, some.length - 1)].val }; },
    largest: (pick, n) => { const list = sortedTree(pick, n, 5); return { list, p: Math.max(...list) }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'walk' || kind === 'order' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, p }) => [`inorderSuccessor(root, ${p})`, s.seen, list.filter(v => v !== null).length, s.best, ''],
  words: { root: 'greater', next: 'less', before: 'less', stack: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the second larger node
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : kind === 'walk' ? Math.min(3, steps.length - 1) : steps.length - 2;
  }
});
