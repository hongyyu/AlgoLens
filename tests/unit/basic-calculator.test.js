/* Basic Calculator without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answerStands, barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { tokensOf, valueOf } from './expression.js';
import { runJava, skip } from './java.js';

const site = visualizer('basic-calculator', 'trace, listing, KINDS, COSTS, layout, rng, LANE, expression, someExpression, isNumber'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(224), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), box = site.expression({ operators: '+-', most: 8, brackets: true, minus: true });
const inputs = ['1+1', '2-1+2', '(1+(4+5+2)-3)+(6+8)', '8-(5-(1+2))', '-(3-4)', '-5', '(((7)))', '0', '1-(-2)', '-(-(-1))', '10-(2-(3-(4-(5-6))))', '(1-2)-(3-4)', ...Array.from({ length: 200 }, (_, i) => `${i % 3 ? '' : '-'}${i % 3 ? site.someExpression(pick, 1 + i % 8, '+-', true).join('') : `(${site.someExpression(pick, 1 + i % 8, '+-', true).join('')})`}`)]
  .map(text => ({ list: tokensOf(text) })).filter(({ list }) => box.good(list));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list.join('')}`); };

test('both solutions work it out', () => {
  for (const kind of ['stack', 'signs']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.equal(valueOf(list), Function(`return ${list.join('')}`)() + 0, `the check itself on ${list.join('')}`);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [valueOf(list), true, false], `${kind} on ${list.join('')}`);
  }
});

test('without the brackets, only the sign right before each number counts', () => {
  for (const { list } of inputs) {
    let sign = 1;
    const flat = list.reduce((sum, token) => { if (token === '+') sign = 1; if (token === '-') sign = -1; return sum + (site.isNumber(token) ? sign * token : 0); }, 0), { answer, right, steps } = trace('flat', { list });
    assert.deepEqual([answer, right, !!steps.at(-1).bad], [flat, flat === valueOf(list), flat !== valueOf(list)], list.join(''));
    if (!right) assert.match(steps.find(step => step.bad).say, /should be (added|taken away)/);
  }
});

test('the stack has a result and a sign, or just a sign, for every open bracket', () => {
  for (const { list } of inputs) for (const kind of ['stack', 'signs']) {
    const run = trace(kind, { list });
    list.forEach((_, i) => {
      const read = list.slice(0, i + 1), open = read.filter(token => token === '(').length - read.filter(token => token === ')').length, step = run.steps.find(step => step.done === i + 1);
      const pile = step.at.filter(place => !place.gone && place.sheet === 0 && place.col === 0).length;
      assert.deepEqual([step.open, pile], [open, kind === 'stack' ? open * 2 : open + 1], `${kind}, token ${i} of ${list.join('')}`);
    });
    assert.ok(standing(run, run.steps.at(-1), 0).includes(run.answer));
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

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.flatMap(input => ['', ' '].map(space => [kind, input, space])));           // LeetCode has spaces in some of them
  const got = runJava(programs, 'public class Case { public static String run(String input) { return String.valueOf(new Solution().calculate(input)); } }', cases.map(([kind, { list }, space]) => [kind, space + list.join(space) + space]));
  cases.forEach(([kind, input, space], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list.join('')}, spaces: ${!!space}`));
});

const deep = ({ n }) => `${'('.repeat(n / 4)}1${'+1)'.repeat(n / 4)}`, without = ({ n }, pick) => Array.from({ length: n / 2 }, () => pick(1, 9)).join('-');
costTests(site, {
  inputs: { deep, without, 'side by side': ({ n }) => Array(Math.ceil(n / 6)).fill('(1-2)').join('+'), 'one number': ({ n }) => '1'.repeat(n) },
  java: { answer: 'static void answer(String line) { new Solution().calculate(line); }' }
});
