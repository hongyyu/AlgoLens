/* The input, the tabs and the numbers of Linked List Cycle. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('linked-list-cycle', {
  opens: {
    boxes: { list: '[1,2,3,4,5,6,7,8]', pos: '3' }, say: 'slow moves to 5 and fast to 4. fast is 1 node behind, and gains one every round.', line: 'slow = slow.next;',
    heading: 'hasCycle([1,2,3,4,5,6,7,8]), pos = 3', meter: ['12 of 15', '2 pointers']
  },
  tabs: { 'Slow and fast': 'true', 'Hash set': 'true', 'Compared too early': 'true, right by luck' },
  mistakes: { 'Compared too early': 'slow and fast are on the same node, but only because they have not moved yet.' },
  ends: {
    'Slow and fast': 'They can only be on the same node again if fast went round. There is a cycle.', 'Hash set': 'The list goes round, so there is a cycle. The set had to hold all 8 nodes.',
    'Compared too early': 'Right by luck: this version says true for every list with two nodes or more.'
  },
  typed: [
    [{ list: '3 2 0 -4', pos: '1' }, { list: '[3,2,0,-4]', pos: '1' }],
    [{ list: '1 2 3', pos: '-1' }, { list: '[1,2,3]', pos: '-1' }],
    [{ list: '1 2 3 4', pos: '3' }, { list: '[1,2,3,4]', pos: '3' }],
    [{ list: '6' }, { list: '[6]', pos: '0' }]                                       // a list too short for pos makes pos smaller
  ],
  refused: [['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', Array(13).fill(1).join(), 'Type 1 to 12 numbers. This list has 13.'], ['pos', '-2', '"-2" won\'t work. Use a whole number from -1 to 11.'], ['pos', '8', 'pos can be at most 7, because the list has 8 nodes.']],
  fills: { 'With a cycle': ({ pos }) => pos >= 0, 'Only a cycle': ({ pos }) => pos === 0, 'No cycle': ({ pos }) => pos === -1 },
  most: 12,
  longest: { list: [-999, -998, -997, -996, -995, -994, -993, -992, -991, -990, -989, -988], pos: 1 }
});

test('on a list that ends the mistake is wrong', async ({ page }) => {
  await type(page, { pos: '-1' });
  await expect(page.locator('#tabs small')).toHaveText(['false', 'false', 'true, wrong']);
  await tab(page, 'Compared too early').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: true. But the list ends after 8.');
});

test('a single node can point at itself', async ({ page }) => {
  await type(page, { list: '5', pos: '0' });
  await expect(page.locator('#tabs small')).toHaveText(['true', 'true', 'true, right by luck']);
});
