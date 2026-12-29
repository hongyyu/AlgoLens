/* The input, the tabs and the numbers of Longest Substring Without Repeating Characters. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-substring-without-repeating-characters', {
  opens: { boxes: { s: 'abcbdab' }, say: 'b is in the window already, so a leaves, and left goes to 1.', line: 'seen.remove(s.charAt(left));', heading: 'lengthOfLongestSubstring("abcbdab")', meter: ['4 of 7', '3 letters'] },
  tabs: { 'A set of letters': '11 moves', 'Jump past the old one': '9 moves', 'Left goes back': 'Wrong', 'Starts again': 'Wrong' },
  mistakes: { 'Left goes back': 'a was at place 0, so left goes back to 1. Now b is in the window twice.', 'Starts again': 'b is there already, so the whole window goes. But c could stay.' },
  ends: {
    'A set of letters': 'Done. "cbda" has 4 letters, and none of them twice.',
    'Jump past the old one': 'Done. "cbda" has 4 letters, and none of them twice.',
    'Left goes back': 'Wrong answer: 5. "cbda" has 4 letters, and none of them twice.',
    'Starts again': 'Wrong answer: 3. "cbda" has 4 letters, and none of them twice.'
  },
  typed: [[{ s: '"pwwkew"' }, { s: 'pwwkew' }], [{ s: ' b b b ' }, { s: 'bbb' }]],
  refused: [
    ['s', '', 'Type 1 to 14 characters. This has 0.'],
    ['s', 'ab!', '"!" won\'t work. Use only letters and numbers.'],
    ['s', 'abcdefghijklmno', 'Type 1 to 14 characters. This has 15.']
  ],
  fills: {
    Random: ({ s }) => /^[a-g]+$/.test(s),
    'Forwards and back': ({ s }) => [...s].reverse().join('') === s,
    'All the same': ({ s }) => new Set(s).size === 1
  },
  size: ({ s }) => s.length,
  most: 14,
  longest: { s: 'kalfndgehin' }
});

test('with only one kind of letter, nothing can go wrong', async ({ page }) => {
  await type(page, { s: 'aaaa' });
  await expect(page.locator('#tabs small')).toHaveText(['7 moves', '7 moves', 'Right by luck', 'Right by luck']);
  await tab(page, 'A set of letters').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. "a" has 1 letter.');
  await tab(page, 'Left goes back').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: left never went back too far. "a" has 1 letter.');
});
