/* The input, the tabs and the numbers of Word Ladder. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const close = (a, b) => [...a].filter((c, i) => c !== b[i]).length === 1;
// how many words the shortest ladder has, or 0
const ladder = ({ begin, end, list }) => { let reached = [begin]; for (let words = 2; words < 12; words++) { reached = list.filter(word => reached.some(other => other === word || close(word, other))); if (reached.includes(end)) return words; } return 0; };

visualizer('word-ladder', {
  opens: { boxes: { begin: 'hit', end: 'cog', list: 'hot dot dog lot log cog' }, say: 'lot is word number 3. This word differs in one letter and joins: log.', line: 'if (left.remove(next)) queue.add(next);', heading: 'ladderLength("hit", "cog", [hot,dot,dog,lot,log,cog])', meter: ['4 of 7', '3 words'] },
  tabs: { 'With a queue': '5 words', 'From both ends': '5 words', 'Depth first': 'Wrong', 'Counts the steps': 'Wrong' },
  mistakes: { 'Depth first': 'lot becomes word number 4 here. But a shorter ladder gets there with 3 words.', 'Counts the steps': 'hit is word number 1, but length is still 0 here. These join: hot.' },
  ends: {
    'With a queue': 'Done. The shortest ladder has 5 words.',
    'From both ends': 'Done. The shortest ladder has 5 words.',
    'Depth first': 'Wrong answer: this ladder has 6 words, but the shortest one has 5.',
    'Counts the steps': 'Wrong answer: 4. That is the number of steps, but the ladder has 5 words.'
  },
  typed: [[{ begin: 'cat', end: 'dog', list: '["cot","cog","dog"]' }, { begin: 'cat', end: 'dog', list: 'cot cog dog' }], [{ begin: '"dot"' }, { begin: 'dot', end: 'dog', list: 'cot cog dog' }]],
  refused: [
    ['begin', 'a', 'Type 2 to 4 characters. This has 1.'],
    ['begin', 'cog', 'The two words have to be different.'],
    ['end', 'cogs', 'All words have to be equally long. "hit" has 3 letters, and "cogs" has 4.'],
    ['begin', 'hits', 'All words have to be equally long. "hits" has 4 letters, and "cog" has 3.'],
    ['list', 'hot Dot', '"Dot" won\'t work. Use small letters, up to 4 in a word.'],
    ['list', 'hot dots', 'All words have to be equally long. "hit" has 3 letters, and "dots" has 4.'],
    ['list', '', 'Type 1 to 9 words. This has 0.']
  ],
  fills: {
    Random: values => ladder(values) > 1,
    'One chain': (values, n) => ladder(values) === n + 1,
    'No ladder': values => values.list.includes(values.end) && ladder(values) === 0
  },
  size: ({ list }) => list.length,
  least: 2, most: 9,
  longest: { begin: 'mmww', end: 'wwmw', list: ['wwwm', 'wwmw', 'mmmw', 'mmww', 'mmmm', 'wmmw', 'mmwm', 'mwmm', 'wwmm'] }
});

test('when the end is not in the list, no ladder leads there', async ({ page }) => {
  await type(page, { list: 'hot dot dog lot log' });
  await expect(page.locator('#tabs small')).toHaveText(['No ladder', 'No ladder', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No ladder leads to cog, because it is not in the list. The answer is 0.');
  await tab(page, 'Depth first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no ladder leads to cog, because it is not in the list. The answer is 0.');
  await tab(page, 'Counts the steps').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no ladder leads to cog, because it is not in the list. The answer is 0.');
});
