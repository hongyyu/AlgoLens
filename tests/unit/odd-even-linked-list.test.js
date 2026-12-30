/* Odd Even Linked List without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('odd-even-linked-list', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(328), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top = 9) => Array.from({ length: n }, () => whole(-top, top));
const inputs = [[2, 1, 3, 5, 6, 4, 7], [-3, 2], [4], ...Array.from({ length: 72 }, (_, i) => some(1 + i % 12, 20))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
const split = (list, first) => [...list.filter(first), ...list.filter((v, i) => !first(v, i))], right = list => split(list, (_, i) => i % 2 === 0);

test('both solutions put the odd places first and keep the order in each group', () => {
  for (const kind of ['chains', 'collect']) for (const { list } of inputs) assert.deepEqual(trace(kind, { list }).answer, { list: right(list), back: -1 }, `${kind} on [${list}]`);
});

test('going by value puts the odd numbers first', () => {
  for (const { list } of inputs) {
    const { answer, steps } = trace('value', { list }), wrong = list.findIndex((v, i) => (v % 2 !== 0) !== (i % 2 === 0));
    assert.deepEqual(answer, { list: split(list, v => v % 2 !== 0), back: -1 });
    assert.equal(steps.find(step => step.bad)?.at.findIndex(({ lane }) => site.LANE[lane] === 'equal') ?? -1, wrong, 'the first node at the wrong kind of place is pink');
  }
});

test('with the last link left in, the list goes round if its last place is odd', () => {
  for (const { list } of inputs) {
    const n = list.length, { answer, right: ok } = trace('open', { list }), round = n > 1 && n % 2 === 1;
    assert.deepEqual([answer, ok], [{ list: right(list), back: round ? (n - 1) / 2 : -1 }, !round]);
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) { return ListNode.text(new Solution().oddEvenList(ListNode.make(input, -1)[0])); }
    }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

costTests(site, { inputs: LISTS, java: { answer: 'static void answer(String line) { new Solution().oddEvenList(ListNode.make(line, -1)[0]); }', more: LIST_NODE } });
