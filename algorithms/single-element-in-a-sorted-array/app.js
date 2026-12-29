/* What is special about the input and the tabs of Single Element in a Sorted Array. The rest is in ../shared/inputs.js. */
// n pairs and one single number, which comes after so many of the pairs
const pairsWith = (pick, n, before) => { let v = pick(0, 2) - 1; return { list: Array.from({ length: n + 1 }, (_, i) => { v += pick(1, 3); return i === before ? [v] : [v, v]; }).flat() }; };
page({
  keep: 'single-element-visualizer',
  start: { kind: 'pairs', list: [1, 1, 3, 3, 4, 4, 5, 5, 7, 8, 8] },
  boxes: { list: numbers({ least: 1, most: 13, low: 0, high: 999, sorted: true }) },
  settle({ list }) {                                  // LeetCode promises that just one number has no partner
    const times = v => list.filter(x => x === v).length, often = list.find(v => times(v) > 2), once = list.filter(v => times(v) === 1).length;
    if (often !== undefined) return { box: 'list', why: `${often} is there ${times(often)} times. Every number has to be there twice, but for one.` };
    if (once !== 1) return { box: 'list', why: `Every number has to be there twice, but for one. Here, ${once ? `${once} are` : 'none is'} there once.` };
  },
  fills: {
    random: (pick, n) => pairsWith(pick, n, pick(0, n)),
    first: (pick, n) => pairsWith(pick, n, 0),
    last: (pick, n) => pairsWith(pick, n, n)
  },
  size: ({ list }) => (list.length - 1) / 2,
  run: trace,
  tab: ({ kind, right, stuck, broken, rounds }) => kind === 'pairs' ? count(rounds, 'round') : kind === 'xor' ? count(rounds, 'number') : stuck ? 'Never ends' : broken ? 'Error' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, rounds }) => [`singleNonDuplicate(${showList(list)})`, s.rounds, rounds, s.left, s.left === 1 ? 'place' : 'places'],
  words: { low: 'less', high: 'less', mid: 'greater', single: 'less', num: 'greater' },
  midway({ steps }) {                                 // the mistake, or the second round
    const bad = steps.findIndex(s => s.bad), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
