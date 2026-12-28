/* Median of Two Sorted Arrays without its page: both solutions and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('median-of-two-sorted-arrays', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, layout, rng } = site;
const kinds = Object.keys(KINDS), random = rng(4), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), ascending = list => list.sort((a, b) => a - b);
const inputs = [[[], [1]], [[2], []], [[1, 3], [2]], [[1, 2], [3, 4]], [[5, 6, 7], [1]], [[4, 4], [4, 4, 4]],
  ...Array.from({ length: 300 }, (_, i) => [i % 11, 1 + (i >> 3) % 10].map(n => ascending(Array.from({ length: n }, () => whole(-9, [9, 999][i % 2])))))].map(([list, other]) => ({ list, other }));
const want = ({ list, other }) => { const all = ascending([...list, ...other]), n = all.length; return (all[n - 1 >> 1] + all[n >> 1]) / 2; };
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };

test('both solutions find the median', () => every((kind, input, { answer }, about) => assert.equal(answer, want(input), about)));

test('the search tries few cuts, however long the arrays are', () => {
  for (const { list, other } of inputs) assert.ok(trace('cut', { list, other }).looks <= Math.floor(Math.log2(Math.min(list.length, other.length) + 1)) + 1);
});

test('the pane has as many blocks on its left as the left half needs', () => {
  for (const input of inputs) {
    const run = trace('cut', input), half = Math.ceil((input.list.length + input.other.length) / 2);
    for (const step of run.steps.filter(step => step.line !== null)) assert.equal(run.blocks.filter((_, id) => layout.place(run, step, id).x < layout.line(run, step)).length, half, JSON.stringify(input));
  }
});

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('the Java on the page gives the answers the scene shows', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        static int[] read(String text) { return text.isEmpty() ? new int[0] : Arrays.stream(text.split(",")).mapToInt(Integer::parseInt).toArray(); }
        public static String run(String input) {
            String[] part = input.split(";", -1);
            return "" + new Solution().findMedianSortedArrays(read(part[0]), read(part[1]));
        }
    }`, cases.map(([kind, { list, other }]) => [kind, `${list};${other}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});
