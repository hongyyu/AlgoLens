/* What is special about the input and the tabs of Reorganize String. The rest is in ../shared/inputs.js. */
const draw = (pick, all) => { const left = [...all]; return Array.from({ length: all.length }, () => left.splice(pick(0, left.length - 1), 1)[0]).join(''); };        // in any order
page({
  keep: 'reorganize-string-visualizer',
  start: { kind: 'heap', s: 'possess' },
  boxes: { s: letters({ least: 1, most: 12, allowed: 'a-z', what: 'small letters' }) },
  fills: {
    random(pick, n) { for (;;) { const s = Array.from({ length: n }, () => 'abcde'[pick(0, 4)]).join(''); if (possible(s)) return { s }; } },
    late(pick, n) {                                   // one letter is there as often as it can be, and others come before and after it in the alphabet
      const often = Math.floor((n + 1) / 2), rest = n - often, before = Math.max(1, Math.floor(rest / 2));
      return { s: draw(pick, [...'m'.repeat(often), ...Array.from({ length: rest }, (_, i) => i < before ? 'abcdefg'[pick(0, 6)] : 'rstuvw'[pick(0, 5)])]) };
    },
    many(pick, n) { const often = n < 2 ? 1 : Math.floor((n + 1) / 2) + pick(1, Math.max(1, Math.floor((n - 1) / 3))); return { s: draw(pick, [...'a'.repeat(Math.min(n, often)), ...Array.from({ length: Math.max(0, n - often) }, () => 'bcd'[pick(0, 2)])]) }; }
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, answer }) => `${answer || '""'}${kind === 'heap' || kind === 'places' ? '' : right ? ', by luck' : ', wrong'}`,
  readout: (step, { s }) => [`reorganizeString("${s}")`, step.done, s.length, step.left, step.left === 1 ? 'letter' : 'letters'],
  words: { c: 'greater', heap: 'less', last: 'done', most: 'less', result: 'less', place: 'greater' },
  midway({ steps }) {                                 // the mistake, or a pile that waits beside the heap, or the most frequent letter
    const bad = steps.findIndex(s => s.bad), back = steps.findIndex(s => s.done > 2 && /to wait/.test(s.say)), first = steps.findIndex(s => s.lines[0] === 'first');
    return bad >= 0 ? bad : back >= 0 ? back : first >= 0 ? first : Math.min(2, steps.length - 1);
  }
});
