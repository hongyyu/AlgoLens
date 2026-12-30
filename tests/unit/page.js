/* The tests of a page that works out one answer. Its own test file only says what is true on that page:
     inputs      what it is tried on, each { id of a box: value }
     want        (input) => the right answer, or if there are several of them, accepts (input, answer, run) => true for each
     solutions   the kinds that are always right
     mistakes    { kind: how many of the inputs it should get wrong at least }
     nested      the kinds with recursion, whose bars are calls inside of calls
     counts      what else a run has to know without recording its steps, such as rounds
     java        { answer, line, more, also }: the Java of a method answer(String line), which gives an input to the class Solution and returns
                 its answer as JSON, the text of an input for it, and classes that the Solution needs. With also, names of numbers in a run,
                 the method returns a list of the answer and these numbers
   A run says what came out as answer, or that Java stops with an error (broken), or that it never ends (stuck). */
import assert from 'node:assert/strict';
import test from 'node:test';
import { barByBar, callByCall, fitsTheBoard } from './board.js';
import { runJava, skip } from './java.js';

const outcome = ({ answer, broken, stuck }) => stuck ? 'never ends' : broken ? 'error' : answer;

export function pageTests(site, { inputs, want, accepts = (input, answer) => JSON.stringify(want(input)) === JSON.stringify(answer), solutions, mistakes, nested = [], counts = [], java }) {
  const { trace, listing, KINDS } = site, kinds = Object.keys(KINDS), wrong = Object.keys(mistakes);
  const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
  const isRight = (input, run) => !run.stuck && !run.broken && accepts(input, run.answer, run);

  test('the kinds are the solutions and the mistakes', () => assert.deepEqual(kinds, [...solutions, ...wrong]));

  test('both solutions are right, and no step of theirs is marked', () => {
    for (const kind of solutions) for (const input of inputs) {
      const run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
      assert.ok(isRight(input, run), `${JSON.stringify(outcome(run))} is wrong, ${about}`);
      assert.deepEqual([run.right, run.steps.some(step => step.bad)], [true, false], about);
    }
  });

  test('a mistake is called wrong exactly when its answer is, and a step before the end shows why', () => {
    for (const kind of wrong) {
      let seen = 0;
      for (const input of inputs) {
        const run = trace(kind, input), right = isRight(input, run), about = `${kind} on ${JSON.stringify(input)}`;
        assert.deepEqual([run.right, !!run.steps.at(-1).bad], [right, !right], about);
        assert.equal(/Right by luck/.test(run.steps.at(-1).say), right, `${run.steps.at(-1).say}, ${about}`);
        if (right) assert.ok(!run.steps.some(step => step.bad), `a step is marked although the answer is right, ${about}`);
        else { seen++; assert.ok(run.steps.some((step, i) => step.bad && i < run.steps.length - 1), about); }
      }
      assert.ok(seen >= mistakes[kind], `${kind} is wrong on ${seen} of ${inputs.length} inputs`);
    }
  });

  test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
    fitsTheBoard(run, listing(kind), site, about);
    (nested.includes(kind) ? callByCall : barByBar)(run, about);
  }));

  test('counting without recording gives the same', () => every((kind, input, run, about) => {
    const quiet = trace(kind, input, false), all = ({ right, ...run }) => [outcome(run), right, ...counts.map(name => run[name])];
    assert.deepEqual([...all(quiet), quiet.steps.length], [...all(run), 0], about);
  }));

  test('the Java on the page gives the answers that the scene shows, mistakes included', { skip }, () => {
    const told = run => run.stuck || run.broken || !java.also ? outcome(run) : [run.answer, ...java.also.map(name => run[name])];
    // a loop that goes round too often is one that never ends
    const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text.replace(/^\s*(?:while|for) \(.*\) \{$/, '$& Case.turn();')).join('\n')]));
    const got = runJava(programs, `import java.util.*;
      public class Case {
        static int turns;
        static void turn() { if (++turns > 5000) throw new IllegalStateException(); }
        ${java.answer}
        public static String run(String line) {
          turns = 0;
          try { return answer(line); }
          catch (IllegalStateException never) { return "\\"never ends\\""; }
          catch (IndexOutOfBoundsException | ArithmeticException | NullPointerException | NumberFormatException error) { return "\\"error\\""; }
        }
      }
      ${java.more || ''}`, kinds.flatMap(kind => inputs.map(input => [kind, java.line(input)])));
    kinds.forEach((kind, k) => inputs.forEach((input, i) => assert.deepEqual(got[k * inputs.length + i], told(trace(kind, input)), `${kind} on ${JSON.stringify(input)}`)));
  });
}

/* For a search along the first sheet, with makeHunt() of shared/search.js: in every step that shows low and high in the line called range,
   blue is what lies between them, amber the middle or pink if that is a mistake, and white the rest. The n places start at from, and first is
   the block of the first one. */
