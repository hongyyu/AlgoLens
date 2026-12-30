/* Design Hit Counter without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('design-hit-counter', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(362), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// time goes on by nothing, by a little, by exactly 300 seconds or by more
function some(n) {
  let t = whole(1, 400);
  return Array.from({ length: n }, () => { t += [0, whole(0, 9), whole(60, 299), 300, whole(301, 900)][whole(0, 4)]; return [random() < .6 ? 'hit' : 'getHits', t]; });
}
const inputs = [[['hit', 1], ['hit', 2], ['hit', 3], ['getHits', 4], ['hit', 300], ['getHits', 300], ['getHits', 301]], [['getHits', 1]], [['hit', 300]], [['hit', 1], ['getHits', 301]], [['hit', 1], ['getHits', 300]],
  [['hit', 5], ['hit', 5], ['hit', 305], ['getHits', 305], ['getHits', 9999]], Array.from({ length: 14 }, (_, i) => ['hit', 280 + 3 * i]), Array.from({ length: 14 }, (_, i) => i < 13 ? ['hit', 7] : ['getHits', 306]),
  ...Array.from({ length: 160 }, (_, i) => some(1 + i % 14))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
// the hits before call i that are younger than so many seconds
const younger = (list, i, seconds) => list.slice(0, i).filter(([name, t]) => name === 'hit' && list[i][1] - t < seconds).map(([, t]) => t);
const answers = (list, seconds) => list.map(([name], i) => name === 'hit' ? undefined : younger(list, i, seconds).length);

test('both solutions count the hits of the last 300 seconds', () => {
  for (const kind of ['queue', 'buckets']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [answers(list, 300), true, false], `${kind} on ${callList(list)}`);
  }
});

test('with < in place of <=, hits that are exactly 300 seconds old are counted too', () => {
  for (const { list } of inputs) {
    const { answer, right, steps } = trace('late', { list }), want = answers(list, 300);
    assert.deepEqual(answer, answers(list, 301), callList(list));
    assert.equal(right, answer.every((value, i) => value === want[i]));
    assert.equal(!!steps.at(-1).bad, !right);
  }
});

test('when the queue answers, exactly the hits that count stand in it', () => {
  for (const [kind, seconds] of [['queue', 300], ['late', 301]]) for (const { list } of inputs) {
    const run = trace(kind, { list }), asked = list.flatMap(([name], i) => name === 'getHits' ? i : []);
    run.steps.filter(step => step.lines[0] === 'size').forEach((step, i) => {
      assert.deepEqual(standing(run, step, 0), younger(list, asked[i], seconds), `${kind} on ${callList(list)}`);
      assert.equal(step.done, asked[i]);
    });
  }
});

test('each bucket shows the last second that hit it and its hits, and the ones that count are blue', () => {
  for (const { list } of inputs) {
    const run = trace('buckets', { list }), places = [...new Set(list.filter(([name]) => name === 'hit').map(([, t]) => t % 300))].sort((a, b) => a - b);
    run.steps.filter(step => step.call).forEach((step, i) => {
      const before = list.slice(0, list[i][0] === 'hit' ? i + 1 : i).filter(([name]) => name === 'hit').map(([, t]) => t), last = places.map(place => before.findLast(t => t % 300 === place) ?? 0);
      assert.deepEqual(standing(run, step, 0), [...last, ...last.map(time => before.filter(t => t === time).length)], `call ${i} of ${callList(list)}`);
      if (list[i][0] === 'getHits') assert.deepEqual(last.map((_, col) => step.at.filter(place => !place.gone && place.sheet === 0 && place.col === col + 1).map(({ lane }) => site.LANE[lane])),
        last.map(time => Array(2).fill(time && list[i][1] - time < 300 ? 'less' : 'in')), `call ${i} of ${callList(list)}`);
    });
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, answers(input.list, 300), site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, most }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.most, quiet.steps.length], [answer, most, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new HitCounter(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${callList(input.list)}`));
});

// n hits in less than 300 seconds, and later all of them are too old
const crowd = ({ n }) => [...Array.from({ length: n }, (_, i) => `hit ${1 + Math.floor(i * 298 / n)}`), 'getHits 299', 'getHits 299', 'getHits 1000', 'hit 1001', 'getHits 1001'].join();
costTests(site, {
  inputs: { crowd, 'spread out': ({ n }, pick) => { let now = 1; return Array.from({ length: n }, (_, i) => `${i % 4 === 3 ? 'getHits' : 'hit'} ${now += pick(0, 20)}`).join(); } }, slow: { queue: crowd, late: crowd },
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new HitCounter(), line); }' }
});
