/* The input, the tabs and the numbers of Longest Palindrome. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-palindrome', {
  opens: { boxes: { s: 'bananas' }, say: 'n is there twice. One goes to each side.', line: 'size += count / 2 * 2;', heading: 'longestPalindrome("bananas")', meter: ['4 of 7', '2 pairs'] },
  tabs: { 'Count the pairs': 'Two passes', 'Wait for a partner': 'One pass', 'Odd counts left out': 'Wrong', 'Middle left empty': 'Wrong' },
  mistakes: { 'Odd counts left out': 'a is there 3 times. That is odd, so all are left out. But 2 of them could be used.', 'Middle left empty': 'This version stops here. But one more letter could stand in the middle.' },
  ends: {
    'Count the pairs': 'Done. naban has 5 letters, and nothing longer is possible.',
    'Wait for a partner': 'Done. naban has 5 letters, and nothing longer is possible.',
    'Odd counts left out': 'Wrong answer: 3. anbna has 5 letters, and nothing longer is possible.',
    'Middle left empty': 'Wrong answer: 4. naban has 5 letters, and nothing longer is possible.'
  },
  typed: [[{ s: '"abccccdd"' }, { s: 'abccccdd' }], [{ s: 'a A' }, { s: 'aA' }]],
  refused: [
    ['s', '', 'Type 1 to 14 characters. This has 0.'],
    ['s', 'a1', '"1" won\'t work. Use only letters.'],
    ['s', 'aaaaaaaaaaaaaaa', 'Type 1 to 14 characters. This has 15.']
  ],
  fills: {
    Random: ({ s }) => /^[a-e]+$/.test(s),
    'In pairs': ({ s }, n) => [...new Set(s)].filter(c => s.split(c).length === 2).length === n % 2,
    'Each letter once': ({ s }) => new Set(s).size === s.length
  },
  size: ({ s }) => s.length,
  most: 14,
  longest: { s: 'WWWmWWWWWWWWWm' }
});

test('a single letter is a palindrome', async ({ page }) => {
  await type(page, { s: 'a' });
  await expect(page.locator('#tabs small')).toHaveText(['Two passes', 'One pass', 'Right by luck', 'Wrong']);
  await tab(page, 'Count the pairs').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. a has 1 letter, and nothing longer is possible.');
  await tab(page, 'Middle left empty').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 0. a has 1 letter, and nothing longer is possible.');
});
