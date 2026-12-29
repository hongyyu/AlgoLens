/* The page of algorithm types: every type in catalog.js, the questions of each, and going from one to the other. types.js draws it. */
import { expect, PAGES, QUESTIONS, test, TYPES } from './site.js';

const types = Object.values(TYPES).flat(), listed = type => Object.values(type.questions).flat();
const few = type => listed(type).length <= 8;           // a short type has large cards above its lists, and a long one small cards below the list of each group
const groups = type => Array.isArray(type.questions) ? [type.questions] : Object.values(type.questions);
const nav = page => page.getByRole('navigation', { name: 'Algorithm types' });
const sheet = (page, name) => nav(page).getByRole('link').filter({ has: page.getByText(name, { exact: true }) });
const heading = page => page.getByRole('heading', { level: 1 });
const open = page => page.locator('article:visible');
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

test('every type lists all its questions in their groups, with a 3D page or without, with the right level and link', async ({ page }) => {
  for (const type of types) {
    await page.goto('types.html');
    await sheet(page, type.name).click();
    await expect(heading(page)).toHaveText(type.name);
    const lists = await open(page).locator('section').evaluateAll(sections => sections.map(section => [...section.querySelectorAll('.rows a')].map(row => ({
      n: Number(row.querySelector('small').textContent), name: row.querySelector('b').textContent, level: row.querySelector('span').textContent,
      badge: !!row.querySelector('i'), lock: !!row.querySelector('svg'), href: row.getAttribute('href')
    }))));
    expect(lists.map(rows => rows.map(row => row.n))).toEqual(groups(type));
    for (const { n, href, ...shown } of lists.flat()) {
      const [name, level, premium] = QUESTIONS[n];
      expect({ n, ...shown }).toEqual({ n, name, level, badge: n in PAGES, lock: !!premium && !(n in PAGES) });
      if (n in PAGES) expect(href).toBe(`${PAGES[n].folder}/index.html`);
      else expect(href).toMatch(/^https:\/\/leetcode\.com\/problems\/[a-z0-9]+(-[a-z0-9]+)*\/$/);
    }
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
    const pages = listed(type).filter(n => PAGES[n]).length, premium = listed(type).some(n => QUESTIONS[n][2] && !PAGES[n]);
    const words = pages === listed(type).length ? 'Every question opens here, in 3D.' : `Questions open on LeetCode.${pages ? ' 3D opens here.' : ''}`;
    const key = page.locator('article').filter({ has: page.getByRole('heading', { name: type.name, exact: true, includeHidden: true }) }).locator('.key');
    await expect(key).toHaveText(`${words}${premium ? ' LeetCode Premium needs LeetCode Premium.' : ''}`);      // the lock has its name inside it
  }
});

test('every question with a 3D page has its picture in each of its types, large with a description or small', async ({ page }) => {
  await page.goto('types.html');
  const shown = await page.locator('article').evaluateAll(articles => articles.map(article => [...article.querySelectorAll('.cards li, .minis li')].map(card => ({
    name: card.querySelector('h2, b').textContent, about: card.querySelector('p')?.textContent, href: card.querySelector('a').getAttribute('href'),
    picture: card.querySelector('img').alt, src: card.querySelector('img').getAttribute('src'), dark: card.querySelector('source').getAttribute('srcset')
  }))));
  expect(shown).toEqual(types.map(type => listed(type).filter(n => PAGES[n]).map(n => {
    const { folder, about, picture } = PAGES[n];
    return { name: QUESTIONS[n][0], about: few(type) ? about : undefined, href: `${folder}/index.html`, picture, src: `${folder}/cover.webp`, dark: `${folder}/cover-dark.webp` };
  })));
});

test('small cards stand side by side below the list, two on a phone and three on a wide screen', async ({ page }) => {
  await page.route('**/catalog.js', async route => {   // as if every question of this long type had a 3D page
    const response = await route.fetch();
    await route.fulfill({ response, body: `${await response.text()}\nObject.values(TYPES).flat().find(type => type.name === 'Dynamic programming').questions.forEach(n => { PAGES[n] = PAGES[148]; });` });
  });
  for (const [width, across] of [[320, 2], [390, 2], [768, 3], [1280, 3]]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('types.html#dynamic-programming');
    const cards = await open(page).locator('.minis li').evaluateAll(cards => cards.map(card => { const { x, y } = card.getBoundingClientRect(); return [x, y]; }));
    expect(cards).toHaveLength(39);
    expect(cards.filter(([, y]) => y === cards[0][1]), `at ${width}`).toHaveLength(across);
    const list = await open(page).locator('.rows').boundingBox();
    expect(list.y + list.height, `at ${width}`).toBeLessThan(cards[0][1]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await expect(open(page).locator('.key')).toHaveText('Every question opens here, in 3D.');
  await expect(open(page).locator('.rows a')).toHaveCount(39);         // the list stays, however many questions have a 3D page
});

test('a question with a 3D page opens it, from its card and from its row', async ({ page }) => {
  for (const place of ['.cards', '.rows']) {
    await page.goto('types.html');
    await sheet(page, 'Sorting').click();
    await expect.poll(() => open(page).locator('.cards img').first().evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(0);
    await open(page).locator(place).getByRole('link', { name: 'Sort List' }).click();
    await expect(page).toHaveURL(/algorithms\/sort-list\/index\.html$/);
    await expect(heading(page)).toHaveText('Sort List');
  }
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
  await page.route('**/catalog.js', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: `${await response.text()}\nObject.values(TYPES).flat().find(type => type.name === 'Trie').questions.push(99999);` });
  });
  await page.goto('types.html#trie');
  await expect(open(page).locator('.rows a')).toHaveCount(listed(types.find(type => type.name === 'Trie')).length);
  expect(new Set(problems.splice(0))).toEqual(new Set(['catalog.js: 99999 is in a type but not in QUESTIONS']));
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('it says what it needs', async ({ page }) => {
    await page.goto('types.html');
    expect(await page.locator('main').evaluate(main => main.innerText)).toBe('The list of questions needs JavaScript.');
  });
});
