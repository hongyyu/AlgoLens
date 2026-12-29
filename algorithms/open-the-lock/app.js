/* What is special about the input and the tabs of Open the Lock. The rest is in ../shared/inputs.js. */
const codes = (pick, n, not) => { const all = new Set; while (all.size < n) { const code = `${pick(0, 9)}${pick(0, 9)}`; if (!not.includes(code)) all.add(code); } return [...all].sort(); };
page({
  keep: 'open-the-lock-visualizer',
  start: { kind: 'queue', list: ['05', '55', '89', '98'], target: '88' },
  boxes: { list: wordList({ least: 0, most: 30, long: 2, short: 2, allowed: '0-9', how: 'Use codes with two digits, like 08.', one: 'code' }), target: letters({ least: 2, most: 2, allowed: '0-9', what: 'the digits 0 to 9' }) },
  settle(next) {
    next.list = [...new Set(next.list)];
    if (next.list.includes(next.target)) return { box: 'target', why: `${next.target} is a dead end. The target has to be another code.` };
  },
  fills: {
    random(pick, n) { const target = `${pick(0, 9)}${pick(1, 9)}`; return { target, list: codes(pick, n, [START, target]) }; },
    // dead ends all round the target, but for one gap
    ring(pick, n) { const target = `${pick(2, 8)}${pick(2, 8)}`, round = turned(target), open = pick(0, 3), wall = [...round.filter((_, i) => i !== open), ...codes(pick, 30, [START, target, ...round])].slice(0, n); return { target, list: wall.sort() }; },
    // it takes four of them to close the target in, or just the start
    shut(pick, n) { const target = `${pick(2, 8)}${pick(2, 8)}`, wall = n < 4 ? [START] : turned(target); return { target, list: [...wall, ...codes(pick, 30, [START, target, ...wall])].slice(0, n).sort() }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'both' ? answer < 0 ? 'No way' : count(answer, 'turn') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target }) => [`openLock([${list.join()}], "${target}")`, s.seen, 100 - list.length, s.turns, s.turns === 1 ? 'turn' : 'turns'],
  words: { queue: 'less', seen: 'less', code: 'greater', turns: 'greater', near: 'greater', far: 'less', found: 'less', digit: 'greater' },
  midway({ steps }) {                                 // the mistake, or some turns into it
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.turns === 3);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
