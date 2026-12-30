/* What is special about the input and the tabs of Diameter of Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'diameter-of-binary-tree-visualizer',
  start: { kind: 'once', list: [1, 2, 3, 4, 5, null, null, 6, null, null, 7, 8, null, null, 9] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    // a longest path that does not go through the root, which takes 6 nodes at least
    below: (pick, n) => {
      let list;
      for (let i = 0; i < 2000; i++) { list = anyTree(pick, n, 5); const [root] = treeOf(list); if (n < 6 || heightOf(root.left) + heightOf(root.right) < longest(root)) break; }
      return { list };
    }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, links }) => kind === 'once' || kind === 'each' ? count(links, 'link') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, visits }) => [`diameterOfBinaryTree([${list.map(String).join(',')}])`, s.seen, visits, s.best, s.best === 1 ? 'link' : 'links'],
  words: { root: 'greater', node: 'greater', left: 'less', right: 'less', here: 'less', best: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the longest path of all
    const bad = steps.findIndex(s => s.bad), most = Math.max(...steps.map(s => s.best)), some = steps.findIndex((s, i) => i && s.best === most);
    return bad >= 0 ? bad : kind === 'each' ? Math.min(some + 1, steps.length - 1) : Math.max(some, 0);
  }
});
