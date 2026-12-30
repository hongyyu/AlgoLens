/* Reverse Linked List without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('reverse-linked-list', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(206), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[1], [1, 2], [7, 7, 7], ...Array.from({ length: 60 }, (_, i) => Array.from({ length: 1 + i % 12 }, () => whole(-9, [9, 999][i % 2])))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions reverse every list', () => {
  for (const kind of ['loop', 'calls']) for (const { list } of inputs) assert.deepEqual(trace(kind, { list }).answer, { list: list.toReversed(), back: -1 }, `${kind} on [${list}]`);
});

test('without next only the first node is left, and the rest is pink', () => {
  for (const { list } of inputs) {
    const { answer, right, steps } = trace('lost', { list });
    assert.deepEqual([answer, right], [{ list: list.slice(0, 1), back: -1 }, list.length === 1]);
    assert.equal(steps.at(-1).at.filter(({ lane }) => site.LANE[lane] === 'equal').length, list.length - 1);
  }
});

test('an old link that is left in makes the first two nodes point at each other', () => {
  for (const { list } of inputs) {
    const n = list.length, { answer, right, steps } = trace('left', { list });
    assert.deepEqual([answer, right], [{ list: list.toReversed(), back: n > 1 ? n - 2 : -1 }, n === 1]);
    if (n > 1) assert.deepEqual(steps.at(-1).next.slice(0, 2), [1, 0]);
  }
});

test('the loop needs one call, and the recursion one for every node', () => {
  for (const { list } of inputs) {
    assert.deepEqual([trace('loop', { list }).deep, trace('calls', { list }).deep], [1, list.length]);
    for (const kind of ['loop', 'calls']) assert.equal(trace(kind, { list }).turned, list.length);
  }
});

test('the links of the scene are the list at the end, from left to right', () => every((kind, { list }, { steps, answer }, about) => {
  const { at, next } = steps.at(-1), order = at.map((_, id) => id).sort((a, b) => at[a].col - at[b].col).slice(0, answer.list.length);
  assert.deepEqual(order.map(id => list[id]), answer.list, about);
  order.forEach((id, i) => assert.equal(next[id], order[i + 1] ?? (answer.back < 0 ? -1 : order[answer.back]), about));
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the lists the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) { return ListNode.text(new Solution().reverseList(ListNode.make(input, -1)[0])); }
    }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

costTests(site, { inputs: LISTS, java: { answer: 'static void answer(String line) { new Solution().reverseList(ListNode.make(line, -1)[0]); }', more: LIST_NODE } });
