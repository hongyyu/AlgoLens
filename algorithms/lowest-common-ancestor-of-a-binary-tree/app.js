/* What is special about the input and the tabs of Lowest Common Ancestor of a Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'lowest-common-ancestor-of-a-binary-tree-visualizer',
  start: { kind: 'deep', list: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 6, q: 4 },
  boxes: { list: tree({ least: 2, most: 15, deep: 5, low: -99, high: 999, once: true }), p: number({ low: -99, high: 999 }), q: number({ low: -99, high: 999 }) },
  settle: ({ list, p, q }, from) => fitPair(list, p, q, from),
  fills: {
    random: (pick, n) => { const list = onceTree(pick, n, 5), all = mixed(pick, list.filter(v => v !== null)); return { list, p: all[0], q: all[1] }; },
    // one of them above the other
    above: (pick, n) => { const list = onceTree(pick, n, 5, true), nodes = treeOf(list), low = nodes.at(-1), ups = wayUp(low).slice(1), high = ups[pick(0, ups.length - 1)]; return { list, p: high.val, q: low.val }; },
    // one on each side of the root, if it has two
    apart: (pick, n) => { const list = onceTree(pick, n, 5), nodes = treeOf(list), side = node => node.deep > 1 ? side(node.up) : node, [a, b] = ['left', 'right'].map(name => mixed(pick, nodes.filter(node => node.deep && nodes[0][name] === side(node)))[0]); return { list, p: (a || nodes[0]).val, q: (b || nodes[0]).val }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, broken, answer }) => broken ? 'Error' : kind === 'deep' || kind === 'ways' ? `At ${answer}` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, p, q }) => [`lowestCommonAncestor(…, ${p}, ${q})`, s.seen, list.filter(v => v !== null).length, s.found, 'of 2'],
  words: { root: 'greater', node: 'greater', left: 'less', right: 'less', way: 'less', parent: 'less' },
  midway({ steps, kind }) {                           // the mistake, or the node where both meet
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : kind === 'ways' ? steps.length - 2 : steps.findIndex(s => /So they meet/.test(s.say)) >= 0 ? steps.findIndex(s => /So they meet/.test(s.say)) : steps.length - 1;
  }
});
