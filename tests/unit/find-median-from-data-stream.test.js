/* Find Median from Data Stream without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('find-median-from-data-stream', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(295), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), up = (a, b) => a - b;
const some = (n, low, high) => Array.from({ length: n }, (_, i) => i && whole(0, 9) < 4 ? ['findMedian'] : ['addNum', whole(low, high)]);
const inputs = [[['addNum', 1], ['addNum', 2], ['findMedian'], ['addNum', 3], ['findMedian']], [['addNum', 5], ['addNum', 8], ['findMedian'], ['addNum', 2], ['findMedian'], ['addNum', 4], ['findMedian'], ['addNum', 9], ['findMedian']], [['addNum', -1]], [['addNum', -1], ['addNum', -2], ['findMedian']],
  Array.from({ length: 14 }, (_, i) => ['addNum', 90 - i]), [['addNum', 7], ['addNum', 7], ['addNum', 7], ['findMedian']], ...Array.from({ length: 240 }, (_, i) => some(1 + i % 14, i % 4 ? 1 : -20, [6, 20, 99][i % 3]))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
const added = (list, n = list.length) => list.slice(0, n).filter(([name]) => name === 'addNum').map(([, x]) => x);
const medians = ({ list }) => list.map(([name], i) => { if (name === 'addNum') return undefined; const all = added(list, i).sort(up), half = all.length / 2; return all.length % 2 ? all[Math.floor(half)] : (all[half - 1] + all[half]) / 2; });

test('both solutions give the median', () => {
  for (const kind of ['heaps', 'sorted']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [medians(input), true, false], `${kind} on ${callList(input.list)}`);
  }
});

test('a mistake is called wrong exactly when a median is', () => {
  const seen = { turns: 0, whole: 0 };
  for (const kind of ['turns', 'whole']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), want = medians(input), about = `${kind} on ${callList(input.list)}`, off = answer.filter((v, i) => v !== want[i]).length;
    assert.deepEqual([right, !!steps.at(-1).bad], [!off, off > 0], about);
    if (kind === 'whole') { assert.deepEqual(answer, want.map(v => v === undefined ? v : Math.trunc(v) + 0), about); assert.equal(steps.filter(step => step.bad).length, off && off + 1, about); }
    if (off) { seen[kind]++; assert.ok(steps.slice(0, -1).some(step => step.bad), about); }
  }
  assert.ok(seen.turns > 40 && seen.whole > 60, JSON.stringify(seen));
});

test('no number of the smaller half is larger than one of the other, and both are as large, or small has one more', () => {
  for (const kind of ['heaps', 'whole']) for (const { list } of inputs) {
    const run = trace(kind, { list });
    for (const step of run.steps.slice(1).filter(step => !['one', 'three'].includes(step.lines[0]))) {
      const of = lane => step.at.flatMap((place, id) => !place.gone && !place.sheet && LANE[place.lane] === lane ? run.blocks[id].marks[0] : []), small = of('less'), large = of('greater'), about = `step ${step.i}, ${kind} on ${callList(list)}`;
      const done = step.i === run.steps.length - 1 ? list.length : step.done + (step.call ? 1 : 0);
      assert.deepEqual([...small, ...large].sort(up), added(list, done).sort(up), about);
      assert.ok([0, 1].includes(small.length - large.length) && (!large.length || Math.max(...small) <= Math.min(...large)), about);
      assert.deepEqual(step.tags.map(({ name, id }) => [name, run.blocks[id].marks[0]]), [...small.length ? [['small', Math.max(...small)]] : [], ...large.length ? [['large', Math.min(...large)]] : []], about);
    }
  }
});

test('the list is sorted after every call', () => {
  for (const { list } of inputs) {
    const run = trace('sorted', { list });
    for (const step of run.steps.slice(1, -1)) assert.deepEqual(standing(run, step, 0), added(list, step.done + 1).sort(up), `step ${step.i} on ${callList(list)}`);
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, medians(input), site, about, String)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, work }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.work, quiet.steps.length], [answer, right, work, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new MedianFinder(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i].map(v => v ?? undefined), trace(kind, input).answer, `${kind} on ${callList(input.list)}`));
});
