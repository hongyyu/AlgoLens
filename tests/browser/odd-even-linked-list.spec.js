/* The input, the tabs and the numbers of Odd Even Linked List. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -999 to 999.';
visualizer('odd-even-linked-list', {
  opens: { boxes: { list: '[2,1,3,5,6,4,7]' }, say: '5 skips 6 and points to 4, at the next even place.', line: 'even.next = odd.next;', heading: 'oddEvenList([2,1,3,5,6,4,7])', meter: ['4 of 7', '6 of 7'] },
  tabs: { 'Two chains': '7 links written', 'Collect both': '9 links written', 'By value': 'Wrong order', 'Last link left in': 'Never ends, wrong' },
  mistakes: {
    'By value': '2 is an even number, but it is at an odd place. This version puts it in the wrong list.',
    'Last link left in': '7 points to the even list, but 4 still points to 7, from before.'
  },
  ends: {
    'Two chains': 'Done: odd places first, then even places.', 'Collect both': 'Done: odd places first, then even places.',
    'By value': 'Wrong answer: these are the odd numbers first. The right order starts with 2, 3, 6.', 'Last link left in': 'Wrong answer: after 4 the list goes back to 7, so it never ends.'
  },
  typed: [[{ list: '1 2 3 4 5' }, { list: '[1,2,3,4,5]' }], [{ list: '(8)' }, { list: '[8]' }]],
  refused: [['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['list', 'two', `"two" won't work. ${range}`]],
  fills: {
    Random: () => true,
    'In order': ({ list }) => list.every((v, i) => v === i + 1),
    'Even numbers first': ({ list }) => list.every((v, i) => v % 2 === i % 2)          // so going by value is always wrong, unless there is only one number
  },
  most: 12,
  longest: { list: [-999, -998, -997, -996, -995, -994, -993, -992, -991, -990, -989] }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: '1 2 3 4' });
  for (const [name, say] of [['By value', 'Right by luck: here the odd places have the odd numbers.'], ['Last link left in', 'Right by luck: the last node is at an even place, and points to null.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
