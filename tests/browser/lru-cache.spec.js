/* The input, the tabs and the numbers of LRU Cache. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the keys from the oldest to the newest, and if a get ever found nothing although the key had been put
function played({ cap, list }) {
  const keys = [], put = new Set;
  let gone = false, moved = false;
  for (const [name, key] of list) {
    const at = keys.indexOf(key);
    if (name === 'get') { gone ||= at < 0 && put.has(key); moved ||= at >= 0 && at < keys.length - 1; } else put.add(key);
    if (at >= 0) keys.splice(at, 1);
    if (at >= 0 || name === 'put') keys.push(key);
    if (keys.length > cap) keys.shift();
  }
  return { gone, moved };
}
const list = 'put(1, 10) put(2, 20) put(3, 30) get(1) put(4, 40) get(2) put(3, 33) put(5, 50) get(1) get(4)';
visualizer('lru-cache', {
  opens: { boxes: { cap: '3', list }, say: 'It was just used, so it goes to the front. get returns 10.', line: 'addFirst(node);', heading: 'get(1)', meter: ['3 of 10', '3 of 3'] },
  tabs: { 'Map and linked list': 'Moves the nodes itself', LinkedHashMap: 'Java does the work', 'get does not count': 'Wrong', 'Stays in the map': 'Wrong' },
  mistakes: { 'get does not count': 'get returns 10. But the node stays where it is, as if nobody had used it.', 'Stays in the map': 'The cache is full, so the oldest node, 2, leaves the list. But the map still has it.' },
  ends: {
    'Map and linked list': 'Done. Every call only had to change a few links, however large the cache is.', LinkedHashMap: 'Done. LinkedHashMap keeps the same map and the same list inside.',
    'get does not count': '1 answer is wrong, because reading a key did not make it newer.', 'Stays in the map': '2 answers are wrong, because the map still had keys that should be gone.'
  },
  typed: [
    [{ list: 'put 1 10, get 1' }, { cap: '3', list: 'put(1, 10) get(1)' }],
    [{ list: '["LRUCache","put","put","get","put","get","put","get","get","get"]\n[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]' }, { cap: '2', list: 'put(1, 1) put(2, 2) get(1) put(3, 3) get(2) put(4, 4) get(1) get(3) get(4)' }]
  ],
  refused: [
    ['cap', '', '"" won\'t work. Use a whole number from 1 to 6.'], ['cap', '7', '"7" won\'t work. Use a whole number from 1 to 6.'], ['list', '', 'Type 1 to 14 calls. This list has 0.'], ['list', 'push(1)', '"push" is not a call here. Use put or get.'],
    ['list', 'put 1', 'put needs a key and a value, like put(1, 10).'], ['list', 'put(1, 1000)', '"1000" won\'t work. Use a whole number from 0 to 999.'], ['list', 'get(100)', '"100" won\'t work. Use a whole number from 0 to 99.']
  ],
  fills: {
    Random: () => true,
    'Read, then full': (values, n) => n < 5 || played(values).moved,
    'Ask for an old key': (values, n) => n < 5 || played(values).gone
  },
  size: ({ list }) => list.length,
  most: 14,
  longest: { cap: 6, list: [['put', 90, 990], ['put', 91, 991], ['put', 92, 992], ['put', 93, 993], ['put', 94, 994], ['put', 95, 995], ['get', 90], ['put', 96, 996], ['put', 97, 997], ['get', 91], ['put', 91, 998], ['put', 92, 999], ['get', 99], ['get', 90]] }
});

test('while the cache never gets full, both mistakes are right by luck', async ({ page }) => {
  await type(page, { cap: '2', list: 'put(1, 10) get(1) get(7) put(2, 20) get(2)' });
  await expect(page.locator('#tabs small')).toHaveText(['Moves the nodes itself', 'Java does the work', 'Right by luck', 'Right by luck']);
  await type(page, { cap: '1' });
  await expect(tab(page, 'get does not count').locator('small')).toHaveText('Right by luck');
  await type(page, { cap: '1', list: 'put(1, 10) put(2, 20) get(1)' });
  await expect(tab(page, 'Stays in the map').locator('small')).toHaveText('Wrong');
});
