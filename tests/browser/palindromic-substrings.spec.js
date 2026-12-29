/* The input, the tabs and the numbers of Palindromic Substrings. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('palindromic-substrings', {
  opens: { boxes: { s: 'abaab' }, say: 'a and a beside it are equal, so aba is one more. That makes 3.', line: 'count++;', heading: 'countSubstrings("abaab")', meter: ['3 of 9', '3 palindromes'] },
  tabs: { 'Grow from the middle': '8 looks', 'Every part': '12 looks', 'Middle on a letter': 'Wrong', 'Equal ones only once': 'Wrong' },
  mistakes: { 'Middle on a letter': 'But the middle can also lie between the places 2 and 3: aa is never counted.', 'Equal ones only once': 'a comes again at place 2. But the set has it already, so it is not counted.' },
  ends: {
    'Grow from the middle': 'Done. s has 8 palindromes, counting every place.',
    'Every part': 'Done. s has 8 palindromes, counting every place.',
    'Middle on a letter': 'Wrong answer: 6. s has 8 palindromes, counting every place.',
    'Equal ones only once': 'Wrong answer: 5. s has 8 palindromes, counting every place.'
  },
  typed: [[{ s: '"abc"' }, { s: 'abc' }], [{ s: 'a a b' }, { s: 'aab' }]],
  refused: [
    ['s', '', 'Type 1 to 8 characters. This has 0.'],
    ['s', 'a!', '"!" won\'t work. Use only letters and numbers.'],
    ['s', 'aaaaaaaaa', 'Type 1 to 8 characters. This has 9.']
  ],
  fills: {
    Random: ({ s }) => /^[ab]+$/.test(s),
    'All the same': ({ s }) => new Set(s).size === 1,
    'Each letter once': ({ s }) => new Set(s).size === s.length
  },
  size: ({ s }) => s.length,
  most: 8,
  longest: { s: 'WWWWWWWW' }
});

test('equal parts count at every place where they stand', async ({ page }) => {
  await type(page, { s: 'aaa' });
  await expect(page.locator('#tabs small')).toHaveText(['3 looks', '3 looks', 'Wrong', 'Wrong']);
  await tab(page, 'Grow from the middle').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. s has 6 palindromes, counting every place.');
  await tab(page, 'Equal ones only once').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 3. s has 6 palindromes, counting every place.');
});
