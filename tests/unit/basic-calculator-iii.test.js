/* Basic Calculator III without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answerStands, barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { tokensOf, valueOf } from './expression.js';
import { runJava, skip } from './java.js';

const site = visualizer('basic-calculator-iii', 'trace, listing, KINDS, COSTS, layout, rng, LANE, expression, someExpression'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(772), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), box = site.expression({ operators: '+-*/', most: 8, brackets: true });
const inputs = ['1+1', '6-4/2', '2*(5+5*2)/3+(6/2+8)', '2*(8-3-1)+9/3', '8-3-1', '9/(4-3-1+1)', '((((5))))', '0', '(1+2)*(3+4)', '7-(2-(3-(4-5)))', '100', '20/3/2', '20/3*2', ...Array.from({ length: 300 }, (_, i) => site.someExpression(pick, 1 + i % 8, i % 4 ? '+-*/' : '-/', true).join(''))].map(text => ({ list: tokensOf(text) })).filter(({ list }) => box.good(list));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list.join('')}`); };
// what comes out if equally strong ones are worked out from the right: Java stops where that divides by 0
function fromTheRight(tokens) {
  const left = tokens.map(token => /\d/.test(token) ? +token : token);
  for (let to; (to = left.indexOf(')')) >= 0;) { const from = left.lastIndexOf('(', to); left.splice(from, to - from + 1, flat(left.slice(from + 1, to))); }
  return flat(left);
}
function flat(tokens) {
  const left = [...tokens];
  for (const strong of ['*/', '+-']) for (let i; (i = left.findLastIndex(token => typeof token === 'string' && strong.includes(token))) >= 0;) {
    const [a, operator, b] = left.slice(i - 1, i + 2);
    left.splice(i - 1, 3, operator === '+' ? a + b : operator === '-' ? a - b : operator === '*' ? a * b + 0 : b ? Math.trunc(a / b) + 0 : NaN);
  }
  return left[0];
}

test('both solutions work it out', () => {
  for (const kind of ['two', 'calls']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [valueOf(list), true, false], `${kind} on ${list.join('')}`);
  }
});

test('if equally strong ones wait, they are worked out from the right', () => {
  for (const { list } of inputs) {
    const { answer, right, steps, broken } = trace('tie', { list }), value = fromTheRight(list);
    if (!broken) assert.equal(answer, value, list.join('')); else assert.ok(Number.isNaN(value), list.join(''));
    assert.deepEqual([right, !!steps.at(-1).bad], [answer === valueOf(list), answer !== valueOf(list)], list.join(''));
    if (!right) assert.match(steps.find(step => step.bad).say, /just as strong and came first/);
  }
  assert.equal(trace('tie', { list: tokensOf('8-3-1') }).answer, 6);
});

test('the pile of operators never has one on top of another that is at least as strong', () => {
  const strength = { '+': 1, '-': 1, '×': 2, '÷': 2, '(': 0 };
  for (const { list } of inputs) {
    const run = trace('two', { list });
    for (const step of run.steps) {
      const pile = standing(run, step, 0).filter(v => v in strength);
      pile.forEach((operator, i) => { if (i && operator !== '(') assert.ok(strength[operator] > strength[pile[i - 1]], `step ${step.i} of ${list.join('')}`); });
    }
  }
});

test('there is one call on the pile for every open bracket, and the first one below them', () => {
  // the last step is left out, because there sum and last become the answer
  for (const { list } of inputs) for (const step of trace('calls', { list }).steps.slice(1, -1)) for (const col of [0, 1, 2.2]) assert.equal(step.at.filter(place => !place.gone && place.sheet === 0 && place.col === col).length, step.open + 1, `step ${step.i} of ${list.join('')}`);
});

test('in the end the answer is on the board, and a wrong one is pink', () => every((kind, input, run, about) => { if (!run.broken) answerStands(run, site, about); }));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    public class Case {
        public static String run(String input) {
            try { return String.valueOf(new Solution().calculate(input)); } catch (ArithmeticException error) { return "\\"error\\""; }
        }
    }`, cases.map(([kind, { list }]) => [kind, list.join('')]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list.join('')}`));
});

const deep = ({ n }) => `${'('.repeat(n / 4)}1${'+1)'.repeat(n / 4)}`, without = ({ n }, pick) => Array.from({ length: n / 2 }, () => pick(1, 9)).join('*');
costTests(site, {
  inputs: { deep, without, 'side by side': ({ n }) => Array(Math.ceil(n / 6)).fill('(1-2)').join('+'), 'one number': ({ n }) => '1'.repeat(n) },
  java: { answer: 'static void answer(String line) { new Solution().calculate(line); }' }
});
