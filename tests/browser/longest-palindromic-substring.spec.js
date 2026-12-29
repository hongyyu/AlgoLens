/* The input, the tabs and the numbers of Longest Palindromic Substring. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-palindromic-substring', {
  opens: { boxes: { s: 'dabbacbbad' }, say: 'd and c come next. They differ, so it ends with 4 letters, the most so far.', line: 'best = right - left - 1;', heading: 'longestPalindrome("dabbacbbad")', meter: ['6 of 19', '4 letters'] },
  tabs: { 'Grow from the middle': '30 looks', 'Table of ends': '55 looks', 'Middle on a letter': 'Wrong', 'Look in the reverse': 'Wrong' },
  mistakes: { 'Middle on a letter': 'Around b at place 2: a and b differ. But abba has its middle between two letters.', 'Look in the reverse': '"dabb" is in the reverse, but it comes from "bbad" there. It is not the same from both sides.' },
  ends: {
    'Grow from the middle': 'Done. "abba" is the longest, with 4 letters.',
    'Table of ends': 'Done. "abba" is the longest, with 4 letters.',
    'Middle on a letter': 'Wrong answer: "d". "abba" is the longest, with 4 letters.',
    'Look in the reverse': 'Wrong answer: "dabb". "abba" is the longest, with 4 letters.'
  },
  typed: [[{ s: '"babad"' }, { s: 'babad' }], [{ s: 'a c' }, { s: 'ac' }]],
  refused: [
    ['s', '', 'Type 1 to 10 characters. This has 0.'],
    ['s', 'a b!', '"!" won\'t work. Use only letters and numbers.'],
    ['s', 'aaaaaaaaaaa', 'Type 1 to 10 characters. This has 11.']
  ],
  fills: {
    Random: ({ s }) => /^[abc]+$/.test(s),
    'The whole text': ({ s }) => [...s].reverse().join('') === s,
    'All the same': ({ s }) => new Set(s).size === 1
  },
  size: ({ s }) => s.length,
  most: 10,
  longest: { s: 'MMMWMMWMMM' }
});

test('the middle can lie between two letters', async ({ page }) => {
  await type(page, { s: 'cbbd' });
  await expect(page.locator('#tabs small')).toHaveText(['10 looks', '10 looks', 'Wrong', 'Right by luck']);
  await tab(page, 'Grow from the middle').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. "bb" is the longest, with 2 letters.');
  await tab(page, 'Middle on a letter').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: "c". "bb" is the longest, with 2 letters.');
});
