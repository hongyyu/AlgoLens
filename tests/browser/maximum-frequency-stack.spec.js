/* The input, the tabs and the numbers of Maximum Frequency Stack. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const pushed = list => list.flatMap(([, x]) => x ?? []), counts = list => [...new Set(pushed(list))].map(v => pushed(list).filter(x => x === v).length);
visualizer('maximum-frequency-stack', {
  opens: { boxes: { list: 'push(5) push(7) push(5) push(7) push(4) pop() push(4) push(4) push(7) pop() pop()' }, say: '7 is there twice now, so it goes onto stack 2.', line: 'stacks.computeIfAbsent(times, t -> new ArrayDeque<>()).push(val);', heading: 'push(7)', meter: ['8 of 11', '7 numbers'] },
  tabs: { 'A stack for every count': 'Two quick steps', 'One heap': 'Kept in order', 'Ties not broken': 'Wrong', 'Count stays': 'Wrong' },
  mistakes: { 'Ties not broken': '5 is on top and pop returns it. But 7 is there as often, and is newer.', 'Count stays': '7 is there twice, but its count did not go down before. So it goes onto stack 3.' },
  ends: {
    'A stack for every count': 'Done. Every call took the same short time, however many numbers there are.', 'One heap': 'Done. With more numbers, every call takes a little longer.',
    'Ties not broken': '1 answer is wrong, because the heap does not know what is newer.', 'Count stays': '2 answers are wrong, because a number was on a stack that was too high.'
  },
  typed: [
    [{ list: 'push 5, push 5, pop' }, { list: 'push(5) push(5) pop()' }],
    [{ list: '["FreqStack","push","push","push","push","push","push","pop","pop","pop","pop"]\n[[],[5],[7],[5],[7],[4],[5],[],[],[],[]]' }, { list: 'push(5) push(7) push(5) push(7) push(4) push(5) pop() pop() pop() pop()' }]
  ],
  refused: [
    ['list', '', 'Type 1 to 14 calls. This list has 0.'], ['list', 'pop()', 'pop comes when the stack is empty. Push a number before it.'], ['list', 'push(1) pop() pop()', 'pop comes when the stack is empty. Push a number before it.'],
    ['list', 'push', 'push needs a number, like push(3).'], ['list', 'peek()', '"peek" is not a call here. Use push or pop.'], ['list', 'push(1000)', '"1000" won\'t work. Use a whole number from 0 to 999.']
  ],
  fills: {
    Random: () => true,
    'Equally often': ({ list }) => Math.max(...counts(list)) - Math.min(...counts(list)) <= 1,
    'Comes back': ({ list }, n) => n < 4 || list[2][0] === 'pop' && [0, 1, 3].every(i => list[i][1] === list[0][1])        // so its count is too high if it stays
  },
  size: ({ list }) => list.length,
  most: 14,
  longest: { list: [['push', 990], ['push', 991], ['push', 990], ['push', 991], ['pop'], ['push', 992], ['push', 992], ['push', 991], ['push', 992], ['pop'], ['pop'], ['push', 990], ['pop'], ['pop']] }
});

test('a stack that is empty stops Java with an error', async ({ page }) => {
  await type(page, { list: 'push(5) push(5) pop() push(5) pop() pop()' });
  await expect(tab(page, 'Count stays').locator('small')).toHaveText('Error');
  await tab(page, 'Count stays').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('The error ends the program, because a number was on a stack that was too high.');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#say')).toHaveText('max is 2, but stack 2 is empty. So Java stops with an error.');
});
