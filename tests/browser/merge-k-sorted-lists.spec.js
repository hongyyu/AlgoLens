/* The input, the tabs and the numbers of Merge k Sorted Lists. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('merge-k-sorted-lists', {
  opens: { boxes: { list: '[[1,4,5],[1,3,4],[],[2,6]]' }, say: 'The next node of its list is 6. It goes into the heap.', line: 'if (node.next != null) heap.offer(node.next);', heading: 'lists = [[1,4,5],[1,3,4],[],[2,6]]', meter: ['3 of 8', '8 times'] },
  tabs: { 'Heap of first nodes': '13 comparisons', 'Two at a time': '12 comparisons', 'Next node forgotten': 'Wrong', 'Empty list not checked': 'Error' },
  mistakes: { 'Next node forgotten': 'The next node of its list is 4, but nobody puts it into the heap.', 'Empty list not checked': 'List 2 is empty, so its head is null. The heap takes no null, and Java stops with an error.' },
  ends: {
    'Heap of first nodes': 'Done. The heap is empty, and all 8 nodes are in the result, in order.', 'Two at a time': 'Done. List 0 has all 8 nodes, in order.',
    'Next node forgotten': 'Wrong answer: only 4 of 8 nodes are left, because the others never came into the heap.', 'Empty list not checked': 'The error ends the program. An empty list has to be left out.'
  },
  typed: [[{ list: '[[1,4,5],[1,3,4],[2,6]]' }, { list: '[[1,4,5],[1,3,4],[2,6]]' }], [{ list: '5 1; ; 2' }, { list: '[[1,5],[],[2]]' }], [{ list: '[[]]' }, { list: '[[]]' }], [{ list: '[]' }, { list: '[]' }]],
  refused: [
    ['list', '1;2;3;4;5;6;7', 'Type up to 6 lists, like [[1,4],[2]]. This has 7.'], ['list', '1 2 3 4 5 6 7 8; 1 2 3 4 5 6 7', 'Type up to 14 numbers in all. This has 15.'],
    ['list', '[[1000]]', '"1000" won\'t work. Use whole numbers from -99 to 999.'], ['list', '[[a]]', '"a" won\'t work. Use whole numbers from -99 to 999.']
  ],
  fills: {
    Random: ({ list }) => list.every(row => row.length),
    'With empty lists': ({ list }) => list.some(row => !row.length),                                                       // so it is always an error if nobody looks
    'One long list': ({ list }) => list.filter(row => row.length > 1).length <= 1
  },
  size: ({ list }) => list.flat().length,
  most: 14,
  longest: { list: [[990, 991, 992, 993, 994, 995], [996, 997], [], [998, 999, 999], [], [991, 992, 993]] }
});

test('no lists at all is an answer too', async ({ page }) => {
  await type(page, { list: '[]' });
  for (const [name, say] of [['Heap of first nodes', 'Done. There are no nodes, so the result is null.'], ['Two at a time', 'Done. Without any list, the result is null.'], ['Empty list not checked', 'Right by luck: no list is empty.']]) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
