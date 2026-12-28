/* How the calculators read an expression and work it out: algorithms/shared/expression.js, which needs no page. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from '../load.js';
import { tokensOf, valueOf as check } from './expression.js';

const { valueOf, expression, someExpression, sign } = load(['algorithms/shared/expression.js'], 'valueOf, expression, someExpression, sign');
let seed = 1;
const pick = (a, b) => { seed = seed * 16807 % 2147483647; return a + seed % (b - a + 1); };           // whole numbers from a to b, the same ones every time
const all = expression({ operators: '+-*/', most: 8, brackets: true, minus: true }), plain = expression({ operators: '+-', most: 3 });

test('an expression comes to what Java makes of it', () => {
  for (const [text, value] of [['7', 7], ['1+2*3', 7], ['(1+2)*3', 9], ['8-3-1', 4], ['7/2*2', 6], ['0-7/2', -3], ['(0-7)/2', -3], ['-(3-5)*2', 4], ['-(-(2))', 2], ['0*(0-5)', 0], ['20/(7-2-1)*3', 15]]) assert.ok(Object.is(valueOf(tokensOf(text)), value), text);
  for (const text of ['1/0', '4/(2-2)', '1+2/(3-3)*4']) assert.ok(Number.isNaN(valueOf(tokensOf(text))), text);
  for (let i = 0; i < 400; i++) { const tokens = someExpression(pick, 1 + i % 8, '+-*/', i % 2 > 0); assert.equal(valueOf(tokens), check(tokens), tokens.join('')); }
});

test('it can be typed with or without spaces, and is shown without', () => {
  for (const text of ['2*(3+4)', ' 2 * ( 3 + 4 ) ', '"2*(3+4)"']) assert.deepEqual(all.read(text), { value: ['2', '*', '(', '3', '+', '4', ')'] }, text);
  assert.deepEqual(all.read('007'), { value: ['7'] });
  assert.equal(all.show(['2', '*', '(', '3', '+', '4', ')']), '2*(3+4)');
  assert.deepEqual(['*', '/', '+', '12'].map(sign), ['×', '÷', '+', '12']);
});

test('one that cannot be used says what is wrong with it', () => {
  for (const [text, why] of [
    ['', 'Type 1 to 8 numbers. This has 0.'], ['1+1+1+1+1+1+1+1+1', 'Type 1 to 8 numbers. This has 9.'], ['1 2', 'There is nothing between 1 and 2. Put an operator there.'], ['(1)(2)', 'There is nothing between ) and (. Put an operator there.'],
    ['1+*2', 'There is no number between + and *.'], ['*2', 'It cannot start with *.'], ['1+', 'There is no number after +.'], ['(1+)', 'There is no number after +.'], ['()', 'There is nothing between ( and ).'], [')', 'There is no number after the start.'],
    ['(1', 'There is a ( that is never closed.'], ['1)', 'There is a ) that closes nothing.'], ['100', '"100" won\'t work. Use whole numbers from 0 to 99.'], ['1^2', '"^" won\'t work. Use whole numbers, +, -, *, / and brackets.'], ['3/(1-1)', 'This divides by 0.'],
    ['99*99*99', 'A part of this gets larger than 99999.'], [`${'('.repeat(13)}1${')'.repeat(13)}`, 'This has 27 numbers and signs. There is room for 25.']
  ]) assert.deepEqual(all.read(text), { why }, text);
  assert.deepEqual([plain.read('(1)').why, plain.read('-1').why, plain.read('2*3').why], ['"(" won\'t work. Use whole numbers, + and -.', 'It cannot start with -.', '"*" won\'t work. Use whole numbers, + and -.']);
});

test('letters can stand for numbers on the page that is made for them', () => {
  const box = expression({ operators: '+-*', most: 3, names: true });
  assert.deepEqual(box.read('a*b+3'), { value: ['a', '*', 'b', '+', '3'] });
  assert.deepEqual([box.read('ab').why, box.read('A').why, all.read('a').why], ['There is nothing between a and b. Put an operator there.', '"A" won\'t work. Use whole numbers, small letters, +, - and *.', '"a" won\'t work. Use whole numbers, +, -, *, / and brackets.']);
});

test('what was remembered is only used if it could have been typed', () => {
  assert.ok(all.good(['-', '(', '3', '+', '4', ')']));
  for (const bad of [[], ['1', '2'], ['07'], [1], ['1', '+'], ['1+2'], '1+2', null, undefined, ['1', '/', '0']]) assert.ok(!all.good(bad), JSON.stringify(bad));
});

test('a random one has as many numbers as it should, and could have been typed', () => {
  for (let i = 0; i < 600; i++) {
    const n = 1 + i % 8, tokens = someExpression(pick, n, '+-*/', i % 2 > 0);
    assert.equal(tokens.filter(token => /\d/.test(token)).length, n);
    assert.ok(all.good(tokens), tokens.join(''));
    if (i % 2 === 0) assert.ok(!tokens.includes('('));
  }
});
