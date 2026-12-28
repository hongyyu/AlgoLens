/* What is special about the input and the tabs of Design Tic-Tac-Toe. The rest is in ../shared/inputs.js. */
const place = { ...number({ low: 0, high: 4 }), like: 1 };
// moves of two players in turn, on free cells. Only the last one may win, and good says if the game is of the right kind
function game(pick, n, side, first = [], good = () => true) {
  for (;;) {
    const free = Array.from({ length: side * side }, (_, i) => [Math.floor(i / side), i % side]).filter(([r, c]) => !first.some(([a, b]) => a === r && b === c)), list = [];
    for (let i = 0; i < n; i++) list.push(['move', ...first[i] || free.splice(pick(0, free.length - 1), 1)[0], i % 2 + 1]);
    if (answersOf(side, list).slice(0, -1).every(winner => !winner) && good(list)) return { side, list };
  }
}
page({
  keep: 'design-tic-tac-toe-visualizer',
  start: { kind: 'counts', side: 3, list: [[0, 0, 1], [0, 1, 2], [0, 2, 1], [2, 2, 2], [1, 1, 1], [1, 0, 2], [2, 0, 1]].map(move => ['move', ...move]) },
  boxes: { side: number({ low: 2, high: 5 }), list: calls({ least: 1, most: 12, into: 'side', names: { move: [{ ...place, what: 'a row', like: 0 }, { ...place, what: 'a column', like: 2 }, { ...number({ low: 1, high: 2 }), what: 'a player', like: 1 }] } }) },
  settle({ side, list }, from) {                      // LeetCode promises that every move goes to a free cell, and that nobody moves after a win
    const box = from === 'side' ? 'side' : 'list', off = list.find(([, r, c]) => r >= side || c >= side), again = list.find(([, r, c], i) => list.slice(0, i).some(([, a, b]) => a === r && b === c)), won = answersOf(side, list).findIndex(Boolean);
    if (off) return { box, why: `${callText(off)} is not on a board of ${side} × ${side}. Its rows and columns go from 0 to ${side - 1}.` };
    if (again) return { box, why: `${callText(again)} goes to a cell that has a mark already.` };
    if (won >= 0 && won < list.length - 1) return { box, why: `${callText(list[won])} wins, so the game is over. Take out what comes after it.` };
  },
  fills: {
    random: (pick, n) => game(pick, n, n > 7 ? 4 : 3),
    mixed(pick, n) {                                  // a row that is full, but not with the marks of one player
      const side = n > 7 ? 4 : 3, r = pick(0, side - 1), row = Array.from({ length: side }, (_, c) => [r, c]);
      return game(pick, n, side, Array.from({ length: side }, () => row.splice(pick(0, row.length - 1), 1)[0]).slice(0, n));
    },
    other(pick, n) {                                  // the last move wins on the diagonal that is easy to forget, if there are enough moves
      const side = n > 8 ? 4 : 3, last = list => { const [, r, c, player] = list.at(-1); return r + c === side - 1 && list.filter(([, a, b, p]) => p === player && a + b === side - 1).length === side; };
      return n < 5 ? game(pick, n, side) : game(pick, n, side, [], last);
    }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right }) => kind === 'counts' ? 'No loop' : kind === 'look' ? 'A loop for every move' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { side, list }) => [s.call || `TicTacToe(${side})`, s.done, list.length, s.work, s.work === 1 ? 'look' : 'looks'],
  words: { player: 'greater', rows: 'less', cols: 'less', diagonal: 'less', anti: 'less', board: 'less' },
  midway({ steps }) {                                 // the mistake, or the move that wins
    const bad = steps.findIndex(s => s.bad), wins = steps.findIndex(s => / wins\.$/.test(s.say));
    return bad >= 0 ? bad : wins >= 0 ? wins : Math.min(3, steps.length - 1);
  }
});
