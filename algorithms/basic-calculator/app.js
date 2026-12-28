/* What is special about the input and the tabs of Basic Calculator. The rest is in ../shared/inputs.js. */
const box = expression({ operators: '+-', most: 8, brackets: true, minus: true });
page({
  keep: 'basic-calculator-visualizer',
  start: { kind: 'stack', list: ['8', '-', '(', '5', '-', '(', '1', '+', '2', ')', ')'] },
  boxes: { list: box },
  fills: {
    random: (pick, n) => ({ list: someExpression(pick, n, '+-', true) }),
    deep(pick, n) {                                   // each bracket has the next one in it, and a minus before it
      const list = [];
      for (let i = 0; i < n; i++) list.push(String(pick(1, 9)), ...i < n - 1 ? i < 5 ? ['-', '('] : ['+'] : []);
      return { list: [...list, ...Array(Math.min(5, n - 1)).fill(')')] };
    },
    minus: (pick, n) => ({ list: ['-', '(', ...Array.from({ length: n * 2 - 1 }, (_, i) => i % 2 ? '+-'[pick(0, 1)] : String(pick(1, 9))), ')'] })
  },
  size: ({ list }) => list.filter(isNumber).length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'flat' ? right ? 'Right by luck' : `${answer}, wrong` : `${answer}`,
  readout: (s, { list }) => [`calculate("${list.join('')}")`, s.done, list.length, s.open, s.open === 1 ? 'bracket' : 'brackets'],
  words: { c: 'greater', number: 'greater', stack: 'less', signs: 'less', result: 'less', sign: 'less' },
  midway({ steps }) {                                 // the mistake, or the first number in the innermost bracket
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.open));
    return bad >= 0 ? bad : steps.findIndex(s => s.open === high && s.lines[0] === 'add');
  }
});
