/* Basic Calculator II without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answerStands, barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { tokensOf, valueOf } from './expression.js';
import { runJava, skip } from './java.js';

const site = visualizer('basic-calculator-ii', 'trace, listing, KINDS, COSTS, layout, rng, LANE, expression, someExpression'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(227), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), box = site.expression({ operators: '+-*/', most: 8 });
const inputs = ['3+2*2', '3/2', '3+5/2', '7+8/3-2*4', '14-3/2', '0-7/2', '5', '0', '1-1+1', '42', '7+8*2/3', '1*2-3/4+5*6-7*8+9/10', '99*99', '2-6*7/4*2', ...Array.from({ length: 260 }, (_, i) => site.someExpression(pick, 1 + i % 8, '+-*/').join(''))].map(text => ({ list: tokensOf(text) })).filter(({ list }) => box.good(list));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list.join('')}`); };

test('both solutions work it out', () => {
  assert.deepEqual(['3+2*2', '3/2', '3+5/2', '0-7/2'].map(text => valueOf(tokensOf(text))), [7, 1, 5, -3], 'the check itself');
  for (const kind of ['stack', 'last']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [valueOf(list), true, false], `${kind} on ${list.join('')}`);
  }
});

test('from left to right every operator gets the whole sum, and the other mistake never sees the last number', () => {
  for (const { list } of inputs) {
    // brackets round everything on the left say what the first mistake does
    const row = list.reduce((all, token, i) => i % 2 && i > 1 ? ['(', ...all, ')', token] : [...all, token], []), end = list.length < 3 ? 0 : valueOf(list.slice(0, -2));
    for (const [kind, value] of [['left', valueOf(row)], ['end', end]]) {
      const { answer, right, steps } = trace(kind, { list });
      assert.deepEqual([answer, right, !!steps.at(-1).bad], [value, value === valueOf(list), value !== valueOf(list)], `${kind} on ${list.join('')}`);
      if (!right) assert.ok(steps.slice(0, -1).some(step => step.bad), `${kind} on ${list.join('')}`);
    }
  }
});

test('what stands on the stack only has to be added', () => {
  for (const { list } of inputs) {
    const run = trace('stack', { list });
    run.steps.filter(step => step.lines.includes('loop')).forEach((step, i) => assert.equal(standing(run, step, 0).reduce((a, b) => a + b), valueOf(list.slice(0, i * 2 + 1)), `number ${i} of ${list.join('')}`));
  }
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

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.flatMap(input => ['', ' '].map(space => [kind, input, space])));           // LeetCode has spaces in some of them
  const got = runJava(programs, 'public class Case { public static String run(String input) { return String.valueOf(new Solution().calculate(input)); } }', cases.map(([kind, { list }, space]) => [kind, space + list.join(space) + space]));
  cases.forEach(([kind, input, space], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list.join('')}, spaces: ${!!space}`));
});

const chain = operators => ({ n }, pick) => Array.from({ length: n / 2 }, (_, i) => `${i ? operators[pick(0, operators.length - 1)] : ''}${pick(1, 9)}`).join('');
costTests(site, {
  inputs: { mixed: chain('+-*/'), sums: chain('+-'), products: chain('*/'), 'one number': ({ n }) => '1'.repeat(n) },
  java: { answer: 'static void answer(String line) { new Solution().calculate(line); }' }
});
