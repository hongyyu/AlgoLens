/* Largest Number without its page: the solution, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('largest-number', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(179), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[0], [0, 0], [10, 2], [3, 30, 34, 5, 9], [12, 121], [9999, 9, 99, 999], [0, 1, 0],
  ...Array.from({ length: 200 }, (_, i) => Array.from({ length: 1 + i % 10 }, () => whole(0, [9, 40, 400, 9999][i % 4])))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
const orders = list => list.length < 2 ? [list] : list.flatMap((v, i) => orders(list.filter((_, k) => k !== i)).map(rest => [v, ...rest]));

test('the solution is the largest of every possible order', () => {
  for (const { list } of inputs.filter(({ list }) => list.length < 7)) {
    const best = orders(list).map(order => BigInt(order.join(''))).reduce((a, b) => a > b ? a : b);
    assert.equal(trace('join', { list }).answer, `${best}`, `${list}`);
  }
});

test('each mistake is wrong on the list that shows it, and says so where it happens', () => {
  assert.equal(trace('number', { list: [3, 30, 34, 5, 9] }).answer, '3430953');
  assert.equal(trace('text', { list: [3, 30] }).answer, '303');
  every((kind, { list }, { answer, right, steps }, about) => {
    assert.equal(right, answer === trace('join', { list }).answer, about);
    if (!right) assert.ok(steps.slice(0, -1).some(step => step.bad), about);
    if (kind === 'join') assert.ok(!steps.some(step => step.bad), about);
  });
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            return '"' + new Solution().largestNumber(Arrays.stream(input.split(",")).mapToInt(Integer::parseInt).toArray()) + '"';
        }
    }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

costTests(site, {
  inputs: { ...LISTS, growing: ({ n }) => Array.from({ length: n }, (_, i) => 1000 + i).join() },       // every number belongs in front of all before it
  java: { answer: `${READ_LIST} static void answer(String line) { new Solution().largestNumber(list(line)); }` }
});
