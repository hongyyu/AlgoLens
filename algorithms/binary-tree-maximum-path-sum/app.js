/* What is special about the input and the tabs of Binary Tree Maximum Path Sum. The rest is in ../shared/inputs.js. */
page({
  keep: 'binary-tree-maximum-path-sum-visualizer',
  start: { kind: 'once', list: [5, -9, 20, null, null, 15, 2] },
  boxes: { list: tree({ most: 13, deep: 5, low: -99, high: 99 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5, false, () => pick(-9, 20)) }),
    minus: (pick, n) => ({ list: anyTree(pick, n, 5, false, () => pick(-20, -1)) }),
    plus: (pick, n) => ({ list: anyTree(pick, n, 5, false, () => pick(1, 20)) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'once' || kind === 'levels' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`maxPathSum([${list.map(String).join(',')}])`, s.done, list.filter(v => v !== null).length, s.best ?? '–', ''],
  words: { root: 'greater', node: 'greater', left: 'less', right: 'less', best: 'less', down: 'less' },
  midway({ steps, answer }) {                         // the mistake, the first path that goes down on both sides, or the best path of all
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.both), best = steps.findIndex(s => s.best === answer);
    return bad >= 0 ? bad : some >= 0 ? some : best;
  }
});
