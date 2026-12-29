/* Valid Palindrome without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('valid-palindrome', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(125), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), clean = s => s.toLowerCase().replace(/[^a-z0-9]/g, ''), back = s => [...s].reverse().join('');
const some = i => { const n = 1 + i % 16, half = Array.from({ length: Math.ceil(n / 2) }, () => 'abAB1'[whole(0, 4)]), text = [...half, ...half.toReversed().slice(n % 2)].map(c => i % 2 || whole(0, 3) ? c : c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()); for (let k = i % 4; k > 0; k--) text.splice(whole(0, text.length), 0, ' ,.-'[whole(0, 3)]); if (i % 3 === 0) text[whole(0, text.length - 1)] = 'x'; return text.join(''); };
const inputs = ['A man, a plan, a canal: Panama', 'race a car', ' ', "Madam, I'm Adam", 'No lemon, no melon', '0P', 'a', '.,', 'ab', 'Aa', 'a,', ...Array.from({ length: 220 }, (_, i) => some(i))].map(s => ({ s }));
const same = ({ s }) => clean(s) === back(clean(s));

pageTests(site, {
  inputs, want: same, solutions: ['ends', 'clean'], mistakes: { caps: 40, spaces: 25 }, counts: ['pairs', 'read'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().isPalindrome(line)); }', line: ({ s }) => s }
});

test('blue is what was equal, from the outside to the middle, and signs outside are white', () => {
  for (const { s } of inputs) for (const kind of ['ends', 'caps']) {
    const run = trace(kind, { s });
    for (const step of run.steps) if (step.vars.start && !step.bad) {
      const [left, right] = step.vars.start.match(/-?\d+/g).map(Number);
      [...s].forEach((c, i) => { if (i < left || i > right) assert.equal(LANE[step.at[i].lane], /[a-zA-Z0-9]/.test(c) ? 'less' : 'done', `place ${i} in step ${step.i}, ${kind} on ${s}`); });
    }
  }
});

test('the clean text stands in front, and backwards before that', () => {
  for (const { s } of inputs) {
    const run = trace('clean', { s }), last = run.steps.at(-1);
    assert.deepEqual([standing(run, last, 1).join(''), standing(run, last, 2).join('')], [clean(s), back(clean(s))], s);
  }
});
