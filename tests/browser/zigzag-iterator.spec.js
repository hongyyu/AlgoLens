/* The input, the tabs and the numbers of Zigzag Iterator. What every such page has to do is in visualizer.js. */
import { expect, idea, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -99 to 999.';
visualizer('zigzag-iterator', {
  opens: { boxes: { list: '[1,2]', other: '[3,4,5,6]' }, say: 'v2 has 3 more numbers, so it goes to the back of the queue.', line: 'if (turn.hasNext()) queue.offer(turn);', heading: 'v1 = [1,2], v2 = [3,4,5,6]', meter: ['2 of 6', '[1,3]'] },
  tabs: { 'Queue of lists': 'Works for more lists', 'Two counters': 'For two lists', 'Rest left out': '3 of 6 numbers, wrong' },
  mistakes: { 'Rest left out': 'v1 is used up, so this hasNext is false. But v2 still has 3 numbers, and they never come out.' },
  ends: {
    'Queue of lists': 'The queue is empty, so hasNext is false. Every number has come out.', 'Two counters': 'Both lists are used up, so hasNext is false. Every number has come out.',
    'Rest left out': 'v1 is used up, so this hasNext is false. But v2 still has 3 numbers, and they never come out.'
  },
  typed: [[{ list: '7 -8 9', other: '1' }, { list: '[7,-8,9]', other: '[1]' }], [{ list: '', other: '{5, 6}' }, { list: '[]', other: '[5,6]' }]],
  refused: [
    ['list', '1 2 3 4 5 6 7 8 9', 'Type 0 to 8 numbers. This list has 9.'], ['other', '1000', `"1000" won't work. ${range}`], ['other', 'x', `"x" won't work. ${range}`]
  ],
  fills: {
    Random: () => true,
    'Same length': ({ list, other }) => [0, 1].includes(list.length - other.length),
    Uneven: ({ list, other }) => other.length > list.length
  },
  most: 14,
  longest: { list: [999], other: [991, 992, 993, 994, 995, 996, 997, 998] }
});

test('both lists together have to have some numbers, and not too many', async ({ page }) => {
  for (const [texts, why] of [[{ list: '', other: '' }, 'Type at least one number in one of the lists.'], [{ list: '1 2 3 4 5 6 7 8', other: '1 2 3 4 5 6 7' }, 'Type up to 14 numbers in both lists together. These are 15.']]) {
    await type(page, texts);
    await expect(page.getByRole('alert')).toHaveText(why);
    await expect(page.locator('#other')).toHaveAttribute('aria-invalid');
  }
});

test('the mistake leaves a number out even if both lists are equally long', async ({ page }) => {
  await type(page, { list: '1 2', other: '3 4' });
  await expect(tab(page, 'Rest left out').locator('small')).toHaveText('3 of 4 numbers, wrong');
  await tab(page, 'Rest left out').click();
  await idea(page);
  await expect(page.locator('#say')).toHaveText('v1 is used up, so this hasNext is false. But v2 still has 1 number, and it never comes out.');
});
