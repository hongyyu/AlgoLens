/* The input, the tabs and the numbers of Subtree of Another Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
// the list of every part of a tree, from each node down
const parts = list => nodesOf(list).map(top => { const out = [], queue = [top]; for (const node of queue) { out.push(node ? node.val : null); if (node) queue.push(node.left, node.right); } while (!out.at(-1)) out.pop(); return String(out); });

visualizer('subtree-of-another-tree', {
  opens: { boxes: { list: '[3,4,14,1,2,1,2,null,null,0]', sub: '[4,1,2]' }, say: '2 and 2 are equal. Now what is below them.', line: 'return same(a.left, b.left) && same(a.right, b.right);', heading: 'isSubtree([3,4,14,1,2,1,2,null,null,0], [4,1,2])', meter: ['2 of 8', '3 parts'] },
  tabs: { 'From every node': 'false', 'As text': 'false', 'More may follow': 'Wrong', 'No comma in front': 'Wrong' },
  mistakes: { 'More may follow': 'subRoot has nothing here, and this version is happy with that. But 0 is one node too many.', 'No comma in front': 'From here on, the texts fit. But 14 only ends with 4, and is another number.' },
  ends: {
    'From every node': 'Done. No part of the tree is the same as subRoot.',
    'As text': 'Done. No part of the tree is the same as subRoot.',
    'More may follow': 'Wrong answer: true. The part from 4 down has more nodes than subRoot.',
    'No comma in front': 'Wrong answer: true. 14 is not 4, and no part of the tree is the same as subRoot.'
  },
  typed: [[{ list: '3 4 5 1 2', sub: '4 1 2' }, { list: '[3,4,5,1,2]', sub: '[4,1,2]' }], [{ sub: '[7]' }, { list: '[3,4,5,1,2]', sub: '[7]' }]],
  refused: [
    ['list', '', 'Type 1 to 9 numbers. This tree has 0.'],
    ['sub', '1 2 3 4 5 6', 'Type 1 to 5 numbers. This tree has 6.'],
    ['sub', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 null 2 null 3 null 4 null 5', 'This tree has 5 levels. Up to 4 fit here.']
  ],
  fills: {
    Inside: ({ list, sub }) => parts(list).includes(String(sub)),
    'One node more': ({ list, sub }) => sub.length > 0 && sub.length <= list.length,
    'Ends alike': ({ list, sub }) => list.includes(sub[0] + 10)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 9,
  longest: { list: [3, 945], sub: [3] }
});

test('when the smaller tree is inside, both mistakes find it too', async ({ page }) => {
  await type(page, { list: '[3,4,5,1,2]', sub: '[4,1,2]' });
  await expect(page.locator('#tabs small')).toHaveText(['true', 'true', 'Right by luck', 'Right by luck']);
  await tab(page, 'From every node').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The part from 4 down is the same as subRoot.');
  await tab(page, 'As text').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The part from 4 down is the same as subRoot.');
  await tab(page, 'More may follow').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing went on where subRoot ended. The part from 4 down is the same.');
});
