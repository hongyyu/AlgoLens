/* What is special about the input and the tabs of Evaluate Reverse Polish Notation. The rest is in ../shared/inputs.js. */
const box = postfix({ most: 8 }), sure = make => { for (;;) { const list = make(); if (box.good(list)) return { list }; } };        // draws again until nothing is divided by 0
page({
  keep: 'reverse-polish-visualizer',
  start: { kind: 'stack', list: ['9', '4', '1', '-', '/', '2', '*'] },
  boxes: { list: box },
  fills: {
    random: (pick, n) => sure(() => { const grow = n => { if (n === 1) return [String(pick(1, 12))]; const left = pick(1, n - 1); return [...grow(left), ...grow(n - left), '+-*/'[pick(0, 3)]]; }; return grow(n); }),
    first: (pick, n) => sure(() => [...Array.from({ length: n }, () => String(pick(1, 9))), ...Array.from({ length: n - 1 }, () => '+-+-*/'[pick(0, 5)])]),
    turns: (pick, n) => sure(() => Array.from({ length: n }, (_, i) => [String(pick(1, 12)), ...i ? ['+-*/'[pick(0, 3)]] : []]).flat())
  },
  size: ({ list }) => (list.length + 1) / 2,
  run: trace,
  tab: ({ kind, answer, right, broken }) => kind === 'order' ? broken ? 'Error' : right ? 'Right by luck' : `${answer}, wrong` : `${answer}`,
  readout: (s, { list }) => [list.join(' '), s.done, list.length, s.size, s.size === 1 ? 'waits' : 'wait'],
  words: { token: 'greater', stack: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size));
    return bad >= 0 ? bad : steps.findLastIndex(s => s.size === high);
  }
});
