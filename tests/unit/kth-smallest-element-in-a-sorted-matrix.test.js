/* Kth Smallest Element in a Sorted Matrix without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('kth-smallest-element-in-a-sorted-matrix', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(378), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), up = (a, b) => a - b;
// random numbers, sorted along every row and then along every column
function some(n, low, high) {
  const rows = Array.from({ length: n }, () => Array.from({ length: n }, () => whole(low, high)).sort(up)), columns = rows[0].map((_, c) => rows.map(row => row[c]).sort(up));
  return rows.map((row, r) => row.map((_, c) => columns[c][r]));
}
const inputs = [[[[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8], [[[-5]], 1], [[[1, 5, 7], [8, 10, 13], [11, 14, 15]], 6], [[[1, 2], [1, 3]], 2], [[[-5, -4], [-5, -4]], 2], [[[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [3, 4, 5, 6, 7], [4, 5, 6, 7, 8], [5, 6, 7, 8, 9]], 25], [[[2, 2], [2, 2]], 3],
  ...Array.from({ length: 220 }, (_, i) => { const n = 1 + i % 5; return [some(n, i % 3 ? 1 : -20, [6, 30, 200][i % 3]), whole(1, n * n)]; })].map(([list, k]) => ({ list, k }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
const wanted = ({ list, k }) => list.flat().sort(up)[k - 1];

test('both solutions find the kth smallest number', () => {
  for (const kind of ['heap', 'search']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [wanted(input), true, false], `${kind} on ${JSON.stringify(input)}`);
  }
});

test('a mistake is called wrong exactly when the answer is', () => {
  const seen = { twice: 0, mid: 0 };
  for (const kind of ['twice', 'mid']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), want = wanted(input), about = `${kind} on ${JSON.stringify(input)}`;
    assert.deepEqual([right, !!steps.at(-1).bad], [answer === want, answer !== want], about);
    if (!right) { seen[kind]++; assert.ok(steps.slice(0, -1).some(step => step.bad), about); }
    if (kind === 'mid' && !right) assert.ok(!input.list.flat().includes(answer) && input.list.flat().filter(v => v <= answer).length === input.k, about);
  }
  assert.ok(seen.twice > 40 && seen.mid > 40, JSON.stringify(seen));
  assert.deepEqual(['twice', 'mid'].map(kind => trace(kind, inputs[2]).answer), [10, 12], 'the matrix that the page opens with');
});

test('the heap has one number of every row at most, and the numbers leave it in order', () => {
  for (const input of inputs) {
    const run = trace('heap', input), about = JSON.stringify(input), sorted = input.list.flat().sort(up);
    for (const step of run.steps) {
      const heap = standing(run, step, 1);
      assert.ok(heap.length <= input.list.length && heap.length <= run.most, about);
      if (step.lines[0] === 'poll') assert.match(step.say, RegExp(`>${sorted[step.done - 1]}</b> is on top`), `step ${step.i}, ${about}`);
      const lit = step.at.slice(0, input.list.length ** 2).filter(({ lane }) => LANE[lane] === 'less').length;
      if (step.i && step.i < run.steps.length - 1) assert.equal(lit, heap.length, `step ${step.i}, ${about}`);
    }
  }
});

test('the search counts what is at most mid, and keeps the answer between low and high', () => {
  for (const kind of ['search', 'mid']) for (const input of inputs) {
    const run = trace(kind, input), want = wanted(input), about = `${kind} on ${JSON.stringify(input)}`;
    for (const step of run.steps) {
      if (step.vars.range) { const [low, high] = step.vars.range.match(/-?\d+/g).map(Number); assert.ok(low <= want && want <= high, `step ${step.i}, ${about}`); }
      if (step.lines[0] !== 'count') continue;
      const mid = +step.vars.mid.match(/-?\d+$/)[0], blue = step.at.slice(0, input.list.length ** 2).map(({ lane }) => LANE[lane] === 'less');
      assert.deepEqual(blue, input.list.flat().map(v => v <= mid), `step ${step.i}, ${about}`);
      assert.equal(step.vars.count, `count = ${blue.filter(Boolean).length}`, about);
    }
  }
});

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, looks, most, rounds }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.looks, quiet.most, quiet.rounds, quiet.steps.length], [answer, right, looks, most, rounds, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(" ");
            int[][] matrix = Arrays.stream(part[1].split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
            return String.valueOf(new Solution().kthSmallest(matrix, Integer.parseInt(part[0])));
        }
    }`, cases.map(([kind, { list, k }]) => [kind, `${k} ${list.map(row => row.join()).join(';')}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});
