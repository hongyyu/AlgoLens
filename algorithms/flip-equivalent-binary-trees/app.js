/* What is special about the input and the tabs of Flip Equivalent Binary Trees. The rest is in ../shared/inputs.js. */
// a tree of n numbers, and one that comes of it when some nodes are flipped. change can do something else to the nodes of the second one
function flipped(pick, n, change = () => {}) {
  const one = onceTree(pick, n, 4), nodes = treeOf(one);
  for (const node of nodes) if (pick(0, 1)) flipSides(node);
  change(nodes);
  return { one, two: treeList(nodes[0]) };
}
page({
  keep: 'flip-equivalent-binary-trees-visualizer',
  start: { kind: 'deep', one: [1, 2, 3, 4, 5, 6, null, null, null, 7, 8], two: [1, 3, 2, null, 6, 4, 5, null, null, null, null, 8, 7] },
  boxes: { one: tree({ most: 9, deep: 5, low: 0, high: 99, once: true }), two: tree({ most: 9, deep: 5, low: 0, high: 99, once: true }) },
  fills: {
    random: (pick, n) => flipped(pick, n),
    number: (pick, n) => flipped(pick, n, nodes => { nodes[pick(0, n - 1)].val += 30; }),
    // the last leaf hangs below another node
    moved: (pick, n) => flipped(pick, n, nodes => {
      const leaf = nodes.at(-1), others = nodes.filter(node => node !== leaf && node !== leaf.up && node.deep < 3 && !(node.left && node.right));
      if (!others.length) return;
      const up = others[pick(0, others.length - 1)];
      leaf.up[leaf.up.left === leaf ? 'left' : 'right'] = null;
      up[up.left ? 'right' : 'left'] = leaf;
    })
  },
  size: ({ one }) => one.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, broken, answer }) => broken ? 'Error' : kind === 'deep' || kind === 'order' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { one, two }) => [`flipEquiv([${one.map(String).join(',')}], [${two.map(String).join(',')}])`, s.fit, one.filter(v => v !== null).length, s.flips, s.flips === 1 ? 'time' : 'times'],
  words: { root1: 'greater', root2: 'greater', a: 'greater', b: 'greater', node: 'greater', left: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the first two sides that change places
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.flips === (kind === 'order' ? 2 : 1));
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
