/* Basic Calculator IV without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { tokensOf, valueOf } from './expression.js';
import { runJava, skip } from './java.js';

const site = visualizer('basic-calculator-iv', 'trace, listing, KINDS, COSTS, layout, rng, LANE, expression, someExpression, isNumber'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(770), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), box = site.expression({ operators: '+-*', most: 8, brackets: true, names: true });
const named = tokens => tokens.map(token => site.isNumber(token) ? pick(0, 9) < 7 ? 'abcde'[pick(0, 4)] : token : token).join('');
const inputs = [['(a+b)*(a-b)+e', [['e', 4]]], ['e+8-a+5', [['e', 1]]], ['e-8+t-p', [['e', 1], ['t', 12]]], ['(e+8)*(e-8)', []], ['a*b*c+b*a*c*4', []], ['((a-b)*(b-c)+(c-a))*((a-b)+(b-c)*(c-a))', []], ['0', []], ['a-a', []], ['a*0', []], ['3*4-5', []], ['a', [['a', -7]]], ['b*a', []], ['a*b-b*a', []], ['(a+b+c)*(a+b+c)', []]].map(([text, given]) => ({ list: tokensOf(text), given }));
for (let i = 0; i < 220; i++) inputs.push({ list: tokensOf(named(site.someExpression(pick, 1 + i % 7, '+-*', true))), given: i % 3 ? [['e', pick(-3, 5)]] : [] });
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list.join('')} with ${JSON.stringify(input.given)}`); };
const term = text => { const [n, ...letters] = text.split('*'); return { n: +n, letters }; };
// both sides with numbers for the letters: if they are the same for many of them, they are the same
const worth = (answer, values) => answer.map(term).reduce((sum, { n, letters }) => sum + letters.reduce((product, letter) => product * values[letter], n), 0);

test('every answer is worth what the expression is, whatever the letters stand for', () => every((kind, { list, given }, { answer }, about) => {
  for (let i = 0; i < 6; i++) {
    const values = Object.fromEntries([...'abcdetp'].map(letter => [letter, pick(-6, 6)])), known = { ...values, ...Object.fromEntries(given) };
    // a negative number goes in as (0 - 5), which has the same worth
    const tokens = list.flatMap(token => /[a-z]/.test(token) ? known[token] < 0 ? ['(', '0', '-', `${-known[token]}`, ')'] : [`${known[token]}`] : [token]);
    assert.equal(worth(answer, values) + 0, valueOf(tokens), about);
  }
}));

test('both solutions write the answer the way LeetCode wants it', () => {
  assert.deepEqual(trace('two', inputs[5]).answer, ['-1*a*a*b*b', '2*a*a*b*c', '-1*a*a*c*c', '1*a*b*b*b', '-1*a*b*b*c', '-1*a*b*c*c', '1*a*c*c*c', '-1*b*b*b*c', '2*b*b*c*c', '-1*b*c*c*c', '2*a*a*b', '-2*a*a*c', '-2*a*b*b', '2*a*c*c', '1*b*b*b', '-1*b*b*c', '1*b*c*c', '-1*c*c*c', '-1*a*a', '1*a*b', '1*a*c', '-1*b*c']);
  for (const kind of ['two', 'calls']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list.join('')}`, terms = answer.map(term), given = input.given.map(([name]) => name);
    assert.deepEqual([right, steps.some(step => step.bad)], [true, false], about);
    for (const { n, letters } of terms) assert.ok(n && letters.join() === [...letters].sort().join() && !letters.some(letter => given.includes(letter)), about);
    for (let i = 1; i < terms.length; i++) { const [a, b] = [terms[i - 1].letters, terms[i].letters]; assert.ok(a.length > b.length || a.length === b.length && a.join('') < b.join(''), `the order of ${about}`); }
  }
});

test('the mistake is wrong exactly when it has the same term twice', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('mixed', input), keys = answer.map(text => term(text).letters.sort().join('')), extra = answer.length !== new Set(keys).size;
    assert.equal(right, answer.join() === trace('two', input).answer.join(), input.list.join(''));
    if (extra) assert.ok(!right && steps.at(-1).bad, input.list.join(''));
    if (steps.at(-1).bad) assert.ok(steps.slice(0, -1).some(step => step.bad) || !extra, input.list.join(''));
  }
});

test('the terms of the answer stand on the last sheet', () => every((kind, input, run, about) => {
  assert.deepEqual(standing(run, run.steps.at(-1), 2), run.answer.map(term).map(({ n, letters }) => !letters.length ? `${n}` : `${n === 1 ? '' : n === -1 ? '-' : n}${letters.join('')}`), about);
}));

test('six parts make nine terms at most, so there is always room for them', () => {
  const most = Math.max(...inputs.filter(({ list }) => list.filter(token => /[a-z\d]/.test(token)).length < 7).flatMap(input => kinds.map(kind => trace(kind, input).answer.length)));
  assert.ok(most <= 9);
  assert.equal(trace('two', { list: tokensOf('(a+b+c)*(d+e+f)'), given: [] }).answer.length, 9);
});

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
    import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";", -1), names = part[1].isEmpty() ? new String[0] : part[1].split(",");
            int[] values = part[2].isEmpty() ? new int[0] : Arrays.stream(part[2].split(",")).mapToInt(Integer::parseInt).toArray();
            return new Solution().basicCalculatorIV(part[0], names, values).stream().map(term -> "\\"" + term + "\\"").toList().toString();
        }
    }`, cases.map(([kind, { list, given }]) => [kind, `${list.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')')};${given.map(([name]) => name)};${given.map(([, v]) => v)}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${input.list.join('')}`));
});

// brackets like (a + b) that are multiplied, each with two letters of its own, or all with the same two
const product = letters => ({ n }) => Array.from({ length: n }, (_, i) => `(${letters(i)[0]} + ${letters(i)[1]})`).join(' * ');
costTests(site, {
  inputs: { 'different letters': product(i => String.fromCharCode(97 + 2 * i, 98 + 2 * i)), 'the same letters': product(() => 'ab'), sum: ({ n }) => Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i)).join(' + ') },
  sizes: [8, 10, 12].map(n => ({ n })), times: 1,
  java: { answer: 'static void answer(String line) { new Solution().basicCalculatorIV(line, new String[0], new int[0]); }' }
});
