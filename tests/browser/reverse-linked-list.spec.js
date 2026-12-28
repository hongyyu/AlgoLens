/* The input, the tabs and the numbers of Reverse Linked List. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -999 to 999.';
visualizer('reverse-linked-list', {
  opens: { boxes: { list: '[1,2,3,4,5]' }, say: 'Turn the link: 3 points back to 2 now.', line: 'cur.next = prev;', heading: 'reverseList([1,2,3,4,5])', meter: ['3 of 5', '1 call'] },
  tabs: { Loop: '1 call', Recursion: '5 calls deep', 'Next not saved': '1 of 5 nodes, wrong', 'Old link left in': 'Never ends, wrong' },
  mistakes: {
    'Next not saved': '1 points to null now. That was the only link to 2, so the rest is lost.',
    'Old link left in': '2 points back to 1, but 1 still points to 2, and no other call will change that.'
  },
  ends: {
    Loop: 'Done. Read from the new head, the list is reversed.', Recursion: 'Done. Read from the new head, the list is reversed.',
    'Next not saved': 'Wrong answer: only 1 comes back. The other 4 nodes are lost.', 'Old link left in': 'Wrong answer: after 1 the list goes back to 2, so it never ends.'
  },
  typed: [[{ list: '3 -2 1' }, { list: '[3,-2,1]' }], [{ list: '7' }, { list: '[7]' }]],
  refused: [['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['list', '1 x', `"x" won't work. ${range}`], ['list', '1000', `"1000" won't work. ${range}`]],
  fills: {
    Random: () => true,
    Sorted: ({ list }) => list.every((v, i) => !i || list[i - 1] <= v),
    'All the same': ({ list }) => new Set(list).size === 1
  },
  most: 12,
  longest: { list: [-999, -998, -997, -996, -995, -994, -993, -992, -991, -990, -989, -988] }
});

test('both mistakes are right by luck on a list with one node', async ({ page }) => {
  await type(page, { list: '7' });
  await expect(page.locator('#tabs small')).toHaveText(['1 call', '1 call deep', 'Right by luck', 'Right by luck']);
});

test('the recursion goes down one call for every node, in the timeline and in the heading', async ({ page }) => {
  await tab(page, 'Recursion').click();
  expect(await page.evaluate(() => run.calls.map(call => call.depth))).toEqual([0, 1, 2, 3, 4, 5]);        // the first bar is the whole run
  for (const [step, heading, calls] of [[0, 'reverseList([1,2,3,4,5])', '1 call'], [1, 'reverseList(head: 1)', '1 call'], [3, 'reverseList(head: 3)', '3 calls'], [5, 'reverseList(head: 5)', '5 calls'], [6, 'reverseList(head: 4)', '4 calls']]) {
    await goTo(page, step);
    await expect(page.locator('#callName')).toHaveText(heading);
    await expect(page.locator('.meter dd').last()).toHaveText(calls);
  }
});

test('the down arrow steps over the calls inside the one that is shown', async ({ page }) => {
  await tab(page, 'Recursion').click();
  await goTo(page, 2);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#say')).toHaveText('Back in the call for 2. The next node, 3, points back to it now.');
});
