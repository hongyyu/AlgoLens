/* The input, the tabs and the numbers of First Bad Version. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const one = 'Use a whole number from 1 to 14.';
visualizer('first-bad-version', {
  opens: { boxes: { n: '12', bad: '9' }, say: 'The middle of 7 and 12 is 9. Is version 9 bad?', line: 'int mid = low + (high - low) / 2;', heading: 'firstBadVersion(12)', meter: ['2 of 3', '6 versions'] },
  tabs: { 'Binary search': '3 questions', 'One by one': '9 questions', 'One too low': 'Wrong', 'Never gets past it': 'Never ends' },
  mistakes: { 'One too low': 'Yes, so high goes to 8. But version 9 was the first bad one.', 'Never gets past it': 'Yes, so high goes to 9. But high is 9 already.' },
  ends: {
    'Binary search': 'Done. low and high have met at version 9, after 3 questions.', 'One by one': 'Done. Version 9 is the first bad one, and it took 9 questions to find it.',
    'One too low': 'Wrong answer: version 8 is good. The first bad one is 9.', 'Never gets past it': 'low and high both stay at 9, so the loop never ends.'
  },
  typed: [[{ n: '5', bad: '4' }, { n: '5', bad: '4' }], [{ bad: ' 1 ' }, { n: '5', bad: '1' }]],
  refused: [['n', '0', `"0" won't work. ${one}`], ['n', '15', `"15" won't work. ${one}`], ['bad', '13', 'bad can be at most 12, because there are 12 versions.'], ['bad', '', `"" won't work. ${one}`]],
  fills: { Random: ({ n, bad }) => bad >= 1 && bad <= n, 'All bad': ({ bad }) => bad === 1, 'Only the last one': ({ n, bad }) => bad === n },
  size: ({ n }) => n,
  most: 14,
  longest: { n: 14, bad: 11 }
});

test('with fewer versions, the first bad one is among them', async ({ page }) => {
  await type(page, { n: '4' });
  await expect(page.locator('#bad')).toHaveValue('4');
  await type(page, { n: '1' });
  await expect(page.locator('#k-half small')).toHaveText('0 questions');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Version 1 is the only one, so nothing has to be tested.');
  await expect(tab(page, 'Never gets past it').locator('small')).toHaveText('Never ends');
});
