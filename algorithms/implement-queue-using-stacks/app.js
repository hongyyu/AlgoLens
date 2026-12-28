/* What is special about the input and the tabs of Implement Queue using Stacks. The rest is in ../shared/inputs.js. */
const some = pick => ['push', pick(1, 30)];
page({
  keep: 'queue-using-stacks-visualizer',
  start: { kind: 'lazy', list: [['push', 1], ['push', 2], ['push', 3], ['pop'], ['push', 4], ['peek'], ['pop'], ['empty']] },
  boxes: { list: calls({ least: 1, most: 16, names: { push: number({ low: -99, high: 999 }), pop: null, peek: null, empty: null } }) },
  settle({ list }) {                                  // LeetCode promises that pop and peek always find a number
    let size = 0;
    for (const [name] of list) {
      if (!size && (name === 'pop' || name === 'peek')) return { box: 'list', why: `${name} comes when the queue is empty. Push a number before it.` };
      size += name === 'push' ? 1 : name === 'pop' ? -1 : 0;
    }
  },
  fills: {
    random(pick, n) {
      const list = [];
      for (let size = 0; list.length < n;) {
        const what = size ? pick(0, 9) : pick(0, 5);
        if (what < 5) { list.push(some(pick)); size++; } else if (what < 6) list.push(['empty']); else if (what < 9) { list.push(['pop']); size--; } else list.push(['peek']);
      }
      return { list };
    },
    out: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i < Math.ceil(n / 2) ? some(pick) : ['pop']) }),
    mixed: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i < 2 || i % 2 ? some(pick) : ['pop']) })          // two in, and then one out and one in
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, used, right }) => kind === 'always' ? right ? 'Right by luck' : 'Wrong' : count(used, 'stack call'),
  readout: (s, { list }) => [s.call || 'MyQueue', s.done, list.length, s.used, s.used === 1 ? 'stack call' : 'stack calls'],
  words: { x: 'greater', out: 'less' },
  midway({ steps }) {                                 // the mistake, or the pile that has just been turned over
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size)), moved = steps.findIndex(s => ['move', 'back'].includes(s.lines[0]) && s.size === high);
    return bad >= 0 ? bad : moved >= 0 ? moved + 1 : 1;
  }
});