export function rangeShown(run, { LANE }, { n, range = ['range'], mid = ['mid'], from = 0, first = 0 }, about) {
  for (const { i, vars, at, depth, bad, left } of run.steps) {
    const [low, high] = range.flatMap(key => vars[key]?.match(/-?\d+/g).slice(0, 2).map(Number) || []), now = mid.map(key => vars[key]).find(Boolean);
    if (low !== undefined) assert.equal(left, Math.max(0, high - low + 1), `how many are left in step ${i}, ${about}`);
    if (low === undefined || !now) continue;
    const middle = +now.match(/\d+/)[0], lanes = at.slice(first, first + n).map(({ lane }) => LANE[lane]);
    if (depth === 1) assert.equal(middle, low + Math.trunc((high - low) / 2), `the middle in step ${i}, ${about}`);
    assert.deepEqual(lanes, lanes.map((_, k) => k + from === middle ? bad ? 'equal' : 'greater' : k + from < low || k + from > high ? 'done' : 'less'), `the colours in step ${i}, ${about}`);
  }
}

/* For a window along the first sheet, with makePair() of shared/pointers.js: in every step that shows its two ends in these lines of the code,
   what has left the window is white, what is in it blue, and what comes later plain. The newest is amber, or has the colour that newest says.
   Steps with a mistake have pink ones, and others() says which blocks may look different for another reason. first is the block of the first
   place. */
export function windowShown(run, { LANE }, { n, left = 'start', right = 'loop', first = 0, newest = 'greater', others = () => false }, about) {
  let seen = 0;
  for (const step of run.steps) {
    const [from, to] = [left, right].map(key => step.vars[key]?.match(/-?\d+/)), lanes = step.at.slice(first, first + n).map(({ lane }) => LANE[lane]);
    if (!from || !to || step.bad) continue;
    seen++;
    lanes.forEach((lane, i) => { if (!others(step, i)) assert.equal(lane, i < +from[0] ? 'done' : i > +to[0] ? 'in' : i === +to[0] ? newest : 'less', `place ${i} in step ${step.i}, ${about}`); });
  }
  return seen;
}

/* Trees for the tests of a page with a tree(): the ones that LeetCode shows, very small and very uneven ones, and many random ones. site needs
   anyTree of shared/tree.js. */
export function someTrees({ rng, anyTree }, seed, { most = 15, deep = 5, value } = {}) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), N = null;
  return [[3, 9, 20, N, N, 15, 7], [1], [1, 2], [1, N, 2], [1, 2, 3], [1, 2, N, 3], [1, N, 2, N, 3], [1, 2, 3, 4, N, N, 5], [1, 2, 3, 4, 5, 6, 7], [-1, 0, -1, N, 0, 0]]
    .concat(Array.from({ length: 200 }, (_, i) => { const levels = i % 7 === 6 ? deep - 1 : deep; return anyTree(pick, Math.min(1 + i % most, 2 ** levels - 1), levels, i % 3 === 0, value && (() => value(pick))); }));
}

/* Binary search trees of 1 to 15 nodes for the pages that search in one, some of them tall and thin. more(pick, numbers) gives the rest of the input, from the
   numbers in the tree. site needs sortedTree of shared/tree.js. */
export function someSorted({ rng, sortedTree }, seed, more = () => ({}), { most = 15, least = 1, deep = 5, times = 240 } = {}) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  return Array.from({ length: times }, (_, i) => { const list = sortedTree(pick, least + i % (most - least + 1), deep, i % 3 === 0); return { list, ...more(pick, list.filter(v => v !== null)) }; });
}

/* Trees in which no number comes twice, each with two of its nodes as p and q. site needs onceTree of shared/tree.js. */
export function somePairs({ rng, onceTree, mixed }, seed, { most = 15, deep = 5, times = 220 } = {}) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  return Array.from({ length: times }, (_, i) => { const list = onceTree(pick, 2 + i % (most - 1), deep, i % 3 === 0), [p, q] = mixed(pick, list.filter(v => v !== null)); return { list, p, q }; });
}

/* Grids for the tests of a page with cells(): all that are very small, single rows and columns, and many random ones, some with few of the
   first mark and some with many. marks has what can stand in a cell, and most the most rows and columns. */
export function someGrids({ rng }, seed, { least = 1, most: [rows, cols], marks = '01', square = false, times = 200 }) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), make = (m, n, mark) => Array.from({ length: m }, () => Array.from({ length: n }, mark).join('')), small = [];
  for (const [m, n] of [[1, 1], [1, 2], [2, 1], [2, 2], [1, 3], [2, 3]]) if (Math.min(m, n) >= least && (!square || m === n)) for (let k = 0; k < marks.length ** (m * n); k++) { let rest = k; small.push(make(m, n, () => { const mark = marks[rest % marks.length]; rest = Math.floor(rest / marks.length); return mark; })); }
  return small.concat(Array.from({ length: times }, (_, i) => { const m = pick(least, rows), n = square ? m : pick(least, cols), share = [.5, .35, .65, .8][i % 4]; return make(m, n, () => random() < share ? marks[0] : marks[pick(1, marks.length - 1)]); }));
}

/* Graphs for the tests of a page with links between numbered nodes: small ones, and many random ones with 1 to most nodes, as [n, links]. more is how
   many links there are at most beside one for every node. site needs anyLinks of shared/graph.js. */
export function someLinks({ rng, anyLinks }, seed, { most = 8, least = 1, more = 4, times = 200, ...how } = {}) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  return Array.from({ length: times }, (_, i) => {
    const n = least + i % (most - least + 1), order = how.ordered && Array.from({ length: n }, (_, i) => i).map(i => [random(), i]).sort(([a], [b]) => a - b).map(([, i]) => i);
    return [n, anyLinks(pick, n, pick(Math.max(0, n - 3), n + more), { ...how, order })];
  });
}
