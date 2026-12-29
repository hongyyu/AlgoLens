/* Longest Repeating Substring without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('longest-repeating-substring', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(1062), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = ['abcd', 'abbaba', 'aabcaabdaa', 'aaaaa', 'a', 'aa', 'ab', 'banana', 'papapa', 'abcdefghij', 'aaaaaaaaaa', ...Array.from({ length: 260 }, (_, i) => Array.from({ length: 1 + i % 10 }, () => 'abcd'[whole(0, 1 + i % 3)]).join(''))].map(s => ({ s }));
// every text of the string, and where it comes
const longest = s => { for (let length = s.length - 1; length > 0; length--) for (let i = 0; i + length <= s.length; i++) if (s.indexOf(s.slice(i, i + length), i + 1) >= 0) return length; return 0; };

pageTests(site, {
  inputs, want: ({ s }) => longest(s), solutions: ['search', 'table'], mistakes: { apart: 60, last: 40 }, counts: ['rounds'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().longestRepeatingSubstring(line)); }', line: ({ s }) => s }
});

test('a round puts texts of its length into seen, each of them once', () => {
  for (const kind of ['search', 'apart', 'last']) for (const { s } of inputs) {
    const run = trace(kind, { s }), about = `${kind} on ${s}`;
    for (const step of run.steps) {
      const texts = standing(run, step, 1);
      assert.equal(new Set(texts).size, texts.length, `step ${step.i}, ${about}`);
      if (step.vars.mid && texts.length) for (const text of texts) assert.ok(text.length === +step.vars.mid.match(/\d+/)[0] && s.includes(text), `step ${step.i}, ${about}`);
    }
  }
});

test('in the end, the text that comes twice is blue', () => {
  for (const kind of ['search', 'table']) for (const { s } of inputs) {
    const { steps, answer } = trace(kind, { s }), blue = [...s].map((_, i) => LANE[steps.at(-1).at[i].lane] === 'less');
    assert.equal(blue.some(Boolean), answer > 0, s);
    if (!answer) continue;
    const text = steps.at(-1).say.match(/"(\w+)"/)[1], first = s.indexOf(text), again = s.indexOf(text, first + 1);
    assert.equal(text.length, answer, s);
    assert.deepEqual(blue, [...s].map((_, i) => i >= first && i < first + answer || i >= again && i < again + answer), `${text} in ${s}, ${kind}`);
  }
});

test('the table counts the equal letters back from both places', () => {
  for (const { s } of inputs) {
    const run = trace('table', { s });
    for (const { row, col, sheet, gone } of run.steps.at(-1).at) if (sheet && !gone) assert.equal(s[row], s[col - 1], s);
    const cells = run.steps.at(-1).at.flatMap((place, id) => place.sheet ? [[place.row, place.col - 1, run.blocks[id].marks[0]]] : []);
    for (const [i, j, v] of cells) { let same = 0; while (i - same >= 0 && s[i - same] === s[j - same]) same++; assert.equal(v, same, `${i} and ${j} in ${s}`); }
  }
});
