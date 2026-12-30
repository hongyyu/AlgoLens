/* Spiral Matrix without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('spiral-matrix', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, layout, rng } = site;
const kinds = Object.keys(KINDS), random = rng(54), inputs = [];
// every size that can be typed, with numbers that count up and with any numbers
for (let rows = 1; rows <= 6; rows++) for (let cols = 1; cols <= 6; cols++) for (const value of [(r, c) => r * cols + c + 1, () => Math.floor(random() * 200) - 99])
  inputs.push({ list: Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => value(r, c))) });
const size = ({ list }) => `${list.length} × ${list[0].length}`, every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${size(input)}`); };
// take the first row off, turn the rest to the left, and so on
const spiral = list => list.length ? [...list[0], ...spiral(list.length > 1 ? list[0].map((_, i) => list.slice(1).map(row => row.at(-1 - i))) : [])] : [];

test('both solutions read the matrix in a spiral', () => {
  assert.deepEqual(trace('walls', { list: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }).answer, [1, 2, 3, 6, 9, 8, 7, 4, 5]);
  for (const kind of ['walls', 'turn']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [spiral(input.list), true, false], `${kind} on ${size(input)}`);
  }
});

test('without the checks, a last row or column is read again on the way back', () => {
  for (const input of inputs) {
    const rows = input.list.length, cols = input.list[0].length, around = Math.min(rows, cols), long = Math.abs(rows - cols) + 1;      // the spiral ends in one row or column of this length if around is odd
    const again = around % 2 === 0 ? 0 : cols > rows ? long - 1 : Math.max(0, long - 2), { answer, right, twice, steps } = trace('back', input), total = rows * cols;
    assert.deepEqual([twice, right, answer.length], [again, !again, total + again], size(input));
    assert.deepEqual(answer.slice(0, total), spiral(input.list), size(input));
    assert.equal(steps.filter(step => step.bad).length, again && again + 1, size(input));
  }
});

test('whenever a wall has moved, the tinted part has exactly the numbers that are left', () => {
  for (const input of inputs) {
    const run = trace('walls', input), total = input.list.flat().length;
    for (const step of run.steps.filter(step => /Move$/.test(step.lines[0]))) {
      const trays = layout.trays(run, step)[0], sheet = layout.sheets(run)[0], left = [];
      for (let id = 0; id < total; id++) {
        const { x, z } = layout.place(run, run.steps[0], id);
        if (trays.some(([, x0, x1, z0, z1]) => x > sheet.x + x0 && x < sheet.x + x1 && z > sheet.z + z0 && z < sheet.z + z1)) left.push(id);
      }
      assert.deepEqual(left, step.at.flatMap((place, id) => place.sheet === 0 && !place.gone ? id : []), `${step.lines[0]} on ${size(input)}`);
    }
  }
});

test('the numbers stand on the second sheet in the order they were read', () => every((kind, input, run, about) => {
  for (const step of run.steps) assert.deepEqual(standing(run, step, 1), run.answer.slice(0, step.done), about);
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, twice }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.twice, quiet.steps.length], [answer, twice, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            int[][] matrix = Arrays.stream(input.split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
            return new Solution().spiralOrder(matrix).toString();
        }
    }`, cases.map(([kind, { list }]) => [kind, list.join(';')]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${size(input)}`));
});

costTests(site, {
  inputs: { usual: ({ m, n }) => `${m} ${n}`, turned: ({ m, n }) => `${n} ${m}` }, sizes: [[8, 8], [16, 64], [64, 16], [64, 64]].map(([m, n]) => ({ m, n })), times: 1,
  java: { answer: 'static void answer(String line) { String[] part = line.split(" "); new Solution().spiralOrder(new int[Integer.parseInt(part[0])][Integer.parseInt(part[1])]); }' }
});
