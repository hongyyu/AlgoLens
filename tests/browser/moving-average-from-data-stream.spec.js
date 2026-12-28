/* The input, the tabs and the numbers of Moving Average from Data Stream. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -99 to 99.', one = 'Use a whole number from 1 to 10.';
visualizer('moving-average-from-data-stream', {
  opens: { boxes: { span: '3', list: '[1,10,3,5,8]' }, say: 'The window has one too many. The oldest number, 1, leaves, and the sum is 18.', line: 'sum -= window.poll();', heading: 'next(5)', meter: ['3 of 5', '18'] },
  tabs: { Queue: 'Moves up in line', 'Ring of places': 'Stays in place', 'Divide by size': '2 of 5 wrong', 'Whole numbers': '3 of 5 wrong' },
  mistakes: {
    'Divide by size': '1 / 3 is 0.33. But the window has only 1 number yet, so it should be 1.',
    'Whole numbers': '11 / 2 is 5 for Java, because both are ints. It should be 5.50.'
  },
  ends: {
    Queue: 'Done. No call had to add up the window again.', 'Ring of places': 'Done. No call had to add up the window again.',
    'Divide by size': '2 averages are wrong, from when the window was not full yet.', 'Whole numbers': '3 averages are wrong, because they have lost what comes after the point.'
  },
  typed: [[{ span: ' 2 ', list: '4 -5 6' }, { span: '2', list: '[4,-5,6]' }], [{ span: '10', list: '{7}' }, { span: '10', list: '[7]' }]],
  refused: [
    ['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['list', '100', `"100" won't work. ${range}`], ['list', '1.5', `"1.5" won't work. ${range}`],
    ['span', '0', `"0" won't work. ${one}`], ['span', '11', `"11" won't work. ${one}`], ['span', '', `"" won't work. ${one}`]
  ],
  fills: {
    Random: () => true,
    Rising: ({ list }) => list.every((v, i) => !i || list[i - 1] <= v),
    'One spike': ({ list }) => list.filter(v => v === 90).length === 1 && new Set(list).size <= 2
  },
  most: 12,
  longest: { span: 10, list: [-94, -91, -96, -93, -92, -99, -98, -97, -96, -95, -93, -91] }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { span: '1', list: '4 -5 6' });
  for (const [name, say] of [['Divide by size', 'Right by luck: the window was full from the first number on.'], ['Whole numbers', 'Right by luck: every average is a whole number.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
