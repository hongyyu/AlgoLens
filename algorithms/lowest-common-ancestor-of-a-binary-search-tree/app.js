/* What is special about the input and the tabs of Lowest Common Ancestor of a Binary Search Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'lowest-common-ancestor-of-a-binary-search-tree-visualizer',
  start: { kind: 'one', list: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 4, q: 2 },
  boxes: { list: tree({ least: 2, most: 15, deep: 5, low: -99, high: 999, sorted: true }), p: number({ low: -99, high: 999 }), q: number({ low: -99, high: 999 }) },
  settle: ({ list, p, q }, from) => fitPair(list, p, q, from),
  fills: {
    random: (pick, n) => { const list = sortedTree(pick, n, 5), [p, q] = mixed(pick, list.filter(v => v !== null)); return { list, p, q }; },
    // one of them above the other
    above: (pick, n) => { const list = sortedTree(pick, n, 5, true), low = treeOf(list).at(-1), ups = wayUp(low).slice(1), [p, q] = mixed(pick, [low.val, ups[pick(0, ups.length - 1)].val]); return { list, p, q }; },
    // one on each side of the root, if it has two
    apart: (pick, n) => { const list = sortedTree(pick, n, 5), all = inOrder(treeOf(list)[0]).map(({ val }) => val), [p, q] = mixed(pick, [all[0], all.at(-1)]); return { list, p, q }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, broken, answer }) => broken ? 'Error' : kind === 'one' || kind === 'ways' ? `At ${answer}` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, p, q }) => [`lowestCommonAncestor(root, ${p}, ${q})`, s.seen, list.filter(v => v !== null).length, s.left, s.left === 1 ? 'node' : 'nodes'],
  words: { root: 'greater', a: 'less', b: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the node above the one where the ways part
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : kind === 'ways' ? steps.length - 2 : Math.max(1, steps.length - 3);
  }
});
