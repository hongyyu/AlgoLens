/* The input, the tabs and the numbers of Find the Celebrity. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const celebrity = list => list.findIndex((row, c) => list.every((other, i) => i === c || other[c] && !row[i]));
visualizer('find-the-celebrity', {
  opens: { boxes: { list: '[[1,1,0,1,0],[0,1,1,1,0],[1,0,1,1,1],[0,0,0,1,0],[1,0,1,1,1]]' }, say: '3 does not know 4, but 4 knows 3. That is right for a celebrity.', line: 'if (knows(left, i) || !knows(i, left)) return -1;', heading: 'findCelebrity(5)', meter: ['12 of 12', '-'] },
  tabs: { 'From both ends': '12 questions', 'One candidate': '12 questions', 'Not checked': 'Right by luck', 'Asks about itself': 'Wrong' },
  mistakes: { 'Asks about itself': 'knows(3, 3) is true, as for everyone. So this version thinks that 3 knows someone.' },
  ends: {
    'From both ends': 'Done. Everyone knows 3, and 3 knows nobody.',
    'One candidate': 'Done. Everyone knows 3, and 3 knows nobody.',
    'Not checked': 'Right by luck, without a check: everyone knows 3, and 3 knows nobody.',
    'Asks about itself': 'Wrong answer: -1. Everyone knows 3, and 3 knows nobody.'
  },
  typed: [[{ list: '[[1,1,0],[0,1,0],[1,1,1]]' }, { list: '[[1,1,0],[0,1,0],[1,1,1]]' }], [{ list: '0 1; 0 0' }, { list: '[[1,1],[0,1]]' }]],
  refused: [
    ['list', '[[1]]', 'Type 2 to 6 rows with as many numbers in each, like [[1,1,0],[0,1,0],[1,1,1]].'],
    ['list', '[[1,0],[1,1],[0,1]]', 'Type 2 to 6 rows with as many numbers in each, like [[1,1,0],[0,1,0],[1,1,1]].'],
    ['list', '[[1,2],[0,1]]', '"2" won\'t work. Use only 0 and 1.'],
    ['list', '[[1,1,0],[0,1]]', 'Every row has to be equally long. Row 1 has 3, and row 2 has 2.']
  ],
  fills: {
    Random: ({ list }) => celebrity(list) >= 0,
    'No celebrity': ({ list }) => celebrity(list) < 0,
    'Nearly one': ({ list }) => celebrity(list) < 0 && list.some((row, c) => row.every((v, i) => i === c || !v) && list.filter(other => !other[c]).length === 1)
  },
  size: ({ list }) => list.length,
  least: 2, most: 6,
  longest: { list: [[1, 0, 0, 1, 0], [0, 1, 0, 0, 1], [0, 0, 1, 1, 0], [1, 1, 0, 1, 1], [0, 1, 1, 1, 1]] }
});

test('without a celebrity, only the check finds that out', async ({ page }) => {
  await type(page, { list: '[[1,0,1],[1,1,0],[0,1,1]]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 questions', '5 questions', 'Wrong', 'Right by luck']);
  await tab(page, 'Not checked').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 1. There is no celebrity, so it should be -1.');
  await tab(page, 'Asks about itself').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: there is no celebrity, so the answer is -1.');
});
