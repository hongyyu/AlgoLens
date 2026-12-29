/* What is special about the input and the tabs of Find Peak Element. The rest is in ../shared/inputs.js. */
page({
  keep: 'peak-element-visualizer',
  start: { kind: 'uphill', list: [4, 6, 3, 1, 2, 5, 7, 9] },
  boxes: { list: numbers({ least: 1, most: 14, low: -99, high: 999 }) },
  settle({ list }) {                                  // LeetCode promises that two neighbours are never equal
    const twice = list.find((v, i) => i && v === list[i - 1]);
    if (twice !== undefined) return { box: 'list', why: `${twice} stands beside another ${twice}. Neighbours have to be different.` };
  },
  fills: {
    random(pick, n) { const list = []; while (list.length < n) { const v = pick(1, 20); if (v !== list.at(-1)) list.push(v); } return { list }; },
    up(pick, n) { let v = 0; return { list: Array.from({ length: n }, () => v += pick(1, 3)) }; },
    zigzag(pick, n) { const first = pick(0, 1); return { list: Array.from({ length: n }, (_, i) => i % 2 === first ? pick(11, 20) : pick(1, 9)) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, broken, rounds }) => kind === 'uphill' || kind === 'each' ? count(rounds, 'round') : broken ? 'Error' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, rounds }) => [`findPeakElement(${showList(list)})`, s.rounds, rounds, s.left, s.left === 1 ? 'place' : 'places'],
  words: { low: 'less', high: 'less', mid: 'greater', i: 'greater' },
  midway({ steps }) {                                 // the mistake, or the second round
    const bad = steps.findIndex(s => s.bad), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
