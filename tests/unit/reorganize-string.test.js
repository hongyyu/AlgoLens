/* Reorganize String without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('reorganize-string', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(767), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = ['aab', 'aaab', 'possess', 'a', 'aa', 'ab', 'vvvlo', 'pepper', 'aaaaaaaaaaaa', 'abcdefghijkl', 'zzzzaaaabbbb', 'avvz', ...Array.from({ length: 260 }, (_, i) => Array.from({ length: 1 + i % 12 }, () => 'abcdefgxyz'[whole(0, i % 3 ? 1 + i % 5 : 9)]).join(''))].map(s => ({ s }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.s}`); };
const sorted = s => [...s].sort().join(''), most = s => Math.max(...[...s].map(c => s.split(c).length - 1)), beside = s => [...s].filter((c, i) => c === s[i - 1]).length;
// there is a way exactly if no letter is there on more than every other place
const fits = (s, answer) => most(s) * 2 > s.length + 1 ? answer === '' : sorted(answer) === sorted(s) && !beside(answer);

test('both solutions keep equal letters apart, or say that there is no way', () => {
  for (const kind of ['heap', 'places']) for (const { s } of inputs) {
    const { answer, right, steps } = trace(kind, { s });
    assert.ok(fits(s, answer), `${kind} on ${s} gives ${answer}`);
    assert.deepEqual([right, steps.some(step => step.bad)], [true, false], `${kind} on ${s}`);
  }
  assert.deepEqual(['heap', 'places'].map(kind => [trace(kind, inputs[0]).answer, trace(kind, inputs[1]).answer]), [['aba', ''], ['aba', '']]);
});

test('a mistake is called wrong exactly when equal letters are neighbours, or there was no way', () => {
  const seen = { early: 0, order: 0 };
  for (const kind of ['early', 'order']) for (const { s } of inputs) {
    const { answer, right, steps } = trace(kind, { s }), about = `${kind} on ${s} gives ${answer}`;
    assert.deepEqual([right, !!steps.at(-1).bad], [fits(s, answer), !right], about);
    if (kind === 'early') assert.equal(steps.slice(0, -1).filter(step => step.bad).length, beside(answer), about);
    if (!right) { seen[kind]++; assert.ok(beside(answer) && steps.slice(0, -1).some(step => step.bad), about); }
  }
  assert.ok(seen.early > 60 && seen.order > 12, JSON.stringify(seen));
});

test('every letter is somewhere all the time, and the highest pile is on top of the heap', () => every((kind, { s }, run, about) => {
  for (const step of run.steps) {
    const there = [...standing(run, step, 0), ...standing(run, step, 1)], where = `step ${step.i}, ${about}`;
    assert.equal(sorted(there.join('')), sorted(s), where);
    assert.equal(standing(run, step, 1).length, step.done, where);
    if (step.vars.result && step.i < run.steps.length - 1) assert.equal(standing(run, step, 1).join(''), step.vars.result.replace(/["·]/g, ''), where);
    if (kind !== 'heap' && kind !== 'early' || !step.i) continue;
    const high = (col, row) => step.at.filter(place => !place.sheet && place.col === col && place.row === row).length, wait = run.board.sheets[0].print[0]?.[0], nodes = step.at.filter(place => !place.sheet && !place.level && place.col !== wait), root = nodes.find(({ row }) => !row);
    if (root) for (const { col, row } of nodes) assert.ok(high(root.col, 0) >= high(col, row), where);
  }
}));

test('in the end the result is blue, and equal neighbours are pink', () => every((kind, { s }, run, about) => {
  const last = run.steps.at(-1), lanes = last.at.filter(place => place.sheet === 1).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]);
  if (!run.answer) return;
  assert.deepEqual(lanes, [...run.answer].map((c, i, all) => beside(run.answer) ? c === all[i - 1] || c === all[i + 1] ? 'equal' : 'done' : 'less'), about);
  assert.ok(s);
}));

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
  const got = runJava(programs, 'public class Case { public static String run(String input) { return "\\"" + new Solution().reorganizeString(input) + "\\""; } }', cases.map(([kind, { s }]) => [kind, s]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.s}`));
});
