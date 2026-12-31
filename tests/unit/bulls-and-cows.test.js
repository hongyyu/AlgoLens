/* Bulls and Cows without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('bulls-and-cows', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(299), some = (n, most) => Array.from({ length: n }, () => Math.floor(random() * most)).join('');
const inputs = [['1807', '7810'], ['1123', '0111'], ['1', '0'], ['1', '1'], ['11', '10'], ['1122', '2211'], ['1807321', '7810112'], ['1111111111', '1111111111'], ['1111122222', '2222211111'], ['01', '11'],
  ...Array.from({ length: 200 }, (_, i) => [some(1 + i % 10, 2 + i % 9), some(1 + i % 10, 2 + i % 9)])].map(([secret, guess]) => ({ secret, guess }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.secret} and ${input.guess}`); };
// take the bulls out, and then every digit of the guess that is still in the secret takes one of them
function hint({ secret, guess }) {
  const left = [...secret].filter((d, i) => d !== guess[i]), cows = [...guess].filter((d, i) => d !== secret[i] && left.includes(d) && left.splice(left.indexOf(d), 1)).length;
  return { bulls: [...secret].filter((d, i) => d === guess[i]).length, cows };
}
const text = ({ bulls, cows }) => `${bulls}A${cows}B`;

test('both solutions give the hint', () => {
  assert.deepEqual([hint(inputs[0]), hint(inputs[1])].map(text), ['1A3B', '1A1B']);
  for (const kind of ['counts', 'once']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [text(hint(input)), true, false], `${kind} on ${input.secret} and ${input.guess}`);
  }
});

test('the mistakes find the bulls, but call too many digits a cow', () => {
  for (const input of inputs) {
    const { bulls, cows } = hint(input), { secret, guess } = input;
    for (const [kind, too] of [['there', [...guess].filter((d, i) => d !== secret[i] && secret.includes(d)).length], ['both', bulls + cows]]) {
      const { answer, right, steps } = trace(kind, input);
      assert.deepEqual([answer, right, !!steps.at(-1).bad, steps.some(step => step.bad)], [text({ bulls, cows: too }), too === cows, too !== cows, too !== cows], `${kind} on ${secret} and ${guess}`);
    }
  }
});

test('the piles have what is left of both texts, and in one pass no digit waits on both sides', () => {
  for (const { secret, guess } of inputs) for (const kind of ['counts', 'once', 'both']) {
    const run = trace(kind, { secret, guess }), pile = (step, row, d) => step.at.filter(place => !place.gone && place.sheet === 0 && place.row === row && place.col === d + 1).length;
    const step = run.steps.findLast(step => /^i = /.test(step.vars.loop)), often = (text, d) => [...text].filter(c => +c === d).length;
    for (let d = 0; d < 10; d++) {
      const bulls = [...secret].filter((c, i) => +c === d && c === guess[i]).length, a = often(secret, d) - bulls, b = often(guess, d) - bulls;
      assert.deepEqual([pile(step, 0, d), pile(step, 1, d)], kind === 'both' ? [a + bulls, b + bulls] : kind === 'once' ? [Math.max(0, a - b), Math.max(0, b - a)] : [a, b], `digit ${d}, ${kind} on ${secret} and ${guess}`);
    }
  }
});

test('the numbers in front are the bulls and the cows that were found so far', () => every((kind, input, run, about) => {
  const sheet = run.board.sheets.length - 1;
  run.steps.slice(1).forEach(step => {
    const on = step.at.flatMap((place, id) => place.sheet === sheet && !place.gone ? [[place.col, place.text ?? run.blocks[id].marks[0], LANE[place.lane]]] : []).sort(([a], [b]) => a - b);
    assert.deepEqual(on.map(([, v]) => v), [step.bulls, step.cows], `step ${step.i}, ${about}`);
  });
  const last = run.steps.at(-1);
  assert.equal(`${last.bulls}A${last.cows}B`, run.answer, about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, 'public class Case { public static String run(String input) { String[] part = input.split(" "); return "\\"" + new Solution().getHint(part[0], part[1]) + "\\""; } }', cases.map(([kind, { secret, guess }]) => [kind, `${secret} ${guess}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.secret} and ${input.guess}`));
});

const digits = (n, value) => Array.from({ length: n }, value).join('');
costTests(site, {
  inputs: { mixed: ({ n }, pick) => `${digits(n, () => pick(0, 9))} ${digits(n, () => pick(0, 9))}`, bulls: ({ n }) => `${'1'.repeat(n)} ${'1'.repeat(n)}`, nothing: ({ n }) => `${'1'.repeat(n)} ${'2'.repeat(n)}` }, slow: { there: 'nothing' },
  java: { answer: 'static void answer(String line) { String[] part = line.split(" "); new Solution().getHint(part[0], part[1]); }' }
});
