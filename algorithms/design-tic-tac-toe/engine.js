/* Design Tic-Tac-Toe, with no drawing in this file. trace(kind, { side, list }) runs the real algorithm on a list of moves, on a board that is
   side wide, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { counts: {}, look: {}, both: {}, anti: {} };

const countsJava = kind => `class TicTacToe {
    private final int n;
    // ${kind === 'both' ? 'How many marks each line has, so n is a full line' : 'Player 1 adds 1 and player 2 takes 1 away, so n or -n is a full line'}
    private final int[] rows, cols;§lines
    private int diagonal${kind === 'anti' ? '' : ', anti'};§diagonals

    public TicTacToe(int n) {§make
        this.n = n;
        rows = new int[n];
        cols = new int[n];
    }

    public int move(int row, int col, int player) {§move
${kind === 'both' ? '        // Mistake: both players count up, so a mixed line that is full looks like a win\n        int add = 1;§add' : '        int add = player == 1 ? 1 : -1;§add'}
        rows[row] += add;§row
        cols[col] += add;§col
        if (row == col) diagonal += add;§main
${kind === 'anti' ? '        // Mistake: there is another diagonal, from the top right to the bottom left' : '        if (row + col == n - 1) anti += add;§other'}
        boolean wins = Math.abs(rows[row]) == n || Math.abs(cols[col]) == n
                || Math.abs(diagonal) == n${kind === 'anti' ? '' : ' || Math.abs(anti) == n'};§wins
        return wins ? player : 0;§ret
    }
}`;
const lookJava = `class TicTacToe {
    private final int[][] board;§lines

    public TicTacToe(int n) {§make
        board = new int[n][n];
    }

    public int move(int row, int col, int player) {§move
        int n = board.length;
        board[row][col] = player;§add
        boolean inRow = true, inCol = true, main = row == col, other = row + col == n - 1;§start
        for (int i = 0; i < n; i++) {§loop
            inRow &= board[row][i] == player;§row
            inCol &= board[i][col] == player;§col
            main &= board[i][i] == player;§main
            other &= board[i][n - 1 - i] == player;§other
        }
        return inRow || inCol || main || other ? player : 0;§ret
    }
}`;
const listing = kind => javaLines(kind === 'look' ? lookJava : countsJava(kind));

/* ---- what each version costs ---- */
const COSTS = {
  counts: {
    time: { calls: { move: { worst: '1' } }, why: 'A move changes four counters at most, and only one of these lines can have become full.' },
    space: { worst: 'n', why: 'There is a counter for each of the n rows and n columns, and two for the diagonals.' }
  },
  look: {
    time: { calls: { move: { worst: 'n' } }, why: 'After every move, it looks along the row, the column and both diagonals. Each of them has n cells.' },
    space: { worst: 'n²', why: 'The board has n rows with n cells each.' }
  },
  both: {
    time: { calls: { move: { worst: '1' } }, why: 'The same as Counters. Only what is added is different.' },
    space: { worst: 'n', why: 'There is a counter for each of the n rows and n columns, and two for the diagonals.' }
  },
  anti: {
    time: { calls: { move: { worst: '1' } }, why: 'The same as Counters, but without one of the diagonals.' },
    space: { worst: 'n', why: 'There is a counter for each of the n rows and n columns, and one for a diagonal.' }
  },
  note: 'Looking at the whole board after every move would take O(n²). Counters does not even need to know the board.'
};

// the lines through a cell: what each is called, and its cells
function linesOf(side, r, c) {
  const all = Array.from({ length: side }, (_, i) => i), [main, other] = diagonals(side);
  return [{ name: `row ${r}`, key: 'row', cells: all.map(i => [r, i]) }, { name: `column ${c}`, key: 'col', cells: all.map(i => [i, c]) }, ...r === c ? [main] : [], ...r + c === side - 1 ? [other] : []];
}
const diagonals = side => ['the diagonal', 'the other diagonal'].map((name, k) => ({ name, key: k ? 'other' : 'main', cells: Array.from({ length: side }, (_, i) => [i, k ? side - 1 - i : i]) }));
// what every move should return, up to the one that wins
function answersOf(side, list) {
  const board = new Map;
  return list.map(([, r, c, player]) => { board.set(`${r},${c}`, player); return linesOf(side, r, c).some(({ cells }) => cells.every(cell => board.get(`${cell}`) === player)) ? player : 0; });
}

