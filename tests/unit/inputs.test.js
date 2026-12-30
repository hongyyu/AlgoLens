/* How the text in a box is read: the part of algorithms/shared/inputs.js that needs no page. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';

const { numbers, number, decimal, letters, phrase, word, wordList, tree, pointerTree, cells, matrix, pairs, lists, calls, callText, mixed, rng } = visualizer('search-in-a-binary-search-tree', 'numbers, number, decimal, letters, phrase, word, wordList, tree, pointerTree, cells, matrix, pairs, lists, calls, callText, mixed, rng');           // any page that uses it has them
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

test('a text with spaces can have quotes around it or be a list of characters, as LeetCode writes it', () => {
  const text = phrase({ most: 12, allowed: 'a-zA-Z,', what: 'letters and commas' });
  for (const typed of ['the sky, too', '"the sky, too"', ' the  sky,\ttoo ', '\u201cthe sky, too\u201d', '["t","h","e"," ","s","k","y",","," ","t","o","o"]']) assert.deepEqual(text.read(typed), { value: 'the sky, too' }, typed);
  assert.deepEqual(text.read('a b!'), { why: '"!" won\'t work. Use only letters and commas.' });
  assert.deepEqual(text.read('  '), { why: 'Type 1 to 12 characters. This has 0.' });
  assert.deepEqual(text.read('one two three'), { why: 'Type 1 to 12 characters. This has 13.' });
  assert.deepEqual(text.read('" "'), { value: ' ' }, 'a space in quotes is a text');
  assert.ok(text.good('a b') && !text.good('a  b') && !text.good('a?') && !text.good('') && !text.good(null));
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

test('a matrix can be written in many ways', () => {
  const box = matrix({ most: 3, low: -5, high: 20 });
  for (const text of ['[[1,2],[-3,4]]', ' [ [1, 2] , [-3, 4] ] ', 'matrix = [[1,2],[-3,4]]', '1 2; -3 4', '[1 2][-3 4]']) assert.deepEqual(box.read(text), { value: [[1, 2], [-3, 4]] }, text);
  assert.deepEqual(box.read('[[7]]'), { value: [[7]] });
  assert.deepEqual(box.read('1 2 3'), { value: [[1, 2, 3]] });
  for (const rows of [[[1]], [[1, 2, 3]], [[1], [2], [3]], [[-5, 20], [0, 0]]]) assert.deepEqual(box.read(box.show(rows)).value, rows);
});

test('a matrix that cannot be used says why', () => {
  const box = matrix({ most: 3, low: -5, high: 20 }), size = 'Type 1 to 3 rows with 1 to 3 numbers each, like [[1,2],[3,4]].';
  assert.equal(matrix({ most: 3, low: 0, high: 1 }).read('[[0,2]]').why, `"2" won't work. Use only 0 and 1.`);
  for (const [text, why] of [['', size], ['[[]]', size], ['[[1,2,3,4]]', size], ['1;2;3;4', size], ['[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'],
    ['[[1,x]]', `"x" won't work. Use whole numbers from -5 to 20.`], ['[[21]]', `"21" won't work. Use whole numbers from -5 to 20.`]]) assert.deepEqual(box.read(text), { why }, text);
  for (const bad of [[], [[]], [1], [[1], [1, 2]], [[1, 2, 3, 4]], [[1], [2], [3], [4]], [[21]], [['1']], '1', null, undefined]) assert.ok(!box.good(bad), JSON.stringify(bad));
  assert.ok(box.good([[1, 2], [3, 4]]));
});

test('a matrix can need just so many rows', () => {
  const like = '[[1],[2]]', box = matrix({ most: 3, low: -5, high: 20, exactly: 2, like }), size = `Type 2 rows with 1 to 3 numbers each, like ${like}.`;
  for (const text of ['[[1,2],[-3,4]]', 'nums1 = [1,2], nums2 = [-3,4]', '1 2; -3 4']) assert.deepEqual(box.read(text), { value: [[1, 2], [-3, 4]] }, text);
  for (const text of ['', '[[1,2]]', '[[1],[2],[3]]', '[[1,2,3,4],[1,2,3,4]]']) assert.deepEqual(box.read(text), { why: size }, text);
  assert.ok(box.good([[1, 2, 3], [4, 5, 6]]));
  for (const bad of [[[1]], [[1], [2], [3]], [[1], [2, 3]], [[1, 2, 3, 4], [1, 2, 3, 4]]]) assert.ok(!box.good(bad), JSON.stringify(bad));
});

const some = calls({ least: 1, most: 4, names: { push: number({ low: -9, high: 99 }), pop: null, peekFirst: null }, long: { showAndPeek: 'peekFirst' } });

test('calls can be written in many ways, and pasted from LeetCode', () => {
  const value = [['push', 3], ['push', -4], ['pop']];
  for (const text of ['push(3) push(-4) pop()', 'push 3, push -4, pop', 'PUSH(3);Push( -4 );pop();', 'push(3)push(-4)pop', '["MyStack","push","push","pop"] [[],[3],[-4],[]]', '["MyStack", "push", "push", "pop"]\n[[], [3], [-4], []]'])
    assert.deepEqual(some.read(text), { value }, text);
  assert.deepEqual(some.read('["Box","showAndPeek"],[[[1,2]],[]]'), { value: [['peekFirst']] }, 'the numbers of the constructor are left out, and a long name is a short one here');
  assert.equal(callText(['push', 3]), 'push(3)');
  assert.equal(some.show(value), 'push(3) push(-4) pop()');
  assert.deepEqual(some.read(some.show(value)), { value });
});

test('calls that cannot be used say why', () => {
  for (const [text, why] of [['', 'Type 1 to 4 calls. This list has 0.'], ['pop pop pop pop pop', 'Type 1 to 4 calls. This list has 5.'], ['poll()', '"poll" is not a call here. Use push, pop or peekFirst.'], ['pop(3)', '"3" is not a call here. Use push, pop or peekFirst.'],
    ['push', 'push needs a number, like push(3).'], ['push pop', 'push needs a number, like push(3).'], ['push(x)', '"x" won\'t work. Use a whole number from -9 to 99.'], ['push(100)', '"100" won\'t work. Use a whole number from -9 to 99.'], ['constructor', '"constructor" is not a call here. Use push, pop or peekFirst.']])
    assert.deepEqual(some.read(text), { why }, text);
  for (const bad of [[], [['poll']], [['push']], [['push', 100]], [['push', '3']], [['pop', 3]], [['showAndPeek']], ['pop'], [[]], Array(5).fill(['pop']), 'pop', null, undefined]) assert.ok(!some.good(bad), JSON.stringify(bad));
  assert.ok(some.good([['push', 3], ['pop'], ['peekFirst']]));
});

test('a text may only have the characters it is made for', () => {
  const box = letters({ least: 1, most: 5, allowed: 'a-c()[\\]', what: 'a, b, c and brackets' });
  for (const text of ['a(b)', ' a ( b ) ', '"a(b)"']) assert.deepEqual(box.read(text), { value: 'a(b)' }, text);
  assert.deepEqual(box.read('[]'), { value: '[]' });
  for (const [text, why] of [['', 'Type 1 to 5 characters. This has 0.'], ['aaaaaa', 'Type 1 to 5 characters. This has 6.'], ['ad', '"d" won\'t work. Use only a, b, c and brackets.'], ['A', '"A" won\'t work. Use only a, b, c and brackets.'], ['a-b', '"-" won\'t work. Use only a, b, c and brackets.']])
    assert.deepEqual(box.read(text), { why }, text);
  assert.ok(box.good('[a]') && !['', 'aaaaaa', 'd', 1, null, undefined, ['a']].some(box.good));
  assert.equal(box.show('a(b)'), 'a(b)');
});

test('a name can be typed as the address of a website', () => {
  const box = word({ most: 8 });
  for (const text of ['leetcode', 'LeetCode.com', ' www.leetcode.com ', 'https://leetcode.com/problems/', '"leetcode.com"']) assert.deepEqual(box.read(text), { value: 'leetcode' }, text);
  for (const text of ['', 'wikipedia', 'a-b', '.com']) assert.deepEqual(box.read(text), { why: `"${text}" won't work. Use a name of up to 8 letters, like news.` }, text);
  assert.ok(box.good('news2') && !['', 'wikipedia', 'News', 'a b', 1, null].some(box.good));
  const pages = calls({ most: 3, names: { visit: box, back: number({ low: 1, high: 9 }) } });
  assert.deepEqual(pages.read('visit(google.com) back(2)'), { value: [['visit', 'google'], ['back', 2]] });
  assert.deepEqual(pages.read('visit'), { why: 'visit needs a name, like visit(news).' });
  assert.deepEqual(pages.read('back()'), { why: 'back needs a number, like back(3).' });
});

test('a list of words can be typed or pasted', () => {
  const box = wordList({ least: 1, most: 3, long: 4 });
  for (const text of ['eat tea ate', ' eat,  tea , ate ', '["eat","tea","ate"]', "['eat', 'tea', 'ate']", '"eat tea ate"']) assert.deepEqual(box.read(text), { value: ['eat', 'tea', 'ate'] }, text);
  assert.equal(box.show(['eat', 'tea']), 'eat tea');
  for (const [text, why] of [['', 'Type 1 to 3 words. This has 0.'], ['a b c d', 'Type 1 to 3 words. This has 4.'], ['eat Tea', '"Tea" won\'t work. Use small letters, up to 4 in a word.'], ['words', '"words" won\'t work. Use small letters, up to 4 in a word.']])
    assert.deepEqual(box.read(text), { why }, text);
  assert.ok(box.good(['eat']) && ![[], ['a', 'b', 'c', 'd'], ['Eat'], [''], [1], 'eat', null, undefined].some(box.good));
});

test('a call can need more than one thing', () => {
  const small = number({ low: 0, high: 9 }), box = calls({ most: 4, into: 'cap', names: { get: small, put: [{ ...small, what: 'a key', like: 1 }, { ...small, what: 'a value', like: 5 }] } });
  const value = [['put', 1, 5], ['get', 1], ['put', 2, 0]];
  for (const text of ['put(1, 5) get(1) put(2, 0)', 'put 1 5, get 1, put 2 0', 'PUT(1,5);get(1);put(2,0)', '["LRUCache","put","get","put"]\n[[2],[1,5],[1],[2,0]]', '["LRUCache","put","get","put"], [[2], [1, 5], [1], [2, 0]]']) assert.deepEqual(box.read(text), { value }, text);
  assert.equal(box.show(value), 'put(1, 5) get(1) put(2, 0)');
  for (const text of ['put', 'put(1)', 'put(1) get(1)', 'put()']) assert.deepEqual(box.read(text), { why: 'put needs a key and a value, like put(1, 5).' }, text);
  for (const [text, why] of [['get(put)', 'get needs a number, like get(3).'], ['put(1, 10)', '"10" won\'t work. Use a whole number from 0 to 9.'], ['get(1) 5', '"5" is not a call here. Use get or put.']]) assert.deepEqual(box.read(text), { why }, text);
  assert.ok(box.good(value) && ![[['put', 1]], [['put', 1, 5, 5]], [['get', 1, 5]], [['put', 1, 10]], [['get']]].some(box.good));
  assert.deepEqual(calls({ most: 2, names: { move: [small, small, small] } }).read('jump'), { why: '"jump" is not a call here. Use move(3, 3, 3).' });
});

test('what LeetCode gives the constructor is found, for the box that has it', () => {
  const box = calls({ most: 4, into: 'cap', names: { add: number({ low: 0, high: 9 }), show: null } });
  for (const [text, first] of [['["A","add","show"] [[2],[1],[]]', '2'], ['["A","add"]\n[[[2,3,5]],[1]]', '2,3,5'], ['["A","show"],[["leetcode.com"],[]]', 'leetcode.com']]) assert.equal(box.given(text), first, text);
  for (const text of ['["A","show"] [[],[]]', 'add(1) show()', '', '[', '["a","b"],[1,2]', '1']) assert.ok(!box.given(text), text);
});

test('pairs can be written in many ways', () => {
  const box = pairs({ least: 1, most: 3, each: [{ low: -3, high: 3, like: 1 }, { low: 0, high: 9, like: 3 }], one: 'point' });
  for (const text of ['[[1,3],[-2,2]]', '1 3; -2 2', '1,3,-2,2', ' [1, 3] [-2, 2] ', '[[1,3],[-2,2],]', '(1,3) (-2,2)']) assert.deepEqual(box.read(text), { value: [[1, 3], [-2, 2]] }, text);
  assert.equal(box.show([[1, 3], [-2, 2]]), '[[1,3],[-2,2]]');
  assert.ok(Object.is(box.read('-0 0').value[0][0], 0));
  for (const [text, why] of [['', 'Type 1 to 3 points. This has 0.'], ['1 1 1 1 1 1 1 1', 'Type 1 to 3 points. This has 4.'], ['1 2 3', 'Every point needs two numbers, like [1,3].'], ['[[1,2],[3]]', 'Every point needs two numbers, like [1,3].'],
    ['[[4,1]]', '"4" won\'t work. Use whole numbers from -3 to 3.'], ['[[1,-1]]', '"-1" won\'t work. Use whole numbers from 0 to 9.'], ['1 x', '"x" won\'t work. Use whole numbers from 0 to 9.']]) assert.deepEqual(box.read(text), { why }, text);
  assert.ok(box.good([[1, 3]]) && ![[], [[1]], [[1, 2, 3]], [[4, 1]], [[1, -1]], [[1, 1], [1, 1], [1, 1], [1, 1]], [1, 2], 'x', null].some(box.good));
});

test('lists can be uneven and empty, and are put in order', () => {
  const box = lists({ most: 3, all: 6, low: -9, high: 9 });
  for (const [text, value] of [['[[1,4,5],[1,3],[6]]', [[1, 4, 5], [1, 3], [6]]], ['1 4 5; 1 3; 6', [[1, 4, 5], [1, 3], [6]]], ['[[5,1],[],[2]]', [[1, 5], [], [2]]], ['5 1; ; 2', [[1, 5], [], [2]]], ['[]', []], ['', []], ['[[]]', [[]]], ['[ [ ] ]', [[]]], ['[3]', [[3]]]])
    assert.deepEqual(box.read(text), { value }, text);
  assert.deepEqual([box.show([[1, 4], [], [2]]), box.show([]), box.show([[]])], ['[[1,4],[],[2]]', '[]', '[[]]']);
  for (const [text, why] of [['1;2;3;4', 'Type up to 3 lists, like [[1,4],[2]]. This has 4.'], ['1 2 3 4; 5 6 7', 'Type up to 6 numbers in all. This has 7.'], ['[[10]]', '"10" won\'t work. Use whole numbers from -9 to 9.'], ['[[a]]', '"a" won\'t work. Use whole numbers from -9 to 9.']])
    assert.deepEqual(box.read(text), { why }, text);
  assert.ok(box.good([]) && box.good([[], [1, 1]]) && ![[[2, 1]], [[1], [1], [1], [1]], [[1, 2, 3, 4], [1, 2, 3]], [[10]], [1], 'x', null].some(box.good));
});

test('lists can also keep the order in which they are typed', () => {
  const box = lists({ least: 1, most: 3, all: 6, low: 1, high: 9, sorted: false });
  assert.deepEqual(box.read('[[5,1],[2]]'), { value: [[5, 1], [2]] });
  assert.ok(box.good([[5, 1]]) && !box.good([]) && !box.good([[0]]));
  assert.deepEqual(box.read('[]'), { why: 'Type 1 to 3 lists, like [[1,4],[2]]. This has 0.' });
});

test('a list can need just so many numbers, and words can be codes', () => {
  const place = numbers({ least: 2, most: 2, low: 0, high: 6 }), codes = wordList({ least: 0, most: 3, long: 2, short: 2, allowed: '0-9', how: 'Use two digits.', one: 'code' });
  assert.deepEqual([place.read('[3,4]'), place.read('3')], [{ value: [3, 4] }, { why: 'Type 2 numbers. This has 1.' }]);
  assert.deepEqual([codes.read('["08","55"]'), codes.read(''), codes.read('8'), codes.read('123'), codes.read('01 02 03 04')], [{ value: ['08', '55'] }, { value: [] }, { why: '"8" won\'t work. Use two digits.' }, { why: '"123" won\'t work. Use two digits.' }, { why: 'Type 0 to 3 codes. This has 4.' }]);
});

test('a tree is typed the way LeetCode writes it', () => {
  const box = tree({ least: 1, most: 4, deep: 3, low: -9, high: 9 });
  for (const text of ['[3,9,2,null,null,1]', '3 9 2 null null 1', ' [3, 9, 2, null, null, 1, null] ', '[3,9,2,NULL,null,1]']) assert.deepEqual(box.read(text), { value: [3, 9, 2, null, null, 1] }, text);
  assert.equal(box.show([1, null, 2]), '[1,null,2]');
  assert.ok(box.good([1, null, 2]) && ![[], [null], [1, null, null, 2], [1, null], [10], ['1'], [1, 2, 3, 4, 5], [1, 2, null, 3, null, 4], '1', null].some(box.good));
  for (const text of ['', '[]', 'null', '[1,x]', '[12]', '[1,2,3,4,5]', '[1,null,null,2]', '[1,2,null,3,null,4]']) assert.match(box.read(text).why || '', /\.$/, text);
});

test('a grid has one character in every cell, typed in rows or pasted', () => {
  const box = cells({ rows: [1, 3], cols: [1, 4], allowed: 'XO', what: 'X and O' });
  for (const text of ['XOX OOX', '[["X","O","X"],["O","O","X"]]', 'xox\noox', '["XOX","OOX"]', "[['X','O','X'],['O','O','X']]", '[X,O,X],[O,O,X]']) assert.deepEqual(box.read(text), { value: ['XOX', 'OOX'] }, text);
  assert.equal(box.show(['XOX', 'OOX']), 'XOX OOX');
  assert.deepEqual(cells({ rows: [1, 3], cols: [1, 3], allowed: '01', what: '0 and 1' }).read('[[0,1],[1,0]]'), { value: ['01', '10'] });
  for (const [text, why] of [['XA', '"A" won\'t work. Use only X and O.'], ['', 'Type 1 to 3 rows with a space between them. This has 0.'], ['X O X O', 'Type 1 to 3 rows with a space between them. This has 4.'], ['XO X', 'Every row has to be equally long. Row 0 has 2, and row 1 has 1.'], ['XOXOX', 'Type 1 to 4 cells in every row. These have 5.']]) assert.deepEqual(box.read(text), { why }, text);
  assert.ok(box.good(['XO', 'OX']) && ![[], ['X', 'XO'], ['A'], ['XOXOX'], [1], 'XO', null].some(box.good));
  const square = cells({ rows: [1, 3], cols: [1, 3], allowed: '01', what: '0 and 1', square: true });
  assert.deepEqual([square.read('01 10'), square.read('01'), square.good(['01'])], [{ value: ['01', '10'] }, { why: 'This has 1 row of 2. It needs as many rows as columns.' }, false]);
});

test('mixing a list keeps everything in it', () => {
  const random = rng(4), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), all = [1, 2, 3, 4, 5], firsts = new Set;
  for (let i = 0; i < 60; i++) { const list = mixed(pick, all); assert.deepEqual(list.toSorted(), all); firsts.add(list[0]); }
  assert.deepEqual([firsts.size, all], [5, [1, 2, 3, 4, 5]]);
});

test('a tree can need another number for every node', () => {
  const box = tree({ most: 4, deep: 3, low: 0, high: 9, once: true });
  assert.deepEqual(box.read('[1,2,null,3]'), { value: [1, 2, null, 3] });
  for (const [text, twice] of [['1 2 1', 1], ['0 null 0', 0]]) assert.deepEqual(box.read(text), { why: `Every node needs a number of its own, but ${twice} comes twice.` }, text);
  assert.deepEqual([box.good([1, 2, null, 3]), box.good([1, 2, null, 2])], [true, false]);
});

test('a tree with random pointers has the place of a node with every number', () => {
  const box = pointerTree({ most: 4, deep: 3, low: 0, high: 9 }), value = [[1, null], null, [4, 3], [7, 0]];
  for (const text of ['[[1,null],null,[4,3],[7,0]]', '[1,null] null [4,3] [7,0]', ' [ [1, NULL], null, [ 4 , 3 ], [7,0], null ] ']) assert.deepEqual(box.read(text), { value }, text);
  assert.deepEqual([box.show(value), box.read('[[1,0]]')], ['[[1,null],null,[4,3],[7,0]]', { value: [[1, 0]] }]);
  for (const [text, why] of [
    ['1 2 3', `"1" won't work. Every node is a pair like [4,3] or [1,null], and a missing child is null.`], ['[[1,2,3]]', `"[1,2,3]" won't work. Every node is a pair like [4,3] or [1,null], and a missing child is null.`],
    ['', 'Type 1 to 4 numbers. This tree has 0.'], ['[[12,null]]', `"12" won't work. Use whole numbers from 0 to 9, and null for a missing child.`],
    ['[[1,1]]', 'The random pointer of 1 leads to place 1, but there is no node.'], ['[[1,1],null,[2,0]]', 'The random pointer of 1 leads to place 1, but there is no node.'], ['[[1,null],null,null,[2,0]]', 'There is no number above 2. Only the children of numbers are in the list.']
  ]) assert.deepEqual(box.read(text), { why }, text);
  assert.deepEqual([box.good(value), box.good([[1, 5]]), box.good([[1]]), box.good([1]), box.good('x')], [true, false, false, false, false]);
});

test('a binary search tree has smaller numbers on the left and larger ones on the right, however far down', () => {
  const box = tree({ most: 9, deep: 4, low: 0, high: 99, sorted: true });
  assert.deepEqual(box.read('8 3 10 1 6'), { value: [8, 3, 10, 1, 6] });
  for (const [text, why] of [
    ['8 9', '9 is on the left of 8, but larger'], ['8 null 7', '7 is on the right of 8, but smaller'], ['8 3 10 1 9', '9 is on the left of 8, but larger'], ['8 3 12 null null 7', '7 is on the right of 8, but smaller']
  ]) assert.deepEqual(box.read(text), { why: `This is no binary search tree: ${why}.` }, text);
  assert.deepEqual(box.read('8 3 8'), { why: 'Every node needs a number of its own, but 8 comes twice.' });
  assert.deepEqual([box.good([8, 3, 10]), box.good([8, 10, 3])], [true, false]);
});

test('some numbers can have a point', () => {
  const box = decimal({ low: -9, high: 99 });
  for (const [text, value] of [['3.714286', 3.714286], [' -2.5 ', -2.5], ['7', 7], ['07.50', 7.5], ['-0', 0]]) assert.deepEqual(box.read(text), { value }, text);
  for (const text of ['', '3,5', '.5', '5.', '1e1', '100', '1.2345678', 'x']) assert.deepEqual(box.read(text), { why: `"${text}" won't work. Use a number from -9 to 99, with up to 6 digits after the point.` }, text);
  assert.deepEqual([box.good(3.5), box.good(99.5), box.good('3'), box.good(1 / 3), box.show(3.50)], [true, false, false, false, '3.5']);
});
