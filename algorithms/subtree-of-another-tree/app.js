/* What is special about the input and the tabs of Subtree of Another Tree. The rest is in ../shared/inputs.js. */
// a tree of n numbers, and a part of it that is not too large. change can do something to the node of the tree where the part starts, and to the part
function withPart(pick, n, change = () => {}) {
  const nodes = treeOf(anyTree(pick, n, 4, false, () => pick(1, 9))), some = nodes.filter(node => everyNode(node).length <= 5), large = Math.max(...some.map(node => everyNode(node).length)), fits = some.filter(node => everyNode(node).length >= Math.min(3, large)), from = fits[pick(0, fits.length - 1)], copy = treeOf(treeList(from))[0];
  change(from, copy);
  return { list: treeList(nodes[0]), sub: treeList(copy) };
}
page({
  keep: 'subtree-of-another-tree-visualizer',
  start: { kind: 'each', list: [3, 4, 14, 1, 2, 1, 2, null, null, 0], sub: [4, 1, 2] },
  boxes: { list: tree({ most: 9, deep: 4, low: -99, high: 999 }), sub: tree({ most: 5, deep: 4, low: -99, high: 999 }) },
  fills: {
    inside: (pick, n) => withPart(pick, n),
    // the tree has one node more than the part, which is not always a leaf of its own
    more: (pick, n) => withPart(pick, n, (from, copy) => { const ends = everyNode(copy).filter(node => node.up && !node.left && !node.right), end = ends[pick(0, ends.length - 1)]; if (end) end.up[end.up.left === end ? 'left' : 'right'] = null; }),
    // the number at the top only ends with the one of the part
    digit: (pick, n) => withPart(pick, n, from => { from.val += 10; })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'each' || kind === 'text' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, sub, tried }) => [`isSubtree([${list.map(String).join(',')}], [${sub.map(String).join(',')}])`, s.tried, tried, s.best, s.best === 1 ? 'part' : 'parts'],
  words: { root: 'greater', subRoot: 'less', a: 'greater', b: 'less', node: 'greater' },
  midway({ steps }) {                                 // the mistake, or a place where a good part fits
    const bad = steps.findIndex(s => s.bad), most = Math.max(...steps.map(s => s.best)), some = steps.findIndex(s => s.best === most);
    return bad >= 0 ? bad : some;
  }
});
