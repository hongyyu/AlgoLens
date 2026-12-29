/* Valid Palindrome II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('valid-palindrome-ii', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(680), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), back = s => [...s].reverse().join('');
const some = i => { const n = 1 + i % 13, half = Array.from({ length: Math.ceil(n / 2) }, () => 'abcd'[whole(0, 1 + i % 3)]), text = [...half, ...half.toReversed().slice(n % 2)]; if (i % 4) text.splice(whole(0, text.length), 0, 'abcd'[whole(0, 1 + i % 3)]); if (i % 5 === 0) text[whole(0, text.length - 1)] = 'x'; return text.join('').slice(0, 14); };
const inputs = ['aba', 'abca', 'abc', 'cuppucu', 'acuppucua', 'a', 'ab', 'aab', 'baa', 'abcdef', 'deeee', 'eeeed', ...Array.from({ length: 240 }, (_, i) => some(i))].map(s => ({ s }));
const fits = s => s === back(s) || [...s].some((_, i) => { const rest = s.slice(0, i) + s.slice(i + 1); return rest === back(rest); });

pageTests(site, {
  inputs, want: ({ s }) => fits(s), solutions: ['both', 'each'], mistakes: { left: 30, next: 3 }, counts: ['looks'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().validPalindrome(line)); }', line: ({ s }) => s }
});

test('at most one letter is left out at a time, and it stands in front', () => {
  for (const { s } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { s });
    for (const step of run.steps) {
      const out = step.at.flatMap(({ sheet }, i) => sheet ? i : []);
      assert.ok(out.length <= 1, `step ${step.i}, ${kind} on ${s}`);
      assert.equal(step.gone, out.length ? s[out[0]] : '-');
    }
  }
});

test('in the end, what is blue reads the same from both sides', () => {
  for (const { s } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { s }), row = standing(run, run.steps.at(-1), 0).join(''), lanes = run.steps.at(-1).at.filter(({ sheet }) => !sheet).map(({ lane }) => LANE[lane]);
    if (fits(s)) assert.ok(row === back(row) && row.length >= s.length - 1 && lanes.every(lane => lane === 'less'), `${kind} on ${s}`); else assert.ok(!lanes.includes('less'), `${kind} on ${s}`);
  }
});
