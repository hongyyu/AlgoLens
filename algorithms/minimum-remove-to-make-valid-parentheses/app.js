/* What is special about the input and the tabs of Minimum Remove to Make Valid Parentheses. The rest is in ../shared/inputs.js. */
const letter = pick => 'abcdefgh'[pick(0, 7)], shuffled = (pick, all) => all.map(c => [pick(0, 1e6), c]).sort(([a], [b]) => a - b).map(([, c]) => c).join('');
page({
  keep: 'minimum-remove-visualizer',
  start: { kind: 'stack', list: 'a)b(c(d)e' },
  boxes: { list: letters({ least: 1, most: 16, allowed: 'a-z()', what: 'small letters and round brackets' }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(0, 9) < 4 ? letter(pick) : '()'[pick(0, 1)]).join('') }),
    both(pick, n) {                                   // some ) too many in front, and at least one ( too many behind them
      const front = pick(1, Math.max(1, n >> 1)), some = (n, c) => shuffled(pick, [c, ...Array.from({ length: n - 1 }, () => pick(0, 1) ? c : letter(pick))]);
      return { list: n < 2 ? '(' : some(front, ')') + some(n - front, '(') };
    },
    fine: (pick, n) => { const half = pick(0, n >> 1); return { list: shuffled(pick, [...Array(half).fill('('), ...Array.from({ length: n - half * 2 }, () => letter(pick))]) + ')'.repeat(half) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'half' ? right ? 'Right by luck' : 'Wrong' : answer ? `"${answer}"` : 'Nothing left',
  readout: (s, { list }) => [`s = "${list}"`, s.done, list.length, s.removed, s.removed === 1 ? 'bracket' : 'brackets'],
  words: { stack: 'less', open: 'less', c: 'greater', i: 'greater' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.open));
    return bad >= 0 ? bad : Math.max(1, steps.findIndex(s => s.open === high));
  }
});
