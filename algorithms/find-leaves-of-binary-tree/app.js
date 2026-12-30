/* What is special about the input and the tabs of Find Leaves of Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'find-leaves-of-binary-tree-visualizer',
  start: { kind: 'queue', list: [1, 2, 3, 4, 5, null, null, 6] },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    thin: (pick, n) => ({ list: anyTree(pick, n, 5, true) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'queue' || kind === 'height' ? count(rounds, 'round') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`findLeaves([${list.map(String).join(',')}])`, s.done, list.filter(v => v !== null).length, s.made, s.made === 1 ? 'round' : 'rounds'],
  words: { leaves: 'less', queue: 'less', rounds: 'less', round: 'less', node: 'greater', height: 'greater', parent: 'less' },
  midway({ steps }) {                                 // the mistake, or a node that has just become a leaf
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done === 3);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
