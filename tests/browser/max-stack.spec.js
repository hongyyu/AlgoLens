/* The input, the tabs and the numbers of Max Stack. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('max-stack', {
  opens: { boxes: { list: 'push(4) push(9) push(3) push(6) top() peekMax() popMax() peekMax() pop() top()' }, say: 'The largest number is 9. What is above it on the stack has to wait.', line: 'int max = maxes.peek();', heading: 'popMax()', meter: ['6 of 10', '4 numbers'] },
  tabs: { 'Two stacks': '10 moves', 'Stack and sorted set': '6 moves', 'Left in maxes': 'Wrong' },
  mistakes: { 'Left in maxes': 'popMax takes 9 out of the stack. But maxes still has a 9 that is gone.' },
  ends: {
    'Two stacks': 'Done. Only popMax can take longer, if many numbers are above the largest one.', 'Stack and sorted set': 'Done. Even popMax never had to move the other numbers one by one.',
    'Left in maxes': '1 answer is wrong, because maxes still had a number that was gone.'
  },
  typed: [
    [{ list: 'push 4; PEEKMAX' }, { list: 'push(4) peekMax()' }],
    [{ list: '["MaxStack","push","push","push","top","popMax","top","peekMax","pop","top"] [[],[5],[1],[5],[],[],[],[],[],[]]' }, { list: 'push(5) push(1) push(5) top() popMax() top() peekMax() pop() top()' }]      // copied from LeetCode
  ],
  refused: [
    ['list', '', 'Type 1 to 16 calls. This list has 0.'], ['list', 'max()', '"max" is not a call here. Use push, pop, top, peekMax or popMax.'], ['list', 'push(1) popMax() pop()', 'pop comes when the stack is empty. Push a number before it.']
  ],
  fills: {
    Random: ({ list }) => list[0][0] === 'push',
    'Largest below': ({ list }, n) => list[0][1] >= 20 && list.slice(1).every(([name, x]) => name !== 'push' || x < 20) && (n < 2 || list.some(([name]) => name === 'popMax')),
    Rising: ({ list }, n) => list.every(([name, x], i) => i < n / 2 ? name === 'push' && (!i || x > list[i - 1][1]) : name === 'popMax')
  },
  most: 16,
  longest: { list: [['push', 994], ['push', 995], ['push', 992], ['push', 993], ['popMax'], ['peekMax'], ['push', 994], ['top'], ['popMax'], ['pop']] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'push(1) push(2) popMax() peekMax()' });
  await expect(tab(page, 'Left in maxes').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Left in maxes').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no call saw a number in maxes that was gone.');
});
