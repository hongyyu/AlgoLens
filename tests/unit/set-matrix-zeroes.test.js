/* Set Matrix Zeroes without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('set-matrix-zeroes', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(73), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const some = (rows, cols, zeros) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => random() < zeros ? 0 : whole(-9, 9) || 1));
const inputs = [[[1, 1, 1], [1, 0, 1], [1, 1, 1]], [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]], [[3, 1, 5, 0, 2], [4, 6, 8, 1, 7], [9, 2, 5, 3, 6], [0, 7, 4, 8, 1]], [[0]], [[5]], [[1, 0]], [[1], [0]], [[1, 2], [0, 3]], [[1, 2], [3, 4]], Array.from({ length: 6 }, () => Array(6).fill(0)),
  ...Array.from({ length: 260 }, (_, i) => some(1 + i % 6, 1 + Math.floor(i / 6) % 6, [.05, .12, .25][i % 3]))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input.list)}`); };
const zeroed = list => list.map((row, r) => row.map((v, c) => list[r].includes(0) || list.map(line => line[c]).includes(0) ? 0 : v)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

test('both solutions clear the rows and the columns of the zeros, and nothing else', () => {
  for (const kind of ['sets', 'marks']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [zeroed(list), true, false], `${kind} on ${JSON.stringify(list)}`);
  }
});

test('a mistake is called wrong exactly when it clears too much', () => {
  let wrong = 0;
  for (const kind of ['spread', 'down']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list }), fine = same(answer, zeroed(list)), about = `${kind} on ${JSON.stringify(list)}`;
    assert.deepEqual([right, !!steps.at(-1).bad], [fine, !fine], about);
    assert.ok(zeroed(list).every((row, r) => row.every((v, c) => v !== 0 || answer[r][c] === 0)), `what should be 0 is, ${about}`);
    if (!fine) { wrong++; assert.ok(steps.slice(0, -1).some(step => step.bad), about); }
  }
  assert.ok(wrong > 100);
});

test('the board has the matrix as it is at every step, and a 0 that should not be there is pink', () => every((kind, { list }, run, about) => {
  const cells = list.flat().length, want = zeroed(list).flat();
  for (const step of run.steps) {
    const now = step.at.slice(0, cells).map((place, id) => place.text ?? run.blocks[id].marks[0]);
    assert.equal(now.filter(v => v === 0).length, step.zeros, `step ${step.i}, ${about}`);
    const [, r, c] = step.bad && step.say.match(/in row (\d+) and column (\d+)/) || [], named = r * list[0].length + +c;           // the one that a step is about can be pink too
    step.at.slice(0, cells).forEach(({ lane }, i) => { if (i !== named) assert.equal(LANE[lane] === 'equal', now[i] === 0 && want[i] !== 0, `cell ${i} at step ${step.i}, ${about}`); });
  }
  assert.deepEqual(run.steps.at(-1).at.slice(0, cells).map((place, id) => place.text ?? run.blocks[id].marks[0]), run.answer.flat(), about);
}));

test('the sets have the rows and the columns with a zero, and stand beside them', () => {
  for (const { list } of inputs.filter(({ list }) => list.flat().includes(0))) {
    const run = trace('sets', { list }), extra = run.steps.at(-1).at.slice(list.flat().length).map((place, k) => ({ ...place, v: run.blocks[list.flat().length + k].marks[0] })), print = run.board.sheets[0].print;
    const rows = extra.filter(({ col }) => !col).map(({ v }) => v), cols = extra.filter(({ col }) => col).map(({ v }) => v);
    assert.deepEqual([[...rows].sort(), [...cols].sort()], [list.flatMap((row, r) => row.includes(0) ? r : []), list[0].flatMap((_, c) => list.some(row => row[c] === 0) ? c : [])], JSON.stringify(list));
    for (const { col, row, v } of extra) assert.ok(print.some(([x, word, y]) => x === col && y === row && word === v), `${v} covers its number, ${JSON.stringify(list)}`);
  }
});

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `public class Case { public static String run(String input) {
    int[][] matrix = java.util.Arrays.stream(input.split(";")).map(row -> java.util.Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
    new Solution().setZeroes(matrix);
    return java.util.Arrays.deepToString(matrix);
  } }`, cases.map(([kind, { list }]) => [kind, list.map(row => row.join()).join(';')]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input.list)}`));
});

const matrix = zero => ({ m, n }) => Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => zero(r, c) ? 0 : 1).join('')).join(' ');
costTests(site, {
  inputs: { 'in every row and column': matrix((r, c) => r % 16 === c % 16), none: matrix(() => false), all: matrix(() => true), corner: matrix((r, c) => !r && !c) },
  sizes: [[16, 16], [16, 64], [64, 16], [64, 64]].map(([m, n]) => ({ m, n })), times: 1,
  java: {
    answer: `static void answer(String line) {
        String[] rows = line.split(" ");
        int[][] matrix = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) matrix[r] = rows[r].chars().map(c -> c - '0').toArray();
        new Solution().setZeroes(matrix);
      }`
  }
});
