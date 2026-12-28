/* The input, the tabs and the numbers of Implement Stack using Queues. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('implement-stack-using-queues', {
  opens: { boxes: { list: 'push(1) push(2) push(3) top() pop() pop() empty()' }, say: '2 goes from the front to the back.', line: 'queue.offer(queue.poll());', heading: 'push(3)', meter: ['2 of 7', '7 queue calls'] },
  tabs: { 'One queue': '11 queue calls', 'Two queues': '17 queue calls', 'One turn too many': 'Wrong' },
  mistakes: { 'One turn too many': 'One turn too many: 2 goes to the back again. The oldest number is in front, not the newest.' },
  ends: {
    'One queue': 'Done. Every answer is the one a stack gives.', 'Two queues': 'Done. Every answer is the one a stack gives.',
    'One turn too many': '2 answers are wrong. This one works like a queue: the oldest number comes out first.'
  },
  typed: [
    [{ list: 'push 4, Push -5; TOP pop' }, { list: 'push(4) push(-5) top() pop()' }],
    [{ list: '["MyStack","push","push","top","pop","empty"] [[],[1],[2],[],[],[]]' }, { list: 'push(1) push(2) top() pop() empty()' }]      // the example, copied from LeetCode
  ],
  refused: [
    ['list', '', 'Type 1 to 16 calls. This list has 0.'], ['list', 'push(1) '.repeat(17), 'Type 1 to 16 calls. This list has 17.'], ['list', 'push(1) poll()', '"poll" is not a call here. Use push, pop, top or empty.'],
    ['list', 'push pop', 'push needs a number, like push(3).'], ['list', 'push(1000)', '"1000" won\'t work. Use a whole number from -99 to 999.'],
    ['list', 'pop()', 'pop comes when the stack is empty. Push a number before it.'], ['list', 'push(1) pop() top()', 'top comes when the stack is empty. Push a number before it.']
  ],
  fills: {
    Random: () => true,
    'All in, all out': ({ list }, n) => list.every(([name], i) => name === (i < n / 2 ? 'push' : 'pop')),
    'In and out': ({ list }) => list.every(([name], i) => name === (i % 2 ? 'pop' : 'push'))
  },
  most: 16,
  longest: { list: [['push', 990], ['push', 991], ['top'], ['push', 992], ['pop'], ['top'], ['pop'], ['top'], ['pop'], ['empty'], ['push', 993]] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'push(1) pop() push(2) pop()' });
  await expect(tab(page, 'One turn too many').locator('small')).toHaveText('Right by luck');
  await tab(page, 'One turn too many').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no call had to choose between an old and a new number.');
});

test('the down arrow skips to the next call, and the heading says which one it is', async ({ page }) => {
  await goTo(page, 0);
  await expect(page.locator('#callName')).toHaveText('MyStack');
  for (const call of ['push(1)', 'push(2)', 'push(3)', 'top()', 'pop()', 'pop()', 'empty()', 'MyStack']) {
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#callName')).toHaveText(call);
  }
});
