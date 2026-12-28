/* The input, the tabs and the numbers of Ugly Number II. What every such page has to do is in visualizer.js. */
import { button, expect, step, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('ugly-number-ii', {
  opens: { boxes: { n: '10' }, say: '3 makes 6, 9 and 15. 6 was there before, so only 9 and 15 go into the heap.', line: 'if (seen.add(ugly * factor)) heap.offer(ugly * factor);', heading: 'nthUglyNumber(10)', meter: ['3 of 10', '6 in the heap'] },
  tabs: { 'Heap and set': '12 at most in the heap', 'Three pointers': 'No heap, no set', 'No set': 'Wrong', 'One pointer moves': 'Wrong' },
  mistakes: { 'No set': '3 makes 6, 9 and 15. But 6 was in the heap before, and now it comes twice.', 'One pointer moves': '6 is the smallest of them. two and three both lead to it, but only two moves on.' },
  ends: {
    'Heap and set': 'Done. 9 smaller ones left the heap, so the 10th is on top: 12.', 'Three pointers': 'Done. The 10th ugly number is 12.',
    'No set': 'Wrong answer: the 10th ugly number is 12, and not 10, because 6 was counted twice.', 'One pointer moves': 'Wrong answer: the 10th ugly number is 12, and not 10, because 6 was counted twice.'
  },
  typed: [[{ n: ' 7 ' }, { n: '7' }], [{ n: '1' }, { n: '1' }]],
  refused: ['', '0', '13', '2.5'].map(text => ['n', text, `"${text}" won't work. Use a whole number from 1 to 12.`]),
  fills: {},                                          // there is only one number to type, so the slider is enough
  size: ({ n }) => n,
  most: 12,
  longest: { n: 12 }
});

test('up to the sixth number, both mistakes are right by luck', async ({ page }) => {
  await type(page, { n: '6' });
  await expect(page.locator('#k-twice small, #k-one small')).toHaveText(['Right by luck', 'Right by luck']);
  await page.locator('#size').fill('7');
  await expect(page.locator('#n')).toHaveValue('7');
  await expect(tab(page, 'No set').locator('small')).toHaveText('Wrong');
  await expect(step(page)).toHaveValue('0');
  await expect(button(page, 'Play')).toBeVisible();
});
