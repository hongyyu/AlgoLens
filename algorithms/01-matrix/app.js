/* What is special about the input and the tabs of 01 Matrix. The rest is in ../shared/inputs.js. */
const oneZero = (pick, m, n) => { const [y, x] = [pick(0, m - 1), pick(0, n - 1)]; return (r, c) => r === y && c === x ? 0 : 1; };
page({
  keep: '01-matrix-visualizer',
  start: { kind: 'zeros', rows: ['11101', '11111', '01111', '11110'] },
  boxes: { rows: cells({ rows: [1, 6], cols: [1, 7], allowed: '01', what: '0 and 1' }) },
  settle: ({ rows }) => rows.join('').includes('0') ? undefined : { box: 'rows', why: 'At least one cell has to be 0.' },
  fills: {
    random(pick, n) { const zero = oneZero(pick, n, n + 1); return { rows: anyRows(n, n + 1, (r, c) => zero(r, c) && (pick(0, 3) ? 1 : 0)) }; },
    single: (pick, n) => ({ rows: anyRows(n, n + 1, oneZero(pick, n, n + 1)) }),
    corner: (pick, n) => ({ rows: anyRows(n, n + 1, (r, c) => r === n - 1 && c === n ? 0 : 1) })                 // no cell has a 0 above it or on its left
  },
  size: ({ rows }) => rows.length,
  run: trace,
  tab: ({ kind, right, far }) => kind === 'zeros' || kind === 'passes' ? `Up to ${count(far, 'step')}` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { rows }) => [`updateMatrix(${rows.length} × ${rows[0].length})`, s.done, rows.length * rows[0].length, s.far, s.far === 1 ? 'step' : 'steps'],
  words: { queue: 'less', place: 'greater', up: 'less', left: 'less', down: 'less', right: 'less' },
  midway({ kind, steps }) {                           // the mistake, or some cells into it, on the way back if there are two passes
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex((s, i) => kind === 'passes' ? s.vars.back && steps[i - 3]?.vars.back : s.far >= 2);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
