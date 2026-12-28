/* What is special about the input and the tabs of Basic Calculator III. The rest is in ../shared/inputs.js. */
page({
  keep: 'basic-calculator-iii-visualizer',
  start: { kind: 'two', list: ['2', '*', '(', '8', '-', '3', '-', '1', ')', '+', '9', '/', '3'] },
  boxes: { list: expression({ operators: '+-*/', most: 8, brackets: true }) },
  fills: {
    random: (pick, n) => ({ list: someExpression(pick, n, '+-*/', true) }),
    equal: (pick, n) => ({ list: Array.from({ length: n * 2 - 1 }, (_, i) => i % 2 ? '-' : String(i ? pick(1, 9) : pick(50, 99))) }),            // all equally strong
    deep(pick, n) {                                   // each bracket has the next one in it
      const list = [], k = Math.min(5, n - 1);
      for (let i = 0; i < n; i++) list.push(String(pick(1, 4)), ...i < n - 1 ? i < k ? ['*', '('] : ['+'] : []);
      return { list: [...list.map((token, i) => token === '*' && i % 4 === 1 ? '+' : token), ...Array(k).fill(')')] };
    }
  },
  size: ({ list }) => list.filter(isNumber).length,
  run: trace,
  tab: ({ kind, answer, right, broken }) => kind === 'tie' ? broken ? 'Error' : right ? 'Right by luck' : `${answer}, wrong` : `${answer}`,
  readout: (s, { list }) => [`calculate("${list.join('')}")`, s.done, list.length, s.open, s.open === 1 ? 'bracket' : 'brackets'],
  words: { c: 'greater', number: 'greater', numbers: 'less', operators: 'less', sum: 'less', last: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size));
    return bad >= 0 ? bad : steps.findLastIndex(s => s.size === high);
  }
});
