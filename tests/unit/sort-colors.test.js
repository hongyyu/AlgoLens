/* Sort Colors without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('sort-colors', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(75), sorted = list => [...list].sort((a, b) => a - b);
const inputs = [[0], [2], [2, 0], [1, 2, 0], [2, 2, 2], [2, 0, 2, 1, 1, 0, 2, 0], ...Array.from({ length: 250 }, (_, i) => Array.from({ length: 1 + i % 16 }, () => Math.floor(random() * 3)))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions sort every list', () => {
  for (const kind of ['flag', 'count']) for (const input of inputs) assert.deepEqual(trace(kind, input).answer, sorted(input.list), `${kind} on ${input.list}`);
});

test('one pass looks at every number once, and counting goes through them twice', () => {
  for (const input of inputs) assert.deepEqual([trace('flag', input).looks, trace('count', input).looks], [input.list.length, input.list.length * 2]);
});

test('the mistake is called wrong exactly when the list is not sorted, and shows where', () => {
  const { answer, right, steps } = trace('skip', { list: [1, 2, 0] });
  assert.deepEqual([answer, right], [[1, 0, 2], false]);
  assert.match(steps.find(step => step.bad).say, /skips/);
  for (const input of inputs) {
    const { answer, right, steps } = trace('skip', input);
    assert.equal(right, `${answer}` === `${sorted(input.list)}`);
    if (!right) assert.ok(steps.slice(0, -1).some(step => step.bad), JSON.stringify(input));
  }
});

test('the blocks at the end stand in the order of the answer, in the color of their number', () => every((kind, input, run, about) => {
  const row = run.steps.at(-1).at.map((place, id) => ({ ...place, v: run.blocks[id].marks[0] })).filter(place => !place.gone && place.sheet === 0).sort((a, b) => a.col - b.col);
  assert.deepEqual(row.map(place => place.v), run.answer, about);
  for (const { v, lane } of row) assert.equal(site.LANE[lane], ['equal', 'done', 'less'][v], about);
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            int[] nums = Arrays.stream(input.split(",")).mapToInt(Integer::parseInt).toArray();
            new Solution().sortColors(nums);
            return Arrays.toString(nums);
        }
    }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const colors = color => ({ n }, pick) => Array.from({ length: n }, (_, i) => color(i / n, pick)).join();
costTests(site, {
  inputs: { random: colors((_, pick) => pick(0, 2)), sorted: colors(at => Math.floor(at * 3)), reversed: colors(at => 2 - Math.floor(at * 3)), red: colors(() => 0), white: colors(() => 1), blue: colors(() => 2) },
  java: { answer: `${READ_LIST} static void answer(String line) { new Solution().sortColors(list(line)); }` }
});
