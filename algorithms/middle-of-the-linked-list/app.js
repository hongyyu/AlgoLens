/* What is special about the input and the tabs of Middle of the Linked List. The rest is in ../shared/inputs.js. */
page({
  keep: 'middle-of-the-linked-list-visualizer',
  start: { kind: 'fast', list: [1, 2, 3, 4, 5, 6] },
  boxes: { list: numbers({ least: 1, most: 14, low: -999, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),
    order: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i + 1) }),
    same: (pick, n) => { const v = pick(1, 9); return { list: Array.from({ length: n }, () => v) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, list, answer, right }) => `${list[answer]}, ${kind === 'count' ? 'in two passes' : kind === 'fast' ? 'in one pass' : right ? 'right by luck' : 'wrong'}`,
  readout: (s, { list, walked }) => [`middleNode(${showList(list)})`, s.walked, walked, s.middle],
  words: { slow: 'less', fast: 'greater', middle: 'less', node: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or both pointers well on their way
    const bad = steps.findIndex(s => s.bad), moves = steps.flatMap((s, i) => ['slow', 'walk'].includes(s.lines[0]) ? i : []);
    return bad >= 0 ? bad : moves[kind === 'count' ? 0 : Math.ceil(moves.length / 2) - 1] ?? 1;
  }
});
