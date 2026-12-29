/* Palindromic Substrings without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('palindromic-substrings', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(647), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), same = s => s === [...s].reverse().join('');
const inputs = ['abc', 'aaa', 'a', 'abaab', 'aaaaaaaa', 'abcdefgh', 'racecar', ...Array.from({ length: 200 }, (_, i) => Array.from({ length: 1 + i % 8 }, () => 'abcde'[whole(0, i % 5)]).join(''))].map(s => ({ s }));
const parts = s => [...s].flatMap((_, i) => Array.from({ length: s.length - i }, (_, k) => s.slice(i, i + k + 1))).filter(same);

pageTests(site, {
  inputs, want: ({ s }) => parts(s).length, solutions: ['grow', 'each'], mistakes: { odd: 90, once: 100 }, counts: ['looks'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().countSubstrings(line)); }', line: ({ s }) => s }
});

test('the numbers in front add up to what is counted, and the set has each palindrome once', () => {
  for (const { s } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { s });
    for (const step of run.steps) {
      const front = standing(run, step, 1), about = `step ${step.i}, ${kind} on ${s}`;
      if (kind === 'once') assert.equal(front.length, step.total, about); else assert.equal(front.reduce((a, b) => a + b, 0), step.total, about);
    }
    if (kind === 'once') assert.deepEqual(standing(run, run.steps.at(-1), 1).sort(), [...new Set(parts(s))].sort(), s);
  }
});
