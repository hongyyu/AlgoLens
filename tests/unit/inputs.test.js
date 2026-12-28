/* How the text in a box is read: the part of algorithms/shared/inputs.js that needs no page. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { numbers, number } = visualizer('remove-element', 'numbers, number');           // any page that uses it has them
const list = numbers({ least: 1, most: 4, low: -5, high: 20 }), one = number({ low: 1, high: 9 });

test('a list can be written in many ways', () => {
  for (const text of ['[1,2,-3]', '1 2 -3', ' 1,2 , -3 ', '{1, 2, -3}', '(1)(2)(-3)', '01 2 -03']) assert.deepEqual(list.read(text), { value: [1, 2, -3] }, text);
  assert.ok(Object.is(list.read('-0').value[0], 0), 'there is no minus zero');
});

test('a list that cannot be used says why', () => {
  const range = 'Use whole numbers from -5 to 20.';
  for (const [text, why] of [
    ['', 'Type 1 to 4 numbers. This list has 0.'], ['1 2 3 4 5', 'Type 1 to 4 numbers. This list has 5.'], ['1 two', `"two" won't work. ${range}`],
    ['21', `"21" won't work. ${range}`], ['-6', `"-6" won't work. ${range}`], ['1.5', `"1.5" won't work. ${range}`], ['1e1', `"1e1" won't work. ${range}`], ['--1', `"--1" won't work. ${range}`]
  ]) assert.deepEqual(list.read(text), { why }, text);
});

test('a sorted list is put in order as it is read', () => {
  const sorted = numbers({ least: 0, most: 4, low: 0, high: 100, sorted: true });
  assert.deepEqual(sorted.read('10 9 100'), { value: [9, 10, 100] });
  assert.deepEqual(sorted.read(''), { value: [] });
  assert.ok(sorted.good([]) && sorted.good([1, 1, 2]) && !sorted.good([2, 1]));
});

test('one number is read on its own', () => {
  assert.deepEqual(one.read(' 7 '), { value: 7 });
  for (const text of ['', 'x', '0', '10', '1 2', '1.5', '[3]']) assert.deepEqual(one.read(text), { why: `"${text}" won't work. Use a whole number from 1 to 9.` });
});

test('what was remembered is only used if it could have been typed', () => {
  for (const good of [[1], [-5, 20], [0, 0, 0, 0]]) assert.ok(list.good(good));
  for (const bad of [[], [1, 2, 3, 4, 5], [21], [1.5], ['1'], [null], [[2, 1]], '1', null, undefined, { length: 1 }]) assert.ok(!list.good(bad), JSON.stringify(bad));
  for (const bad of [0, 10, 1.5, '1', null, undefined, [1]]) assert.ok(!one.good(bad), JSON.stringify(bad));
});

test('what is shown can be read again', () => {
  for (const values of [[1], [-5, 20, 0]]) assert.deepEqual(list.read(list.show(values)).value, values);
  assert.equal(one.read(one.show(5)).value, 5);
});
