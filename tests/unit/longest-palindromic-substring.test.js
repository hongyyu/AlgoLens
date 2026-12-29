/* Longest Palindromic Substring without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('longest-palindromic-substring', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(5), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), same = s => s === [...s].reverse().join('');
const inputs = ['babad', 'cbbd', 'a', 'ab', 'dabbacbbad', 'abcddacba', 'aaaaaaaaaa', 'racecar', 'abxyba', ...Array.from({ length: 40 }, (_, i) => { const part = 'abcde'.slice(0, 2 + i % 3); return `${part}${'xyz'.slice(i % 2, 3)}${[...part].reverse().join('')}`; }), ...Array.from({ length: 200 }, (_, i) => Array.from({ length: 1 + i % 10 }, () => 'abcd'[whole(0, i % 4)]).join(''))].map(s => ({ s }));
const longest = s => { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (same(s.slice(i, j))) best = Math.max(best, j - i); return best; };

pageTests(site, {
  inputs, accepts: ({ s }, answer) => s.includes(answer) && same(answer) && answer.length === longest(s), solutions: ['grow', 'table'], mistakes: { odd: 40, back: 20 }, counts: ['looks'],
  java: { answer: 'static String answer(String line) { return "\\"" + new Solution().longestPalindrome(line) + "\\""; }', line: ({ s }) => s }
});

test('what is blue in the text is always the same from both sides', () => {
  for (const { s } of inputs) for (const kind of ['grow', 'odd']) {
    const run = trace(kind, { s });
    for (const step of run.steps) {
      const [tray] = step.trays[0] || [];
      if (tray) assert.ok(same(s.slice(tray[1], tray[2])), `step ${step.i}, ${kind} on ${s}`);
      if (step.best) assert.ok(same(standing(run, step, 1).join('')) && standing(run, step, 1).length === step.best, `the longest so far in step ${step.i}, ${kind} on ${s}`);
    }
  }
});

test('the table has the length of every part that fits, and 0 for the others', () => {
  for (const { s } of inputs) {
    const run = trace('table', { s }), last = run.steps.at(-1), n = s.length;
    const cells = last.at.flatMap((place, id) => place.sheet && !place.gone ? [[place.row, place.col - 1, place.text ?? run.blocks[id].marks[0], LANE[place.lane]]] : []);
    assert.equal(cells.length, n * (n + 1) / 2);
    for (const [i, j, v] of cells) assert.equal(v, same(s.slice(i, j + 1)) ? j - i + 1 : 0, `${i}, ${j} of ${s}`);
    assert.deepEqual(cells.filter(([, , , lane]) => lane === 'less').map(([, , v]) => v), [longest(s)], s);
  }
});
