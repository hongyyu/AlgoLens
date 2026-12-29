/* The input, the tabs and the numbers of Valid Palindrome II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const same = s => [...s].reverse().join('') === s, without = s => [...s].some((_, i) => same(s.slice(0, i) + s.slice(i + 1)));
visualizer('valid-palindrome-ii', {
  opens: { boxes: { s: 'acuppucua' }, say: 'Without c at place 1: u and u are equal.', line: 'while (left < right) {', heading: 'validPalindrome("acuppucua")', meter: ['3 of 7', 'c'] },
  tabs: { 'Try both ways': 'true, 7 looks', 'Leave out each': 'true, 9 texts', 'Only the left one': 'Wrong', 'Looks at the next': 'Wrong' },
  mistakes: { 'Only the left one': 'c and u differ, and this version only leaves out c. But u is too many.', 'Looks at the next': 'Next to c is u, just like on the right. So c is left out. But u is too many.' },
  ends: {
    'Try both ways': 'Done. Without u at place 7, it is a palindrome.',
    'Leave out each': 'Done. Without u at place 7, it is a palindrome.',
    'Only the left one': 'Wrong answer: false. Without u at place 7, it is a palindrome.',
    'Looks at the next': 'Wrong answer: false. Without u at place 7, it is a palindrome.'
  },
  typed: [[{ s: '"abca"' }, { s: 'abca' }], [{ s: 'a b c' }, { s: 'abc' }]],
  refused: [
    ['s', '', 'Type 1 to 14 characters. This has 0.'],
    ['s', 'aB', '"B" won\'t work. Use only small letters.'],
    ['s', 'aaaaaaaaaaaaaaa', 'Type 1 to 14 characters. This has 15.']
  ],
  fills: {
    Random: ({ s }) => same(s) || without(s),
    'Fits already': ({ s }) => same(s),
    'Two pairs off': ({ s }, n) => n < 4 || !same(s)
  },
  size: ({ s }) => s.length,
  most: 14,
  longest: { s: 'mmmwwwmmwwmmm' }
});

test('a palindrome needs no letter to be left out', async ({ page }) => {
  await type(page, { s: 'abba' });
  await expect(page.locator('#tabs small')).toHaveText(['true, 2 looks', 'true, 1 text', 'Right by luck', 'Right by luck']);
  await tab(page, 'Try both ways').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. It is a palindrome as it is.');
  await tab(page, 'Looks at the next').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck. It is a palindrome as it is.');
});
