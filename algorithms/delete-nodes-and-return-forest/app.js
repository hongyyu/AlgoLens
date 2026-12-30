/* What is special about the input and the tabs of Delete Nodes And Return Forest. The rest is in ../shared/inputs.js. */
page({
  keep: 'delete-nodes-and-return-forest-visualizer',
  start: { kind: 'deep', list: [1, 2, 3, 4, 5, 6, 7, null, null, null, null, 8, 9], gone: [3, 6] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, once: true }), gone: numbers({ most: 6, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => { const list = onceTree(pick, n, 5), all = mixed(pick, list.filter(v => v !== null)); return { list, gone: all.slice(0, Math.min(6, Math.ceil(n / 4))) }; },
    // one below the other
    chain: (pick, n) => { const list = onceTree(pick, n, 5, true), low = treeOf(list).at(-1), way = wayUp(low), from = way.length > 2 ? pick(0, way.length - 3) : 0; return { list, gone: way.slice(from, from + 2).map(({ val }) => val) }; },
    root: (pick, n) => { const list = onceTree(pick, n, 5), others = mixed(pick, list.filter((v, i) => v !== null && i)); return { list, gone: [list[0], ...others.slice(0, Math.floor(n / 6))] }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, trees }) => kind === 'deep' || kind === 'queue' ? count(trees, 'tree') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, gone }) => [`delNodes(…, [${gone.join(',')}])`, s.done, list.filter(v => v !== null).length, s.trees, s.trees === 1 ? 'tree' : 'trees'],
  words: { node: 'greater', root: 'greater', kid: 'less', queue: 'less', forest: 'less' },
  midway({ steps }) {                                 // the mistake, or the second tree
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.trees === 2);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
