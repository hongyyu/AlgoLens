/* Middle of the Linked List without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('middle-of-the-linked-list', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(876), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top = 9) => Array.from({ length: n }, () => whole(-top, top));
const inputs = Array.from({ length: 56 }, (_, i) => ({ list: some(1 + i % 14, [9, 999][i % 2]) }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions find the middle, and the second of two', () => {
  for (const kind of ['fast', 'count']) for (const { list } of inputs) assert.equal(trace(kind, { list }).answer, Math.floor(list.length / 2), `${kind} on [${list}]`);
});

test('stopping too early gives the first of two middle nodes, and shows where', () => {
  for (const { list } of inputs) {
    const n = list.length, { answer, right, steps } = trace('early', { list });
    assert.deepEqual([answer, right], [Math.floor((n - 1) / 2), n % 2 === 1]);
    assert.equal(steps.findIndex(step => step.bad), right ? -1 : steps.length - 2);
  }
});

test('fast is always twice as far as slow', () => {
  for (const { list } of inputs) for (const step of trace('fast', { list }).steps.slice(1, -1)) {
    const place = name => { const tag = step.tags.find(tag => tag.name === name); return tag.id ?? list.length; };
    assert.ok([place('slow') * 2, list.length].includes(place('fast')), `[${list}], step ${step.i}`);
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) {
            ListNode[] nodes = ListNode.make(input, -1);
            return "" + java.util.Arrays.asList(nodes).indexOf(new Solution().middleNode(nodes[0]));
        }
    }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

costTests(site, { inputs: LISTS, java: { answer: 'static void answer(String line) { new Solution().middleNode(ListNode.make(line, -1)[0]); }', more: LIST_NODE } });
