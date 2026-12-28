/* A heap on the board, without a page: makeHeap in algorithms/shared/heap.js, and hashOrder in board.js. Both have to do what Java does. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { runJava, skip } from './java.js';

const { makeTape, makeHeap, hashOrder, rng } = visualizer('kth-largest-element-in-an-array', 'makeTape, makeHeap, hashOrder, rng');
const random = rng(9), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const small = (a, b) => a.v < b.v, make = (options, before = small) => { const tape = makeTape(), heap = makeHeap(tape, 0, before, options); return { tape, heap, item: (v, high = 1) => ({ v, ids: Array.from({ length: high }, () => tape.add(v, {})) }) }; };
const where = (tape, ids) => ids.map(id => `${tape.at[id].col},${tape.at[id].row}`), values = heap => heap.items.map(({ v }) => v);

test('it always gives the smallest item, and says where one ends up', () => {
  const { heap, item } = make({ most: 7 });
  assert.deepEqual([heap.size, heap.top, heap.poll(), heap.text(({ v }) => v)], [0, undefined, undefined, '[]']);
  assert.deepEqual([5, 3, 8, 1].map(v => heap.offer(item(v))), [0, 0, 2, 0]);
  assert.deepEqual([values(heap), heap.text(({ v }) => v), heap.top.v, heap.size], [[1, 3, 8, 5], '[1, 3, 8, 5]', 1, 4]);
  assert.equal(heap.take().v, 1);
  assert.deepEqual(values(heap), [5, 3, 8], 'the last one is on top until it sinks');
  assert.equal(heap.sink(), 1);
  assert.deepEqual([heap.poll().v, heap.poll().v, heap.poll().v, heap.size], [3, 5, 8, 0]);
});

test('it stands as a tree, every item in the middle above its children', () => {
  const { tape, heap, item } = make({ most: 7 });
  for (const v of [1, 2, 3, 4, 5, 6, 7]) heap.push(item(v));
  assert.deepEqual(heap.room, { cols: 4, rows: 3, pitch: 1.25 });
  assert.deepEqual(where(tape, heap.ids), ['1.5,0', '0.5,1', '2.5,1', '0,2', '1,2', '2,2', '3,2']);
  assert.deepEqual(heap.edges, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]);
});

test('it can be wider, start further to the right, and have piles', () => {
  const wide = make({ most: 3, cols: 9 }), two = make({ most: 3, col: 5 });
  for (const v of [1, 2, 3]) { wide.heap.push(wide.item(v)); two.heap.push(two.item(v, 2)); }
  assert.deepEqual([wide.heap.room.cols, where(wide.tape, wide.heap.ids)], [9, ['4,0', '3.2,1', '4.8,1']]);
  assert.deepEqual([where(two.tape, two.heap.ids), two.tape.at.map(({ level }) => level), two.heap.edges], [['5.5,0', '5.5,0', '5,1', '5,1', '6,1', '6,1'], [0, 1, 0, 1, 0, 1], [[0, 2], [0, 4]]]);
});

test('its items stand like those of a PriorityQueue after every call', { skip }, () => {
  // values and what tells equal ones apart, so the test sees which of two equal items moves
  const cases = Array.from({ length: 200 }, (_, i) => Array.from({ length: 1 + i % 24 }, () => whole(0, 9) < 7 ? whole(0, 4 + i % 9) : 'poll'));
  const got = runJava({ Heap: 'class Solution {}' }, `import java.util.*;
    public class Case {
        public static String run(String input) {
            PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
            StringBuilder out = new StringBuilder();
            int n = 0;
            for (String call : input.split(",")) {
                if (call.equals("poll")) heap.poll(); else heap.offer(new int[] { Integer.parseInt(call), n++ });
                for (int[] item : heap) out.append(item[0]).append('.').append(item[1]).append(' ');
                out.append('|');
            }
            return "\\"" + out + "\\"";
        }
    }`, cases.map(list => ['Heap', list.join()]));
  cases.forEach((list, i) => {
    const { heap, item } = make({ most: 24 });
    let n = 0;
    assert.equal(list.map(call => { if (call === 'poll') heap.poll(); else heap.offer({ ...item(call), n: n++ }); return heap.items.map(({ v, n }) => `${v}.${n} `).join(''); }).join('|') + '|', got[i], list.join());
  });
});

test('hashOrder is the order of a HashMap, whichever way its keys came in', { skip }, () => {
  const text = () => Array.from({ length: whole(1, 6) }, () => 'abcdefghijklmnopqrstuvwxyz'[whole(0, 25)]).join(''), some = make => Array.from({ length: whole(1, 30) }, make);
  const cases = [[0, 16, 32, 48, 64, 80, 96, 112, 128, 144], [0, 16, 32, 48, 64, 80, 96, 112], [21, 7], [21, 7, 5, 37, 21], ...[12, 13, 14, 25, 26].map(n => Array.from({ length: n }, (_, i) => 90 - i * 7)), ...Array.from({ length: 240 }, (_, i) => some([text, () => whole(-999, 999), () => whole(-9, 30), () => whole(-9e8, 9e8)][i % 4]))];
  const got = runJava({ Order: 'class Solution {}' }, `import java.util.*;
    public class Case {
        public static String run(String input) {
            Map<Object, Integer> put = new HashMap<>(), merge = new HashMap<>(), absent = new HashMap<>();
            for (String text : input.split(",")) {
                Object key = text.matches("-?\\\\d+") ? (Object) Integer.valueOf(text) : text;
                put.put(key, 1); merge.merge(key, 1, Integer::sum); absent.computeIfAbsent(key, k -> 1);
            }
            return "\\"" + put.keySet() + merge.keySet() + absent.keySet() + "\\"";
        }
    }`, cases.map(keys => ['Order', keys.join()]));
  const list = keys => `[${keys.join(', ')}]`;
  cases.forEach((keys, i) => assert.equal(list(hashOrder(keys, true)) + list(hashOrder(keys)) + list(hashOrder(keys)), got[i], keys.join()));
  assert.deepEqual([hashOrder([7, 21]), hashOrder([5, 21]), hashOrder([5, 21], true)], [[21, 7], [21, 5], [5, 21]], 'small numbers are in order, but larger ones need not be');
});
