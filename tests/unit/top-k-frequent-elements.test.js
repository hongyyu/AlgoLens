/* Top K Frequent Elements without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('top-k-frequent-elements', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(347), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), times = (list, v) => list.filter(x => x === v).length;
const inputs = [[[1, 1, 1, 2, 2, 3], 2], [[1], 1], [[4, 1, 2, 1, 5, 4, 2, 1, 3, 4, 2, 1], 3], [[-1, -1, 21, 7, 7, 7, 21], 2], [[3, 3, 5, 5, 8, 8], 2], [[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, 40, 41], 5], [[0, 16, 32, 0, 48, 16, 64, 0], 3],
  ...Array.from({ length: 260 }, (_, i) => { const list = Array.from({ length: 1 + i % 14 }, () => whole(0, 9) ? whole(1, 2 + i % 7) : whole(-99, 999)); return [list, whole(1, Math.min(5, new Set(list).size))]; })].map(([list, k]) => ({ list, k }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}, k = ${input.k}`); };
// how often the k most frequent numbers are there. A result is right if its numbers are there as often
const most = ({ list, k }) => [...new Set(list)].map(v => times(list, v)).sort((a, b) => b - a).slice(0, k), ways = ({ list }, answer) => answer.map(v => times(list, v)).sort((a, b) => b - a);
const fits = (input, answer) => ways(input, answer).join() === most(input).join() && new Set(answer).size === input.k;

test('both solutions find the k most frequent numbers', () => {
  for (const kind of ['heap', 'bucket']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list}, k = ${input.k}`;
    assert.deepEqual([fits(input, answer), right, steps.some(step => step.bad)], [true, true, false], about);
    if (kind === 'heap' || new Set(most(input)).size === input.k) assert.deepEqual(answer.map(v => times(input.list, v)), most(input), `the most frequent first, ${about}`);
  }
  assert.deepEqual(['heap', 'bucket'].map(kind => trace(kind, inputs[0]).answer), [[1, 2], [1, 2]]);
});

test('a mistake is called wrong exactly when a more frequent number is left out, and shows where it is lost', () => {
  const seen = { value: 0, single: 0 };
  for (const kind of ['value', 'single']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list}, k = ${input.k}`, fine = fits(input, answer);
    assert.deepEqual([right, !!steps.at(-1).bad, steps.slice(0, -1).some(step => step.bad)], [fine, !fine, !fine], about);
    if (!fine) seen[kind]++;
  }
  assert.ok(seen.value > 60 && seen.single > 60, JSON.stringify(seen));
  assert.deepEqual(['value', 'single'].map(kind => trace(kind, inputs[2]).answer), [[5, 4, 3], [1, 4, 5]]);
});

test('the map has the count of every number, and the heap or the bucket shows it once more', () => every((kind, { list }, run, about) => {
  const n = list.length, heap = kind === 'heap' || kind === 'value';
  for (const step of run.steps.slice(1)) {
    const map = standing(run, step, 1), keys = map.slice(0, map.length / 2);
    assert.deepEqual([new Set(keys).size, map.slice(keys.length)], [new Set(list).size, keys.map(v => times(list, v))], `step ${step.i}, ${about}`);
  }
  for (const step of run.steps) step.at.forEach((place, id) => {
    if (place.gone || place.sheet !== 2 || place.level === undefined) return;
    const v = run.blocks[id].marks[0];
    if (!heap) assert.equal(place.col, times(list, v), `bucket ${place.col} at step ${step.i}, ${about}`);
    else if (place.level === 1) { const under = step.at.findIndex((other, i) => !other.gone && other.sheet === 2 && other.col === place.col && other.row === place.row && !other.level && i !== id); assert.equal(run.blocks[under].marks[0], times(list, v), `below ${v} at step ${step.i}, ${about}`); }
  });
  assert.ok(n);
}));

test('in the end the result stands on the board, blue where it is right and pink where it is not', () => every((kind, input, run, about) => {
  const sheet = run.board.sheets.length - 1, last = run.steps.at(-1), cells = last.at.flatMap((place, id) => !place.gone && place.sheet === sheet ? [[place.col, run.blocks[id].marks[0], LANE[place.lane]]] : []).sort((a, b) => a[0] - b[0]), limit = most(input).at(-1);
  assert.deepEqual(cells.map(([, v]) => v), run.answer, about);
  assert.deepEqual(cells.map(([, , lane]) => lane), run.answer.map((v, col) => run.answer.indexOf(v) === col && times(input.list, v) >= limit ? 'less' : 'equal'), about);
  assert.equal(last.vars.ret, `[${run.answer.join(', ')}]`, about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, size }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.size, quiet.steps.length], [answer, right, size, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(" ");
            return Arrays.toString(new Solution().topKFrequent(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
        }
    }`, cases.map(([kind, { list, k }]) => [kind, `${k} ${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${input.list}, k = ${input.k}`));
});
