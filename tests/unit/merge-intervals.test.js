/* Merge Intervals without its page: the solution and its three common mistakes, the Java shown beside them, and where the bars stand. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsThePlayer } from './contract.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('merge-intervals', 'trace, listing, KINDS, COSTS, layout, numberLine, rng, LANE, LOST, LAST, SIDE, LONG, LEAST');
const { trace, listing, KINDS, layout, numberLine, rng, LANE, LOST, LAST, SIDE, LONG, LEAST } = site;
const kinds = Object.keys(KINDS), ascending = (a, b) => a - b;

// a few lists that are easy to get wrong, then many of every length the page allows, on short and on long number lines
const random = rng(56), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const lists = [[[3, 3]], [[1, 4], [4, 5]], [[1, 4], [5, 6]], [[1, 9], [2, 3]], [[5, 6], [1, 2]], [[4, 4], [4, 6]], [[1, 1], [1, 1]], [[0, 10000], [10000, 10000]],
  ...Array.from({ length: 400 }, (_, i) => {
    const top = [12, 40, 300, 10000][i % 4];
    return Array.from({ length: 1 + i % 12 }, () => { const start = whole(0, top); return [start, Math.min(10000, start + whole(0, top / 5))]; });
  })];
const every = check => { for (const kind of kinds) for (const list of lists) check(kind, list, trace(kind, list)); };

/* The answer worked out another way, with no sorting: mark every place an interval covers and read off the runs.
   A place is half a unit, so [1,2] and [3,4] stay apart and [1,2] and [2,3] do not. */
const covered = list => new Set(list.flatMap(([start, end]) => Array.from({ length: (end - start) * 2 + 1 }, (_, i) => start * 2 + i)));
function merged(list) {
  const runs = [];
  for (const place of [...covered(list)].sort(ascending)) {
    if (runs.at(-1)?.[1] === place - 1) runs.at(-1)[1] = place; else runs.push([place, place]);
  }
  return runs.map(([start, end]) => [start / 2, end / 2]);
}
const answers = new Map(lists.map(list => [list, merged(list)]));

test('the solution merges every list', () => {
  for (const list of lists) assert.deepEqual(trace('sweep', list).answer, answers.get(list), JSON.stringify(list));
});

test('each mistake loses what the page says it loses', () => {
  const wrong = (kind, list, answer, pink, words) => {
    const { answer: got, right, steps } = trace(kind, list), last = steps.at(-1);
    assert.deepEqual([got, right, last.holes, last.bad], [answer, false, pink, true]);
    assert.match(last.say, /^Wrong answer/);
    assert.match(steps.find(step => step.bad).say, words);
  };
  wrong('nosort', [[5, 6], [1, 2]], [[5, 6]], [[1, 2]], /never touch/);                 // an interval that comes late is lost
  wrong('nomax', [[1, 9], [2, 3]], [[1, 3]], [[3, 9]], /shrinks.* from 9 to 3/);         // a short one inside a long one makes the block shrink
  wrong('atleast', [[1, 2], [2, 3]], [[1, 2], [2, 3]], [[2, 2]], /split.*touch/);        // two that only touch are cut apart
});

test('a mistake counts as right only when its answer is the solution', () => {
  every((kind, list, { answer, right }) => assert.equal(right, JSON.stringify(answer) === JSON.stringify(answers.get(list)), `${kind} on ${JSON.stringify(list)}`));
});

test('the solution never shows a step as wrong, and a wrong answer always has one', () => {
  every((kind, list, { right, steps }) => {
    const wrong = steps.some(step => step.bad);
    if (kind === 'sweep') assert.ok(!wrong, JSON.stringify(list));
    if (!right) assert.ok(wrong, `${kind} on ${JSON.stringify(list)}`);
  });
});

