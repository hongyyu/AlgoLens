/* A hash map on the board, without a page: makeMap in algorithms/shared/board.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { randomJava, runJava, skip } from './java.js';

const { makeTape, makeMap, rng } = visualizer('remove-element', 'makeTape, makeMap, rng');
const where = ({ at }, ids) => ids.map(id => at[id].gone ? 'gone' : `${at[id].col},${at[id].row}`);

test('every key has its value in front of it, and keys that come later stand further to the right', () => {
  const tape = makeTape(), source = tape.add(7, { sheet: 1, col: 3 }), map = makeMap(tape, 0);
  map.put(7, 'a', source); map.put(2, 'b');
  assert.deepEqual(where(tape, map.ids(7)), ['1,0', '1,1']);
  assert.deepEqual(where(tape, map.ids(2)), ['2,0', '2,1']);
  assert.deepEqual([map.has(7), map.get(7), map.has(3), map.get(3), map.ids(3), map.size, map.text(), map.keys()], [true, 'a', false, undefined, [], 2, '{7=a, 2=b}', [7, 2]]);
  assert.deepEqual([tape.at[source].sheet, tape.at[source].col], [1, 3], 'the block it comes from stays');
});

test('a key that is there already only gets another value', () => {
  const tape = makeTape(), map = makeMap(tape, 0), ids = map.put('x', 1);
  assert.deepEqual(map.put('x', 2), ids);
  assert.deepEqual([map.size, map.get('x'), tape.at[ids[1]].text, tape.blocks.length], [1, 2, 2, 2]);
});

test('when a key leaves, those behind it move up', () => {
  const tape = makeTape(), map = makeMap(tape, 0, { row: 1, col: 2 });
  for (const key of ['a', 'b', 'c']) map.put(key, 0);
  const gone = map.remove('a');
  assert.deepEqual([where(tape, gone), where(tape, map.ids('b')), where(tape, map.ids('c')), map.text(), map.all], [['gone', 'gone'], ['2,1', '2,2'], ['3,1', '3,2'], '{b=0, c=0}', [...map.ids('b'), ...map.ids('c')]]);
  map.put('a', 5);
  assert.deepEqual(where(tape, map.ids('a')), ['4,1', '4,2'], 'and it can come back, at the end');
});

test('without values it is a set', () => {
  const tape = makeTape(), set = makeMap(tape, 0, { col: 0 });
  set.put(4); set.put(4); set.put(1);
  assert.deepEqual([set.size, set.ids(4).length, set.text(), where(tape, set.all)], [2, 1, '[4, 1]', ['0,0', '1,0']]);
});

test('the Random of the Java tests picks the same numbers as the page', { skip }, () => {
  const random = rng(380), sizes = Array.from({ length: 200 }, (_, i) => 1 + i * 7 % 40);
  const [got] = runJava({ a: 'import java.util.*; class Solution { static int[] run(int[] sizes) { Random random = new Random(); return Arrays.stream(sizes).map(random::nextInt).toArray(); } }' },
    `${randomJava(380)} public class Case { public static String run(String input) { return java.util.Arrays.toString(Solution.run(java.util.Arrays.stream(input.split(",")).mapToInt(Integer::parseInt).toArray())); } }`, [['a', sizes.join()]]);
  assert.deepEqual(got, sizes.map(n => Math.floor(random() * n)));
});
