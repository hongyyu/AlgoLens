/* The input, the tabs and the numbers of Inorder Successor in BST II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);

visualizer('inorder-successor-in-bst-ii', {
  opens: { boxes: { list: '[15,6,18,3,9,17,20,2,4,7,13]', p: '13' }, say: '9 is on the right of 6. So 6 is smaller, and it goes on from there.', line: 'while (node.parent != null && node.parent.right == node) node = node.parent;', heading: 'inorderSuccessor(13)', meter: ['2 of 2', '3 nodes'] },
  tabs: { 'Down or up': '15', 'From the root': '15', 'Just the parent': 'Wrong', 'Only looks below': 'Wrong' },
  mistakes: { 'Just the parent': 'Nothing is on the right of 13, so this version returns its parent, 9. But that is smaller.', 'Only looks below': 'Nothing is on the right of 13, so this version returns null. But 15 further up is larger.' },
  ends: { 'Down or up': 'Done. 15 comes right after 13.', 'From the root': 'Done. 15 comes right after 13.', 'Just the parent': 'Wrong answer: 9. Right after 13 comes 15.', 'Only looks below': 'Wrong answer: null. Right after 13 comes 15.' },
  typed: [[{ list: '14 13 15' }, { list: '[14,13,15]', p: '13' }], [{ p: '15' }, { list: '[14,13,15]', p: '15' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[13,15]', 'This is no binary search tree: 15 is on the left of 13, but larger.'],
    ['p', '8', 'The tree has no node 8. The node has to be one of its numbers.'],
    ['list', '[5,3]', 'The tree has no node 13. The node has to be one of its numbers.'],
    ['p', 'x', '"x" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, p }) => sorted(list) && list.includes(p),
    'The next is above': ({ list, p }) => sorted(list) && !nodesOf(list).find(({ val }) => val === p).right,
    'The largest one': ({ list, p }) => sorted(list) && p === Math.max(...list)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [997, 990, null, 976, 993, 966, 986, null, 995, 960, 972, 981, 988], p: 972 }
});

test('nothing comes after the largest one, not even its parent', async ({ page }) => {
  await type(page, { p: '20' });
  await expect(page.locator('#tabs small')).toHaveText(['null', 'null', 'Wrong', 'Right by luck']);
  await tab(page, 'Down or up').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 20 is the largest, so nothing comes after it.');
  await tab(page, 'Just the parent').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 18. 20 is the largest, so nothing comes after it.');
  await tab(page, 'Only looks below').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing is larger. 20 is the largest, so nothing comes after it.');
});
