/* What is special about the input and the tabs of Linked List Cycle II. The rest is in ../shared/inputs.js. */
page({
  keep: 'linked-list-cycle-ii-visualizer',
  start: { kind: 'fast', list: [1, 2, 3, 4, 5, 6, 7, 8], pos: 3 },
  boxes: { list: numbers({ least: 1, most: 12, low: -999, high: 999 }), pos: number({ low: -1, high: 11 }) },
  settle(next, from) {                                // pos has to be a place in the list, or -1
    const n = next.list.length;
    if (next.pos >= n && from === 'pos') return { box: 'pos', why: `pos can be at most ${n - 1}, because the list has ${count(n, 'node')}.` };
    next.pos = Math.min(next.pos, n - 1);
  },
  fills: {
    cycle: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)), pos: pick(0, n - 1) }),
    tail: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)), pos: Math.max(0, n - Math.max(1, Math.ceil(n / 3))) }),
    none: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)), pos: -1 })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, list, answer, right }) => `${answer < 0 ? 'null' : `Node ${list[answer]}`}${kind === 'early' ? right ? ', right by luck' : ', wrong' : ''}`,
  readout: (s, { kind, list, pos, walked }) => [`detectCycle(${showList(list)}), pos = ${pos}`, s.walked, walked, s.kept, kind === 'set' ? s.kept === 1 ? 'node' : 'nodes' : 'pointers'],
  words: { slow: 'less', fast: 'greater', start: 'greater', seen: 'less', node: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or both on their way to where the cycle begins
    const bad = steps.findIndex(s => s.bad), walk = steps.findIndex(s => s.lines[0] === 'both'), moves = steps.flatMap((s, i) => ['slow', 'add'].includes(s.lines[0]) ? i : []);
    return bad >= 0 ? bad : walk >= 0 ? walk : moves[Math.max(0, moves.length - (kind === 'set' ? 3 : 1))] ?? 1;
  }
});