test('an answer that is right by luck says whether the mistake happened on the way', () => {
  const ending = (kind, list) => trace(kind, list).steps.at(-1).say, repaired = 'Right by luck: the other intervals cover what the mistake lost.', spared = 'Right by luck: this input never sets off the mistake.';
  assert.equal(ending('nomax', [[1, 10], [2, 3], [3, 10]]), repaired);       // [2,3] makes the block shrink, and [3,10] stretches it again
  assert.equal(ending('nosort', [[1, 5], [8, 9], [2, 3]]), repaired);        // [2,3] comes too late, but [1,5] covers it
  assert.equal(ending('nomax', [[1, 2], [4, 5]]), spared);
  every((kind, list, { right, steps }) => {
    if (right && kind !== 'sweep') assert.equal(steps.at(-1).say, steps.some(step => step.bad) ? repaired : spared, `${kind} on ${JSON.stringify(list)}`);
  });
});

test('pink marks exactly the stretches that are missing', () => {
  every((kind, list, { answer, steps }) => {
    const stretches = list => [...covered(list)].filter(place => place % 2), have = new Set(stretches(answer));      // odd places lie between two whole numbers
    const missing = stretches(list).filter(place => !have.has(place)), pink = stretches(steps.at(-1).holes);
    assert.deepEqual(pink.sort(ascending), missing.sort(ascending), `${kind} on ${JSON.stringify(list)}`);
  });
});

test('the steps read the intervals one by one, and the answer grows with them', () => {
  every((kind, list, { steps, answer, opens }) => {
    assert.deepEqual([...new Set(steps.map(step => step.read))], Array.from({ length: list.length + 1 }, (_, i) => i));
    assert.ok(steps.every((step, i) => !!step.merged === i >= opens), 'merged is there from the step that opens the first block');
    assert.deepEqual(steps.at(-1).merged, answer);
    for (const step of steps.slice(opens, -1)) assert.equal(step.line, step.merged.at(-1)[1], 'the pane stands at the end of the last block');
  });
});

test('counting without recording gives the same answer, which is how the closed tabs get theirs', () => {
  every((kind, list, { answer, right }) => {
    const quiet = trace(kind, list, false);
    assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0]);
  });
});

test('the player can show every step', () => every((kind, list, run) => fitsThePlayer(run, listing(kind), LANE)));

