/* The input, the tabs and the numbers of Binary Tree Maximum Path Sum. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('binary-tree-maximum-path-sum', {
  opens: { boxes: { list: '[5,-9,20,null,null,15,2]' }, say: 'With 20 at the top, the path has 20 + 15 + 2 = 37, the best so far. 35 goes up to 5.', line: 'return node.val + Math.max(left, right);', heading: 'maxPathSum([5,-9,20,null,null,15,2])', meter: ['4 of 5', '37'] },
  tabs: { 'In one pass': '40', 'From the last level': '40', 'Splits the path': 'Wrong', 'Keeps what is below 0': 'Wrong' },
  mistakes: { 'Splits the path': '20 + 15 + 2 = 37 goes up to 5. But a path cannot use both sides and go up as well.', 'Keeps what is below 0': 'With 5 at the top, this version adds up 5 - 9 + 35 = 31. But -9 makes it worse.' },
  ends: {
    'In one pass': 'Done. The best path adds up to 40.',
    'From the last level': 'Done. The best path adds up to 40.',
    'Splits the path': 'Wrong answer: 42. These nodes are no path, because that cannot split. The best one has 40.',
    'Keeps what is below 0': 'Wrong answer: 37. The best path has 40, because it leaves out what is below 0.'
  },
  typed: [[{ list: '3 9 20 null null 15 7' }, { list: '[3,9,20,null,null,15,7]' }], [{ list: '[5,null,-1,null]' }, { list: '[5,null,-1]' }]],
  refused: [
    ['list', '', 'Type 1 to 13 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 99, and null for a missing child.'],
    ['list', '[100]', '"100" won\'t work. Use whole numbers from -99 to 99, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14', 'Type 1 to 13 numbers. This tree has 14.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    Random: ({ list }) => list.filter(v => v !== null).every(v => v >= -9 && v <= 20),
    'All below 0': ({ list }) => list.every(v => v === null || v < 0),
    'All above 0': ({ list }) => list.every(v => v === null || v > 0)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 13,
  longest: { list: [-93, null, -94, 5, 95, null, 17, 4, -95, -99, 99, -84, 97, 98, -92] }
});

test('if there is only one number, it is the best sum, even below 0', async ({ page }) => {
  await type(page, { list: '[-3]' });
  await expect(page.locator('#tabs small')).toHaveText(['-3', '-3', 'Right by luck', 'Right by luck']);
  await tab(page, 'In one pass').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The best path adds up to -3.');
  await tab(page, 'Splits the path').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no path was better for going down on both sides. The best path adds up to -3.');
  await tab(page, 'Keeps what is below 0').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no side below 0 made a difference. The best path adds up to -3.');
});
