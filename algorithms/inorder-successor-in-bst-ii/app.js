/* What is special about the input and the tabs of Inorder Successor in BST II. The rest is in ../shared/inputs.js. */
page({
  keep: 'inorder-successor-in-bst-ii-visualizer',
  start: { kind: 'up', list: [15, 6, 18, 3, 9, 17, 20, 2, 4, 7, 13], p: 13 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, sorted: true }), p: number({ low: -99, high: 999 }) },
  settle: ({ list, p }, from) => list.includes(p) ? undefined : { box: from, why: `The tree has no node ${p}. The node has to be one of its numbers.` },
  fills: {
    random: (pick, n) => { const list = sortedTree(pick, n, 5), all = list.filter(v => v !== null); return { list, p: all[pick(0, n - 1)] }; },
    // with nothing on its right, and something larger further up
    above: (pick, n) => { const list = sortedTree(pick, n, 5), all = inOrder(treeOf(list)[0]), some = all.slice(0, -1).filter(({ right }) => !right); return { list, p: (some.length ? some[pick(0, some.length - 1)] : all.at(-1)).val }; },
    largest: (pick, n) => { const list = sortedTree(pick, n, 5); return { list, p: Math.max(...list) }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'up' || kind === 'top' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { p, moves }) => [`inorderSuccessor(${p})`, s.moves, moves, s.known, s.known === 1 ? 'node' : 'nodes'],
  words: { node: 'greater', root: 'greater', next: 'less' },
  midway({ steps }) {                                 // the mistake, or some way into it
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : Math.min(3, steps.length - 1);
  }
});
