/* Reverse Linked List II without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS } from './costs.js';
import { LIST_NODE, runJava, skip } from './java.js';

const site = visualizer('reverse-linked-list-ii', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(92), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, top = 9) => Array.from({ length: n }, () => whole(-top, top));
const inputs = Array.from({ length: 9 }, (_, i) => i + 1).flatMap(n => Array.from({ length: n }, (_, i) => i + 1).flatMap(left => Array.from({ length: n - left + 1 }, (_, i) => ({ list: some(n, 99), left, right: left + i }))));      // every part of lists with up to 9 nodes
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
const reversed = ({ list, left, right }) => [...list.slice(0, left - 1), ...list.slice(left - 1, right).reverse(), ...list.slice(right)];

test('both solutions reverse every part, and nothing else', () => {
  for (const kind of ['front', 'turn']) for (const input of inputs) assert.deepEqual(trace(kind, input).answer, reversed(input), `${kind} on ${JSON.stringify(input)}`);
});

test('with the front not joined, all of the part but its first node is lost', () => {
  for (const input of inputs) {
    const { list, left, right } = input, { answer, correct, steps } = trace('open', input);
    assert.deepEqual(answer, [...list.slice(0, left), ...list.slice(right)], JSON.stringify(input));
    assert.equal(correct, left === right);
    assert.equal(steps.some(step => step.bad), !correct);
    assert.equal(steps.at(-1).at.filter(({ lane }) => site.LANE[lane] === 'equal').length, right - left, 'the lost nodes are pink');
  }
});

test('moving a node to the front takes three links, and turning the part one for every node and two to join it', () => {
  for (const input of inputs) assert.deepEqual([trace('front', input).written, trace('turn', input).written], [(input.right - input.left) * 3, input.right - input.left + 3]);
});

test('the dummy node and its link are not there before the code makes them', () => every((kind, input, { steps }, about) => {
  assert.deepEqual([steps[0].at[0].gone, steps[0].next[0]], [true, -1], about);
  assert.deepEqual([steps[1].at[0].gone, steps[1].next[0]], [false, 1], about);
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${LIST_NODE}
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";");
            String text = ListNode.text(new Solution().reverseBetween(ListNode.make(part[0], -1)[0], Integer.parseInt(part[1]), Integer.parseInt(part[2])));
            if (!text.endsWith("\\"back\\":-1}")) throw new IllegalStateException("the list goes round: " + text);
            return text.substring(8, text.indexOf(",\\"back"));
        }
    }`, cases.map(([kind, { list, left, right }]) => [kind, `${list};${left};${right}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const part = ends => (size, pick) => `${LISTS.sorted(size)};${ends(size.n, pick).join(';')}`;
costTests(site, {
  inputs: { usual: part((n, pick) => { const left = pick(1, n); return [left, pick(left, n)]; }), whole: part(n => [1, n]), 'first half': part(n => [1, n / 2]), 'last node': part(n => [n, n]) }, times: 40,
  java: { answer: `static void answer(String line) { String[] part = line.split(";"); new Solution().reverseBetween(ListNode.make(part[0], -1)[0], Integer.parseInt(part[1]), Integer.parseInt(part[2])); }`, more: LIST_NODE }
});
