/* The input, the tabs and the numbers of Inorder Successor in BST. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);

visualizer('inorder-successor-in-bst', {
  opens: { boxes: { list: '[20,8,22,4,12,null,null,null,null,10,14]', p: '10' }, say: '12 is larger than 10, so it is next for now. A smaller one can only be on its left.', line: 'root = root.left;', heading: 'inorderSuccessor(root, 10)', meter: ['3 of 7', '12'] },
  tabs: { 'Down one way': '12', 'In order': '12', 'First larger one': 'Wrong', 'Last one wins': 'Wrong' },
  mistakes: { 'First larger one': '20 is larger than 10, so this version returns it. But 12 on its left is larger too.', 'Last one wins': '10 takes the place of 12, because it comes later. But this is p itself.' },
  ends: {
    'Down one way': 'Done. 12 comes right after 10.',
    'In order': 'Done. 12 comes right after 10.',
    'First larger one': 'Wrong answer: 20 comes later. Right after 10 comes 12.',
    'Last one wins': 'Wrong answer: 10 is p itself. Right after 10 comes 12.'
  },
  typed: [[{ list: '11 10 12' }, { list: '[11,10,12]', p: '10' }], [{ p: '12' }, { list: '[11,10,12]', p: '12' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[10,11]', 'This is no binary search tree: 11 is on the left of 10, but larger.'],
    ['p', '9', 'The tree has no node 9. p has to be one of its numbers.'],
    ['list', '[5,3]', 'The tree has no node 10. p has to be one of its numbers.'],
    ['p', 'x', '"x" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, p }) => sorted(list) && list.includes(p),
    'Nothing on its right': ({ list, p }) => sorted(list) && !nodesOf(list).find(({ val }) => val === p).right,
    'The largest one': ({ list, p }) => sorted(list) && p === Math.max(...list)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [997, 990, null, 976, 993, 966, 986, null, 995, 960, 972, 981, 988], p: 972 }
});

test('the first larger one can be the right one, and the last one is not', async ({ page }) => {
  await type(page, { p: '14' });
  await expect(page.locator('#tabs small')).toHaveText(['20', '20', 'Right by luck', 'Wrong']);
  await tab(page, 'Down one way').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 20 comes right after 14.');
  await tab(page, 'First larger one').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing smaller was on its left. 20 comes right after 14.');
  await tab(page, 'Last one wins').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 14 is p itself. Right after 14 comes 20.');
});
