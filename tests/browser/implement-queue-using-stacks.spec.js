/* The input, the tabs and the numbers of Implement Queue using Stacks. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('implement-queue-using-stacks', {
  opens: { boxes: { list: 'push(1) push(2) push(3) pop() push(4) peek() pop() empty()' }, say: '2 goes from in to out.', line: 'while (!in.isEmpty()) out.push(in.pop());', heading: 'pop()', meter: ['3 of 8', '7 stack calls'] },
  tabs: { 'Move when needed': '12 stack calls', 'Move at every push': '26 stack calls', 'Moved too early': 'Wrong' },
  mistakes: { 'Moved too early': '4 goes on top of 2, although 2 is older. It moved too early.' },
  ends: {
    'Move when needed': 'Done. Every answer is the one a queue gives, and no number moved more than once.', 'Move at every push': 'Done. Every answer is the one a queue gives, but each push had to move all numbers.',
    'Moved too early': '2 answers are wrong, because newer numbers went on top of older ones.'
  },
  typed: [
    [{ list: 'push 4, push -5, peek' }, { list: 'push(4) push(-5) peek()' }],
    [{ list: '["MyQueue","push","push","peek","pop","empty"] [[],[1],[2],[],[],[]]' }, { list: 'push(1) push(2) peek() pop() empty()' }]      // copied from LeetCode
  ],
  refused: [
    ['list', '', 'Type 1 to 16 calls. This list has 0.'], ['list', 'push(1) top()', '"top" is not a call here. Use push, pop, peek or empty.'], ['list', 'push(1) pop() peek()', 'peek comes when the queue is empty. Push a number before it.']
  ],
  fills: {
    Random: () => true,
    'All in, all out': ({ list }, n) => list.every(([name], i) => name === (i < n / 2 ? 'push' : 'pop')),
    'In between': ({ list }) => list.every(([name], i) => name === (i < 2 || i % 2 ? 'push' : 'pop'))
  },
  most: 16,
  longest: { list: [['push', 990], ['push', 991], ['peek'], ['push', 992], ['pop'], ['peek'], ['empty'], ['pop'], ['push', 993], ['empty']] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'push(1) push(2) pop() pop()' });
  await expect(tab(page, 'Moved too early').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Moved too early').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing newer was on top when a number was asked for.');
});
