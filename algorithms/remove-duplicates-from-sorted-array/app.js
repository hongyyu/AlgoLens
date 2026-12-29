/* What is special about the input and the tabs of Remove Duplicates from Sorted Array. The rest is in ../shared/inputs.js. */
const ordered = list => list.sort((a, b) => a - b);
page({
  keep: 'remove-duplicates-visualizer',
  start: { kind: 'write', list: [-3, -3, 2, 5, 5, 5, 17, 40, 40] },
  boxes: { list: numbers({ most: 14, low: -99, high: 999, sorted: true }) },
  fills: {
    random: (pick, n) => ({ list: ordered(Array.from({ length: n }, () => pick(-5, Math.max(4, n * 2)))) }),
    many: (pick, n) => ({ list: ordered(Array.from({ length: n }, () => [2, 5, 9, 30][pick(0, n > 5 ? 3 : 1)])) }),
    once(pick, n) { let v = pick(-9, 3); return { list: Array.from({ length: n }, () => v += pick(1, 7)) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, writes }) => kind === 'write' || kind === 'tree' ? count(writes, 'write') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`removeDuplicates(${showList(list)})`, s.read, list.length, s.kept, s.kept === 1 ? 'number' : 'numbers'],
  words: { k: 'less', i: 'greater', num: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first number that moves forward
    const bad = steps.findIndex(s => s.bad), moved = steps.findIndex(s => /written to/.test(s.say));
    return bad >= 0 && bad < steps.length - 1 ? bad : moved >= 0 ? moved : Math.min(1, steps.length - 1);
  }
});
