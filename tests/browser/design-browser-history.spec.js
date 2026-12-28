/* The input, the tabs and the numbers of Design Browser History. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const names = list => list.map(([name]) => name).join(' ');
visualizer('design-browser-history', {
  opens: { boxes: { home: 'home', list: 'visit(news) visit(mail) visit(maps) back(1) back(1) forward(1) visit(shop) forward(2) back(2)' }, say: 'maps goes on forward, and mail comes from the top of back.', line: 'page = back.pop();', heading: 'back(1)', meter: ['3 of 9', 'mail'] },
  tabs: { 'Two stacks': 'Page by page', 'List of pages': 'Any distance at once', 'Forward not cleared': 'Wrong' },
  mistakes: { 'Forward not cleared': 'shop opens, and mail goes on back. But forward still has maps.' },
  ends: {
    'Two stacks': 'Done. The open page always stood between the pages before it and those after it.', 'List of pages': 'Done. However far a call goes, it only has to change one number.',
    'Forward not cleared': '2 answers are wrong, because forward still led to pages from before.'
  },
  typed: [
    [{ home: 'https://www.start.org/', list: 'visit News; back 3' }, { home: 'start', list: 'visit(news) back(3)' }],
    [{ home: 'leetcode.com', list: '["BrowserHistory","visit","visit","back","forward","visit","back"] [["leetcode.com"],["google.com"],["facebook.com"],[1],[1],["linkedin.com"],[7]]' },
      { home: 'leetcode', list: 'visit(google) visit(facebook) back(1) forward(1) visit(linkedin) back(7)' }]      // copied from LeetCode
  ],
  refused: [
    ['home', '', '"" won\'t work. Use a name of up to 8 letters, like news.'], ['home', 'wikipedia', '"wikipedia" won\'t work. Use a name of up to 8 letters, like news.'], ['list', '', 'Type 1 to 14 calls. This list has 0.'],
    ['list', 'open(news)', '"open" is not a call here. Use visit, back or forward.'], ['list', 'visit', 'visit needs a name, like visit(news).'], ['list', 'back forward', 'back needs a number, like back(3).'], ['list', 'back(0)', '"0" won\'t work. Use a whole number from 1 to 99.']
  ],
  fills: {
    Random: ({ list }) => list[0][0] === 'visit',
    'New way': ({ list }, n) => n < 4 || names(list).endsWith('visit back visit forward'),          // so forward always leads to a page that should be gone if it is not cleared
    'There and back': ({ list }, n) => list.every(([name], i) => name === (i < n / 3 ? 'visit' : i < 2 * Math.ceil(n / 3) ? 'back' : 'forward'))
  },
  size: ({ list }) => list.length,
  most: 14,
  longest: { home: 'homepage', list: [['visit', 'facebook'], ['visit', 'linkedin'], ['back', 99], ['visit', 'leetcode'], ['forward', 99], ['back', 1], ['back', 1], ['visit', 'homepage'], ['forward', 1]] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'visit(news) back(1) forward(1)' });
  await expect(tab(page, 'Forward not cleared').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Forward not cleared').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nobody went to a page that should have been gone.');
});
