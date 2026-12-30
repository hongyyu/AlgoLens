/* What is special about the input and the tabs of Closest Binary Search Tree Value. The rest is in ../shared/inputs.js. */
page({
  keep: 'closest-binary-search-tree-value-visualizer',
  start: { kind: 'walk', list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], target: 7.6 },
  boxes: { list: tree({ most: 15, deep: 5, low: -99, high: 999, sorted: true }), target: decimal({ low: -999, high: 9999 }) },
  fills: {
    random: (pick, n) => ({ list: sortedTree(pick, n, 5), target: pick(0, 219) / 10 }),
    // in the middle between two numbers, if there are two
    tie: (pick, n) => { const list = sortedTree(pick, n, 5), all = inOrder(treeOf(list)[0]).map(({ val }) => val), k = pick(1, n - 1); return { list, target: n > 1 ? (all[k - 1] + all[k]) / 2 : all[0] }; },
    // smaller than all, or larger
    beside: (pick, n) => { const list = sortedTree(pick, n, 5), all = list.filter(v => v !== null); return { list, target: (pick(0, 1) ? 10 * Math.min(...all) - pick(1, 40) : 10 * Math.max(...all) + pick(1, 40)) / 10 }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, answer }) => kind === 'walk' || kind === 'order' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target }) => [`closestValue([${list.map(String).join(',')}], ${target})`, s.seen, list.filter(v => v !== null).length, s.closest ?? '–', s.closest === null ? '' : `${s.away} away`],
  words: { root: 'greater', closest: 'less', before: 'less', stack: 'less' },
  midway({ kind, steps }) {                           // the mistake, the second node on the way, or the first one that is past the target
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : kind === 'order' ? steps.length - 2 : Math.min(2, steps.length - 1);
  }
});
