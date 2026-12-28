/* K Closest Points to Origin without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('k-closest-points-to-origin', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(973), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// n different points, up to r from the origin in each direction
const some = (n, r) => { const free = Array.from({ length: (r * 2 + 1) ** 2 }, (_, i) => [i % (r * 2 + 1) - r, Math.floor(i / (r * 2 + 1)) - r]); return Array.from({ length: n }, () => free.splice(whole(0, free.length - 1), 1)[0]); };
const inputs = [{ list: [[1, 3], [-2, 2]], k: 1 }, { list: [[3, 3], [5, -1], [-2, 4]], k: 2 }, { list: [[1, 3], [2, 2], [3, 0], [0, -2], [-3, -3], [-1, -3], [-1, 0], [3, -2]], k: 3 }, { list: [[0, 0]], k: 1 }, { list: [[1, 0], [0, 1], [-1, 0], [0, -1]], k: 2 },
  ...Array.from({ length: 220 }, (_, i) => { const n = 1 + i % 12; return { list: some(n, 1 + i % 5 + (n > 9 ? 1 : 0)), k: whole(1, Math.min(n, 6)) }; })].filter(({ list }) => list.flat().every(v => Math.abs(v) <= 5));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
const far = ([x, y]) => x ** 2 + y ** 2, best = ({ list, k }) => list.map(far).sort((a, b) => a - b).slice(0, k), ways = answer => answer.map(far).sort((a, b) => a - b);

test('both solutions find the k closest points', () => {
  for (const kind of ['heap', 'sort']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
    assert.deepEqual([ways(answer), right, steps.some(step => step.bad)], [best(input), true, false], about);
    assert.ok(answer.every(p => input.list.includes(p)) && new Set(answer).size === input.k, about);
  }
  assert.deepEqual(trace('heap', inputs[0]).answer, [[-2, 2]]);
});

test('a mistake is called wrong exactly when a closer point is left out, and shows where it is lost', () => {
  const seen = { near: 0, grid: 0 };
  for (const kind of ['near', 'grid']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`, fine = ways(answer).join() === best(input).join();
    assert.deepEqual([right, !!steps.at(-1).bad, steps.slice(0, -1).some(step => step.bad)], [fine, !fine, !fine], about);
    if (!fine) seen[kind]++;
  }
  assert.ok(seen.near > 60 && seen.grid > 20, JSON.stringify(seen));
  assert.deepEqual(['near', 'grid'].map(kind => trace(kind, inputs[2]).right), [false, false], 'the points that the page opens with');
});

test('every point stands at its place in the plane, and shows its number once it was looked at', () => every((kind, { list }, run, about) => {
  const dist = kind === 'grid' ? ([x, y]) => Math.abs(x) + Math.abs(y) : far, { cols, rows, print } = run.board.sheets[0], middle = [(cols + 1) / 2 - .5, (rows - 1) / 2];
  const [plus] = print.filter(([, text]) => text === '+');
  assert.deepEqual([plus[0], plus[2]], middle, about);
  for (const step of run.steps) list.forEach((p, i) => {
    const place = step.at[i];
    assert.deepEqual([place.sheet, place.col - middle[0], middle[1] - place.row, place.text ?? ''], [0, ...p, i < step.seen ? dist(p) : ''], `point ${i} at step ${step.i}, ${about}`);
  });
}));

test('the heap never has more than k + 1 points, and what is in it is blue in the plane', () => {
  for (const kind of ['heap', 'near', 'grid']) for (const input of inputs) {
    const run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
    for (const step of run.steps) {
      const heap = standing(run, step, 1), lit = step.at.slice(0, input.list.length).filter(place => ['less', 'greater'].includes(LANE[place.lane]) || step.i === run.steps.length - 1 && !run.right && LANE[place.lane] === 'equal');
      assert.ok(heap.length <= input.k + 1 && heap.length === step.size, about);
      if (step.i < run.steps.length - 1) assert.equal(lit.length, heap.length, `step ${step.i}, ${about}`);
      if (heap.length) assert.equal(heap[0], Math[kind === 'near' ? 'min' : 'max'](...heap), `the top at step ${step.i}, ${about}`);
    }
  }
});

test('in the end the closest points are blue, and a point that should not be there is pink', () => every((kind, input, run, about) => {
  const limit = best(input).at(-1), last = run.steps.at(-1).at.slice(0, input.list.length).map(({ lane }) => LANE[lane]);
  input.list.forEach((p, i) => {
    const chosen = run.answer.includes(p);
    if (chosen) assert.equal(last[i], far(p) > limit ? 'equal' : 'less', about); else assert.equal(last[i] === 'equal', !run.right && far(p) < limit || last[i] === 'equal' && far(p) === limit, about);
  });
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, most }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.most, quiet.steps.length], [answer, right, most, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(" ");
            int[][] points = Arrays.stream(part[1].split(";")).map(p -> Arrays.stream(p.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
            return Arrays.deepToString(new Solution().kClosest(points, Integer.parseInt(part[0])));
        }
    }`, cases.map(([kind, { list, k }]) => [kind, `${k} ${list.map(p => p.join()).join(';')}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});
