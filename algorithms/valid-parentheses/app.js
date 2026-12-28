/* What is special about the input and the tabs of Valid Parentheses. The rest is in ../shared/inputs.js. */
const BRACKETS = ['()', '[]', '{}'];
// n pairs that are nested in the right way
function nest(pick, n) {
  if (!n) return '';
  const inside = pick(0, n - 1), [open, close] = BRACKETS[pick(0, 2)];
  return open + nest(pick, inside) + close + nest(pick, n - 1 - inside);
}
page({
  keep: 'valid-parentheses-visualizer',
  start: { kind: 'open', list: '{()[(])}' },
  boxes: { list: letters({ least: 1, most: 16, allowed: '()[\\]{}', what: 'round, square and curly brackets' }) },
  fills: {
    valid: (pick, n) => ({ list: nest(pick, n) }),
    crossed(pick, n) {                                // two pairs that cross, such as ([)], so counting is always wrong
      const one = pick(0, 2), a = BRACKETS[one], b = BRACKETS[(one + pick(1, 2)) % 3];
      if (n < 2) return { list: a[0] + b[1] };
      const inside = pick(0, n - 2);
      return { list: nest(pick, n - 2 - inside) + a[0] + b[0] + nest(pick, inside) + a[1] + b[1] };
    },
    left: (pick, n) => { const k = pick(0, n - 1); return { list: nest(pick, k) + BRACKETS[pick(0, 2)][0] + nest(pick, n - 1 - k) }; }
  },
  size: ({ list }) => Math.ceil(list.length / 2),
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'open' || kind === 'close' ? `${answer}` : right ? `${answer}, right by luck` : `${answer}, wrong`,
  readout: (s, { list }) => [`isValid("${list}")`, s.done, list.length, s.open, s.open === 1 ? 'bracket' : 'brackets'],
  words: { c: 'greater', stack: 'less', open: 'less', round: 'less', square: 'less', curly: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.open));
    return bad >= 0 ? bad : Math.max(1, steps.findIndex(s => s.open === high));
  }
});
