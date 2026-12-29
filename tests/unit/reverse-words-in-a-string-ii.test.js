/* Reverse Words in a String II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('reverse-words-in-a-string-ii', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, layout } = site;
const random = rng(186), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), word = n => Array.from({ length: n }, () => 'abcdet'[whole(0, 5)]).join('');
const inputs = ['the sky is blue', 'a', 'cat', 'a b', 'a is', 'is a', 'eye see', 'see eye', 'a b c d e f g h', ...Array.from({ length: 240 }, (_, i) => { const words = []; for (let left = 1 + i % 16; left > 0;) { const n = Math.min(left, whole(1, 1 + i % 6)); words.push(word(left - n === 1 ? n + 1 : n)); left -= words.at(-1).length + 1; } return words.join(' '); })].map(s => ({ s }));
const shown = (run, { at }) => [...run.s].map((_, col) => { const id = at.findIndex(place => !place.gone && place.sheet === 0 && place.col === col); return at[id].text || ' '; }).join('');

pageTests(site, {
  inputs, want: ({ s }) => s.split(' ').reverse().join(' '), solutions: ['twice', 'split'], mistakes: { last: 100, once: 150 }, counts: ['moves'],
  java: { answer: 'static String answer(String line) { char[] s = line.toCharArray(); new Solution().reverseWords(s); return "\\"" + new String(s) + "\\""; }', line: ({ s }) => s }
});

test('the row in the scene has the answer at the end, and the same letters all the time while they are swapped', () => {
  for (const { s } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { s }), about = `${kind} on ${s}`, sorted = text => [...text].sort().join('');
    assert.equal(shown(run, run.steps.at(-1)), run.answer, about);
    if (kind !== 'split') for (const step of run.steps) assert.equal(sorted(shown(run, step)), sorted(s), `step ${step.i}, ${about}`);
  }
});

test('turning the row around takes a swap for every two characters, and the words as many again as they have pairs', () => {
  for (const { s } of inputs) assert.equal(trace('twice', { s }).moves, [s, ...s.split(' ')].reduce((sum, { length }) => sum + (length >> 1), 0), s);
});
