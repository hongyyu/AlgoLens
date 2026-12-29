/* What is special about the input and the tabs of 4Sum II. The rest is in ../shared/inputs.js. */
const draw = (pick, n, low, high) => Array.from({ length: 4 }, () => Array.from({ length: n }, () => pick(low, high)));
page({
  keep: '4sum-ii-visualizer',
  start: { kind: 'pairs', list: [[-1, 0], [1, 2], [-1, 2], [0, 1]] },
  boxes: { list: matrix({ most: 3, low: -99, high: 99, exactly: 4, like: '[[-1,0],[1,2],[-1,2],[0,1]]' }) },
  fills: {
    random: (pick, n) => ({ list: draw(pick, n, -3, 3) }),
    often: (pick, n) => ({ list: draw(pick, n, -1, 1) }),                          // few numbers, so the same sums come up again and again
    none: (pick, n) => ({ list: draw(pick, n, 1, 9) })
  },
  size: ({ list }) => list[0].length,
  run: trace,
  tab: ({ kind, right, looks }) => kind === 'pairs' || kind === 'ends' ? count(looks, 'look') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, looks }) => [`fourSumCount(${list.map(showList).join(', ')})`, s.looks, looks, s.found, s.found === 1 ? 'way' : 'ways'],
  words: { a: 'greater', b: 'greater', c: 'greater', d: 'greater', left: 'greater', right: 'greater', found: 'less' },
  midway({ steps }) {                                 // the mistake, or the first sum that fits
    const bad = steps.findIndex(s => s.bad), hit = steps.findIndex(s => s.found);
    return bad >= 0 ? bad : hit >= 0 ? hit : Math.min(3, steps.length - 1);
  }
});
