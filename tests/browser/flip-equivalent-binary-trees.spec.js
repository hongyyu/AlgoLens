/* The input, the tabs and the numbers of Flip Equivalent Binary Trees. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
// which number is above which, sorted. With some flips, two trees are the same exactly if this is
const above = list => nodesOf(list).map(({ val, up }) => `${up ? up.val : ''}>${val}`).sort().join();

visualizer('flip-equivalent-binary-trees', {
  opens: { boxes: { one: '[1,2,3,4,5,6,null,null,null,7,8]', two: '[1,3,2,null,6,4,5,null,null,null,null,8,7]' }, say: 'As they are, the sides do not fit. So the sides of 1 change places in the second tree.', line: 'return flipEquiv(root1.left, root2.right) && flipEquiv(root1.right, root2.left);', heading: 'flipEquiv([1,2,3,4,5,6,null,null,null,7,8], [1,3,2,null,6,4,5,null,null,null,null,8,7])', meter: ['1 of 8', '1 time'] },
  tabs: { 'Try both ways': 'true', 'Smaller child first': 'true', 'All or nothing': 'Wrong', 'Gaps forgotten': 'Error' },
  mistakes: { 'All or nothing': '4 and 5 are different. But not every node has to be flipped.', 'Gaps forgotten': '3 and 3 are equal. But on the left, only one of them has a child.' },
  ends: {
    'Try both ways': 'Done. With some flips, both trees are the same.',
    'Smaller child first': 'Done. With some flips, both trees are the same.',
    'All or nothing': 'Wrong answer: false. With some flips, both trees are the same.',
    'Gaps forgotten': 'In the second tree, the left child of 3 is null. It has no number, so Java stops with an error.'
  },
  typed: [[{ one: '1 2 3', two: '[1,3,2]' }, { one: '[1,2,3]', two: '[1,3,2]' }], [{ one: '[1]' }, { one: '[1]', two: '[1,3,2]' }]],
  refused: [
    ['one', '', 'Type 1 to 9 numbers. This tree has 0.'],
    ['two', '[1,x]', '"x" won\'t work. Use whole numbers from 0 to 99, and null for a missing child.'],
    ['one', '[100]', '"100" won\'t work. Use whole numbers from 0 to 99, and null for a missing child.'],
    ['two', '[1,2,2]', 'Every node needs a number of its own, but 2 comes twice.'],
    ['two', '1 2 3 4 5 6 7 8 9 10', 'Type 1 to 9 numbers. This tree has 10.'],
    ['one', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    'Some flipped': ({ one, two }) => above(one) === above(two),
    'One number off': ({ one, two }) => above(one) !== above(two),
    'One moved away': ({ one, two }) => one.filter(v => v !== null).sort().join() === two.filter(v => v !== null).sort().join()
  },
  size: ({ one }) => one.filter(v => v !== null).length,
  most: 9,
  longest: { one: [79, 28, null, 6, null, 93, 91, 68, 94], two: [79, null, 28, 6, null, 93, 91, 68, 94] }
});

test('two different numbers at the top never fit', async ({ page }) => {
  await type(page, { one: '[1]', two: '[2]' });
  await expect(page.locator('#tabs small')).toHaveText(['false', 'false', 'Right by luck', 'Right by luck']);
  await tab(page, 'Try both ways').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No flips can make both trees the same.');
  await tab(page, 'All or nothing').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing fits anyway. No flips can make both trees the same.');
  await tab(page, 'Gaps forgotten').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no gap was in the way. No flips can make both trees the same.');
});
