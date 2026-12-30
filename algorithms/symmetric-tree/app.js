/* What is special about the input and the tabs of Symmetric Tree. The rest is in ../shared/inputs.js. */
// a tree with two sides that are mirror images, of so many nodes each. change can do something to it before it is a list
function mirrorTree(pick, half, change = () => {}) {
  const [side] = treeOf(anyTree(pick, half, 4)), turn = node => node && { val: node.val, left: turn(node.right), right: turn(node.left) }, root = { val: pick(1, 9), left: side, right: turn(side) };
  change(root);
  return treeList(root);
}
page({
  keep: 'symmetric-tree-visualizer',
  start: { kind: 'deep', list: [1, 2, 2, 3, 4, 4, 3, 5, null, null, 6, 6, null, null, 5] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    mirror: (pick, n) => ({ list: mirrorTree(pick, n) }),
    // with one other number on the right side
    number: (pick, n) => ({ list: mirrorTree(pick, n, ({ right }) => { const all = everyNode(right); all[pick(0, all.length - 1)].val += 10; }) }),
    // with a child on the wrong side of its parent, or with nothing on the right if there is only one pair
    gap(pick, n) {
      if (n === 1) return { list: mirrorTree(pick, n, root => { root.right = null; }) };
      for (;;) {
        let node;
        const list = mirrorTree(pick, n, root => {
          const all = everyNode(root.right).filter(({ left, right }) => !left !== !right);
          node = all[pick(0, all.length - 1)];
          if (node) [node.left, node.right] = [node.right, node.left];
        });
        if (node) return { list };
      }
    }
  },
  size: ({ list }) => Math.floor(list.filter(v => v !== null).length / 2),        // pairs
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'deep' || kind === 'queue' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, pairs }) => [`isSymmetric([${list.map(String).join(',')}])`, s.pairs, pairs, s.equal, s.equal === 1 ? 'pair' : 'pairs'],
  words: { a: 'greater', b: 'greater', root: 'less', queue: 'less' },
  midway({ steps }) {                                 // the mistake, or the third pair
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.pairs === 3);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
