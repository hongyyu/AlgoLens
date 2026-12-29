/* What is special about the input and the tabs of Two Sum II. The rest is in ../shared/inputs.js. */
const ordered = list => list.sort((a, b) => a - b);
page({
  keep: 'two-sum-ii-visualizer',
  start: { kind: 'ends', list: [1, 3, 4, 6, 8, 11, 13], target: 10 },
  boxes: { list: numbers({ least: 2, most: 14, low: -99, high: 999, sorted: true }), target: number({ low: -198, high: 1998 }) },
  fills: {
    random(pick, n) { const list = ordered(Array.from({ length: n }, () => pick(1, n * 3))), i = pick(0, n - 2), j = pick(i + 1, n - 1); return { list, target: list[i] + list[j] }; },
    twin(pick, n) { const v = pick(8, 20), list = ordered([v, v, ...Array.from({ length: n - 2 }, (_, i) => i % 2 ? pick(1, v - 1) : v * 2 + pick(1, 9))]); return { list, target: v * 2 }; },          // one number twice, and it is the pair
    gone(pick, n) { const list = ordered(Array.from({ length: n }, () => pick(1, 20) * 2)); return { list, target: pick(2, 20) * 2 + 1 }; }                                                        // even numbers never make an odd sum
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'ends' || kind === 'half' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, looks, answer }) => [`twoSum(${showList(list)}, ${target})`, s.looks, looks, s.i === 0 || s.looks < looks ? '-' : answer.length ? answer.join(' and ') : 'none'],
  words: { left: 'greater', right: 'greater', low: 'less', high: 'less', mid: 'greater', i: 'greater', need: 'greater', target: 'greater' },
  midway({ steps }) {                                 // the mistake, or some looks into it
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.looks === 3);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(1, steps.length - 1);
  }
});
