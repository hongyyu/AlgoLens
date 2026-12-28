/* What is special about the input and the tabs of Maximum Frequency Stack. The rest is in ../shared/inputs.js. */
// n calls about a few numbers. pop only comes if there is a number, and rather later than sooner
function some(pick, n, numbers, first = []) {
  const list = first.slice(0, n);
  let size = list.reduce((sum, [name]) => sum + (name === 'push' ? 1 : -1), 0);
  while (list.length < n) { if (size && pick(0, 9) < 3 + list.length / 3) { list.push(['pop']); size--; } else { list.push(['push', numbers[pick(0, numbers.length - 1)]]); size++; } }
  return { list };
}
const trio = pick => { const a = pick(1, 5); return [a, a + pick(1, 3), a + pick(4, 7)]; };
page({
  keep: 'maximum-frequency-stack-visualizer',
  start: { kind: 'stacks', list: [['push', 5], ['push', 7], ['push', 5], ['push', 7], ['push', 4], ['pop'], ['push', 4], ['push', 4], ['push', 7], ['pop'], ['pop']] },
  boxes: { list: calls({ least: 1, most: 14, names: { push: number({ low: 0, high: 999 }), pop: null } }) },
  settle({ list }) {                                  // LeetCode promises that there is a number to pop
    let size = 0;
    for (const [name] of list) { size += name === 'push' ? 1 : -1; if (size < 0) return { box: 'list', why: 'pop comes when the stack is empty. Push a number before it.' }; }
  },
  fills: {
    random: (pick, n) => some(pick, n, trio(pick)),
    equal(pick, n) { const [a, b, c] = trio(pick), pushes = Math.ceil(n * .6), turns = [a, b, c]; return { list: Array.from({ length: n }, (_, i) => i < pushes ? ['push', turns[i % 3]] : ['pop']) }; },             // three numbers by turns, so they are equally frequent
    again(pick, n) { const [a, b] = trio(pick); return some(pick, n, [a, b], [['push', a], ['push', a], ['pop'], ['push', a], ['pop'], ['pop']]); }                                                                      // a number leaves and comes back
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, broken }) => kind === 'stacks' ? 'Two quick steps' : kind === 'heap' ? 'Kept in order' : broken ? 'Error' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [s.call || 'FreqStack()', s.done, list.length, s.size, s.size === 1 ? 'number' : 'numbers'],
  words: { val: 'greater', count: 'less', stacks: 'less', heap: 'less', max: 'less', times: 'greater' },
  midway({ steps }) {                                 // the mistake, or the last number that goes in
    const bad = steps.findIndex(s => s.bad);
    return bad >= 0 ? bad : steps.findLastIndex(s => s.lines[0] === 'put');
  }
});