function trace(kind, { side, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = side, X = GREATER, O = LESS, BAD = EQUAL, look = kind === 'look', both = kind === 'both', anti = kind === 'anti', wants = answersOf(n, list), series = makeSeries(tape, 1, list, wants, 8);
  const LEFT = look ? 0 : 1.3, RIGHT = LEFT + n + .3, FRONT = n + .3, dots = Array.from({ length: n * n }, (_, i) => [LEFT + i % n, '·', Math.floor(i / n)]);
  // the counters stand on three sides of the board, and each kind has its name beside it
  const names = look ? [] : [[RIGHT + .85, 'rows', (n - 1) / 2], [LEFT + (n - 1) / 2, 'cols', FRONT + .7], [RIGHT, 'diagonal', FRONT + .7], ...anti ? [] : [[0, 'anti', FRONT + .7]]];
  const board = { sheets: [{ name: 'board', cols: look ? n : RIGHT + 1.7, rows: look ? n : FRONT + 1.35, pitch: 1.1, print: [...dots, ...names] }, series.sheet(Math.max(series.count, 4))] }, all = tape.open(IN, 0);
  const cells = new Map, tone = player => player === 1 ? X : O, mark = player => player === 1 ? 'X' : 'O';
  const counter = (col, row) => ({ id: tape.add(0, { sheet: 0, col, row }), value: 0 });
  const counters = look ? null : { row: Array.from({ length: n }, (_, r) => counter(RIGHT, r)), col: Array.from({ length: n }, (_, c) => counter(LEFT + c, FRONT)), main: counter(RIGHT, FRONT), ...anti ? {} : { other: counter(0, FRONT) } };
  const each = look ? [] : [...counters.row, ...counters.col, counters.main, ...anti ? [] : [counters.other]];
  let work = 0;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, work, ...more });
  const plain = () => { cells.forEach(({ id, player }) => { at[id].lane = tone(player); }); each.forEach(({ id }) => { at[id].lane = IN; }); };
  const note = () => { if (!look) { vars.lines = `rows = [${counters.row.map(c => c.value).join(', ')}], cols = [${counters.col.map(c => c.value).join(', ')}]`; vars.diagonals = `diagonal = ${counters.main.value}${anti ? '' : `, anti = ${counters.other.value}`}`; } };
  const slanted = ({ key }) => key === 'main' || key === 'other', listed = lines => { const names = lines.filter(slanted).length > 1 ? [...lines.filter(line => !slanted(line)).map(({ name }) => name), 'both diagonals'] : lines.map(({ name }) => name); return names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`; }, Up = text => text[0].toUpperCase() + text.slice(1);
  const full = (line, player) => line.cells.every(cell => cells.get(`${cell}`)?.player === player);

  step(look ? ['lines', 'make'] : ['lines', 'diagonals', 'make'], look ? `After every move, this version looks along all lines that go through the new mark.` : both ? 'Every row, every column and both diagonals have a counter. A move changes those it is on.' : `Every row, every column and ${anti ? 'one diagonal have' : 'both diagonals have'} a counter. A move changes those it is on.`);
  note();

  for (const call of list) {
    const [, r, c, player] = call, lines = linesOf(n, r, c), known = lines.filter(({ key }) => !anti || key !== 'other'), counterOf = ({ key }) => key === 'row' ? counters.row[r] : key === 'col' ? counters.col[c] : counters[key], lane = tone(player), sign = mark(player);
    series.begin(lane, callText(call));
    plain();
    vars.move = `row = ${r}, col = ${c}, player = ${player}`;
    const id = tape.add(sign, { sheet: 0, col: LEFT + c, row: r, lane });
    cells.set(`${[r, c]}`, { id, player });
    const add = both || player === 1 ? 1 : -1, mine = [];
    if (look) {
      step(['add', 'move'], `Player ${player} puts ${w(lane, sign)} in row ${r} and column ${c}.`, { ids: [id] });
    } else {
      for (const line of known) { const it = counterOf(line); it.value += add; at[it.id].text = it.value; at[it.id].lane = lane; mine.push(it); work++; }
      vars.add = `add = ${add}`;
      note();
      step(['row', 'col', ...known.slice(2).map(({ key }) => key), 'add', 'move'], `Player ${player} puts ${w(lane, sign)} in row ${r} and column ${c}. Every line it is on${anti && lines.length > known.length ? ', if it has a counter,' : ''} gets ${w(lane, add > 0 ? '1 more' : '1 less')}.`, { ids: [id, ...mine.map(({ id }) => id)] });
    }

    // has a line reached the end. The Java looks at both diagonals after every move, also if it is not on them
    const truth = lines.filter(line => full(line, player)), watched = look ? [] : [...known, ...diagonals(n).filter(({ key }) => counters[key] && !known.some(line => line.key === key))];
    const reached = look ? truth : watched.filter(line => Math.abs(counterOf(line).value) === n), wins = reached.length > 0;
    // the lines that are really full of one player's marks, or else those that only seem to be
    const real = wins && !look ? truth.filter(line => reached.some(({ key }) => key === line.key)) : truth, shown = real.length ? real : reached;
    if (look) work += lines.length * n;
    const { id: said, right } = series.give(wins ? player : 0);
    const focus = shown.flatMap(line => line.cells.map(cell => cells.get(`${cell}`).id)), missed = !wins && truth.length > 0;
    if (wins || missed) cells.forEach(({ id }) => { if (!focus.includes(id)) at[id].lane = IN; }); else if (look) { const on = new Set(lines.flatMap(line => line.cells.map(String))); cells.forEach(({ id }, key) => { if (!on.has(key)) at[id].lane = IN; }); }
    if (!right) focus.forEach(id => { at[id].lane = BAD; });
    if (!look) { mine.forEach(({ id }) => { at[id].lane = IN; }); if (wins) shown.forEach(line => { at[counterOf(line).id].lane = right ? lane : BAD; }); }
    const many = shown.length > 1, value = both || player === 1 ? n : -n;
    step(look ? ['ret', 'loop'] : ['ret', 'wins'], !right && wins ? `${Up(listed(shown))} ${many ? 'have' : 'has'} ${w(BAD, n)}, so move returns ${w(BAD, player)}. But the marks ${w(BAD, 'are mixed')}.`
      : missed ? `The other diagonal is full of ${w(BAD, sign)}, but ${w(BAD, 'nobody counts it')}. So move returns ${w(BAD, 0)}.`
      : wins ? look ? `${Up(listed(shown))} ${many ? 'are' : 'is'} full of ${w(lane, sign)}, so player ${player} wins.` : `${Up(listed(shown))} ${many ? 'have' : 'has'} reached ${w(lane, value)}. ${both ? many ? 'They are' : 'It is' : many ? 'So they are' : 'So it is'} full of ${w(lane, sign)}, and player ${player} wins.`
      : look ? `It looks along ${listed(lines)}. None is full of ${sign}, so move returns 0.` : `None of them has reached ${n}${both ? '' : ` or -${n}`}, so nobody has won. move returns 0.`, { on: wins || missed ? 0 : 1, ids: [said, ...focus, id, ...mine.map(({ id }) => id)], bad: !right });
    delete vars.move; delete vars.add;
    series.end();
  }

  plain();
  const wrong = series.wrong(), end = wants.at(-1);
  step(['lines'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because ${both ? 'the counters do not tell the players apart' : 'one diagonal has no counter'}.`
    : both ? 'Right by luck: no line was full with marks of both players.' : anti ? 'Right by luck: nobody won on the other diagonal.' : `Done. ${end ? `Player ${end} has won` : 'Nobody has won yet'}. ${look ? 'On a larger board, every move would take longer.' : 'Every move took the same short time, on a board of any size.'}`, { on: 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, side, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, work };
}
