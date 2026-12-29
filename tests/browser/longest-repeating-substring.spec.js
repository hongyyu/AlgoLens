/* The input, the tabs and the numbers of Longest Repeating Substring. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-repeating-substring', {
  opens: { boxes: { s: 'banana' }, say: 'ana is in seen already. It came at place 1, and comes again at place 3.', line: 'if (!seen.add(s.substring(i, i + length))) return true;', heading: 'longestRepeatingSubstring("banana")', meter: ['1 of 2', '0 letters'] },
  tabs: { 'Search the length': '2 rounds', 'Table of equal letters': '5 rows', 'No overlap': 'Wrong', 'Last one forgotten': 'Wrong' },
  mistakes: { 'No overlap': 'ana came at place 1 already, but it overlaps. This version does not count that.', 'Last one forgotten': 'The loop ends before "ana", the last text. But it is in seen already.' },
  ends: {
    'Search the length': 'Done. "ana" comes twice, and nothing with more than 3 letters does.', 'Table of equal letters': 'Done. "ana" comes twice, and nothing with more than 3 letters does.',
    'No overlap': 'Wrong answer: 2. "ana" comes twice, and has 3 letters.', 'Last one forgotten': 'Wrong answer: 2. "ana" comes twice, and has 3 letters.'
  },
  typed: [[{ s: '"abbaba"' }, { s: 'abbaba' }], [{ s: 'a a a' }, { s: 'aaa' }]],
  refused: [['s', '', 'Type 1 to 10 characters. This has 0.'], ['s', 'aB', '"B" won\'t work. Use only small letters.'], ['s', 'abcdefghijk', 'Type 1 to 10 characters. This has 11.']],
  fills: {
    Random: () => true,
    Overlapping: ({ s }) => [1, 2, 3].some(p => [...s].every((c, i) => i < p || c === s[i - p])),
    'Each letter once': ({ s }) => new Set(s).size === s.length
  },
  size: ({ s }) => s.length,
  most: 10,
  longest: { s: 'mmmmmmmmmm' }
});

test('if no letter comes twice, the answer is 0', async ({ page }) => {
  await type(page, { s: 'cat' });
  await expect(page.locator('#k-apart small, #k-last small')).toHaveText(['Right by luck', 'Right by luck']);
  for (const [name, say] of [['Search the length', 'Done. No letter comes twice, so the answer is 0.'], ['Table of equal letters', 'Done. No letter comes twice, so the answer is 0.'], ['No overlap', 'Right by luck: nothing comes twice at all.']]) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
