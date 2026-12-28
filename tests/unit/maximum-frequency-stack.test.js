/* Maximum Frequency Stack without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('maximum-frequency-stack', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(895), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
function some(n, top) { const list = []; let size = 0; while (list.length < n) { if (size && whole(0, 9) < 4) { list.push(['pop']); size--; } else { list.push(['push', whole(1, top)]); size++; } } return list; }
const inputs = [[['push', 5], ['push', 7], ['push', 5], ['push', 7], ['push', 4], ['push', 5], ['pop'], ['pop'], ['pop'], ['pop']], [['push', 5], ['push', 7], ['push', 5], ['push', 7], ['push', 4], ['pop'], ['push', 4], ['push', 4], ['push', 7], ['pop'], ['pop']],
  [['push', 5], ['push', 5], ['pop'], ['push', 5], ['pop'], ['pop']], [['push', 0]], Array.from({ length: 14 }, () => ['push', 9]), Array.from({ length: 14 }, (_, i) => i < 7 ? ['push', i] : ['pop']), ...Array.from({ length: 260 }, (_, i) => some(1 + i % 14, 1 + i % 4))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
// the numbers that are there, in the order in which they came, and what each pop takes out of them
function played(list) {
  const there = [], out = [], times = v => there.filter(x => x === v).length;
  for (const [name, x] of list) {
    if (name === 'push') { there.push(x); out.push(undefined); continue; }
    const most = Math.max(...there.map(times)), at = there.map(times).lastIndexOf(most);
    out.push(...there.splice(at, 1));
  }
  return { there, out };
}

test('both solutions give back the most frequent number, and the newest of those', () => {
  for (const kind of ['stacks', 'heap']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [played(input.list).out, true, false], `${kind} on ${callList(input.list)}`);
  }
  assert.deepEqual(trace('stacks', inputs[0]).answer.slice(6), [5, 7, 5, 4]);
});

test('a mistake is called wrong exactly when a pop is, or when it ends in an error', () => {
  const seen = { tie: new Set, stays: new Set };
  for (const kind of ['tie', 'stays']) for (const input of inputs) {
    const { answer, right, broken, steps } = trace(kind, input), want = played(input.list).out, about = `${kind} on ${callList(input.list)}`, fine = answer.join() === want.join();
    assert.deepEqual([right, broken, !!steps.at(-1).bad], [fine, answer.includes('error'), !fine], about);
    if (!fine) assert.ok(steps.slice(0, -1).some(step => step.bad), about);
    seen[kind].add(right ? 'right' : broken ? 'error' : 'wrong');
  }
  assert.deepEqual([[...seen.tie].sort(), [...seen.stays].sort()], [['right', 'wrong'], ['error', 'right', 'wrong']]);
  assert.deepEqual(['tie', 'stays'].map(kind => trace(kind, inputs[1]).right), [false, false], 'the calls that the page opens with');
});

test('stack 1 has every number that is there, stack 2 those that came twice, and so on', () => {
  for (const { list } of inputs) {
    const run = trace('stacks', { list });
    for (const step of run.steps.slice(1)) {
      const { there } = played(list.slice(0, step.i === run.steps.length - 1 ? list.length : step.done + 1)), want = there.map((v, i) => [there.slice(0, i + 1).filter(x => x === v).length, v]), about = `step ${step.i} on ${callList(list)}`;
      const got = step.at.map((place, id) => ({ ...place, v: run.blocks[id].marks[0] })).filter(place => !place.gone && !place.sheet).sort((a, b) => a.col - b.col || a.level - b.level).map(({ col, v }) => [col, v]);
      assert.deepEqual(got, want.map((pair, i) => [...pair, i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]).map(([col, v]) => [col, v]), about);
      const max = step.tags.find(tag => tag.name === 'max');
      if (there.length) assert.equal(step.at[max.id].col, Math.max(...want.map(([col]) => col)), about); else assert.equal(max, undefined, about);
    }
  }
});

test('the map has how often every number is there', () => {
  for (const kind of ['stacks', 'heap', 'tie']) for (const { list } of inputs) {
    const run = trace(kind, { list });
    for (const step of run.steps.slice(1, -1)) {
      const map = standing(run, step, 1), keys = map.slice(0, map.length / 2), popped = run.answer.slice(0, step.done + 1).filter(v => v !== undefined), pushed = list.slice(0, step.done + 1).flatMap(([, x]) => x ?? []), times = (all, v) => all.filter(x => x === v).length;
      assert.deepEqual(map.slice(keys.length), keys.map(v => times(pushed, v) - times(popped, v)), `step ${step.i}, ${kind} on ${callList(list)}`);
    }
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, played(input.list).out, site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, broken }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.broken, quiet.steps.length], [answer, right, broken, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new FreqStack(), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => { const { answer } = trace(kind, input); assert.deepEqual(got[i].map(v => v ?? undefined), answer.slice(0, got[i].length), `${kind} on ${callList(input.list)}`); assert.ok(answer.slice(got[i].length).every(v => v === undefined)); });
});
