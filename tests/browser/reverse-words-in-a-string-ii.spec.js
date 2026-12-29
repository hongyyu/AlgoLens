/* The input, the tabs and the numbers of Reverse Words in a String II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const words = s => s.split(' ');
visualizer('reverse-words-in-a-string-ii', {
  opens: { boxes: { s: 'the sky is blue' }, say: 'A word ends before the space: "si". It is turned around as well.', line: 'reverse(s, start, end - 1);', heading: 'reverseWords("the sky is blue")', meter: ['9 of 12', '1 word'] },
  tabs: { 'Reverse twice': '12 swaps', 'Split and join': '4 new texts', 'Last word forgotten': 'Wrong', 'Only reversed once': 'Wrong' },
  mistakes: { 'Last word forgotten': 'No space comes after "eht", so this version never turns it around.', 'Only reversed once': 'The words are in order now, and this version stops here. But their letters are backwards.' },
  ends: {
    'Reverse twice': 'Done. Now it says "blue is sky the".',
    'Split and join': 'Done. Now it says "blue is sky the".',
    'Last word forgotten': 'Wrong answer. It should be "blue is sky the".',
    'Only reversed once': 'Wrong answer. It should be "blue is sky the".'
  },
  typed: [[{ s: '["t","h","e"," ","s","k","y"," ","i","s"," ","b","l","u","e"]' }, { s: 'the sky is blue' }], [{ s: '  hello   world ' }, { s: 'hello world' }]],
  refused: [
    ['s', '', 'Type 1 to 16 characters. This has 0.'],
    ['s', '[" "]', 'Type at least one word.'],
    ['s', 'hello, world', '"," won\'t work. Use only letters, numbers and spaces.'],
    ['s', 'the sky is so blue', 'Type 1 to 16 characters. This has 18.']
  ],
  fills: {
    Random: ({ s }) => words(s).every(word => word.length <= 6),
    'Short words': ({ s }) => words(s).every(word => word.length <= 3),
    'Long words': ({ s }, n) => n < 6 || words(s).some(word => word.length > 5)
  },
  size: ({ s }) => s.length,
  most: 16,
  longest: { s: 'm WWWmWWW W WWW' }
});

test('a word that reads the same both ways hides both mistakes', async ({ page }) => {
  await type(page, { s: 'level' });
  await expect(page.locator('#tabs small')).toHaveText(['4 swaps', '1 new text', 'Right by luck', 'Right by luck']);
  await tab(page, 'Reverse twice').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Now it says "level".');
  await tab(page, 'Only reversed once').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the word reads the same both ways.');
});
