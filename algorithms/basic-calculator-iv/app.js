/* What is special about the input and the tabs of Basic Calculator IV. The rest is in ../shared/inputs.js. */
// letters that have a value, as [['e', 1]]: e=1 f=-2, or the way LeetCode has them, ["e", "f"] [1, -2]
const values = ({ most }) => {
  const good = v => Array.isArray(v) && v.length <= most && v.every(pair => Array.isArray(pair) && pair.length === 2 && /^[a-z]$/.test(pair[0]) && Number.isInteger(pair[1]) && Math.abs(pair[1]) < 100) && new Set(v.map(([name]) => name)).size === v.length;
  return {
    good, show: v => v.map(([name, x]) => `${name}=${x}`).join(' '),
    read(text) {
      const bits = text.match(/[a-z]+|-?\d+|[^\s,;="'[\]]/gi) || [], names = bits.filter(b => /^[a-z]$/.test(b)), numbers = bits.filter(b => /^-?\d+$/.test(b)), bad = bits.find(b => !/^([a-z]|-?\d+)$/.test(b) || Math.abs(b) > 99);
      if (bad) return { why: `"${bad}" won't work. Give small letters a value from -99 to 99, like e=1.` };
      if (names.length !== numbers.length) return { why: 'Every letter here needs a value, like e=1.' };
      const value = names.map((name, i) => [name, +numbers[i] + 0]), twice = names.find((name, i) => names.indexOf(name) !== i);
      return twice ? { why: `${twice} is there twice.` } : value.length > most ? { why: `Give up to ${most} letters a value. These are ${value.length}.` } : { value };
    }
  };
};
const box = expression({ operators: '+-*', most: 6, brackets: true, names: true });
// whether every number on the way is small enough. There is always room for the terms: six parts can make nine at most
function fits({ list, given }) {
  const numbers = [];
  for (const sorted of [true, false]) simplify(list, Object.fromEntries(given), sorted, part => numbers.push(...Object.values(part)));
  return numbers.every(n => Math.abs(n) <= 99999);
}
const some = (pick, make) => { for (;;) { const list = make(); if (box.good(list) && fits({ list, given: [['e', 2]] })) return { list, given: [['e', 2]] }; } }, any = pick => pick(0, 9) < 7 ? 'abcde'[pick(0, 4)] : String(pick(1, 9));
page({
  keep: 'basic-calculator-iv-visualizer',
  start: { kind: 'two', list: ['(', 'a', '+', 'b', ')', '*', '(', 'a', '-', 'b', ')', '+', 'e'], given: [['e', 4]] },
  boxes: { list: box, given: values({ most: 3 }) },
  settle: value => fits(value) ? undefined : { box: 'list', why: 'A part of this gets larger than 99999.' },
  fills: {
    random: (pick, n) => some(pick, () => someExpression(pick, n, '+-*', true).map(token => isNumber(token) ? any(pick) : token)),
    square(pick, n) {                                 // two sums multiplied, with the same letters in another order
      const k = Math.max(1, n >> 1), names = [...'abcd'].slice(0, Math.min(3, k)), sum = (n, turn) => Array.from({ length: n * 2 - 1 }, (_, i) => i % 2 ? '+-'[pick(0, 1)] : names[(turn + (i >> 1)) % names.length]);
      return some(pick, () => n < 2 ? ['a'] : ['(', ...sum(k, 0), ')', '*', '(', ...sum(n - k, 1), ')']);
    },
    sums: (pick, n) => some(pick, () => Array.from({ length: n * 2 - 1 }, (_, i) => i % 2 ? '+-'[pick(0, 1)] : any(pick)))
  },
  size: ({ list }) => list.filter(token => /^(\d+|[a-z])$/.test(token)).length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'mixed' ? right ? 'Right by luck' : `${count(answer.length, 'term')}, wrong` : count(answer.length, 'term'),
  readout: (s, { list }) => [`"${list.join('')}"`, s.done, list.length, s.open, s.open === 1 ? 'bracket' : 'brackets'],
  words: { token: 'greater', parts: 'less', operators: 'less', a: 'less', b: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size));
    return bad >= 0 ? bad : steps.findLastIndex(s => s.size === high);
  }
});
