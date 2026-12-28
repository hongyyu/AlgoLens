/* What is special about the input and the tabs of Min Stack. The rest is in ../shared/inputs.js. */
// n calls that never ask an empty stack for a number. value makes the next number, and ask the calls that are not push
function someCalls(pick, n, value, share) {
  const list = [];
  for (let size = 0; list.length < n;) {
    const what = size ? pick(0, 99) : 0;
    if (what < share) { list.push(['push', value()]); size++; } else if (what < share + (100 - share) * .5) list.push(['getMin']); else if (what < share + (100 - share) * .85) { list.push(['pop']); size--; } else list.push(['top']);
  }
  return list;
}
page({
  keep: 'min-stack-visualizer',
  start: { kind: 'two', list: [['push', 5], ['push', 3], ['push', 7], ['push', 3], ['getMin'], ['pop'], ['top'], ['getMin'], ['pop'], ['pop'], ['getMin']] },
  boxes: { list: calls({ least: 1, most: 16, names: { push: number({ low: -99, high: 999 }), pop: null, top: null, getMin: null } }) },
  settle({ list }) {                                  // LeetCode promises that the last three always find a number
    let size = 0;
    for (const [name] of list) {
      if (!size && name !== 'push') return { box: 'list', why: `${name} comes when the stack is empty. Push a number before it.` };
      size += name === 'push' ? 1 : name === 'pop' ? -1 : 0;
    }
  },
  fills: {
    random: (pick, n) => ({ list: someCalls(pick, n, () => pick(1, 20), 50) }),
    twice(pick, n) {                                  // the smallest number comes twice, and one of the two goes
      const low = pick(1, 5), list = [['push', low + pick(1, 5)], ['push', low], ['push', low], ['pop'], ['getMin']];
      return { list: [...list, ...someCalls(pick, Math.max(0, n - 5), () => low + pick(1, 9), 60)].slice(0, n) };
    },
    down: (pick, n) => { const k = Math.ceil(n / 2), top = pick(k + 1, k + 20); return { list: Array.from({ length: n }, (_, i) => i < k ? ['push', top - i] : (i - k) % 2 ? ['pop'] : ['getMin']) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, broken }) => kind === 'two' ? 'Second one stays small' : kind === 'pair' ? 'One stack is enough' : right ? 'Right by luck' : broken ? 'Error' : 'Wrong',
  readout: (s, { list }) => [s.call || 'MinStack', s.done, list.length, s.size, s.size === 1 ? 'number' : 'numbers'],
  words: { val: 'greater', mins: 'less', min: 'less' },
  midway({ steps }) {                                 // the mistake, or the highest stack
    const bad = steps.findIndex(s => s.bad), high = Math.max(...steps.map(s => s.size));
    return bad >= 0 ? bad : steps.findLastIndex(s => s.size === high && s.call);
  }
});
