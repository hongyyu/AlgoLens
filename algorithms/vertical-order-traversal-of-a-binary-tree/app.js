/* What is special about the input and the tabs of Vertical Order Traversal of a Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'vertical-order-traversal-of-a-binary-tree-visualizer',
  start: { kind: 'sort', list: [9, 2, 3, 4, 6, 5, 7] },
  boxes: { list: tree({ most: 13, deep: 4, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 4) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    // two nodes in the same place, the larger one first, as long as there are enough nodes for that
    shared: (pick, n) => {
      let list;
      for (let i = 0; i < 2000; i++) { list = anyTree(pick, n, 4); const nodes = treeOf(list); seatColumns(nodes); if (n < 5 || nodes.some((a, i) => nodes.slice(i + 1).some(b => a.deep === b.deep && a.column === b.column && a.val > b.val))) break; }
      return { list };
    }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, columns }) => kind === 'sort' || kind === 'levels' ? count(columns, 'column') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`verticalTraversal([${list.map(String).join(',')}])`, s.done, list.filter(v => v !== null).length, s.made, s.made === 1 ? 'column' : 'columns'],
  words: { root: 'greater', node: 'greater', queue: 'less', columns: 'less', column: 'less', row: 'less' },
  midway({ kind, steps }) {                           // the mistake, or a level that is sorted, or the column in the middle
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done >= 3);
    return bad >= 0 ? bad : kind === 'levels' ? Math.min(6, steps.length - 1) : some >= 0 ? some : steps.length - 1;
  }
});
