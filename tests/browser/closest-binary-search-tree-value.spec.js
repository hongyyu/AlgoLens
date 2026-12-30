/* The input, the tabs and the numbers of Closest Binary Search Tree Value. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
// whether it is a binary search tree
const sorted = list => inOrder(nodesOf(list)[0]).every((v, i, all) => !i || v > all[i - 1]);
const numbers = list => list.filter(v => v !== null);

visualizer('closest-binary-search-tree-value', {
  opens: { boxes: { list: '[8,3,10,1,6,null,14,null,null,4,7,13]', target: '7.6' }, say: '3 is 4.6 away. 7.6 is larger, so it goes to the right.', line: 'root = target < root.val ? root.left : root.right;', heading: 'closestValue([8,3,10,1,6,null,14,null,null,4,7,13], 7.6)', meter: ['2 of 9', '8 0.4 away'] },
  tabs: { 'Down one way': '8', 'In order': '8', 'Last one wins': 'Wrong', 'Without the decimals': 'Wrong' },
  mistakes: { 'Last one wins': '3 takes the place of 8, because it comes later. But 8 is closer.', 'Without the decimals': 'This version cuts off what comes after the point. So it looks for the closest to 7.' },
  ends: {
    'Down one way': 'Done. 8 is the closest to 7.6, only 0.4 away.',
    'In order': 'Done. 8 is the closest to 7.6, only 0.4 away.',
    'Last one wins': 'Wrong answer: 7 is 0.6 away from 7.6. But 8 is only 0.4 away.',
    'Without the decimals': 'Wrong answer: 7 is 0.6 away from 7.6. But 8 is only 0.4 away.'
  },
  typed: [[{ list: '5 3 8 1 4', target: '3.714286' }, { list: '[5,3,8,1,4]', target: '3.714286' }], [{ target: '-2' }, { list: '[5,3,8,1,4]', target: '-2' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[5,3,5]', 'Every node needs a number of its own, but 5 comes twice.'],
    ['list', '[5,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '[5,3,8,1,6]', 'This is no binary search tree: 6 is on the left of 5, but larger.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.'],
    ['target', '1.2345678', '"1.2345678" won\'t work. Use a number from -999 to 9999, with up to 6 digits after the point.']
  ],
  fills: {
    Random: ({ list, target }) => sorted(list) && target >= 0 && target < 22,
    Halfway: ({ list, target }) => { const away = numbers(list).map(v => Math.abs(v - target)).sort((a, b) => a - b); return away.length === 1 ? away[0] === 0 : away[0] === away[1]; },
    'Beside all': ({ list, target }) => numbers(list).every(v => v > target) || numbers(list).every(v => v < target)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [759, 419, 865, -58, 574, 859, 935, null, 243, 463, null, null, null, null, null, null, 378, null, 530], target: 377.742376 }
});

test('of two that are equally close, the smaller one counts', async ({ page }) => {
  await type(page, { target: '3.5' });
  await expect(page.locator('#tabs small')).toHaveText(['3', '3', 'Wrong', 'Right by luck']);
  await tab(page, 'Down one way').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 3 is 0.5 away, and so is 4. The smaller one of them counts.');
  await tab(page, 'Last one wins').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 4 is 0.5 away from 3.5. But 3 is just as close, and smaller.');
  await tab(page, 'Without the decimals').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: 3 is 0.5 away, and so is 4. The smaller one of them counts.');
});
