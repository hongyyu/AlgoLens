/* Design Tic-Tac-Toe without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('design-tic-tac-toe', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(348), pick = all => all.splice(Math.floor(random() * all.length), 1)[0];
// who has a full line, looked for in the whole board after every move
function winner(side, moves) {
  const at = (r, c) => moves.find(([, a, b]) => a === r && b === c)?.[3], all = Array.from({ length: side }, (_, i) => i);
  const lines = [...all.map(r => all.map(c => at(r, c))), ...all.map(c => all.map(r => at(r, c))), all.map(i => at(i, i)), all.map(i => at(i, side - 1 - i))];
  return [1, 2].find(player => lines.some(line => line.every(mark => mark === player))) || 0;
}
// a game that ends when somebody wins, or after so many moves
function game(side, most) {
  const free = Array.from({ length: side * side }, (_, i) => [Math.floor(i / side), i % side]), list = [];
  while (list.length < most && free.length) { list.push(['move', ...pick(free), list.length % 2 + 1]); if (winner(side, list)) break; }
  return list;
}
const moves = list => list.map(move => ['move', ...move]);
const inputs = [[3, moves([[0, 0, 1], [0, 2, 2], [2, 2, 1], [1, 1, 2], [2, 0, 1], [1, 0, 2], [2, 1, 1]])], [3, moves([[0, 0, 1], [0, 1, 2], [0, 2, 1], [2, 2, 2], [1, 1, 1], [1, 0, 2], [2, 0, 1]])], [3, moves([[0, 2, 1], [0, 0, 2], [1, 1, 1], [0, 1, 2], [2, 1, 1], [1, 0, 2], [2, 2, 1], [1, 2, 2], [2, 0, 1]])], [2, moves([[0, 0, 1], [1, 0, 2], [1, 1, 1]])], [2, moves([[1, 0, 2], [0, 1, 2]])], [5, moves([[4, 4, 1]])],
  ...Array.from({ length: 320 }, (_, i) => [2 + i % 4, game(2 + i % 4, 1 + i % 12)])].map(([side, list]) => ({ side, list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.side}: ${callList(input.list)}`); };
const answers = ({ side, list }) => list.map((_, i) => winner(side, list.slice(0, i + 1)));

test('both solutions say who wins, and when', () => {
  for (const kind of ['counts', 'look']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [answers(input), true, false], `${kind} on ${input.side}: ${callList(input.list)}`);
  }
  assert.deepEqual(answers(inputs[0]), [0, 0, 0, 0, 0, 0, 1]);
});

test('a mistake is called wrong exactly when an answer is', () => {
  const seen = { both: 0, anti: 0 };
  for (const kind of ['both', 'anti']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), want = answers(input), off = answer.filter((value, i) => value !== want[i]).length, about = `${kind} on ${input.side}: ${callList(input.list)}`;
    assert.deepEqual([right, steps.filter(step => step.bad).length], [!off, off ? off + 1 : 0], about);
    if (off) seen[kind]++;
  }
  assert.ok(seen.both > 20 && seen.anti > 5, JSON.stringify(seen));
  assert.deepEqual([trace('both', inputs[1]).answer, trace('anti', inputs[1]).answer], [[0, 0, 1, 0, 1, 2, 1], [0, 0, 0, 0, 0, 0, 0]]);
});

test('every counter is what player 1 has on its line, less what player 2 has', () => {
  for (const kind of ['counts', 'both']) for (const { side, list } of inputs) {
    const run = trace(kind, { side, list });
    for (const step of run.steps.filter(step => step.call)) {
      const made = list.slice(0, step.done + 1), sum = on => made.filter(([, r, c]) => on(r, c)).reduce((all, [, , , player]) => all + (kind === 'both' || player === 1 ? 1 : -1), 0), all = Array.from({ length: side }, (_, i) => i);
      const want = [...all.map(k => sum(r => r === k)), ...all.map(k => sum((r, c) => c === k)), sum((r, c) => r === c), sum((r, c) => r + c === side - 1)];
      assert.deepEqual(step.at.slice(0, side * 2 + 2).map((place, id) => place.text ?? run.blocks[id].marks[0]), want, `step ${step.i}, ${kind} on ${side}: ${callList(list)}`);
    }
  }
});

test('when somebody wins, only the marks of a full line keep their colour', () => {
  for (const kind of ['counts', 'look']) for (const { side, list } of inputs.filter(input => answers(input).at(-1))) {
    const run = trace(kind, { side, list }), step = run.steps.at(-2), player = list.at(-1)[3], skip = kind === 'counts' ? side * 2 + 2 : 0, about = `${kind} on ${side}: ${callList(list)}`;
    const lit = step.at.flatMap((place, id) => id >= skip && !place.sheet && !place.gone && LANE[place.lane] !== 'in' ? [[place.row, Math.round(place.col - (skip ? 1.3 : 0)), run.blocks[id].marks[0], LANE[place.lane]]] : []);
    assert.ok(lit.length >= side && lit.every(([, , mark, lane]) => mark === 'XO'[player - 1] && lane === ['greater', 'less'][player - 1]), about);
    assert.ok(winner(side, lit.map(([r, c]) => ['move', r, c, player])) === player, about);
    assert.match(step.say, RegExp(`player ${player} wins\\.$`), about);
  }
});

test('what the moves returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, answers(input), site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, work }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.work, quiet.steps.length], [answer, right, work, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { String[] part = input.split(" ", 2); return Calls.run(new TicTacToe(Integer.parseInt(part[0])), part[1]); }
    }`, cases.map(([kind, { side, list }]) => [kind, `${side} ${callList(list)}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${input.side}: ${callList(input.list)}`));
});

costTests(site, {
  inputs: { 'a full row': ({ n }) => `${n};${Array.from({ length: n }, (_, i) => `move 0 ${i} 1`)}`, 'a full diagonal': ({ n }) => `${n};${Array.from({ length: n }, (_, i) => `move ${i} ${i} ${1 + i % 2}`)}` }, sizes: [16, 64, 256].map(n => ({ n })), times: 2,
  java: { answer: 'static void answer(String line) throws Exception { String[] part = line.split(";"); Series.run(new TicTacToe(Integer.parseInt(part[0])), part[1]); }' }
});