test('tracing leaves the list it was given alone', () => {
  const list = [[5, 6], [1, 9], [2, 3]];
  for (const kind of kinds) trace(kind, list);
  assert.deepEqual(list, [[5, 6], [1, 9], [2, 3]]);
});

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')]));
  const cases = kinds.flatMap(kind => lists.map(list => [kind, list]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            int[][] list = Arrays.stream(input.split(";")).map(pair -> Arrays.stream(pair.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
            return Arrays.deepToString(new Solution().merge(list));
        }
    }`, cases.map(([kind, list]) => [kind, list.join(';')]));
  cases.forEach(([kind, list], i) => assert.deepEqual(got[i], trace(kind, list).answer, `${kind} on ${JSON.stringify(list)}`));
});

/* ---- layout.js ---- */

test('the number line keeps every end in order, on the sheet, and far enough apart to see', () => {
  for (const list of lists) {
    const line = numberLine(list), x = [...new Set(list.flat())].sort(ascending).map(line.x);
    assert.ok(x.every((at, i) => !i || at - x[i - 1] > LEAST - 1e-6), `a gap is too small to see in ${JSON.stringify(list)}`);
    assert.ok(x[0] >= SIDE - 1e-9 && x.at(-1) <= line.w - SIDE + 1e-9 && line.w <= LONG + SIDE * 2 + 1e-9);
  }
});

test('the number line is to scale, unless that would hide a small gap', () => {
  const share = (list, value) => { const { x } = numberLine(list), [from, to] = [Math.min(...list.flat()), Math.max(...list.flat())]; return (x(value) - x(from)) / (x(to) - x(from)); };
  assert.ok(Math.abs(share([[0, 4], [6, 12]], 6) - .5) < 1e-9);
  assert.ok(share([[0, 1], [5000, 10000]], 1) > .02, 'one in ten thousand would be too thin to see');
});

test('long numbers get longer bars, or there would be no room to print them', () => {
  const [short] = layout.blocks({ list: [[1, 2], [50, 99]] }), [long] = layout.blocks({ list: [[1000, 1001], [5000, 9999]] });
  assert.ok(long.w > short.w * 2);
});

test('the numbers printed along the line stand where they belong and never touch', () => {
  for (const list of lists) {
    const line = numberLine(list), printed = line.ticks.filter(tick => tick.v !== undefined), wide = v => String(v).length * .2;
    assert.ok(printed.length, JSON.stringify(list));
    printed.forEach((tick, i) => { if (i) assert.ok(tick.x - printed[i - 1].x > (wide(tick.v) + wide(printed[i - 1].v)) / 2, `${printed[i - 1].v} and ${tick.v} in ${JSON.stringify(list)}`); });
    for (const { x, v } of printed) if (list.flat().includes(v)) assert.ok(Math.abs(x - line.x(v)) < 1e-9);
  }
});

test('a bar runs from its start to its end, in a row of its own until merged takes it in', () => {
  every((kind, list, run) => {
    const line = numberLine(list), [back, front] = layout.sheets(run), deep = layout.blocks(run)[0].d;
    for (const step of run.steps) {
      const bars = list.map((_, id) => layout.place(run, step, id)), waiting = bars.filter((_, id) => step.at[id][0] === 0);
      for (const bar of bars.filter(bar => !bar.gone)) {
        const [start, end] = bar.marks, home = bar.y === back.y ? back : front;
        assert.ok(Math.abs(bar.x - (line.x(start) + line.x(end)) / 2) < 1e-9 && bar.w > .3, `${kind} on ${JSON.stringify(list)}`);
        assert.ok(bar.z > home.z && bar.z < home.z + home.d);
      }
      const rows = waiting.map(bar => bar.z).sort(ascending);
      assert.ok(rows.every((z, i) => !i || z - rows[i - 1] > deep), `${kind} on ${JSON.stringify(list)} has rows that overlap`);
    }
  });
});

test('blocks that do not touch have a gap between them', () => {
  for (const list of lists) {
    const run = trace('sweep', list), last = run.steps.at(-1), blocks = list.map((_, id) => layout.place(run, last, id)).filter(bar => !bar.gone).sort((a, b) => a.x - b.x);
    assert.equal(blocks.length, run.answer.length);
    blocks.forEach((bar, i) => { if (i) assert.ok(bar.x - bar.w / 2 - (blocks[i - 1].x + blocks[i - 1].w / 2) > .15, JSON.stringify(list)); });
  }
});

test('the front sheet has a blue tray for every block and a pink one for everything lost', () => {
  every((kind, list, run) => {
    const last = run.steps.at(-1), { 0: back, 1: front } = layout.trays(run, last), [behind, before] = layout.sheets(run);
    assert.equal(back.length, list.length);
    assert.equal(front.filter(([lane]) => lane === LAST).length, run.answer.length);
    assert.equal(front.filter(([lane]) => lane === LOST).length, last.holes.length);
    for (const step of run.steps) {
      const trays = layout.trays(run, step);
      assert.ok(trays[0].length <= behind.trays && trays[1].length <= before.trays, 'more trays than the sheet can draw');
    }
  });
});

test('the pane, the sheet names and the camera follow the step', () => {
  every((kind, list, run) => run.steps.forEach((step, i) => {
    assert.equal(layout.line(run, step), step.line === null ? null : numberLine(list).x(step.line));
    assert.deepEqual(layout.tags(run, step).slice(step.tags.length).map(tag => tag.name), step.merged ? ['intervals', 'merged'] : ['intervals']);
    const { blocks, sheets } = layout.focus(run, i);
    assert.ok(blocks ? blocks.length && blocks.every(id => id in list) : sheets.length);
  }));
});

/* ---- what each version costs ---- */

const row = ({ n }, start) => Array.from({ length: n }, (_, i) => start(i)).map(s => `${s},${s + 2}`).join(';');
costTests(site, {
  inputs: { random: (size, pick) => row(size, () => pick(0, 99999)), sorted: size => row(size, i => i * 3), reversed: size => row(size, i => (size.n - i) * 3), same: size => row(size, () => 5) },
  java: {
    answer: `static void answer(String line) {
        new Solution().merge(java.util.Arrays.stream(line.split(";")).map(one -> java.util.Arrays.stream(one.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new));
      }`
  }
});
