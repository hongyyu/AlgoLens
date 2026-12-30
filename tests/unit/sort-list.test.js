/* Sort List without its page: the five algorithms, the Java shown beside them, and where the blocks stand. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsThePlayer } from './contract.js';
import { costTests, growsLike, LISTS, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('sort-list', 'trace, listing, KINDS, COSTS, layout, rng, LANE, IN, DROP'), { trace, listing, KINDS, COSTS, layout, rng, LANE, IN, DROP } = site;
const kinds = Object.keys(KINDS), ascending = (a, b) => a - b;
const upTo = n => Array.from({ length: n }, (_, i) => i + 1);

// a few lists that are easy to get wrong, then one of every length the page allows with many different numbers, and one with many repeats
const random = rng(148), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const lists = [[1, 2], [2, 1], [5, 5], [3, 1, 2], [0, -1, 0, -1], upTo(32), upTo(32).reverse(), Array(32).fill(7), [1e5, -1e5, 0],
  ...upTo(31).flatMap(n => [Array.from({ length: n + 1 }, () => whole(-99, 99)), Array.from({ length: n + 1 }, () => whole(1, 4))])];
const every = check => { for (const kind of kinds) for (const values of lists) check(kind, values, trace(kind, values, 27)); };

test('every version sorts every list', () => {
  every((kind, values, { order }) => assert.deepEqual(order.map(id => values[id]), values.toSorted(ascending), `${kind} on [${values}]`));
});

test('merge sort keeps equal numbers in the order they came in', () => {
  every((kind, values, { order }) => {
    if (kind !== 'merge' && kind !== 'bottom') return;
    assert.deepEqual(order, values.map((_, id) => id).sort((a, b) => values[a] - values[b] || a - b), `${kind} on [${values}]`);
  });
});

test('the work and the depth are the ones each version is known for', () => {
  const n = 32, sorted = upTo(n), same = Array(n).fill(5), slowest = n * (n + 1) / 2;
  const cost = (kind, values) => { const { work, deep } = trace(kind, values, 1); return { work, deep }; };
  assert.deepEqual(cost('first', sorted), { work: slowest, deep: n });        // the first node is the worst pivot for a sorted list
  assert.deepEqual(cost('twoway', same), { work: slowest, deep: n });         // with only repeats, a two-way split sets one node aside at a time
  assert.deepEqual(cost('quick', same), { work: n, deep: 1 });                // and a three-way split is done at once
  assert.deepEqual(cost('merge', sorted), { work: n * 6, deep: 6 });          // 32 halves five times, and then every single node is a call too
  assert.equal(cost('bottom', sorted).work, n * 5);                           // the same five merges of everything, with no calls below them
});

test('the work is the filled area: every call counts each of its nodes once', () => {
  every((kind, values, { calls, steps, work }) => {
    assert.equal(work, calls.filter(call => call.level !== null).reduce((sum, call) => sum + call.n, 0), `${kind} on [${values}]`);
    assert.equal(steps.at(-1).work, work);
    assert.ok(steps.every((step, i) => !i || step.work >= steps[i - 1].work), 'the count went down');
  });
});

test('counting without recording gives the same numbers, which is how the closed tabs get theirs', () => {
  every((kind, values, { work, deep, count }) => {
    const quiet = trace(kind, values, 27, false);
    assert.deepEqual([quiet.work, quiet.deep, quiet.count, quiet.steps.length], [work, deep, count, 0]);
  });
});

test('the seed decides the random pivots, so the same run comes back', () => {
  const picks = (kind, seed) => trace(kind, upTo(32), seed).picks;
  for (const kind of ['quick', 'twoway']) {
    assert.deepEqual(picks(kind, 1), picks(kind, 1));
    assert.notDeepEqual(picks(kind, 1), picks(kind, 2));
  }
  assert.deepEqual(picks('first', 1), []);
});

test('at every step the pointers make a real list, with no loop in it', () => {
  every((kind, values, { steps, order }) => {
    const follow = (next, id) => { const seen = []; for (; id >= 0 && seen.length <= values.length; id = next[id]) seen.push(id); return seen; };
    for (const { next } of steps) for (const id of order) assert.ok(follow(next, id).length <= values.length, `${kind} on [${values}] goes round in a circle`);
    assert.deepEqual(follow(steps.at(-1).next, order[0]), order, 'the last step does not show the sorted list');
  });
});

test('a call runs inside the call that made it', () => {
  every((kind, values, { calls }) => calls.forEach(({ start, end, parent }) => {
    if (parent) assert.ok(start > parent.start && end <= parent.end, `${kind} on [${values}]`);
  }));
});

test('the player can show every step', () => every((kind, values, run) => fitsThePlayer(run, listing(kind), LANE)));

test('tracing leaves the list it was given alone', () => {
  const values = [3, 1, 2];
  for (const kind of kinds) trace(kind, values, 1);
  assert.deepEqual(values, [3, 1, 2]);
});

test('the Java on the page sorts too', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')]));
  const cases = kinds.flatMap(kind => [[], [1], ...lists].map(values => [kind, values]));      // LeetCode also tries an empty list and a single node
  const answers = runJava(programs, `
    class ListNode { int val; ListNode next; ListNode(int val) { this.val = val; } }
    public class Case {
        public static String run(String input) {
            ListNode dummy = new ListNode(0), tail = dummy;
            for (String val : input.split(",")) if (!val.isEmpty()) tail = tail.next = new ListNode(Integer.parseInt(val));
            java.util.List<Integer> out = new java.util.ArrayList<>();
            for (ListNode node = new Solution().sortList(dummy.next); node != null; node = node.next) out.add(node.val);
            return out.toString();
        }
    }`, cases);
  cases.forEach(([kind, values], i) => assert.deepEqual(answers[i], values.toSorted(ascending), `${kind} on [${values}]`));
});

/* ---- layout.js ---- */

