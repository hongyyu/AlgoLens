/* Remove Element without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('remove-element', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(27), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ list: [3], val: 3 }, { list: [3], val: 1 }, { list: [2, 2], val: 2 }, { list: [3, 2, 2, 3], val: 3 }, { list: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 },
  ...Array.from({ length: 200 }, (_, i) => ({ list: Array.from({ length: 1 + i % 16 }, () => whole(0, 1 + i % 5)), val: whole(0, 4) }))];
const sorted = list => [...list].sort((a, b) => a - b), kept = ({ list, val }) => list.filter(v => v !== val);
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions keep what is not val, and keep and copy also keeps the order', () => {
  for (const input of inputs) {
    assert.deepEqual(trace('copy', input).answer, kept(input));
    assert.deepEqual(sorted(trace('swap', input).answer), sorted(kept(input)));
  }
});

test('the mistake is called wrong exactly when val is left, and shows where', () => {
  const { answer, right, steps } = trace('skip', { list: [3, 2, 2, 3], val: 3 });
  assert.deepEqual([answer, right], [[3, 2, 2], false]);
  assert.match(steps.find(step => step.bad).say, /never checks/);
  for (const input of inputs) {
    const { answer, right, steps } = trace('skip', input);
    assert.equal(right, !answer.includes(input.val));
    assert.equal(steps.some(step => step.bad), !right, JSON.stringify(input));
  }
});

test('the blocks in the first k places at the end are the answer', () => every((kind, input, run, about) => {
  const last = run.steps.at(-1), front = last.at.map((place, id) => ({ ...place, v: run.blocks[id].marks[0] })).filter(place => !place.gone).sort((a, b) => a.col - b.col);
  assert.equal(front.length, input.list.length, about);
  assert.deepEqual(front.slice(0, last.k).map(place => place.v), run.answer, about);
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, writes }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.writes, quiet.steps.length], [answer, writes, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";");
            int[] nums = Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray();
            int k = new Solution().removeElement(nums, Integer.parseInt(part[1]));
            return Arrays.toString(Arrays.copyOf(nums, k));
        }
    }`, cases.map(([kind, { list, val }]) => [kind, `${list};${val}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

costTests(site, {
  inputs: Object.fromEntries(Object.entries({ some: 5, none: 0, all: 1 }).map(([name, high]) => [name, ({ n }, pick) => Array.from({ length: n }, () => name === 'all' ? 1 : name === 'none' ? 0 : pick(1, high)).join()])),
  java: { answer: `${READ_LIST} static void answer(String line) { new Solution().removeElement(list(line), 1); }` }
});
