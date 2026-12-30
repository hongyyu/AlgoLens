/* Intersection of Two Linked Lists without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('intersection-of-two-linked-lists', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(160), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top = 9) => Array.from({ length: n }, () => whole(-top, top));
const inputs = [{ list: [4, 1], other: [5, 6, 1], shared: [8, 4, 5] }, { list: [], other: [], shared: [1] }, { list: [1], other: [1], shared: [] },
  ...Array.from({ length: 240 }, (_, i) => ({ list: some(i % 7, 3), other: some((i >> 2) % 7, 3), shared: some((i >> 3) % 6, 3) }))].filter(({ list, other, shared }) => shared.length || list.length && other.length);
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions find the first shared node', () => {
  for (const kind of ['swap', 'level']) for (const input of inputs) assert.equal(trace(kind, input).answer, input.shared.length ? input.list.length : -1, `${kind} on ${JSON.stringify(input)}`);
});

test('comparing values stops at the first pair that is equal, and shows it', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('values', input), A = [...input.list, ...input.shared], B = [...input.other, ...input.shared], skip = Math.max(0, A.length - B.length);
    const pair = A.slice(skip).findIndex((v, i) => v === B[i + Math.max(0, B.length - A.length)]);
    assert.equal(answer, pair < 0 ? -1 : skip + pair, JSON.stringify(input));
    assert.equal(right, answer === (input.shared.length ? input.list.length : -1), JSON.stringify(input));
    assert.equal(steps.slice(0, -1).some(step => step.bad), !right);
  }
});

test('switching lists takes one walk through both of them, or less if they are equally long', () => {
  for (const input of inputs) {
    const { walked } = trace('swap', input), { list: { length: a }, other: { length: b }, shared: { length: c } } = input;
    assert.equal(walked, 2 * (a === b ? a : a + b + c + 1), JSON.stringify(input));               // equally long lists meet the first time round
  }
});

test('both lists run into the shared nodes, which come after all others', () => every((kind, { list, other, shared }, run, about) => {
  const { at, next } = run.steps[0], a = list.length, b = other.length, first = shared.length ? a + b : -1;
  if (a) assert.equal(next[a - 1], first, about);
  if (b) assert.equal(next[a + b - 1], first, about);
  if (shared.length) assert.ok(at.slice(0, a + b).every(({ col }) => col < at[a + b].col), about);
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";", -1);
            ListNode[] a = ListNode.make(part[0], -1), b = ListNode.make(part[1], -1), shared = ListNode.make(part[2], -1);
            ListNode first = shared.length > 0 ? shared[0] : null;
            if (a.length > 0) a[a.length - 1].next = first;
            if (b.length > 0) b[b.length - 1].next = first;
            ListNode headA = a.length > 0 ? a[0] : first, found = new Solution().getIntersectionNode(headA, b.length > 0 ? b[0] : first);
            int place = 0;
            for (ListNode node = headA; node != found; node = node.next) place++;
            return "" + (found == null ? -1 : place);
        }
    }`, cases.map(([kind, { list, other, shared }]) => [kind, `${list};${other};${shared}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

// lists of m and n nodes, of which the last ones are shared
const two = (share, value) => ({ m, n }, pick) => [m, n, 2 * Math.floor(share * Math.min(m, n))].map((length, i, [, , both]) => Array.from({ length: length - both / 2 }, () => value(pick)).join()).join(';');
costTests(site, {
  inputs: { 'usual': two(.25, pick => pick(-999, 999)), 'separate': two(0, pick => pick(-999, 999)), 'half shared': two(.5, pick => pick(-999, 999)), 'same': two(.25, () => 7) },
  sizes: [[64, 48], [256, 100], [1024, 900], [1024, 400]].map(([m, n]) => ({ m, n })),
  java: {
    answer: `static void answer(String line) {
        String[] part = line.split(";", -1);
        ListNode[] a = ListNode.make(part[0], -1), b = ListNode.make(part[1], -1), shared = ListNode.make(part[2], -1);
        a[a.length - 1].next = b[b.length - 1].next = shared.length > 0 ? shared[0] : null;
        new Solution().getIntersectionNode(a[0], b[0]);
      }`,
    more: LIST_NODE
  }
});
