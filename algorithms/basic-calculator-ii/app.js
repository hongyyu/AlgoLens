/* What is special about the input and the tabs of Basic Calculator II. The rest is in ../shared/inputs.js. */
const ALL = '+-*/', box = expression({ operators: ALL, most: 8 }), sure = make => { for (;;) { const list = make(); if (box.good(list)) return { list }; } };
const row = (pick, n, operator) => Array.from({ length: 2 * n - 1 }, (_, i) => i % 2 ? operator((i - 1) / 2) : String(pick(1, 12)));
page({
  keep: 'basic-calculator-ii-visualizer',
  start: { kind: 'stack', list: ['7', '+', '8', '/', '3', '-', '2', '*', '4'] },
  boxes: { list: box },
  fills: {
    random: (pick, n) => sure(() => row(pick, n, () => ALL[pick(0, 3)])),
    sums: (pick, n) => sure(() => row(pick, n, () => '+-'[pick(0, 1)])),
    strong: (pick, n) => sure(() => row(pick, n, k => k ? '*/'[pick(0, 1)] : '+-'[pick(0, 1)]))             // one + or -, and then only × and ÷
  },
  size: ({ list }) => (list.length + 1) / 2,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'stack' || kind === 'last' ? `${answer}` : right ? 'Right by luck' : `${answer}, wrong`,
  readout: (s, { list }) => [`calculate("${list.join('')}")`, s.done, list.length, s.size, s.size === 1 ? 'number' : 'numbers'],
  words: { number: 'greater', operator: 'greater', stack: 'less', sum: 'less', last: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack, or the last × or ÷
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size));
    return bad >= 0 ? bad : high ? steps.findLastIndex(s => s.size === high) : Math.max(1, steps.findLastIndex(s => s.lines.includes('times') || s.lines.includes('over')));
  }
});
