/* Valid Parentheses without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('valid-parentheses', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(20), TYPES = '()[]{}', some = n => Array.from({ length: n }, () => TYPES[Math.floor(random() * 6)]).join('');
// a text with n pairs that fit
const nest = n => { if (!n) return ''; const k = Math.floor(random() * n), t = Math.floor(random() * 3) * 2; return TYPES[t] + nest(k) + TYPES[t + 1] + nest(n - 1 - k); };
const short = ['']; for (const s of short) if (s.length < 3) short.push(...[...TYPES].map(c => s + c));                // every text of up to three brackets
const inputs = [...short.slice(1), '([)]', '{[]}', '([{', '{()[(])}', '('.repeat(16), ...Array.from({ length: 40 }, (_, i) => some(4 + i % 13)), ...Array.from({ length: 60 }, (_, i) => nest(1 + i % 8)), ...Array.from({ length: 40 }, (_, i) => { const s = nest(2 + i % 7), k = i % s.length; return s.slice(0, k) + s.slice(k + 1); })].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}`); };
// take out pairs that stand together until there are none
const rest = s => { for (let was; was !== s;) { was = s; s = s.replace(/\(\)|\[\]|\{\}/g, ''); } return s; };
const counted = s => { const n = [0, 0, 0]; for (const c of s) { const i = TYPES.indexOf(c); n[i >> 1] += i % 2 ? -1 : 1; if (n[i >> 1] < 0) return false; } return n.every(v => !v); };

test('both solutions say whether the text is valid', () => {
  for (const kind of ['open', 'close']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [!rest(list), true, false], `${kind} on ${list}`);
  }
});

test('counting takes every order, and leaving out the last check takes what was never closed', () => {
  for (const { list } of inputs) for (const [kind, says] of [['count', counted(list)], ['rest', !/[)\]}]/.test(rest(list))]]) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right], [says, says === !rest(list)], `${kind} on ${list}`);
    if (!right) assert.ok(steps.at(-1).bad && steps.some(step => step.bad), `${kind} on ${list}`);
  }
});

test('the stack has the brackets that are open, or what has to close them', () => {
  for (const { list } of inputs) for (const kind of ['open', 'close']) {
    const run = trace(kind, { list });
    run.steps.filter(step => step.lines.includes('loop') && !step.at.some(({ lane, gone }) => !gone && site.LANE[lane] === 'equal')).forEach((step, i) => {
      const open = rest(list.slice(0, i + 1));
      assert.deepEqual(standing(run, step, 0).join(''), kind === 'open' ? open : [...open].map(c => TYPES[TYPES.indexOf(c) + 1]).join(''), `${kind} on ${list}, step ${step.i}`);
    });
  }
});

test('in the end, the brackets in blue are those that were never closed', () => every((kind, input, run, about) => {
  const last = run.steps.at(-1), lanes = last.at.filter(({ sheet }) => sheet === 1).map(({ lane }) => site.LANE[lane]);
  if (!lanes.includes('equal')) assert.equal(lanes.filter(lane => lane === 'less').length, standing(run, last, 0).length, about);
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
  const got = runJava(programs, 'public class Case { public static String run(String input) { return String.valueOf(new Solution().isValid(input)); } }', cases.map(([kind, { list }]) => [kind, list]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.list}`));
});

costTests(site, {
  inputs: { nested: ({ n }) => '('.repeat(n / 2) + ')'.repeat(n / 2), open: ({ n }) => '['.repeat(n), 'side by side': ({ n }) => '{}'.repeat(n / 2) },
  java: { answer: 'static void answer(String line) { new Solution().isValid(line); }' }
});