test('every block stands on one sheet, at its height, in a place of its own', () => {
  every((kind, values, run) => {
    const sheets = layout.sheets(run);
    for (const step of run.steps) {
      const places = values.map((_, id) => layout.place(run, step, id));
      assert.equal(new Set(places.map(({ x, z }) => `${x} ${z}`)).size, values.length, `${kind} on [${values}] puts two blocks in one place`);
      for (const { x, y, z } of places) {
        const under = sheets.filter(sheet => x > sheet.x && x < sheet.x + sheet.w && z > sheet.z && z < sheet.z + sheet.d);
        assert.deepEqual(under.map(sheet => sheet.y), [y], `${kind} on [${values}]`);
      }
    }
  });
});

test('a recursive call is one step lower than the call that made it, and bottom-up merge sort stays level', () => {
  every((kind, values, run) => {
    const height = new Map(layout.sheets(run).map(sheet => [sheet.id, sheet.y]));
    for (const { id, parent } of run.calls) {
      if (kind === 'bottom') assert.ok(!height.get(id));
      else if (parent) assert.ok(Math.abs(height.get(parent.id) - height.get(id) - DROP) < 1e-9, `${kind} on [${values}]`);
    }
  });
});

test('a split puts every block in the tray of its colour', () => {
  for (const kind of ['quick', 'first', 'twoway']) for (const values of lists) {
    const run = trace(kind, values, 27), sheets = new Map(layout.sheets(run).map(sheet => [sheet.id, sheet]));
    const over = run.steps.filter(step => step.lines[0] === 'c1');       // where a split has just ended
    assert.ok(over.length);
    for (const step of over) {
      const sheet = sheets.get(step.call), on = values.map((_, id) => layout.place(run, step, id)).filter(({ z }) => z > sheet.z && z < sheet.z + sheet.d);
      const inside = on.filter(({ x, z, lane }) => sheet.zones.some(([tray, x0, x1, z0, z1]) => tray === lane && x > sheet.x + x0 && x < sheet.x + x1 && z > sheet.z + z0 && z < sheet.z + z1));
      assert.equal(inside.length, run.calls[step.call].n, `${kind} on [${values}]`);
    }
  }
});

test('a larger number is a taller block', () => {
  const heights = values => layout.blocks({ values }).map(block => block.h);
  const [low, middle, high, again] = heights([-5, 3, 40, 3]);
  assert.ok(low < middle && middle < high && middle === again);
  assert.equal(new Set(heights([4, 4, 4])).size, 1);
  assert.ok(heights([4, 4]).every(h => h > low && h < high), 'when all are the same they are neither low nor high');
  assert.deepEqual(layout.blocks({ values: [8, 2] }).map(block => block.marks), [[8], [2]]);
});

test('at every step the camera has something to follow', () => {
  every((kind, values, run) => {
    const sheets = new Set(layout.sheets(run).map(sheet => sheet.id));
    run.steps.forEach((step, i) => {
      const { blocks, sheets: seen } = layout.focus(run, i);
      assert.ok((blocks || seen).length, `${kind} on [${values}], step ${i}`);
      assert.ok(blocks ? blocks.every(id => id in values) : seen.every(id => sheets.has(id)));
    });
  });
});

test('blocks start plain and end where the sorted list is', () => {
  every((kind, values, run) => {
    assert.ok(run.steps[0].at.every(([, , , , lane]) => lane === IN));
    const last = run.steps.at(-1), x = run.order.map(id => layout.place(run, last, id).x);
    assert.deepEqual(x, x.toSorted(ascending), `${kind} on [${values}]`);
  });
});

/* ---- what each version costs ---- */

const slow = { quick: 'sorted', first: 'sorted', twoway: 'same' };
costTests(site, {
  inputs: LISTS, slow,
  java: {
    answer: `${READ_LIST}
      static void answer(String line) {
        ListNode dummy = new ListNode(0), tail = dummy;
        for (int val : list(line)) tail = tail.next = new ListNode(val);
        new Solution().sortList(dummy.next);
      }`,
    more: 'class ListNode { int val; ListNode next; ListNode(int val) { this.val = val; } }'
  }
});

test('the call stack gets as deep as the page says', () => {
  const deep = (kind, name, times) => size => Array.from({ length: times }, (_, i) => trace(kind, LISTS[name](size, whole).split(',').map(Number), i + 1, false).deep).reduce((sum, n) => sum + n, 0) / times;
  for (const kind of kinds) {
    const { average, worst } = COSTS[kind].space;
    growsLike(average ?? worst, deep(kind, 'random', 20), `the stack of ${kind}`);
    if (average && kind !== 'quick') growsLike(worst, deep(kind, slow[kind], 1), `the stack of ${kind} at worst`);       // no list is bad for quick
  }
});
