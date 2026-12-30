/* What is special about the input and the tabs of Largest BST Subtree. The rest is in ../shared/inputs.js. */
page({
  keep: 'largest-bst-subtree-visualizer',
  start: { kind: 'once', list: [10, 5, 15, 1, 8, 7, 20, null, 2] },
  boxes: { list: tree({ most: 13, deep: 5, low: -99, high: 999 }) },
  fills: {
    // a search tree in which a few numbers have changed places
    random: (pick, n) => { const list = sortedTree(pick, n, 5), nodes = treeOf(list); for (let k = pick(1, 2); k--; ) { const [a, b] = mixed(pick, nodes); if (b) [a.val, b.val] = [b.val, a.val]; } return { list: treeList(nodes[0]) }; },
    // right next to its parent, but on the wrong side of one further up
    deep: (pick, n) => {
      const nodes = treeOf(sortedTree(pick, n, 5)), pairs = nodes.flatMap(up => [up.left && up.left.right && [up.left.right, up.val + pick(1, 5)], up.right && up.right.left && [up.right.left, up.val - pick(1, 5)]].filter(Boolean));
      if (pairs.length) { const [node, v] = pairs[pick(0, pairs.length - 1)]; node.val = v; }
      return { list: treeList(nodes[0]) };
    },
    all: (pick, n) => ({ list: sortedTree(pick, n, 5) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'once' || kind === 'each' ? count(answer, 'node') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`largestBSTSubtree([${list.map(String).join(',')}])`, s.seen, list.filter(v => v !== null).length, s.best, s.best === 1 ? 'node' : 'nodes'],
  words: { root: 'greater', node: 'greater', left: 'less', right: 'less', best: 'less' },
  midway({ steps }) {                                 // the mistake, or the largest one
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.best === steps.at(-1).best);
    return bad >= 0 ? bad : some;
  }
});
