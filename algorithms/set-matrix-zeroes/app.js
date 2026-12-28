/* What is special about the input and the tabs of Set Matrix Zeroes. The rest is in ../shared/inputs.js. */
// a matrix whose longer side has n cells, with no zero in it yet
function plain(pick, n) {
  const short = n > 2 ? pick(Math.ceil(n / 2), n) : n, [rows, cols] = pick(0, 2) ? [short, n] : [n, short];
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => pick(1, 9)));
}
const spot = (pick, list) => { list[pick(0, list.length - 1)][pick(0, list[0].length - 1)] = 0; return list; };
page({
  keep: 'set-matrix-zeroes-visualizer',
  start: { kind: 'sets', list: [[3, 1, 5, 0, 2], [4, 6, 8, 1, 7], [9, 2, 5, 3, 6], [0, 7, 4, 8, 1]] },
  boxes: { list: matrix({ most: 6, low: -99, high: 99 }) },
  fills: {
    random(pick, n) { const list = plain(pick, n); for (let k = pick(1, Math.max(1, n - 2)); k > 0; k--) spot(pick, list); return { list }; },
    top(pick, n) { const list = plain(pick, n); list[0][pick(0, list[0].length - 1)] = 0; return { list }; },         // one zero in row 0, where the marks of the columns are
    none: (pick, n) => ({ list: plain(pick, n) })
  },
  size: ({ list }) => Math.max(list.length, list[0].length),
  run: trace,
  tab({ kind, answer, right }) {
    const zeros = answer.flat().filter(v => v === 0).length;
    return kind === 'sets' || kind === 'marks' ? `${count(zeros, 'zero', 'zeros')}` : right ? 'Right by luck' : `${count(zeros, 'zero', 'zeros')}, wrong`;
  },
  readout: (s, { list }) => [`setZeroes(${list.length} × ${list[0].length})`, s.read, list.length * list[0].length, s.zeros, s.zeros === 1 ? 'cell' : 'cells'],
  words: { rows: 'less', cols: 'less', firstCol: 'less', r: 'greater', c: 'greater' },
  midway({ steps }) {                                 // the mistake, or a row where only the columns count
    const bad = steps.findIndex(s => s.bad), part = steps.findIndex(s => s.lines[0] === 'fill' && /not in rows|has no mark, but/.test(s.say));
    return bad >= 0 ? bad : part >= 0 ? part : Math.min(1, steps.length - 1);
  }
});
