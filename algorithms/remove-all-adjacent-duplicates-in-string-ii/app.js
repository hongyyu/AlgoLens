/* What is special about the input and the tabs of Remove All Adjacent Duplicates in String II. The rest is in ../shared/inputs.js. */
page({
  keep: 'remove-duplicates-visualizer',
  start: { kind: 'stack', k: 3, list: 'deeedbbcccbdaa' },
  boxes: { k: number({ low: 2, high: 9 }), list: letters({ least: 1, most: 16, allowed: 'a-z', what: 'small letters' }) },
  fills: {
    random(pick, n) {                                 // groups of 1 to 4 equal letters
      let list = '';
      while (list.length < n) list += 'abc'[pick(0, 2)].repeat(pick(1, 4));
      return { list: list.slice(0, n) };
    },
    chain(pick, n, { k }) {                           // one group inside another: when the inner one has gone, the outer one comes together
      let list = '';
      for (let i = 0; list.length + k <= n; i++) { const c = 'abcdefgh'[i], front = pick(1, k - 1); list = c.repeat(front) + list + c.repeat(k - front); }
      return { list: list + 'yz'.repeat(n).slice(0, n - list.length) };
    },
    none: (pick, n) => { let last = -1; return { list: Array.from({ length: n }, () => 'abcde'[last = (last + pick(1, 4)) % 5]).join('') }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'once' ? right ? 'Right by luck' : 'Wrong' : answer ? `"${answer}"` : 'Nothing left',
  readout: (s, { list, k }) => [`"${list}", k = ${k}`, s.done, list.length, s.went, s.went === 1 ? 'letter' : 'letters'],
  words: { c: 'greater', stack: 'less', left: 'less', count: 'less', n: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.high));
    return bad >= 0 ? bad : high ? steps.findLastIndex(s => s.high === high && s.lines.includes('loop')) : 1;
  }
});
