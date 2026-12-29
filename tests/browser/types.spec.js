/* The page of algorithm types: every type in catalog.js, a card for each of its questions, and going from one type to the other. types.js draws it. */
import { expect, PAGES, QUESTIONS, test, TYPES } from './site.js';

const types = Object.values(TYPES).flat(), listed = type => Object.values(type.questions).flat();
const groups = type => Object.entries(Array.isArray(type.questions) ? { '': type.questions } : type.questions);
const nav = page => page.getByRole('navigation', { name: 'Algorithm types' });
const sheet = (page, name) => nav(page).getByRole('link').filter({ has: page.getByText(name, { exact: true }) });
const heading = page => page.getByRole('heading', { level: 1 });
const open = page => page.locator('article:visible');
const cardOf = (page, name) => open(page).locator('.cards li').filter({ has: page.getByText(name, { exact: true }) });
// the page as it is with this line at the end of the catalog
const withCatalog = (page, line) => page.route('**/catalog.js', async route => {
  const response = await route.fetch();
  await route.fulfill({ response, body: `${await response.text()}\n${line}` });
});
const LIST = 'Choose an algorithm type', back = page => page.getByRole('link', { name: 'All types' });

test('it lists every type under its heading, with how many questions it has', async ({ page }) => {
  await page.goto('types.html');
  await expect(heading(page)).toHaveText(LIST);
  await expect(back(page)).toBeHidden();
  await expect(nav(page).getByRole('heading')).toHaveText(Object.keys(TYPES));
  await expect(nav(page).locator('b')).toHaveText(types.map(type => type.name));
  await expect(nav(page).locator('small')).toHaveText(types.map(type => {
    const pages = listed(type).filter(n => PAGES[n]).length;
    return `${pages ? `${pages} in 3D ` : ''}${listed(type).length} questions`;
  }));
  await expect(open(page)).toHaveCount(0);
});

