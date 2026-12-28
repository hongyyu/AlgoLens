/* The input, the tabs and the numbers of Reverse Linked List II. What every such page has to do is in visualizer.js. */
import { button, expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('reverse-linked-list-ii', {
  opens: { boxes: { list: '[1,2,3,4,5]', left: '2', right: '4' }, say: '4 points to 3, the front of the part until now.', line: 'moved.next = before.next;', heading: 'reverseBetween([1,2,3,4,5], 2, 4)', meter: ['5 of 6', '3 nodes'] },
  tabs: { 'Move to the front': '6 links written', 'Turn and join': '5 links written', 'One end not joined': '3 of 5 nodes, wrong' },
  mistakes: { 'One end not joined': '2 points to 5, but 1 still points to 2. The front of the part is lost.' },
  ends: {
    'Move to the front': 'Done. Places 2 to 4 are reversed, and the rest is as it was.', 'Turn and join': 'Done. Places 2 to 4 are reversed, and the rest is as it was.',
    'One end not joined': 'Wrong answer: 2 nodes are lost. No link leads to them any more.'
  },
  typed: [
    [{ list: '3 5', left: '1', right: '2' }, { list: '[3,5]', left: '1', right: '2' }],
    [{ list: '1 2 3 4 5 6', left: '1', right: '6' }, { list: '[1,2,3,4,5,6]', left: '1', right: '6' }],
    [{ list: '7 8 9' }, { list: '[7,8,9]', left: '1', right: '3' }]                  // a list too short for right makes right smaller
  ],
  refused: [
    ['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['left', '0', '"0" won\'t work. Use a whole number from 1 to 12.'], ['right', '6', 'right can be at most 5, because the list has 5 nodes.'],
    ['left', '5', 'left has to be at most right. Now it is 5, and right is 4.'], ['right', '1', 'left has to be at most right. Now it is 2, and right is 1.']
  ],
  fills: {
    'A part': ({ left, right }, n) => left >= 1 && left <= right && right <= n,
    'From the start': ({ left, right }, n) => left === 1 && right >= Math.min(2, n) && right <= n,
    'All of it': ({ left, right }, n) => left === 1 && right === n
  },
  most: 12,
  longest: { list: [-999, -998, -997, -996, -995, -994, -993, -992, -991, -990, -989, -988], left: 2, right: 11 }
});

test('a part with one node changes nothing, and the mistake is right by luck', async ({ page }) => {
  await type(page, { left: '4' });
  await expect(page.locator('#tabs small')).toHaveText(['0 links written', '3 links written', 'Right by luck']);
  for (const [name, say] of [['Move to the front', 'Done. The list has not changed.'], ['One end not joined', 'Right by luck: a part with one node stays joined.']]) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});

test('a part that begins at place 1 hangs on the dummy node', async ({ page }) => {
  await button(page, 'All of it').click();
  await type(page, { list: '1 2 3', left: '1', right: '3' });
  await goTo(page, 6);
  await expect(page.locator('#say')).toHaveText('The dummy points to 2, so 2 is the new front.');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The whole list is reversed.');
});
