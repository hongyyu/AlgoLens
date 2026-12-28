/* The input, the tabs and the numbers of Intersection of Two Linked Lists. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -999 to 999.';
visualizer('intersection-of-two-linked-lists', {
  opens: {
    boxes: { list: '[4,1]', other: '[5,6,1]', shared: '[8,4,5]' }, say: 'a moves to 6, and b goes on with list A.', line: 'a = a == null ? headB : a.next;',
    heading: 'A = [4,1,8,4,5], B = [5,6,1,8,4,5]', meter: ['14 of 18', '2 pointers']
  },
  tabs: { 'Switch lists': 'Node 8', 'Skip the extra': 'Node 8', 'Compare values': 'Node 1, wrong' },
  mistakes: { 'Compare values': 'Both values are 1, so this version stops. But these are two different nodes.' },
  ends: {
    'Switch lists': 'Both walked 9 links, so they come to the first shared node together: 8.', 'Skip the extra': 'Now both are on the same node, 8. That is the first one they share.',
    'Compare values': 'Wrong answer: only list A has this 1. The first shared node is 8.'
  },
  typed: [
    [{ list: '1 9 1', other: '3', shared: '2 4' }, { list: '[1,9,1]', other: '[3]', shared: '[2,4]' }],
    [{ list: '2 6 4', other: '1 5', shared: '' }, { list: '[2,6,4]', other: '[1,5]', shared: '[]' }],
    [{ shared: '3', list: '' }, { list: '[]', other: '[1,5]', shared: '[3]' }]
  ],
  refused: [
    ['list', '1 2 3 4 5 6 7', 'Type 0 to 6 numbers. This list has 7.'], ['other', 'x', `"x" won't work. ${range}`], ['shared', '1000', `"1000" won't work. ${range}`]
  ],
  fills: {
    'They meet': ({ shared }) => shared.length > 0,
    'They do not': ({ list, other, shared }) => !shared.length && list.length > 0 && other.length > 0,
    'Same values': ({ list, other }) => list.length > 0 && list.join() === other.join()                 // so the mistake stops at the first pair
  },
  least: 2, most: 12,
  longest: { list: [-999, -998, -997, -996], other: [-989, -988, -987, -986, -985, -996], shared: [-900, -901, -902, -903, -904, -905] }
});

test('no list can be empty', async ({ page }) => {
  await type(page, { shared: '' });
  await type(page, { other: '' });
  await expect(page.getByRole('alert')).toHaveText('List B needs at least one node, of its own or shared.');
  await expect(page.locator('#other')).toHaveAttribute('aria-invalid');
  await expect(page.locator('#callName')).toHaveText('A = [4,1], B = [5,6,1]');
});

test('lists that share nothing end at null together', async ({ page }) => {
  await type(page, { list: '1 2', other: '3 4 5', shared: '' });
  await expect(page.locator('#tabs small')).toHaveText(['null', 'null', 'null, right by luck']);
  for (const [name, say] of [
    ['Switch lists', 'Both walked 6 links and are at the end together, so the lists share no node.'],
    ['Skip the extra', 'Both are at the end, and never were on the same node, so the answer is null.'],
    ['Compare values', 'Right by luck: no pair had the same value, so the answer is null.']
  ]) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