test('a type opens on its questions, and nothing else is left on the page but the way to the others', async ({ page }) => {
  await page.goto('types.html');
  await sheet(page, 'Linked list').click();
  await expect(page).toHaveURL(/#linked-list$/);
  await expect(page).toHaveTitle('Linked list, Kiwiledge');
  await expect(heading(page)).toHaveText('Linked list');
  await expect(heading(page)).toBeFocused();           // so a screen reader starts reading there
  await expect(open(page)).toHaveCount(1);
  await expect(open(page).locator('section h2')).toHaveText(['Basics', 'Advanced']);
  await expect(page.locator('.intro')).toBeHidden();
  await expect(nav(page).locator('[aria-current=page]')).toHaveText(/^Linked list/);
});

test('every type has the same page: its groups, with one card for each question, those with a picture first', async ({ page }) => {
  await page.goto('types.html');
  const shown = await page.locator('article').evaluateAll(articles => {
    const parts = whole => [...whole.children].map(part => part.className || part.localName);
    return articles.map(article => ({
      parts: parts(article), groups: [...article.querySelectorAll('section')].map(group => ({
        parts: parts(group), title: group.querySelector('h2')?.textContent ?? '', cards: [...group.querySelectorAll('li')].map(card => Number(card.textContent.match(/LeetCode (\d+)$/)[1]))
      }))
    }));
  });
  expect(shown).toEqual(types.map(type => ({
    parts: ['h1', 'lead', 'key', ...groups(type).map(() => 'section')], groups: groups(type).map(([title, group]) => ({
      parts: title ? ['h2', 'cards'] : ['cards'], title, cards: [...group.filter(n => PAGES[n]), ...group.filter(n => !PAGES[n])]
    }))
  })));
});

test('every card has the name and level of its question and leads to it on LeetCode, and one with a 3D page has its picture and opens it', async ({ page }) => {
  await page.goto('types.html');
  const cards = await page.locator('.cards li').evaluateAll(cards => cards.map(card => {
    const link = card.querySelector(':scope > a'), label = card.querySelector('p > :last-child'), img = card.querySelector('img');
    return { n: Number(label.lastChild.textContent.replace('LeetCode ', '')), name: link.textContent, level: card.querySelector('span').textContent, lock: !!label.querySelector('svg'), about: link.title, opens: link.getAttribute('href'),
      leetcode: label.getAttribute('href'), picture: img?.alt, src: img?.getAttribute('src'), dark: card.querySelector('source')?.getAttribute('srcset') };
  }));
  for (const { n, opens, leetcode, ...shown } of cards) {
    const [name, level, premium] = QUESTIONS[n], { folder, about = '', picture } = PAGES[n] ?? {};
    expect({ n, ...shown }).toEqual({ n, name, level, lock: !!premium, about, picture, src: folder && `${folder}/cover.webp`, dark: folder && `${folder}/cover-dark.webp` });
    if (folder) expect([opens, leetcode]).toEqual([`${folder}/index.html`, `https://leetcode.com/problems/${folder.split('/').pop()}/`]);        // a folder has the name that LeetCode uses
    else expect([opens, leetcode]).toEqual([expect.stringMatching(/^https:\/\/leetcode\.com\/problems\/[a-z0-9]+(-[a-z0-9]+)*\/$/), null]);
  }
});

test('names with signs in them get the address LeetCode uses', async ({ page }) => {
  await page.goto('types.html');
  for (const [name, address] of [
    ['3Sum', '3sum'], ['Sqrt(x)', 'sqrtx'], ['01 Matrix', '01-matrix'], ['Time Based Key-Value Store', 'time-based-key-value-store'],
    ['N-Queens II', 'n-queens-ii'], ['Two Sum II - Input Array Is Sorted', 'two-sum-ii-input-array-is-sorted'],
    ['Implement Trie (Prefix Tree)', 'implement-trie-prefix-tree'], ['Range Sum Query 2D - Immutable', 'range-sum-query-2d-immutable']
  ]) {
    const here = Object.keys(PAGES).some(n => QUESTIONS[n][0] === name);                 // the folder of a visualizer has the same name
    await expect(page.locator('article a').filter({ has: page.getByText(name, { exact: true }) }).first()).toHaveAttribute('href', here ? `algorithms/${address}/index.html` : `https://leetcode.com/problems/${address}/`);
  }
});

test('the line above the questions explains only the signs that are used', async ({ page }) => {
  await page.goto('types.html');
  for (const type of types) {
    const pages = listed(type).filter(n => PAGES[n]).length, premium = listed(type).some(n => QUESTIONS[n][2]);
    const words = pages === listed(type).length ? 'Every question opens here, in 3D.' : `Questions open on LeetCode.${pages ? ' The ones with a picture open here, in 3D.' : ''}`;
    const key = page.locator('article').filter({ has: page.getByRole('heading', { name: type.name, exact: true, includeHidden: true }) }).locator('.key');
    await expect(key).toHaveText(`${words}${premium ? ' LeetCode Premium needs LeetCode Premium.' : ''}`);      // the lock has its name inside it
  }
});

for (const [kind, line] of [['with', 'for (const n in QUESTIONS) PAGES[n] = PAGES[148];'], ['without', 'for (const n in PAGES) delete PAGES[n];']]) {
  test(`cards ${kind} pictures stand side by side, two on a phone and three on a wide screen, and all is inside them`, async ({ page }) => {
    await withCatalog(page, line);
    for (const [width, across, below] of [[320, 1, false], [390, 2, true], [768, 3, false], [1280, 3, false]]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('types.html#heap-stack-queue-hash-map');      // it has the longest name and the longest number with a lock
      await page.evaluate(() => document.fonts.ready);
      const cards = await open(page).locator('.cards li').evaluateAll(cards => cards.map(card => {
        const box = card.getBoundingClientRect(), [level, link] = [...card.querySelector('p').children].map(part => part.getBoundingClientRect()), name = card.querySelector('b');
        return { x: box.x, below: link.top >= level.bottom - 1, inside: link.right < box.right - 4 && link.bottom < box.bottom && (link.top >= level.bottom - 1 || level.right < link.left) && name.scrollWidth <= name.clientWidth };
      }));
      expect(cards).toHaveLength(41);
      expect(new Set(cards.map(card => card.x)).size, `side by side at ${width}`).toBe(across);
      expect(cards.filter(card => !card.inside), `sticks out at ${width}`).toEqual([]);
      expect(new Set(cards.map(card => card.below)), `the link stands below the level at ${width}, on every card or on none`).toEqual(new Set([below]));
    }
  });
}

test('next to cards without a picture, one with a picture is as tall as two of them', async ({ page }) => {
  await withCatalog(page, 'for (const n in PAGES) if (n != 148) delete PAGES[n]; PAGES[1268] = PAGES[148];');
  await page.goto('types.html#trie');
  const [tall, ...others] = await open(page).locator('.cards li').evaluateAll(cards => cards.map(card => { const { x, y, bottom } = card.getBoundingClientRect(); return { x, y, bottom }; }));
  expect(new Set(others.map(card => card.y))).toEqual(new Set([tall.y, others[2].y]));           // two rows of two beside it
  expect(others.every(card => card.x > tall.x)).toBe(true);
  expect(others.at(-1).bottom).toBeCloseTo(tall.bottom, 0);
});

test('a card opens its 3D page wherever it is clicked, but for its link, which opens LeetCode', async ({ page }) => {
  await page.route('https://leetcode.com/**', route => route.fulfill({ contentType: 'text/html', body: '<title>LeetCode</title>' }));
  const card = cardOf(page, 'Sort List');
  for (const place of ['img', 'b', 'span']) {
    await page.goto('types.html#sorting');
    await expect.poll(() => card.locator('img').evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(0);
    const { x, y, width, height } = await card.locator(place).boundingBox();
    await page.mouse.click(x + width / 2, y + height / 2);
    await expect(page, place).toHaveURL(/algorithms\/sort-list\/index\.html$/);
    await expect(heading(page)).toHaveText('Sort List');
  }
  await page.goto('types.html#sorting');
  await card.getByRole('link', { name: 'LeetCode 148' }).click();
  await expect(page).toHaveURL('https://leetcode.com/problems/sort-list/');
});

test('without a 3D page the whole card opens LeetCode, and it is a single link', async ({ page }) => {
  await page.route('https://leetcode.com/**', route => route.fulfill({ contentType: 'text/html', body: '<title>LeetCode</title>' }));
  await withCatalog(page, 'delete PAGES[148];');
  await page.goto('types.html#sorting');
  const card = cardOf(page, 'Sort List');
  await expect(card.getByRole('link')).toHaveCount(1);
  await expect(card.locator('img')).toHaveCount(0);
  const { x, y, width, height } = await card.getByText('LeetCode 148').boundingBox();
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(page).toHaveURL('https://leetcode.com/problems/sort-list/');
});

test('Back returns to the list where it was left, with the same type in focus', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 500 });
  await page.emulateMedia({ reducedMotion: 'reduce' });                // or the change from one to the other is in the way of the next click
  await page.goto('types.html');
  const last = sheet(page, types.at(-1).name), down = () => page.evaluate(() => scrollY);
  await last.scrollIntoViewIfNeeded();
  const before = await down();
  expect(before).toBeGreaterThan(100);
  await last.click();
  await expect(heading(page)).toHaveText(types.at(-1).name);
  await expect.poll(down).toBe(0);
  await page.goBack();
  await expect(page).toHaveTitle('Algorithm types, Kiwiledge');
  await expect(last).toBeFocused();
  expect(await down()).toBe(before);
  await expect(nav(page).locator('[aria-current]')).toHaveCount(0);
  await last.click();                                  // the same after a tour of other types
  await sheet(page, 'Trie').click();
  await expect(heading(page)).toHaveText('Trie');
  await back(page).click();
  await expect.poll(down).toBe(before);
  await expect(sheet(page, 'Trie')).toBeFocused();
});

