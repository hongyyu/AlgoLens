/* Longest Palindrome without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('longest-palindrome', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(409), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), many = (s, c) => s.split(c).length - 1;
const inputs = ['abccccdd', 'a', 'bananas', 'aA', 'aaa', 'ccc', 'abcdefghijklmn', 'aabbccddeeffgg', ...Array.from({ length: 240 }, (_, i) => Array.from({ length: 1 + i % 14 }, () => 'abcABC'[whole(0, i % 6)]).join(''))].map(s => ({ s }));
const longest = s => { const pairs = [...new Set(s)].reduce((sum, c) => sum + 2 * Math.floor(many(s, c) / 2), 0); return pairs < s.length ? pairs + 1 : pairs; };

pageTests(site, {
  inputs, want: ({ s }) => longest(s), solutions: ['pairs', 'set'], mistakes: { odd: 80, middle: 120 }, counts: [],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().longestPalindrome(line)); }', line: ({ s }) => s }
});

test('at every step, the letters in front read the same from both sides, but for the middle', () => {
  for (const { s } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { s });
    for (const step of run.steps) {
      const row = standing(run, step, 2), about = `step ${step.i}, ${kind} on ${s}`;
      assert.deepEqual(row, row.toReversed(), about);
      assert.deepEqual([...row, ...standing(run, step, 0)].sort(), [...s].sort(), `no letter is lost, ${about}`);
      assert.equal(row.length, step.used, about);
    }
    assert.equal(standing(run, run.steps.at(-1), 2).length, longest(s), `${kind} on ${s}`);
  }
});

test('the set has the letters that still wait for a partner', () => {
  for (const { s } of inputs) {
    const run = trace('set', { s });
    run.steps.filter(step => step.vars.loop).forEach((step, i) => assert.deepEqual(standing(run, step, 1).sort(), [...new Set(s)].filter(c => many(s.slice(0, i + 1), c) % 2).sort(), `step ${step.i} on ${s}`));
  }
});
