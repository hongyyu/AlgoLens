/* Minimum Remove to Make Valid Parentheses without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('minimum-remove-to-make-valid-parentheses', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(1249), short = [''];
for (const s of short) if (s.length < 5) short.push(...[...'()a'].map(c => s + c));                                       // every text of up to five characters
const inputs = [...short.slice(1), 'a)b(c(d)e', 'lee(t(c)o)de)', '('.repeat(16), ')'.repeat(16), 'abcdefghijklmnop', ...Array.from({ length: 80 }, (_, i) => Array.from({ length: 6 + i % 11 }, () => '(()))ab'[Math.floor(random() * 7)]).join(''))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}`); };
// what is left of the brackets once every pair that fits is out: these are too many
const extra = s => { s = s.replace(/[a-z]/g, ''); while (s.includes('()')) s = s.replace('()', ''); return s; };
// whether part is s with some of its characters taken out
const within = (part, s) => { let i = 0; for (const c of s) if (c === part[i]) i++; return i === part.length; };

test('both solutions take out as few brackets as possible, and no letter', () => {
  for (const kind of ['stack', 'passes']) for (const { list } of inputs) {
    const { answer, right, removed, steps } = trace(kind, { list }), about = `${kind} on ${list}`;
    assert.equal(extra(answer), '', about);
    assert.ok(within(answer, list), about);
    assert.equal(answer.replace(/[()]/g, ''), list.replace(/[()]/g, ''), about);
    assert.deepEqual([list.length - answer.length, removed, right, steps.some(step => step.bad)], [extra(list).length, extra(list).length, true, false], about);
  }
});

test('with one pass only, every ( that was never closed is still there', () => {
  for (const { list } of inputs) {
    const { answer, right, steps } = trace('half', { list }), open = extra(list).replace(/\)/g, '');
    assert.equal(extra(answer), open, list);
    assert.deepEqual([right, !!steps.at(-1).bad], [!open, !!open], list);
    assert.equal(steps.at(-1).at.filter(({ lane, gone, sheet }) => !gone && sheet === 2 && site.LANE[lane] === 'equal').length, open.length, list);
  }
});

test('the answer stands on the last sheet, and what was taken out is still on the one before', () => every((kind, input, run, about) => {
  const last = run.steps.at(-1);
  assert.equal(standing(run, last, 2).join(''), run.answer, about);
  assert.equal(standing(run, last, 1).length, run.removed, about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, removed }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.removed, quiet.steps.length], [answer, removed, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, 'public class Case { public static String run(String input) { return "\\"" + new Solution().minRemoveToMakeValid(input) + "\\""; } }', cases.map(([kind, { list }]) => [kind, list]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list}`));
});

costTests(site, {
  inputs: { mixed: ({ n }, pick) => Array.from({ length: n }, () => '()ab'[pick(0, 3)]).join(''), open: ({ n }) => '('.repeat(n), closed: ({ n }) => ')'.repeat(n), letters: ({ n }) => 'a'.repeat(n) },
  java: { answer: 'static void answer(String line) { new Solution().minRemoveToMakeValid(line); }' }
});
