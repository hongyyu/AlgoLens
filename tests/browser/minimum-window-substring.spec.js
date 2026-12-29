/* The input, the tabs and the numbers of Minimum Window Substring. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('minimum-window-substring', {
  opens: { boxes: { s: 'ABDDBADBA', t: 'AAB' }, say: 'A joins, and nothing is missing any more. That makes 6 letters, the fewest so far.', line: 'best = right - left + 1;', heading: 'minWindow("ABDDBADBA", "AAB")', meter: ['6 of 9', '6 letters'] },
  tabs: { 'Count what is missing': '15 moves', 'Only letters of t': '10 moves', 'Each letter once': 'Wrong', 'One leaves at a time': 'Wrong' },
  mistakes: { 'Each letter once': 'B joins, and nothing is missing here. But it takes 2 As, and there is just 1.', 'One leaves at a time': 'B leaves, and still nothing is missing. 3 more could leave, but this version goes on.' },
  ends: {
    'Count what is missing': 'Done. "ADBA" has all of AAB, and nothing shorter does.',
    'Only letters of t': 'Done. "ADBA" has all of AAB, and nothing shorter does.',
    'Each letter once': 'Wrong answer: "AB". "ADBA" is the shortest with all of t.',
    'One leaves at a time': 'Wrong answer: "ABDDBA". "ADBA" is the shortest with all of t.'
  },
  typed: [[{ s: '"ADOBECODEBANC"', t: '"ABC"' }, { s: 'ADOBECODEBANC', t: 'ABC' }], [{ s: 'a', t: 'a a' }, { s: 'a', t: 'aa' }]],
  refused: [
    ['s', '', 'Type 1 to 14 characters. This has 0.'],
    ['s', 'AB1', '"1" won\'t work. Use only letters.'],
    ['t', '', 'Type 1 to 5 characters. This has 0.'],
    ['t', 'AABBCC', 'Type 1 to 5 characters. This has 6.']
  ],
  fills: {
    Random: ({ s, t }) => [...new Set(t)].every(c => s.split(c).length >= t.split(c).length),
    'One letter twice': ({ t }, n) => t === (n > 3 ? 'AAB' : 'A'),
    'Not there': ({ s, t }) => t === 'ABX' && !s.includes('X')
  },
  size: ({ s }) => s.length,
  most: 14,
  longest: { s: 'mmmMmmmMMmM', t: 'MMMMm' }
});

test('if a letter is missing in s, the answer is empty', async ({ page }) => {
  await type(page, { s: 'ABC', t: 'AAB' });
  await expect(page.locator('#tabs small')).toHaveText(['3 moves', '2 moves', 'Wrong', 'Right by luck']);
  await tab(page, 'Count what is missing').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No part of s has all of AAB, so the answer is empty.');
  await tab(page, 'Each letter once').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: "AB". It does not have all of AAB.');
});
