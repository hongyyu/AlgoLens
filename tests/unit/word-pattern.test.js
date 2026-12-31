/* Word Pattern without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('word-pattern', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(290), one = all => all[Math.floor(random() * all.length)], short = [''];
for (const s of short) if (s.length < 4) short.push(...[...'ab'].map(c => s + c));                                        // every pattern of up to four letters, and every text of up to four words
const texts = short.slice(1).map(s => [...s].map(c => ({ a: 'dog', b: 'cat' })[c])), WORDS = ['dog', 'cat', 'fish', 'cow'];
const inputs = [...short.slice(1).flatMap(pattern => texts.map(list => [pattern, list])), ['abbaca', ['dog', 'cat', 'cat', 'dog', 'dog', 'dog']], ['aaa', ['aa', 'aa', 'aa', 'aa']],
  ...Array.from({ length: 200 }, (_, i) => { const word = {}, pattern = Array.from({ length: 2 + i % 9 }, () => one('abcd')); return [pattern.join(''), pattern.map(c => random() < .1 ? one(WORDS) : word[c] ||= one(WORDS))]; })].map(([pattern, list]) => ({ pattern, list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.pattern} and ${input.list}`); };
// one letter for one word, and one word for one letter
const pairs = ({ pattern, list }, n = list.length) => new Set(Array.from({ length: n }, (_, i) => `${pattern[i]} ${list[i]}`)).size, different = all => new Set(all).size;
const oneWord = (input, n) => pairs(input, n) === different(input.pattern.slice(0, n)), oneLetter = (input, n) => pairs(input, n) === different(input.list.slice(0, n));
const fits = input => input.pattern.length === input.list.length && oneWord(input) && oneLetter(input);

test('both solutions say whether the text fits the pattern', () => {
  for (const kind of ['two', 'last']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [fits(input), true, false], `${kind} on ${input.pattern} and ${input.list}`);
  }
});

test('with one map two letters can have the same word, and without the length something can be left over', () => {
  for (const input of inputs) {
    const n = Math.min(input.pattern.length, input.list.length), same = input.pattern.length === input.list.length;
    for (const [kind, says] of [['one', same && oneWord(input)], ['length', oneWord(input, n) && oneLetter(input, n)]]) {
      const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.pattern} and ${input.list}`;
      assert.deepEqual([answer, right, !!steps.at(-1).bad], [says, says === fits(input), says !== fits(input)], about);
    }
  }
});

test('the map has the pairs that were checked, or where each letter and each word came last', () => {
  for (const input of inputs) {
    const { pattern, list } = input;
    for (const step of trace('two', input).steps.filter(step => step.done)) {
      const run = trace('two', input), keys = [...new Set(pattern.slice(0, step.done))];
      assert.deepEqual(standing(run, run.steps[step.i], 0), [...keys, ...keys.map(c => list[pattern.indexOf(c)])], `two at step ${step.i} on ${pattern} and ${list}`);
    }
    const run = trace('last', input);
    for (const step of run.steps.filter(step => step.done)) [[...pattern], list].forEach((all, sheet) => {
      const seen = all.slice(0, step.done), keys = [...new Set(seen)];
      assert.deepEqual(standing(run, step, sheet), [...keys, ...keys.map(v => seen.lastIndexOf(v))], `last at step ${step.i} on ${pattern} and ${list}`);
    });
  }
});

test('the answer is noted beside the line that returns it', () => every((kind, input, { steps, answer }, about) => {
  const { vars, lines } = steps.at(-1), line = listing(kind).find(({ key }) => key === lines[0]).text;
  assert.equal(vars[lines[0]], `${answer}`, about);
  assert.ok(line.includes(`return ${answer};`), about);
  assert.ok(answer || !('ret' in vars), about);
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
  const got = runJava(programs, 'public class Case { public static String run(String input) { String[] part = input.split(" ", 2); return String.valueOf(new Solution().wordPattern(part[0], part[1])); } }', cases.map(([kind, { pattern, list }]) => [kind, `${pattern} ${list.join(' ')}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer, `${kind} on ${input.pattern} and ${input.list}`));
});

const ANIMALS = ['dog', 'fish', 'cat', 'bird', 'mouse'];
const pattern = letters => `${letters.map(i => 'abcde'[i]).join('')};${letters.map(i => ANIMALS[i]).join(' ')}`;
costTests(site, {
  inputs: { fits: ({ n }, pick) => pattern(Array.from({ length: n / 4 }, () => pick(0, 4))), 'one word': ({ n }) => pattern(Array(n / 4).fill(0)), 'does not fit': ({ n }, pick) => `ab${pattern(Array.from({ length: n / 4 }, () => pick(0, 4)))}` },
  java: { answer: 'static void answer(String line) { String[] part = line.split(";"); new Solution().wordPattern(part[0], part[1]); }' }
});
