/* The input, the tabs and the numbers of Middle of the Linked List. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -999 to 999.';
visualizer('middle-of-the-linked-list', {
  opens: { boxes: { list: '[1,2,3,4,5,6]' }, say: 'slow takes one link, to 3. fast takes two, to 5.', line: 'slow = slow.next;', heading: 'middleNode([1,2,3,4,5,6])', meter: ['6 of 9', '3'] },
  tabs: { 'Slow and fast': '4, in one pass', 'Count first': '4, in two passes', 'Stops too early': '3, wrong' },
  mistakes: { 'Stops too early': 'Only one node is after 5, so this version stops, on the first of two middle nodes.' },
  ends: {
    'Slow and fast': 'Done: 4 is the second middle node.', 'Count first': 'Done: 4 is the second middle node.',
    'Stops too early': 'Wrong answer: 3 is the first middle node. The second one, 4, was asked for.'
  },
  typed: [[{ list: '1 2 3' }, { list: '[1,2,3]' }], [{ list: '{9}' }, { list: '[9]' }]],
  refused: [['list', '', 'Type 1 to 14 numbers. This list has 0.'], ['list', Array(15).fill(1).join(), 'Type 1 to 14 numbers. This list has 15.'], ['list', '1.5', `"1.5" won't work. ${range}`], ['list', '-1000', `"-1000" won't work. ${range}`]],
  fills: {
    Random: () => true,
    'In order': ({ list }) => list.every((v, i) => v === i + 1),
    'All the same': ({ list }) => new Set(list).size === 1
  },
  most: 14,
  longest: { list: [-999, -998, -997, -996, -995, -994, -993, -992, -991, -990, -989, -988] }
});

test('with an odd number of nodes the mistake is right by luck', async ({ page }) => {
  await type(page, { list: '5 6 7' });
  await expect(page.locator('#tabs small')).toHaveText(['6, in one pass', '6, in two passes', '6, right by luck']);
  await tab(page, 'Stops too early').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: with 3 nodes there is only one middle node, 6.');
});
