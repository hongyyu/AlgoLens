/* Kth Largest Element in an Array without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { costTests, LISTS, READ_LIST } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('kth-largest-element-in-an-array', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(215), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ list: [1], k: 1 }, { list: [2, 1], k: 2 }, { list: [4, 4, 4], k: 2 }, { list: [3, 2, 1, 5, 6, 4], k: 2 }, { list: [-10000, 10000], k: 1 },
  ...Array.from({ length: 200 }, (_, i) => { const n = 1 + i % 15, top = [3, 30, 10000][i % 3]; return { list: Array.from({ length: n }, () => whole(-top, top)), k: whole(1, n) }; })];
const want = ({ list, k }) => [...list].sort((a, b) => b - a)[k - 1];
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions find the number', () => {
  for (const kind of ['select', 'heap']) for (const input of inputs) assert.equal(trace(kind, input).answer, want(input), `${kind} on ${JSON.stringify(input)}`);
});

test('a heap with the largest on top finds the kth smallest, and shows what it loses', () => {
  for (const { list, k } of inputs) {
    const { answer, right, steps } = trace('top', { list, k });
    assert.equal(answer, [...list].sort((a, b) => a - b)[k - 1]);
    assert.equal(right, answer === want({ list, k }));
    if (!right && k < list.length) assert.ok(steps.slice(0, -1).some(step => step.bad), JSON.stringify({ list, k }));
  }
});

test('in the heap no number is on the wrong side of the one above it, once it has settled', () => {
  for (const input of inputs) for (const [kind, sign] of [['heap', 1], ['top', -1]]) {
    const { steps, blocks } = trace(kind, input), last = steps.at(-1), value = id => blocks[id].marks[0];
    assert.equal(last.edges.length, input.k - 1);
    for (const [above, below] of last.edges) assert.ok(sign * (value(above) - value(below)) <= 0, `${kind} on ${JSON.stringify(input)}`);
  }
});

test('each split puts less before the pivot and greater after it', () => {
  for (const input of inputs) {
    const { steps, blocks } = trace('select', input), place = input.list.length - input.k;
    for (const step of steps.filter(step => ['left', 'right', 'ret'].includes(step.lines[0]))) {
      const row = step.at.map((at, id) => [at.col, blocks[id].marks[0]]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
      const [[, from, to]] = step.trays[0];
      assert.ok(from <= place && place < to, 'the part that is left has the place we want');
      assert.ok(row.slice(0, from).every(v => row.slice(from, to).every(u => v <= u)) && row.slice(to).every(v => row.slice(from, to).every(u => v >= u)), JSON.stringify(input));
    }
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";");
            return "" + new Solution().findKthLargest(Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1]));
        }
    }`, cases.map(([kind, { list, k }]) => [kind, `${list};${k}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

test('the heap holds one number more than k at most', () => {
  for (const input of inputs) for (const kind of ['heap', 'top']) assert.equal(Math.max(...trace(kind, input).steps.slice(1).map(step => step.left)), Math.min(input.k + 1, input.list.length), `${kind} on ${JSON.stringify(input)}`);
});

costTests(site, {
  inputs: Object.fromEntries(Object.entries(LISTS).map(([name, make]) => [name, (size, pick) => `${size.k};${make(size, pick)}`])), sizes: [[64, 8], [256, 4], [1024, 64]].map(([n, k]) => ({ n, k })), times: 40,
  slow: { select: ({ n }) => `${n};${LISTS.sorted({ n })}` },        // the smallest number, and every split takes off just the largest
  java: { answer: `${READ_LIST} static void answer(String line) { String[] part = line.split(";"); new Solution().findKthLargest(list(part[1]), Integer.parseInt(part[0])); }` }
});
