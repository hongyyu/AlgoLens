/* The input, the tabs and the numbers of Word Pattern. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const pairs = ({ pattern, list }) => new Set([...pattern].map((c, i) => `${c} ${list[i]}`)).size, different = list => new Set(list).size;
visualizer('word-pattern', {
  opens: { boxes: { pattern: 'abbaca', list: 'dog cat cat dog dog dog' }, say: 'dog already belongs to a, but here it comes with c. So the text does not fit.', line: 'if (letterOf.getOrDefault(words[i], c) != c) return false;', heading: 'pattern = "abbaca", s = "dog cat cat dog dog dog"', meter: ['4 of 6', '2 letters'] },
  tabs: { 'Two maps': 'false', 'Last places': 'false', 'One map only': 'true, wrong', 'Length not checked': 'false, right by luck' },
  mistakes: { 'One map only': 'c is new, so it stands for dog now. But a does too, and nobody looks.' },
  ends: {
    'Two maps': 'Done. The answer is false, because the text does not fit the pattern.', 'Last places': 'Done. The answer is false, because the text does not fit the pattern.',
    'One map only': 'This version says true. But two letters stand for the same word, and that does not fit.', 'Length not checked': 'Right by luck: there are as many words as letters.'
  },
  typed: [[{ pattern: '"abba"', list: '"dog cat cat dog"' }, { pattern: 'abba', list: 'dog cat cat dog' }], [{ pattern: ' aaa ', list: 'aa,  aa' }, { pattern: 'aaa', list: 'aa aa' }]],
  refused: [
    ['pattern', '', 'Type 1 to 10 characters. This has 0.'], ['pattern', 'abcdefghijk', 'Type 1 to 10 characters. This has 11.'], ['pattern', 'aBba', '"B" won\'t work. Use only small letters.'], ['list', '', 'Type 1 to 10 words. This has 0.'],
    ['list', 'dog Cat', '"Cat" won\'t work. Use small letters, up to 6 in a word.'], ['list', 'elephant', '"elephant" won\'t work. Use small letters, up to 6 in a word.']
  ],
  fills: {
    'It fits': values => values.pattern.length === values.list.length && pairs(values) === different(values.pattern) && pairs(values) === different(values.list),
    'Shared word': ({ pattern, list }, n) => n < 2 || pattern.length === n && [...pattern].some((c, i) => [...pattern].some((d, j) => c !== d && list[i] === list[j])),            // so one map alone is always wrong
    'One too many': ({ pattern, list }, n) => n < 2 || pattern.length === n - 1 && list.length === n
  },
  size: ({ list }) => list.length,
  most: 10,
  longest: { pattern: 'wxyzwxyzwy', list: ['monkey', 'rabbit', 'parrot', 'lizard', 'monkey', 'rabbit', 'parrot', 'lizard', 'monkey', 'rabbit'] }
});

test('a word too many only counts if the length is checked', async ({ page }) => {
  await type(page, { pattern: 'ab', list: 'dog cat dog' });
  await expect(tab(page, 'Two maps').locator('small')).toHaveText('false');
  await expect(tab(page, 'Last places').locator('small')).toHaveText('false');
  await tab(page, 'Length not checked').click();
  await expect(tab(page, 'Length not checked').locator('small')).toHaveText('true, wrong');
  await expect(page.locator('#lines em.equal')).toHaveText(/^\/\/ Mistake: /);
});
