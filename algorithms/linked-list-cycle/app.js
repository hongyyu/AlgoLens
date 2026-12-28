/* What is special about the input and the tabs of Linked List Cycle. The rest is in ../shared/inputs.js. */
page({
  keep: 'linked-list-cycle-visualizer',
  start: { kind: 'fast', list: [1, 2, 3, 4, 5, 6, 7, 8], pos: 3 },
  boxes: { list: numbers({ least: 1, most: 12, low: -999, high: 999 }), pos: number({ low: -1, high: 11 }) },
  settle(next, from) {                                // pos has to be a place in the list, or -1
    const n = next.list.length;
    if (next.pos >= n && from === 'pos') return { box: 'pos', why: `pos can be at most ${n - 1}, because the list has ${count(n, 'node')}.` };
    next.pos = Math.min(next.pos, n - 1);
  },
  fills: {
    cycle: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)), pos: pick(0, n - 1) }),
    ring: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)), pos: 0 }),
    none: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)), pos: -1 })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => `${answer}${kind === 'early' ? right ? ', right by luck' : ', wrong' : ''}`,
  readout: (s, { kind, list, pos, walked }) => [`hasCycle(${showList(list)}), pos = ${pos}`, s.walked, walked, s.kept, kind === 'set' ? s.kept === 1 ? 'node' : 'nodes' : 'pointers'],
  words: { slow: 'less', fast: 'greater', seen: 'less', node: 'greater' },
  midway({ kind, pos, steps }) {                      // the mistake, or fast in the ring and behind slow
    const bad = steps.findIndex(s => s.bad), moves = steps.flatMap((s, i) => ['slow', 'add'].includes(s.lines[0]) ? i : []);
    return bad >= 0 ? bad : moves[Math.max(0, moves.length - (kind === 'fast' && pos >= 0 ? 2 : 3))] ?? 1;
  }
});
