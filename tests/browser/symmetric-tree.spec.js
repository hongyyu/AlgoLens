/* The input, the tabs and the numbers of Symmetric Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
// whether two sides are mirror images
const mirrored = (a, b) => !a || !b ? !a && !b : a.val === b.val && mirrored(a.left, b.right) && mirrored(a.right, b.left);
const symmetric = list => { const [root] = nodesOf(list); return mirrored(root.left, root.right); };

visualizer('symmetric-tree', {
  opens: { boxes: { list: '[1,2,2,3,4,4,3,5,null,null,6,6,null,null,5]' }, say: '5 and 5 are equal, and nothing is below them.', line: 'if (!mirrored(a.left, b.right)) return false;', heading: 'isSymmetric([1,2,2,3,4,4,3,5,null,null,6,6,null,null,5])', meter: ['3 of 5', '3 pairs'] },
  tabs: { 'With recursion': 'true', 'With a queue': 'true', 'Same, not mirrored': 'Wrong', 'Each side alone': 'Wrong' },
  mistakes: { 'Same, not mirrored': 'This version compares 3 and 4, both on the left. But a mirror turns left into right.', 'Each side alone': 'The sides of 2 are no mirror image. But 2 does not have to be symmetric by itself.' },
  ends: {
    'With recursion': 'Done. Every node has an equal partner on the other side of the mirror.',
    'With a queue': 'Done. Every node has an equal partner on the other side of the mirror.',
    'Same, not mirrored': 'Wrong answer: false. Every node has an equal partner on the other side of the mirror.',
    'Each side alone': 'Wrong answer: false. Every node has an equal partner on the other side of the mirror.'
  },
  typed: [[{ list: '3 9 20 null null 15 7' }, { list: '[3,9,20,null,null,15,7]' }], [{ list: '[5,null,-1,null]' }, { list: '[5,null,-1]' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1000]', '"1000" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16', 'Type 1 to 15 numbers. This tree has 16.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    Mirrored: ({ list }) => symmetric(list),
    'One number off': ({ list }) => !symmetric(list),
    'One gap off': ({ list }) => !symmetric(list)
  },
  size: ({ list }) => list.filter(v => v !== null).length >> 1,
  most: 7,
  longest: { list: [-91, 7, 7, null, -97, -97, null, -98, null, null, -98] }
});

test('a tree can have equal levels without being symmetric', async ({ page }) => {
  await type(page, { list: '[1,2,2,null,3,null,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['false', 'false', 'Wrong', 'Right by luck']);
  await tab(page, 'With recursion').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree is not symmetric, because 3 has no partner.');
  await tab(page, 'Same, not mirrored').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: true. But 3 has no partner.');
  await tab(page, 'Each side alone').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the tree is not symmetric, because 3 has no partner.');
});
