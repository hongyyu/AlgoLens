/* The input, the tabs and the numbers of Valid Palindrome. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, ''), back = s => [...plain(s)].reverse().join('');
visualizer('valid-palindrome', {
  opens: { boxes: { s: "Madam, I'm Adam" }, say: 'a and A are the same letter, so both pointers go on.', line: 'left++;', heading: 'isPalindrome("Madam, I\'m Adam")', meter: ['8 of 15', '4 pairs'] },
  tabs: { 'From both ends': 'true, 5 pairs', 'Clean it up first': 'true, 2 new texts', 'Capitals differ': 'Wrong', 'Skips only spaces': 'Wrong' },
  mistakes: { 'Capitals differ': 'M and m are not equal in this version. But they are the same letter.', 'Skips only spaces': '"," does not count, but this version compares it with "\'".' },
  ends: {
    'From both ends': 'Done. All pairs were equal, so it is a palindrome.',
    'Clean it up first': 'Done. "madamimadam" is the same backwards, so it is a palindrome.',
    'Capitals differ': 'Wrong answer: false. "madamimadam" is the same backwards.',
    'Skips only spaces': 'Wrong answer: false. "madamimadam" is the same backwards.'
  },
  typed: [[{ s: '"A man, a plan, a canal: Panama"' }, { s: 'A man, a plan, a canal: Panama' }], [{ s: '  race   a car ' }, { s: 'race a car' }]],
  refused: [
    ['s', '', 'Type 1 to 30 characters. This has 0.'],
    ['s', 'é', '"é" won\'t work. Use only letters, numbers and signs.'],
    ['s', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'Type 1 to 30 characters. This has 31.']
  ],
  fills: {
    Random: ({ s }) => plain(s) === back(s),
    'One pair off': ({ s }, n) => n < 2 || plain(s) !== back(s),
    'Many signs': ({ s }) => plain(s) === back(s)
  },
  size: ({ s }) => s.length,
  most: 30,
  longest: { s: 'MMMwWWmWWMMwWmWwwWwMwm' }
});

test('a text without any letters is a palindrome', async ({ page }) => {
  await type(page, { s: '.,' });
  await expect(page.locator('#tabs small')).toHaveText(['true, 0 pairs', 'true, 2 new texts', 'Right by luck', 'Wrong']);
  await tab(page, 'Clean it up first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. An empty text is the same backwards, so it is a palindrome.');
  await tab(page, 'Skips only spaces').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: false. An empty text is the same backwards.');
});
