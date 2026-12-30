/* What is special about the input and the tabs of Lowest Common Ancestor of a Binary Tree III. The rest is in ../shared/inputs.js. */
page({
  keep: 'lowest-common-ancestor-of-a-binary-tree-iii-visualizer',
  start: { kind: 'two', list: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 },
  boxes: { list: tree({ least: 2, most: 15, deep: 5, low: -99, high: 999, once: true }), p: number({ low: -99, high: 999 }), q: number({ low: -99, high: 999 }) },
  settle: ({ list, p, q }, from) => fitPair(list, p, q, from),
  fills: {
    random: (pick, n) => { const list = onceTree(pick, n, 5), all = mixed(pick, list.filter(v => v !== null)); return { list, p: all[0], q: all[1] }; },
    // one of them above the other
    above: (pick, n) => { const list = onceTree(pick, n, 5, true), nodes = treeOf(list), low = nodes.at(-1), ups = wayUp(low).slice(1), high = ups[pick(0, ups.length - 1)]; return { list, p: high.val, q: low.val }; },
    // both on the same level, if one has two nodes
    level: (pick, n) => {
      const list = onceTree(pick, n, 5), nodes = treeOf(list), rows = Object.values(Object.groupBy(nodes, ({ deep }) => deep)).filter(row => row.length > 1), [a, b] = mixed(pick, rows.length ? rows.at(-1) : nodes);
      return { list, p: a.val, q: b.val };
    }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, broken, answer }) => broken ? 'Error' : kind === 'two' || kind === 'set' ? `At ${answer}` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { p, q, moves }) => [`lowestCommonAncestor(${p}, ${q})`, s.moves, moves, s.known, s.known === 1 ? 'node' : 'nodes'],
  words: { a: 'greater', b: 'greater', node: 'greater', way: 'less', q: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or the pointers on their way
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : kind === 'two' ? Math.min(3, steps.length - 2) : steps.length - 2;
  }
});
