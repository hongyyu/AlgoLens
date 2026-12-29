/* What is special about the input and the tabs of Serialize and Deserialize Binary Tree. The rest is in ../shared/inputs.js. */
page({
  keep: 'serialize-and-deserialize-binary-tree-visualizer',
  start: { kind: 'level', list: [1, 2, 12, null, null, 4, 5] },
  boxes: { list: tree({ most: 8, deep: 5, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 5) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 9)) }),                                 // no gaps before the last level, and only one digit
    thin: (pick, n) => ({ list: anyTree(pick, n, 5, true) })
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, broken, parts }) => broken ? 'Error' : kind === 'level' || kind === 'pre' ? count(parts, 'part') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, parts }) => [`[${list.map(String).join(',')}]`, s.written, parts, s.read, s.read === 1 ? 'part' : 'parts'],
  words: { node: 'greater', part: 'greater', text: 'less', queue: 'less', parts: 'less' },
  midway({ steps }) {                                 // the mistake, or the new tree in the making
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.read >= 7);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
