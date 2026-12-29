/* Random Pick with Weight without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { randomJava } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('random-pick-with-weight', 'trace, listing, KINDS, SEED, layout, rng, LANE'), { trace, rng, SEED, LANE } = site;
const random = rng(528), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1], 1], [[1, 3], 5], [[2, 1, 4, 3], 4], [[9, 9, 9, 9, 9, 9, 9], 8], [[1, 1], 8], ...Array.from({ length: 220 }, (_, i) => [Array.from({ length: 1 + i % 7 }, () => whole(1, 1 + i % 9)), 1 + whole(0, 7)])].map(([list, picks]) => ({ list, picks }));
const endsOf = list => list.map((_, i) => list.slice(0, i + 1).reduce((a, b) => a + b, 0));
// the picks that the spots of this seed stand for
const wanted = ({ list, picks }) => { const spots = rng(SEED), ends = endsOf(list); return Array.from({ length: picks }, () => { const spot = Math.floor(spots() * ends.at(-1)); return ends.findIndex(end => end > spot); }); };

pageTests(site, {
  // without the weights there is no spot to compare with, and it is only fair if all of them are equal
  inputs, accepts: (input, answer, { kind }) => kind === 'even' ? new Set(input.list).size === 1 : `${answer}` === `${wanted(input)}`, solutions: ['prefix', 'walk'], mistakes: { late: 90, even: 120 }, counts: ['looks'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      Solution solution = new Solution(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray());
      List<Integer> picks = new ArrayList<>();
      for (int i = Integer.parseInt(part[0]); i > 0; i--) picks.add(solution.pickIndex());
      return picks.toString();
    }`,
    more: randomJava(SEED), line: ({ list, picks }) => `${picks} ${list}`
  }
});

test('over all spots, every index gets as many as its weight', () => {
  for (const { list } of inputs) {
    const ends = endsOf(list), picks = Array.from({ length: ends.at(-1) }, (_, spot) => ends.findIndex(end => end > spot));
    assert.deepEqual(list, list.map((_, i) => picks.filter(p => p === i).length));
  }
});

test('the pane stands in the part of the index that should be picked, which turns blue', () => {
  for (const kind of ['prefix', 'walk', 'late']) for (const input of inputs) {
    const run = trace(kind, input), want = wanted(input), { list } = input, unit = run.board.sheets[0].cols / endsOf(list).at(-1), about = `${kind} on ${JSON.stringify(input)}`;
    for (const step of run.steps.filter(({ lines }) => lines[0] === 'ret')) {
      const p = step.done - 1, bar = step.at[want[p]], middle = bar.col + .5;
      assert.equal(LANE[bar.lane], 'less', about);
      assert.ok(Math.abs(step.line - middle) < bar.w / 2 + .04, `the pane of pick ${p}, ${about}`);
      assert.ok(Math.abs(bar.w - list[want[p]] * unit) < .061, about);
    }
    assert.deepEqual(standing(run, run.steps.at(-1), run.board.sheets.length - 1), run.answer, about);
  }
});

test('a pick is only wrong at the first spot of a part', () => {
  for (const input of inputs) {
    const { answer, steps } = trace('late', input), want = wanted(input), ends = endsOf(input.list);
    const spots = steps.filter(({ lines }) => lines[0] === 'spot').map(({ vars }) => +vars.spot.match(/\d+/)[0]);
    answer.forEach((i, p) => assert.equal(i !== want[p], ends.slice(0, -1).includes(spots[p]), JSON.stringify(input)));
  }
});
