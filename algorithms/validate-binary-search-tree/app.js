/* What is special about the input and the tabs of Validate Binary Search Tree. The rest is in ../shared/inputs.js. */
// a search tree in which change can do something to a node below another one, on one of its sides but not right below it
function spoiled(pick, n, change) {
  const list = sortedTree(pick, n, 5), nodes = treeOf(list), pairs = nodes.flatMap(up => [up.left, up.right].flatMap(kid => kid ? everyNode(kid).slice(1).map(node => ({ up, kid, node })) : [])).filter(({ kid, node, up }) => kid === up.left ? node.up.right === node : node.up.left === node);
  if (pairs.length) change(pairs[pick(0, pairs.length - 1)]);
  return treeList(nodes[0]);
}
page({
  keep: 'validate-binary-search-tree-visualizer',
  start: { kind: 'range', list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 8, 13] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    valid: (pick, n) => ({ list: sortedTree(pick, n, 5) }),
    // right next to its parent, but on the wrong side of one further up
    deep: (pick, n) => ({ list: spoiled(pick, n, ({ up, kid, node }) => { node.val = kid === up.left ? up.val + pick(1, 9) : up.val - pick(1, 9); }) }),
    twice: (pick, n) => ({ list: spoiled(pick, n, ({ up, node }) => { node.val = up.val; }) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'range' || kind === 'order' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`isValidBST([${list.map(String).join(',')}])`, s.seen, list.filter(v => v !== null).length, s.open, s.open === 1 ? 'call' : 'calls'],
  words: { root: 'greater', node: 'greater', low: 'less', high: 'less', before: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the call with the most limits
    const bad = steps.findIndex(s => s.bad), most = steps.findIndex(s => s.open === Math.max(...steps.map(s => s.open)));
    return bad >= 0 ? bad : kind === 'range' ? Math.max(1, most - 1) : Math.min(steps.length - 2, 6);
  }
});
