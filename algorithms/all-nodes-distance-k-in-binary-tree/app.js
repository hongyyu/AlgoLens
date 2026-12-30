/* What is special about the input and the tabs of All Nodes Distance K in Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'all-nodes-distance-k-in-binary-tree-visualizer',
  start: { kind: 'queue', list: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 5, k: 2 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, once: true }), target: number({ low: -99, high: 999 }), k: number({ low: 0, high: 4 }) },
  settle: ({ list, target }, from) => { if (!list.includes(target)) return { box: from === 'list' ? from : 'target', why: `The tree has no node ${target}. The target has to be one of its numbers.` }; },
  fills: {
    random: (pick, n) => { const list = onceTree(pick, n, 5); return { list, target: mixed(pick, list.filter(v => v !== null))[0], k: Math.min(n - 1, pick(1, 3)) }; },
    root: (pick, n) => { const list = onceTree(pick, n, 5); return { list, target: list[0], k: Math.min(n - 1, 2) }; },
    // a leaf that is far down
    leaf: (pick, n) => { const list = onceTree(pick, n, 5, true); return { list, target: treeOf(list).at(-1).val, k: Math.min(n - 1, pick(2, 4)) }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'queue' || kind === 'deep' ? answer.length ? answer.join(' ') : 'None' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, k }) => [`distanceK(…, ${target}, ${k})`, s.seen, list.filter(v => v !== null).length, s.found, s.found === 1 ? 'node' : 'nodes'],
  words: { node: 'greater', next: 'less', queue: 'less', answer: 'less', left: 'less', right: 'less', links: 'less', far: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the first ring around the target
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.found >= 2);
    return bad >= 0 ? bad : kind === 'queue' ? Math.min(3, steps.length - 1) : some >= 0 ? some : steps.length - 1;
  }
});
