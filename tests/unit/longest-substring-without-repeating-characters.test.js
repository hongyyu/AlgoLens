/* Longest Substring Without Repeating Characters without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, windowShown } from './page.js';

const site = visualizer('longest-substring-without-repeating-characters', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(3), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), once = text => new Set(text).size === text.length;
const inputs = ['abcabcbb', 'bbbbb', 'pwwkew', 'dvdf', 'abba', 'a', 'abcbdab', 'abcdefghijklmn', ...Array.from({ length: 240 }, (_, i) => Array.from({ length: 1 + i % 14 }, () => 'abcdefg'[whole(0, 1 + i % 6)]).join(''))].map(s => ({ s }));
const longest = s => { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (once(s.slice(i, j))) best = Math.max(best, j - i); return best; };

pageTests(site, {
  inputs, want: ({ s }) => longest(s), solutions: ['set', 'jump'], mistakes: { back: 60, restart: 25 }, counts: ['moves'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().lengthOfLongestSubstring(line)); }', line: ({ s }) => s }
});

test('the window is blue, and what the set has is what is in the window', () => {
  for (const { s } of inputs) for (const kind of ['set', 'jump', 'back', 'restart']) {
    const run = trace(kind, { s }), about = `${kind} on ${s}`;
    const old = ({ lines, seen }, i) => lines.includes('remove') && s[i] === s[seen - 1];                    // the letter that has to go before the new one can join is amber too
    windowShown(run, site, { n: s.length, others: old }, about);
    if (kind === 'set') for (const step of run.steps) if (step.lines[0] === 'add') assert.deepEqual(standing(run, step, 1).sort(), [...s.slice(+step.vars.start.match(/\d+/)[0], step.seen)].sort(), about);
  }
});

test('in the end a longest window is blue, in every version', () => {
  for (const { s } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const blue = trace(kind, { s }).steps.at(-1).at.slice(0, s.length).flatMap(({ lane }, i) => site.LANE[lane] === 'less' ? i : []);
    assert.equal(blue.length, longest(s), `${kind} on ${s}`);
    assert.ok(blue.every((i, k) => i === blue[0] + k) && once(s.slice(blue[0], blue.at(-1) + 1)), `${kind} on ${s}`);
  }
});
