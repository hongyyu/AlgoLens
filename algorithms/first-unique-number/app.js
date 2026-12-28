/* What is special about the input and the tabs of First Unique Number. The rest is in ../shared/inputs.js. */
const value = { low: 1, high: 999 }, fresh = (pick, n, top) => { const all = Array.from({ length: top }, (_, i) => i + 1); return Array.from({ length: n }, () => all.splice(pick(0, all.length - 1), 1)[0]); };
page({
  keep: 'first-unique-number-visualizer',
  start: { kind: 'queue', nums: [2, 3, 5], list: [['show'], ['add', 5], ['show'], ['add', 2], ['show'], ['add', 3], ['show']] },
  boxes: { nums: numbers({ least: 0, most: 5, ...value }), list: calls({ into: 'nums', least: 1, most: 12, names: { add: number(value), show: null }, long: { showFirstUnique: 'show' } }) },
  fills: {
    random: (pick, n) => ({ nums: Array.from({ length: 3 }, () => pick(1, 6)), list: Array.from({ length: n }, () => pick(0, 9) < 5 ? ['add', pick(1, 6)] : ['show']) }),
    twice(pick, n) {                                  // the numbers come again one after the other, so the answer moves on
      const nums = fresh(pick, 5, 20);
      return { nums, list: Array.from({ length: n }, (_, i) => i % 2 ? ['add', nums[(i >> 1) % 5]] : ['show']) };
    },
    fresh(pick, n) { const all = fresh(pick, n + 2, 30); return { nums: all.splice(0, 2), list: Array.from({ length: n }, (_, i) => i % 2 ? ['add', all[i]] : ['show']) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right }) => kind === 'taken' ? right ? 'Right by luck' : 'Wrong' : kind === 'linked' ? 'No loop' : 'Loop in show',
  readout: (s, { nums, list }) => [s.call || `FirstUnique(${showList(nums)})`, s.done, list.length, s.moves, s.moves === 1 ? 'time' : 'times'],
  words: { value: 'greater', num: 'greater', unique: 'less' },
  midway({ kind, steps }) {                           // the mistake, or a number in front that came again
    const bad = steps.findIndex(s => s.bad), again = steps.findIndex(s => s.lines[0] === (kind === 'linked' ? 'drop' : 'poll'));
    return bad >= 0 ? bad : again >= 0 ? again : 1;
  }
});