test('from an open type you can go to another one, back to it, to the list, and home', async ({ page }) => {
  await page.goto('types.html#sorting');
  await sheet(page, 'Trie').click();
  await expect(heading(page)).toHaveText('Trie');
  await page.goBack();
  await expect(heading(page)).toHaveText('Sorting');
  await back(page).click();
  await expect(heading(page)).toHaveText(LIST);
  await expect(open(page)).toHaveCount(0);
  await page.getByRole('link', { name: 'Kiwiledge', exact: true }).click();
  await expect(page).toHaveURL(/\/index\.html$/);
  await expect(heading(page)).toHaveText('Kiwiledge');
});

test('going on before a type has finished opening is fine', async ({ page }) => {
  await page.goto('types.html');
  await page.evaluate(async () => {
    for (const id of ['sorting', 'trie', 'treemap']) {
      location.hash = id;
      await new Promise(next => addEventListener('hashchange', next, { once: true }));
    }
  });
  await expect(heading(page)).toHaveText('TreeMap');
  await expect(open(page)).toHaveCount(1);
});

test('every type has an address of its own, and an unknown one shows the list', async ({ page }) => {
  await page.goto('types.html#dynamic-programming');
  await expect(heading(page)).toHaveText('Dynamic programming');
  await expect(page).toHaveTitle('Dynamic programming, Kiwiledge');
  await page.goto('types.html#knitting');
  await expect(heading(page)).toHaveText(LIST);
  await expect(page).toHaveTitle('Algorithm types, Kiwiledge');
});

test('a type glides open, but not for people who want less motion or whose swipe moved the page already', async ({ page }) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition;
    window.glides = 0;
    document.startViewTransition = function (turn) { window.glides++; window.sheet = document.querySelector('nav .last b').textContent; return start.call(this, turn); };
    addEventListener('popstate', e => { if (window.swipe) Object.defineProperty(e, 'hasUAVisualTransition', { value: true }); });
  });
  const go = async (name, glides) => {
    await page.evaluate(name => { location.hash = name.toLowerCase(); }, name);
    await expect(heading(page)).toHaveText(name);
    expect(await page.evaluate(() => window.glides), name).toBe(glides);
  };
  await page.goto('types.html');
  await go('Sorting', 1);
  expect(await page.evaluate(() => window.sheet)).toBe('Sorting');     // it is the sheet of this type that glides
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await go('Trie', 1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => { window.swipe = true; });
  await go('TreeMap', 1);
  await page.evaluate(() => { window.swipe = false; });
  await go('Trie', 2);
});

test('a number that QUESTIONS does not have is reported and left out', async ({ page, problems }) => {
  await withCatalog(page, "Object.values(TYPES).flat().find(type => type.name === 'Trie').questions.push(99999);");
  await page.goto('types.html#trie');
  await expect(open(page).locator('.cards li')).toHaveCount(listed(types.find(type => type.name === 'Trie')).length);
  expect(new Set(problems.splice(0))).toEqual(new Set(['catalog.js: 99999 is in a type but not in QUESTIONS']));
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('it says what it needs', async ({ page }) => {
    await page.goto('types.html');
    expect(await page.locator('main').evaluate(main => main.innerText)).toBe('The list of questions needs JavaScript.');
  });
});
