/* Merge k Sorted Lists without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('merge-k-sorted-lists', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(23), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1, 4, 5], [1, 3, 4], [2, 6]], [], [[]], [[1, 4, 5], [1, 3, 4], [], [2, 6]], [[], [], []], [[7]], [[], [1]], [[1], []], [[1, 2, 3, 4, 5, 6, 7, 8, 9], [1], [2], [3], [4], [5]], [[5], [4], [3], [2], [1], [0]],
  ...Array.from({ length: 200 }, (_, i) => { const rows = Array.from({ length: 1 + i % 6 }, () => []); for (let k = whole(0, 14); k > 0; k--) rows[whole(0, rows.length - 1)].push(whole(-5, 3 + i % 20)); return rows.map(row => row.sort((a, b) => a - b)); })].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input.list)}`); };
const sorted = ({ list }) => list.flat().sort((a, b) => a - b);

test('both solutions put all nodes in order', () => {
  for (const kind of ['heap', 'pairs']) for (const input of inputs) {
    const { answer, right, steps, looks } = trace(kind, input), about = `${kind} on ${JSON.stringify(input.list)}`, n = input.list.flat().length, rounds = Math.ceil(Math.log2(Math.max(input.list.length, 1)));
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [sorted(input), true, false], about);
    assert.ok(looks <= n * rounds * (kind === 'heap' ? 3 : 1), `${looks} comparisons, ${about}`);
  }
});

test('without the next nodes only the heads are left, and what the last of them still points to', () => {
  let wrong = 0;
  for (const input of inputs) {
    const { answer, right, steps } = trace('heads', input), rows = input.list.filter(row => row.length), top = Math.max(...rows.map(([v]) => v)), about = JSON.stringify(input.list);
    const heads = rows.map(([v]) => v).sort((a, b) => a - b), rest = answer.slice(heads.length);
    assert.deepEqual(answer.slice(0, heads.length), heads, about);
    assert.ok(!rows.length || rows.some(row => row[0] === top && row.slice(1).join() === rest.join()), about);
    assert.deepEqual([right, !!steps.at(-1).bad], [answer.join() === sorted(input).join(), !right], about);
    if (!right) { wrong++; assert.ok(steps.slice(0, -1).some(step => step.bad), about); }
  }
  assert.ok(wrong > 100);
});

test('an empty list ends in an error if nobody looks', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('empty', input), gap = input.list.some(row => !row.length), about = JSON.stringify(input.list);
    assert.deepEqual([answer, right, steps.filter(step => step.bad).length], gap ? ['error', false, 2] : [sorted(input), true, 0], about);
  }
});

test('the arrows are the real next pointers, and lead through the whole result in the end', () => every((kind, input, run, about) => {
  const last = run.steps.at(-1), value = id => run.blocks[id].marks[0];
  if (run.answer === 'error' || !run.answer.length) return;
  const sheet = kind === 'pairs' ? 0 : 1, [head] = last.at.flatMap((place, id) => place.sheet === sheet && !place.row && place.col === (sheet ? 0 : 1) ? id : []), seen = [];
  for (let id = head; id >= 0; id = last.next[id]) seen.push(value(id));
  assert.deepEqual(seen, run.answer, about);
  last.at.forEach(({ lane }, id) => assert.equal(LANE[lane], run.right ? 'less' : seen.length && follow(last, head).includes(id) ? 'in' : 'equal', `node ${id}, ${about}`));
}));
const follow = ({ next }, id) => { const all = []; for (; id >= 0; id = next[id]) all.push(id); return all; };

test('the heap has the first node that is left of every list, with the smallest on top', () => {
  for (const input of inputs) {
    const run = trace('heap', input), about = JSON.stringify(input.list), from = run.board.sheets[0].print.find(([, text]) => text === 'heap')[0];
    for (const step of run.steps.slice(1).filter(step => step.lines[0] !== 'poll')) {
      const heap = step.at.flatMap((place, id) => place.sheet === 0 && place.col >= from ? [[place.row, run.blocks[id].marks[0]]] : []).sort((a, b) => a[0] - b[0]).map(([, v]) => v), left = sorted(input).slice(step.done);
      assert.equal(heap.length, step.size, about);
      if (left.length) assert.equal(heap[0], left[0], `step ${step.i}, ${about}`);
    }
    assert.deepEqual(standing(run, run.steps.at(-1), 1), sorted(input), about);
  }
});

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, looks }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.looks, quiet.steps.length], [answer, right, looks, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) {
            String[] part = input.equals("none") ? new String[0] : input.split(";", -1);
            ListNode[] lists = new ListNode[part.length];
            for (int i = 0; i < part.length; i++) if (!part[i].isEmpty()) lists[i] = ListNode.make(part[i], -1)[0];
            try { return ListNode.text(new Solution().mergeKLists(lists)); } catch (NullPointerException error) { return "\\"error\\""; }
        }
    }`, cases.map(([kind, { list }]) => [kind, list.length ? list.map(row => row.join()).join(';') : 'none']));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i].list ?? got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input.list)}`));
});
