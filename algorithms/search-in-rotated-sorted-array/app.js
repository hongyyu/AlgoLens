/* What is special about the input and the tabs of Search in Rotated Sorted Array. The rest is in ../shared/inputs.js. */
// n different numbers in order, a few apart
const climb = (pick, n) => { let v = pick(0, 3); return Array.from({ length: n }, () => (v += pick(1, 3)) - 1); };
const turned = (list, k) => [...list.slice(k), ...list.slice(0, k)];
page({
  keep: 'rotated-search-visualizer',
  start: { kind: 'once', list: [10, 12, 13, 0, 1, 3, 5, 6, 8], target: 0 },
  boxes: { list: numbers({ least: 1, most: 14, low: -99, high: 999 }), target: number({ low: -99, high: 999 }) },
  settle({ list }) {                                  // LeetCode promises a sorted list of different numbers that was rotated
    const twice = list.find((v, i) => list.indexOf(v) < i), down = list.filter((v, i) => v > list[(i + 1) % list.length]).length;
    if (twice !== undefined) return { box: 'list', why: `${twice} is there twice. Use every number once.` };
    if (down > 1) return { box: 'list', why: 'This is no rotated list. It can go down in one place only, like [4,5,1,2].' };
  },
  fills: {
    random(pick, n) { const list = turned(climb(pick, n), pick(0, n - 1)); return { list, target: list[pick(0, n - 1)] }; },
    sorted(pick, n) { const list = climb(pick, n); return { list, target: list[pick(0, n - 1)] }; },
    gone(pick, n) { const all = climb(pick, n + 1), [target] = all.splice(pick(0, n), 1); return { list: turned(all, pick(0, n - 1)), target }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'once' || kind === 'start' ? count(rounds, 'round') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, rounds }) => [`search(${showList(list)}, ${target})`, s.rounds, rounds, s.left, s.left === 1 ? 'place' : 'places'],
  words: { low: 'less', high: 'less', mid: 'greater', target: 'greater', start: 'less', place: 'greater' },
  midway({ steps }) {                                 // the mistake, or the half that is sorted in the first round
    const bad = steps.findIndex(s => s.bad), half = steps.findIndex(s => s.lines[0] === 'left'), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : half >= 0 ? half : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
