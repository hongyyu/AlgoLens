/* What is special about the input and the tabs of Two Sum. The rest is in ../shared/inputs.js. */
page({
  keep: 'two-sum-visualizer',
  start: { kind: 'map', list: [1, 5, 8, 4, 2, 11], target: 10 },
  boxes: { list: numbers({ least: 2, most: 12, low: -99, high: 99 }), target: number({ low: -198, high: 198 }) },
  fills: {
    random(pick, n) {                                 // two of them make the target
      const list = Array.from({ length: n }, () => pick(1, 30)), i = pick(0, n - 2), j = pick(i + 1, n - 1);
      return { list, target: list[i] + list[j] };
    },
    twin(pick, n) {                                   // the pair is one number twice, and nothing else makes the target
      const twin = pick(4, 15), list = Array.from({ length: n }, () => twin * 2 + pick(1, 20)), i = pick(0, n - 2), j = pick(i + 1, n - 1);
      list[i] = list[j] = twin;
      return { list, target: twin * 2 };
    },
    half(pick, n) {                                   // a number that is half of the target comes before the pair, if there is room for one
      const half = pick(6, 15), a = pick(1, half - 1), list = Array.from({ length: n }, () => half * 2 + pick(1, 20)), i = n > 2 ? pick(1, n - 2) : 0, j = pick(i + 1, n - 1);
      if (n > 2) list[pick(0, i - 1)] = half;
      [list[i], list[j]] = pick(0, 1) ? [a, half * 2 - a] : [half * 2 - a, a];
      return { list, target: half * 2 };
    }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => right ? kind === 'self' || kind === 'lost' ? 'Right by luck' : answer.length ? `[${answer.join(', ')}]` : 'No pair' : `[${answer.join(', ')}], wrong`,
  readout: (s, { list, target }) => [`nums = ${showList(list)}, target = ${target}`, s.seen, list.length, s.looks, s.looks === 1 ? 'look' : 'looks'],
  words: { need: 'less', left: 'greater', right: 'greater' },
  midway({ steps }) {                                 // the mistake, or the moment the pair is found
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : Math.max(1, steps.length - 2);
  }
});
