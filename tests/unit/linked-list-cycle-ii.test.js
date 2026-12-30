/* Linked List Cycle II without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('linked-list-cycle-ii', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(142), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top = 9) => Array.from({ length: n }, () => whole(-top, top));
const inputs = Array.from({ length: 12 }, (_, i) => i + 1).flatMap(n => Array.from({ length: n + 1 }, (_, i) => ({ list: some(n), pos: i - 1 })));       // every length, with every cycle it can have
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions find where every cycle begins', () => {
  for (const kind of ['fast', 'set']) for (const input of inputs) assert.equal(trace(kind, input).answer, input.pos, `${kind} on ${JSON.stringify(input)}`);
});

test('where slow and fast meet is only right by luck', () => {
  assert.deepEqual([trace('early', { list: [1, 2, 3, 4], pos: 1 }).answer, trace('early', { list: [1, 2, 3, 4], pos: 0 }).answer], [3, 0]);
  for (const { list, pos } of inputs) {
    const { answer, right, steps } = trace('early', { list, pos }), round = list.length - pos;
    const meet = pos < 0 ? -1 : Math.max(1, Math.ceil(pos / round)) * round;               // the first number of rounds that is whole laps and gets slow into the ring
    assert.deepEqual([answer, right], [pos < 0 ? -1 : pos + (meet - pos) % round, pos < 0 || (meet - pos) % round === 0], JSON.stringify({ list, pos }));
    assert.equal(steps.at(-1).bad, !right);
  }
});

test('what the words say about laps is true', () => {
  for (const { list, pos } of inputs.filter(({ pos }) => pos >= 0)) {
    const { say } = trace('fast', { list, pos }).steps.find(({ lines }) => lines[0] === 'meet'), text = say.replace(/<[^>]+>/g, '');
    const [, links, laps] = text.match(/^fast took (\d+) links? more than slow\. They met, so that is (one|\d+) whole laps? of the cycle\.$/);
    assert.equal(Number(links), (laps === 'one' ? 1 : Number(laps)) * (list.length - pos), text);
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";");
            ListNode[] nodes = ListNode.make(part[0], Integer.parseInt(part[1]));
            return "" + java.util.Arrays.asList(nodes).indexOf(new Solution().detectCycle(nodes[0]));
        }
    }`, cases.map(([kind, { list, pos }]) => [kind, `${list};${pos}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const round = pos => (size, pick) => `${LISTS.sorted(size)};${pos(size.n, pick)}`;
costTests(site, {
  inputs: { usual: round((n, pick) => pick(-1, n - 1)), round: round(() => 0), endless: round(n => n - 1), 'half round': round(n => n / 2), open: round(() => -1) }, times: 40,
  java: { answer: `static void answer(String line) { String[] part = line.split(";"); new Solution().detectCycle(ListNode.make(part[0], Integer.parseInt(part[1]))[0]); }`, more: LIST_NODE }
});
