/* Moving Average from Data Stream without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('moving-average-from-data-stream', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(346), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ span: 3, list: [1, 10, 3, 5] }, { span: 1, list: [4] }, { span: 1, list: [4, -4, 0] }, { span: 10, list: [5] }, { span: 2, list: [-1, 0, -2] }, { span: 10, list: Array.from({ length: 12 }, () => 99) },
  ...Array.from({ length: 120 }, (_, i) => ({ span: 1 + i % 10, list: Array.from({ length: 1 + i % 12 }, () => whole(-20, 40)) }))];
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
const last = ({ list, span }, i) => list.slice(Math.max(0, i + 1 - span), i + 1), sum = list => list.reduce((a, b) => a + b, 0), averages = input => input.list.map((_, i) => sum(last(input, i)) / last(input, i).length);

test('both solutions give the average of the last numbers', () => {
  for (const kind of ['queue', 'ring']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [averages(input), true, false], `${kind} on ${JSON.stringify(input)}`);
  }
});

test('dividing by size is wrong until the window is full, and whole numbers lose what is after the point', () => {
  for (const input of inputs) {
    const want = averages(input);
    for (const [kind, value] of [['size', i => sum(last(input, i)) / input.span], ['whole', i => Math.trunc(want[i]) + 0]]) {
      const { answer, right, wrong, steps } = trace(kind, input), own = input.list.map((_, i) => value(i));
      assert.deepEqual(answer, own, `${kind} on ${JSON.stringify(input)}`);
      assert.equal(wrong, own.filter((v, i) => v !== want[i]).length);
      assert.equal(right, !wrong);
      assert.equal(steps.filter(step => step.bad && step.lines[0] === 'ret').length, wrong);
    }
  }
});

test('when an average is taken, the last numbers stand in the window, and in the ring each has its place', () => every((kind, input, run, about) => {
  run.steps.filter(step => step.lines[0] === 'ret').forEach((step, i) => {
    const want = last(input, i), first = i + 1 - want.length;
    if (kind === 'ring') want.forEach((v, k) => assert.deepEqual(step.at[first + k].col, (first + k) % input.span, about));
    assert.deepEqual(kind === 'ring' ? standing(run, step, 1).sort((a, b) => a - b) : standing(run, step, 1), kind === 'ring' ? want.sort((a, b) => a - b) : want, `number ${i}, ${about}`);
    assert.equal(step.sum, sum(want), about);
  });
}));

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, averages(input), site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, wrong }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.wrong, quiet.steps.length], [answer, wrong, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(";");
            MovingAverage average = new MovingAverage(Integer.parseInt(part[0]));
            List<Double> got = new ArrayList<>();
            for (String val : part[1].split(",")) got.add(average.next(Integer.parseInt(val)));
            return got.toString();
        }
    }`, cases.map(([kind, { list, span }]) => [kind, `${span};${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i].map(v => v + 0), trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const stream = share => ({ k }, pick) => `${k};${Array.from({ length: k * share }, () => `next ${pick(-999, 999)}`)}`;
costTests(site, {
  inputs: { long: stream(3), short: stream(.5) }, sizes: [64, 256, 1024].map(k => ({ k })),
  java: { answer: 'static void answer(String line) throws Exception { String[] part = line.split(";"); Series.run(new MovingAverage(Integer.parseInt(part[0])), part[1]); }' }
});
