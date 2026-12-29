/* The input, the tabs and the numbers of Longest Repeating Character Replacement. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-repeating-character-replacement', {
  opens: { boxes: { s: 'ABBCCCA', k: '2' }, say: 'C joins, but now 3 letters are not B. Only 2 can be replaced.', line: 'counts.merge(s.charAt(right), 1, Integer::sum);', heading: 'characterReplacement("ABBCCCA", 2)', meter: ['5 of 7', '4 letters'] },
  tabs: { 'The most frequent': '9 moves', 'Letter by letter': '32 moves', 'Counts the kinds': 'Wrong', 'Only looks right': 'Wrong' },
  mistakes: { 'Counts the kinds': 'C joins, because there are just 2 other kinds. But 3 letters are not B.', 'Only looks right': 'From place 3, it comes to 4 letters. But the 2 letters before it could be replaced too.' },
  ends: {
    'The most frequent': 'Done. With 2 letters replaced, 5 Cs stand in a row.',
    'Letter by letter': 'Done. With 2 letters replaced, 5 Cs stand in a row.',
    'Counts the kinds': 'Wrong answer: 7. With 2 letters replaced, 5 Cs stand in a row.',
    'Only looks right': 'Wrong answer: 4. With 2 letters replaced, 5 Cs stand in a row.'
  },
  typed: [[{ s: '"AABABBA"', k: '1' }, { s: 'AABABBA', k: '1' }], [{ s: 'A B A B', k: '2' }, { s: 'ABAB', k: '2' }]],
  refused: [
    ['s', '', 'Type 1 to 12 characters. This has 0.'],
    ['s', 'ABc', '"c" won\'t work. Use only capital letters.'],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 9.']
  ],
  fills: {
    Random: ({ s }) => /^[ABC]+$/.test(s),
    'Only two letters': ({ s }) => /^[AB]+$/.test(s),
    'Others come first': ({ s }, n) => n > 1 ? /^[BCD]+A+$/.test(s) : /^[BCD]$/.test(s)
  },
  size: ({ s }) => s.length,
  most: 12,
  longest: { s: 'M', k: 7 }
});

test('equal letters need no replacing', async ({ page }) => {
  await type(page, { s: 'AAAA', k: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['4 moves', '4 moves', 'Right by luck', 'Right by luck']);
  await tab(page, 'The most frequent').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 4 As stand in a row, and nothing has to be replaced.');
  await tab(page, 'Counts the kinds').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the kinds were few enough. 4 As stand in a row, and nothing has to be replaced.');
});
