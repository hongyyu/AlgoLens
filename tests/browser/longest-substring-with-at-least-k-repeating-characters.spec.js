/* The input, the tabs and the numbers of Longest Substring with At Least K Repeating Characters. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-substring-with-at-least-k-repeating-characters', {
  opens: { boxes: { s: 'abadcccb', k: '2' }, say: '"abadcccb": d is there only once, so it cuts this part in two.', line: 'if (counts.get(s.charAt(i)) < k) {', heading: 'longestSubstring("abadcccb", 2)', meter: ['1 of 6', '0 letters'] },
  tabs: { 'Cut at rare letters': '6 parts', 'A window for each': '46 moves', 'Cuts only once': 'Wrong', 'Adds up the counts': 'Wrong' },
  mistakes: { 'Cuts only once': 'b joins, which makes 4 letters. But in this part, b is only there once.', 'Adds up the counts': '3 for c makes 7 in all. But these letters do not stand together.' },
  ends: {
    'Cut at rare letters': 'Done. "ccc" has 3 letters, each at least twice.',
    'A window for each': 'Done. "ccc" has 3 letters, each at least twice.',
    'Cuts only once': 'Wrong answer: 4. "ccc" has 3 letters, each at least twice.',
    'Adds up the counts': 'Wrong answer: 7. "ccc" has 3 letters, each at least twice.'
  },
  typed: [[{ s: '"aaabb"', k: '3' }, { s: 'aaabb', k: '3' }], [{ s: 'ababbc', k: '2' }, { s: 'ababbc', k: '2' }]],
  refused: [
    ['s', '', 'Type 1 to 12 characters. This has 0.'],
    ['s', 'aB', '"B" won\'t work. Use only small letters.'],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 9.']
  ],
  fills: {
    Random: ({ s }) => /^[a-d]+$/.test(s),
    'In runs': ({ s }) => /^[a-d]+$/.test(s) && s.match(/(.)\1*/g).every(run => run.length < 5),
    'Each letter once': ({ s }) => new Set(s).size === s.length
  },
  size: ({ s }) => s.length,
  most: 12,
  longest: { s: 'wmmwmwwmwwww', k: 1 }
});

test('if once is enough, the whole text fits', async ({ page }) => {
  await type(page, { s: 'abcab', k: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['1 part', '22 moves', 'Right by luck', 'Right by luck']);
  await tab(page, 'Cut at rare letters').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. "abcab" has 5 letters, each at least once.');
  await tab(page, 'Cuts only once').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: one look was enough. "abcab" has 5 letters.');
});
