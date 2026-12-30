/* What is special about the input and the tabs of Construct Binary Tree from Preorder and Inorder Traversal. The rest is in ../shared/inputs.js. */
// both rows of a tree
const rowsOfTree = list => { const [root] = treeOf(list), inorder = node => node ? [...inorder(node.left), node.val, ...inorder(node.right)] : []; return { pre: everyNode(root).map(({ val }) => val), mid: inorder(root) }; };
const heightOfRows = (pre, mid) => { const high = shape => shape ? 1 + Math.max(high(shape[1]), high(shape[2])) : 0; return high(treeOfRows(pre, mid)); };
page({
  keep: 'construct-binary-tree-from-preorder-and-inorder-traversal-visualizer',
  start: { kind: 'split', pre: [3, 9, 4, 20, 15, 8, 7], mid: [4, 9, 3, 15, 8, 20, 7] },
  boxes: { pre: numbers({ most: 13, low: -99, high: 999 }), mid: numbers({ most: 13, low: -99, high: 999 }) },
  // the two rows have to be those of one tree. If one of them is typed, the other one follows if it can
  settle(next, from) {
    const other = from === 'pre' ? 'mid' : 'pre', name = { pre: 'preorder', mid: 'inorder' }, twice = next[from]?.find((v, i, all) => all.indexOf(v) < i);
    if (twice !== undefined) return { box: from, why: `Every node needs a number of its own, but ${twice} comes twice.` };
    if (next.pre.length !== next.mid.length || next.pre.some(v => !next.mid.includes(v))) {
      // with other numbers, the other row is that of a tree with full levels
      const list = treeOf(next[from].map((_, i) => i)), turn = rowsOfTree(list.map(({ val }) => val)), values = new Map(turn[from].map((i, k) => [i, next[from][k]]));
      next[other] = turn[other].map(i => values.get(i));
      return;
    }
    if (!fitRows(treeOfRows(next.pre, next.mid))) return { box: from, why: `No tree has these two rows. In ${name.mid}, the left side of a node comes before it, and in ${name.pre} after it.` };
    const high = heightOfRows(next.pre, next.mid);
    if (high > 6) return { box: from, why: `This tree has ${high} levels. Up to 6 fit here.` };
  },
  fills: {
    random: (pick, n) => rowsOfTree(onceTree(pick, n, 5)),
    full: (pick, n) => rowsOfTree(mixed(pick, Array.from({ length: Math.max(20, n) }, (_, i) => i + 1)).slice(0, n)),
    thin: (pick, n) => rowsOfTree(onceTree(pick, n, 5, true))
  },
  size: ({ pre }) => pre.length,
  run: trace,
  tab: ({ kind, right, broken, pre }) => broken ? 'Error' : kind === 'split' || kind === 'stack' ? count(pre.length, 'node') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { pre, mid }) => [`buildTree([${pre.join(',')}], [${mid.join(',')}])`, s.made, pre.length, s.deep, s.deep === 1 ? 'level' : 'levels'],
  words: { node: 'greater', root: 'greater', up: 'less', stack: 'less', low: 'less', high: 'less', mid: 'greater', left: 'less' },
  midway({ steps }) {                                 // the mistake, or a node in the middle of the tree
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.made === Math.ceil(steps.at(-1).made * .55));
    return bad >= 0 ? bad : some;
  }
});
