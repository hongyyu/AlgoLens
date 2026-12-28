/* What is special about the input and the tabs of Implement Stack using Queues. The rest is in ../shared/inputs.js. */
const some = pick => ['push', pick(1, 30)];
page({
  keep: 'stack-using-queues-visualizer',
  start: { kind: 'turn', list: [['push', 1], ['push', 2], ['push', 3], ['top'], ['pop'], ['pop'], ['empty']] },
  boxes: { list: calls({ least: 1, most: 16, names: { push: number({ low: -99, high: 999 }), pop: null, top: null, empty: null } }) },
  settle({ list }) {                                  // LeetCode promises that pop and top always find a number
    let size = 0;
    for (const [name] of list) {
      if (!size && (name === 'pop' || name === 'top')) return { box: 'list', why: `${name} comes when the stack is empty. Push a number before it.` };
      size += name === 'push' ? 1 : name === 'pop' ? -1 : 0;
    }
  },
  fills: {
    random(pick, n) {
      const list = [];
      for (let size = 0; list.length < n;) {
        const what = size ? pick(0, 9) : pick(0, 5);
        if (what < 5) { list.push(some(pick)); size++; } else if (what < 6) list.push(['empty']); else if (what < 9) { list.push(['pop']); size--; } else list.push(['top']);
      }
      return { list };
    },
    out: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i < Math.ceil(n / 2) ? some(pick) : ['pop']) }),
    pairs: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i % 2 ? ['pop'] : some(pick)) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, used, right }) => kind === 'over' ? right ? 'Right by luck' : 'Wrong' : count(used, 'queue call'),
  readout: (s, { list, used }) => [s.call || 'MyStack', s.done, list.length, s.used, s.used === 1 ? 'queue call' : 'queue calls'],
  words: { x: 'greater', last: 'less' },
  midway({ kind, steps }) {                           // the mistake, or a push that is half way round
    const bad = steps.findIndex(s => s.bad), at = steps.flatMap((s, i) => s.lines[0] === (kind === 'move' ? 'move' : 'turn') ? i : []);
    return bad >= 0 ? bad : at[Math.floor(at.length / 2)] ?? 1;
  }
});
