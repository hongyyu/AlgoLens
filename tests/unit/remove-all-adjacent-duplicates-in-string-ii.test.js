/* Remove All Adjacent Duplicates in String II without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('remove-all-adjacent-duplicates-in-string-ii', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(1209), inputs = [{ list: 'deeedbbcccbdaa', k: 3 }, { list: 'abcd', k: 2 }, { list: 'pbbcggttciiippooaais', k: 2 }, { list: 'a'.repeat(16), k: 2 }, { list: 'a'.repeat(16), k: 9 }, { list: 'a', k: 2 }];
for (let i = 0; i < 240; i++) { let list = ''; while (list.length < 1 + i % 16) list += 'abc'[Math.floor(random() * (2 + i % 2))].repeat(1 + Math.floor(random() * 4)); inputs.push({ list: list.slice(0, 1 + i % 16), k: 2 + i % 4 }); }
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}, k = ${input.k}`); };
const group = k => RegExp(`(.)\\1{${k - 1}}`), left = ({ list, k }) => { while (group(k).test(list)) list = list.replace(group(k), ''); return list; };

test('both solutions take out groups of k until there are none', () => {
  for (const kind of ['stack', 'place']) for (const input of inputs) {
    const { answer, right, went, steps } = trace(kind, input), want = left(input);
    assert.deepEqual([answer, right, went, steps.some(step => step.bad)], [want, true, input.list.length - want.length, false], `${kind} on ${JSON.stringify(input)}`);
  }
});

test('looking just once leaves the groups that come together later', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('once', input), once = input.list.replace(/(.)\1*/g, run => run.slice(0, run.length % input.k));
    assert.deepEqual([answer, right], [once, once === left(input)], JSON.stringify(input));
    assert.equal(!!steps.at(-1).bad, group(input.k).test(once), JSON.stringify(input));
  }
});

test('the stack has the groups of what is left so far, with how many letters each has', () => {
  for (const input of inputs) {
    const run = trace('stack', input);
    for (const step of run.steps.filter(({ lines }) => lines.includes('loop'))) {
      if (step.at.some(({ text }) => text === input.k)) continue;              // this group is about to go
      const now = left({ list: input.list.slice(0, step.done), k: input.k }), groups = now.match(/(.)\1*/g) || [];
      assert.deepEqual(standing(run, step, 0), [...groups.map(([c]) => c), ...groups.map(({ length }) => length)], `step ${step.i} of ${JSON.stringify(input)}`);
    }
  }
});

test('the answer stands on the last sheet', () => every((kind, input, run, about) => assert.equal(standing(run, run.steps.at(-1), run.board.sheets.length - 1).join(''), run.answer, about)));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, went }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.went, quiet.steps.length], [answer, went, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `public class Case { public static String run(String input) { String[] part = input.split(";"); return "\\"" + new Solution().removeDuplicates(part[0], Integer.parseInt(part[1])) + "\\""; } }`,
    cases.map(([kind, { list, k }]) => [kind, `${list};${k}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const text = letter => ({ n }, pick) => `3;${Array.from({ length: n }, (_, i) => letter(i, pick)).join('')}`;
costTests(site, {
  inputs: { mixed: text((_, pick) => 'abcdefgh'[pick(0, 7)]), same: text(() => 'a'), pairs: text(i => 'ab'[(i >> 1) % 2]), triples: text(i => 'ab'[Math.floor(i / 3) % 2]) },
  java: { answer: 'static void answer(String line) { String[] part = line.split(";"); new Solution().removeDuplicates(part[1], Integer.parseInt(part[0])); }' }
});
