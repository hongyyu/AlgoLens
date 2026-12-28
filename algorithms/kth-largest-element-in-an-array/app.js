/* What is special about the input and the tabs of Kth Largest Element in an Array. The rest is in ../shared/inputs.js. */
page({
  keep: 'kth-largest-visualizer',
  start: { kind: 'select', list: [8, 1, 8, 6, 5, 7, 3, 2, 5], k: 3 },
  boxes: { list: numbers({ least: 1, most: 15, low: -999, high: 999 }), k: number({ low: 1, high: 15 }) },
  settle(next, from) {                                // k has to be a place in the list
    const n = next.list.length;
    if (next.k > n && from === 'k') return { box: 'k', why: `k can be at most ${n}, because the list has ${count(n, 'number')}.` };
    next.k = Math.min(next.k, n);
  },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),
    sorted: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)).sort((a, b) => a - b) }),
    repeats: (pick, n) => ({ list: Array.from({ length: n }, () => [3, 5, 8][pick(0, 2)]) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, looks, right }) => kind === 'top' ? right ? 'Right by luck' : 'Wrong' : count(looks, kind === 'select' ? 'comparison' : 'heap call'),
  readout: (s, { list, k, kind, looks }) => [`findKthLargest(${showList(list)}, ${k})`, s.looks, looks, s.left, kind === 'select' ? 'could be it' : 'in the heap'],
  words: { select: { pivot: 'equal', want: 'equal', less: 'less', more: 'greater' }, heap: { heap: 'less', num: 'greater' }, top: { heap: 'less', num: 'greater' } },
  midway({ kind, steps }) {
    const bad = steps.findIndex(s => s.bad), at = lines => steps.findIndex(s => lines.includes(s.lines[0]));
    if (kind === 'select') return Math.max(0, at(['left', 'right', 'ret']) - 2);          // the first split, nearly done
    return bad >= 0 ? bad : Math.max(0, at(['poll']));
  }
});
