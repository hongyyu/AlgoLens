/* Evaluate Reverse Polish Notation without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answerStands, barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('evaluate-reverse-polish-notation', 'trace, listing, KINDS, COSTS, layout, rng, LANE, postfix'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(150), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), box = site.postfix({ most: 8 });
const grow = n => { if (n === 1) return [String(whole(-9, 12))]; const left = whole(1, n - 1); return [...grow(left), ...grow(n - left), '+-*/'[whole(0, 3)]]; };
const inputs = ['2 1 + 3 *', '4 13 5 / +', '10 6 9 3 + -11 * / * 17 + 5 +', '9 4 1 - / 2 *', '0 3 / 1 +', '5', '-5', '1 2 3 4 5 6 7 8 + + + + + + +', '2 3 + 5 *', '4 4 -', '0 1 2 / /'].map(text => ({ list: text.split(' ') })).filter(({ list }) => box.good(list));
while (inputs.length < 260) { const list = grow(1 + inputs.length % 8); if (box.good(list)) inputs.push({ list }); }
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list.join(' ')}`); };
// takes out the first operator with the two numbers before it until one number is left
function value(list) {
  const left = [...list];
  for (let i; (i = left.findIndex(token => /^[-+*/]$/.test(token))) >= 0;) { const [a, b] = left.slice(i - 2, i).map(Number); left.splice(i - 2, 3, { '+': a + b, '-': a - b, '*': a * b, '/': Math.trunc(a / b) }[left[i]] + 0); }
  return +left[0];
}

test('both solutions work it out', () => {
  for (const kind of ['stack', 'back']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [value(list), true, false], `${kind} on ${list.join(' ')}`);
  }
});

test('with a and b swapped, it is called wrong exactly when the answer is', () => {
  for (const { list } of inputs) {
    const { answer, right, steps, broken } = trace('order', { list });
    assert.equal(right, answer === value(list), list.join(' '));
    assert.deepEqual([!!steps.at(-1).bad, broken], [!right, answer === 'error'], list.join(' '));
    if (!right) assert.match(steps.find(step => step.bad).say, /came last, so it should be b/);
  }
  assert.deepEqual([trace('order', { list: ['4', '1', '-'] }).answer, trace('order', { list: ['0', '3', '/'] }).answer], [-3, 'error']);
});

test('the stack has the values of the parts that have been read', () => {
  for (const { list } of inputs) {
    const run = trace('stack', { list });
    list.forEach((_, i) => {
      const read = list.slice(0, i + 1), want = [];
      // from the end: each value takes as many tokens as it needs
      for (let to = read.length; to > 0;) { let need = 1, from = to; while (need) need += /^[-+*/]$/.test(read[--from]) ? 1 : -1; want.unshift(value(read.slice(from, to))); to = from; }
      assert.deepEqual(standing(run, run.steps.findLast(step => step.done === i + 1 && step.lines[0] !== 'ret'), 0), want, `token ${i} of ${list.join(' ')}`);
    });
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

test('the box says what is wrong with the tokens', () => {
  assert.deepEqual(box.read('["2","1","+","3","*"]').value, ['2', '1', '+', '3', '*']);
  for (const [text, why] of [['', 'Type 1 to 8 numbers. This has 0.'], ['1 +', 'There have to be two numbers in front of +. Here is only one.'], ['+', 'There have to be two numbers in front of +. Here is none.'], ['1 2', '2 numbers are left in the end. Add an operator.'],
    ['1 2 3', '3 numbers are left in the end. Add 2 operators.'], ['1 0 /', 'This divides by 0.'], ['100', '"100" won\'t work. Use whole numbers from -99 to 99.'], ['1 2 ^', '"^" won\'t work. Use whole numbers, +, -, * and /.'], ['99 99 * 99 *', 'A part of this gets larger than 99999.']]) assert.equal(box.read(text).why, why, text);
});

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    public class Case {
        public static String run(String input) {
            try { return String.valueOf(new Solution().evalRPN(input.split(" "))); } catch (ArithmeticException error) { return "\\"error\\""; }
        }
    }`, cases.map(([kind, { list }]) => [kind, list.join(' ')]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list.join(' ')}`));
});

const terms = (n, pick) => Array.from({ length: n / 2 }, () => pick(-9, 9));
costTests(site, {
  inputs: { 'numbers first': ({ n }, pick) => [...terms(n, pick), ...Array(n / 2 - 1).fill('+')].join(' '), 'one by one': ({ n }, pick) => terms(n, pick).flatMap((v, i) => i ? [v, '*'] : [v]).join(' ') },
  java: { answer: 'static void answer(String line) { new Solution().evalRPN(line.split(" ")); }' }
});
