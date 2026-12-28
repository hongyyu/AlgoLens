/* What is special about the input and the tabs of Max Stack. The rest is in ../shared/inputs.js. */
page({
  keep: 'max-stack-visualizer',
  start: { kind: 'two', list: [['push', 4], ['push', 9], ['push', 3], ['push', 6], ['top'], ['peekMax'], ['popMax'], ['peekMax'], ['pop'], ['top']] },
  boxes: { list: calls({ least: 1, most: 16, names: { push: number({ low: -99, high: 999 }), pop: null, top: null, peekMax: null, popMax: null } }) },
  settle({ list }) {                                  // LeetCode promises that the other calls always find a number
    let size = 0;
    for (const [name] of list) {
      if (!size && name !== 'push') return { box: 'list', why: `${name} comes when the stack is empty. Push a number before it.` };
      size += name === 'push' ? 1 : name.startsWith('pop') ? -1 : 0;
    }
  },
  fills: {
    random(pick, n) {
      const list = [];
      for (let size = 0; list.length < n;) {
        const what = size ? pick(0, 9) : 0;
        list.push(what < 5 ? ['push', pick(1, 20)] : [['pop'], ['top'], ['peekMax'], ['popMax'], ['popMax']][what - 5]);
        size += what < 5 ? 1 : what === 5 || what > 7 ? -1 : 0;
      }
      return { list };
    },
    under(pick, n) {                                  // the largest number is at the bottom, and is taken out
      const most = pick(20, 30), k = Math.max(1, Math.floor((n - 1) / 2));
      return { list: Array.from({ length: n }, (_, i) => i < k ? ['push', i ? pick(1, 19) : most] : i === k && n > 1 ? ['popMax'] : (i - k) % 2 && i - k < 2 * k - 2 ? ['peekMax'] : i - k < 2 * k - 2 ? ['popMax'] : ['push', pick(1, 19)]) };
    },
    sorted: (pick, n) => { const k = Math.ceil(n / 2); let v = pick(1, 9); return { list: Array.from({ length: n }, (_, i) => i < k ? ['push', v += pick(1, 5)] : ['popMax']) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, moves }) => kind === 'stale' ? right ? 'Right by luck' : 'Wrong' : count(moves, 'move'),
  readout: (s, { list }) => [s.call || 'MaxStack', s.done, list.length, s.size, s.size === 1 ? 'number' : 'numbers'],
  words: { x: 'greater', maxes: 'less', max: 'less', sorted: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size));
    return bad >= 0 ? bad : steps.findLastIndex(s => s.size === high && s.call);
  }
});
