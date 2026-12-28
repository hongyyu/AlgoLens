/* The input, the tabs and the numbers of Linked List Cycle II. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('linked-list-cycle-ii', {
  opens: {
    boxes: { list: '[1,2,3,4,5,6,7,8]', pos: '3' }, say: 'Both take one link: start to 2, and slow to 7.', line: 'start = start.next;',
    heading: 'detectCycle([1,2,3,4,5,6,7,8]), pos = 3', meter: ['17 of 21', '3 pointers']
  },
  tabs: { 'Slow and fast': 'Node 4', 'Hash set': 'Node 4', 'Where they meet': 'Node 6, wrong' },
  mistakes: { 'Where they meet': 'Wrong answer: they meet on 6, but the cycle begins at 4.' },
  ends: {
    'Slow and fast': 'They meet where the cycle begins, at 4.', 'Hash set': 'So the cycle begins at 4. The set had to hold all 8 nodes.',
    'Where they meet': 'Wrong answer: they meet on 6, but the cycle begins at 4.'
  },
  typed: [[{ list: '3 2 0 -4', pos: '1' }, { list: '[3,2,0,-4]', pos: '1' }], [{ list: '1 2', pos: '0' }, { list: '[1,2]', pos: '0' }], [{ list: '1', pos: '-1' }, { list: '[1]', pos: '-1' }]],
  refused: [['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['pos', '-2', '"-2" won\'t work. Use a whole number from -1 to 11.'], ['pos', '8', 'pos can be at most 7, because the list has 8 nodes.']],
  fills: { 'With a cycle': ({ pos }) => pos >= 0, 'Long way in': ({ pos }, n) => n === 1 ? pos === 0 : pos >= n - pos, 'No cycle': ({ pos }) => pos === -1 },
  most: 12,
  longest: { list: [-999, -998, -997, -996, -995, -994, -993, -992, -991, -990, -989, -988], pos: 10 }
});

test('the mistake is right by luck when the whole list is the cycle, or when there is none', async ({ page }) => {
  await type(page, { pos: '0' });
  await expect(page.locator('#tabs small')).toHaveText(['Node 1', 'Node 1', 'Node 1, right by luck']);
  await type(page, { pos: '-1' });
  await expect(page.locator('#tabs small')).toHaveText(['null', 'null', 'null, right by luck']);
  await tab(page, 'Slow and fast').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('fast is past the end, so the list does end. There is no cycle.');
});

test('after they meet, a second pointer comes from the head', async ({ page }) => {
  for (const [step, say] of [
    [7, 'fast took 5 links more than slow. They met, so that is one whole lap of the cycle.'],
    [8, 'slow is 5 links from head. So head and slow have equally far to where the cycle begins.'],
    [11, 'Both come to 4.']
  ]) {
    await goTo(page, step);
    await expect(page.locator('#say')).toHaveText(say);
  }
});
