/* Linked List Cycle without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('linked-list-cycle', 'trace, listing, KINDS, COSTS, layout, rng, LANE, ring'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(141), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top = 9) => Array.from({ length: n }, () => whole(-top, top));
const inputs = Array.from({ length: 12 }, (_, i) => i + 1).flatMap(n => Array.from({ length: n + 1 }, (_, i) => ({ list: some(n), pos: i - 1 })));       // every length, with every cycle it can have
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions tell every list that goes round from one that ends', () => {
  for (const kind of ['fast', 'set']) for (const input of inputs) assert.equal(trace(kind, input).answer, input.pos >= 0, `${kind} on ${JSON.stringify(input)}`);
});

test('comparing too early is always called a flaw, and wrong if the list ends', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('early', input), moves = input.list.length > 1 || input.pos === 0;
    assert.deepEqual([answer, right], [moves, moves === input.pos >= 0]);
    assert.equal(steps.some(step => step.bad), moves);
  }
});

test('in the ring, fast gains one node every round, as the words say', () => {
  for (const input of inputs.filter(({ pos }) => pos >= 0)) {
    const behind = trace('fast', input).steps.flatMap(({ say }) => Number(say.match(/fast is (\d+) node/)?.[1] ?? [])).filter(Boolean);
    behind.forEach((nodes, i) => { if (i) assert.equal(nodes, behind[i - 1] - 1, JSON.stringify(input)); });
    if (behind.length) assert.equal(behind.at(-1), 1, JSON.stringify(input));
  }
});

test('the set gets every node once, and the pointers need no more memory for a longer list', () => every((kind, { list }, { kept }, about) => assert.equal(kept, kind === 'set' ? list.length : 2, about)));

test('a ring is round, and its nodes stand clear of each other', () => {
  for (const { list, pos } of inputs.filter(({ pos }) => pos >= 0)) {
    const { seat, cols, rows } = site.ring(list.length, pos), seats = list.map((_, i) => seat(i)), round = seats.slice(pos);
    const middle = { col: (cols - 1 + pos) / 2, row: (rows - 1) / 2 }, far = round.map(({ col, row }) => Math.hypot(col - middle.col, row - middle.row));
    assert.ok(Math.max(...far) - Math.min(...far) < 1e-9);
    seats.forEach((a, i) => { for (const b of seats.slice(i + 1)) assert.ok(Math.hypot(a.col - b.col, a.row - b.row) > .99); });
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";");
            return "" + new Solution().hasCycle(ListNode.make(part[0], Integer.parseInt(part[1]))[0]);
        }
    }`, cases.map(([kind, { list, pos }]) => [kind, `${list};${pos}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const round = pos => (size, pick) => `${LISTS.sorted(size)};${pos(size.n, pick)}`;
costTests(site, {
  inputs: { usual: round((n, pick) => pick(-1, n - 1)), round: round(() => 0), endless: round(n => n - 1), 'half round': round(n => n / 2), open: round(() => -1) }, times: 40,
  java: { answer: `static void answer(String line) { String[] part = line.split(";"); new Solution().hasCycle(ListNode.make(part[0], Integer.parseInt(part[1]))[0]); }`, more: LIST_NODE }
});
