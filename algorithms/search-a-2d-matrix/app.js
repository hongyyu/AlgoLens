/* What is special about the input and the tabs of Search a 2D Matrix. The rest is in ../shared/inputs.js. */
// so many rows of four numbers, which go on from row to row
const climb = (pick, rows, more = 0) => { let v = 0; return Array.from({ length: rows * 4 + more }, () => v += pick(1, 4)); };
const inRows = all => Array.from({ length: all.length / 4 }, (_, r) => all.slice(r * 4, r * 4 + 4));
page({
  keep: 'search-matrix-visualizer',
  start: { kind: 'long', list: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target: 20 },
  boxes: { list: matrix({ most: 5, low: -99, high: 999 }), target: number({ low: -99, high: 999 }) },
  settle({ list }) {                                  // LeetCode promises that the rows go on from one to the next
    const all = list.flat(), i = all.findIndex((v, i) => i && v <= all[i - 1]);
    if (all.length > 16) return { box: 'list', why: `Type up to 16 numbers in all. This has ${all.length}.` };
    if (i > 0) return { box: 'list', why: `Every number has to be larger than the one before, from row to row too. ${all[i]} comes after ${all[i - 1]}.` };
  },
  fills: {
    random(pick, rows) { const all = climb(pick, rows); return { list: inRows(all), target: all[pick(0, all.length - 1)] }; },
    gone(pick, rows) { const all = climb(pick, rows, 1), [target] = all.splice(pick(0, all.length - 1), 1); return { list: inRows(all), target }; },
    last(pick, rows) { const all = climb(pick, rows); return { list: inRows(all), target: all.at(-1) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, broken, rounds }) => kind === 'long' || kind === 'rows' ? count(rounds, 'round') : broken ? 'Error' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { target, rounds, kind }) => [`searchMatrix(matrix, ${target})`, s.rounds, rounds, s.left, kind === 'rows' && !s.vars.again && s.vars.range ? s.left === 1 ? 'row' : 'rows' : s.left === 1 ? 'number' : 'numbers'],
  words: { low: 'less', high: 'less', mid: 'greater', v: 'greater', row: 'less' },
  midway({ steps }) {                                 // the mistake, or the second round
    const bad = steps.findIndex(s => s.bad), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
