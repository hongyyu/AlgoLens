/* Takes the two pictures of a visualizer, cover.webp and cover-dark.webp, from the page itself: npm run covers -- remove-element
   They show the step that midway in its app.js picks, or the one after a colon: npm run covers -- remove-element:12
   They have the best look, even when they are taken on a computer without a graphics chip. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { file } from './load.js';

const KIND = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png' }, SITE = 'http://site.test/', FONT = 'https://fonts.gstatic.com/';
const face = `@font-face{font-family:"Google Sans Flex";font-weight:100 900;src:url(${FONT}flex.woff2)}`;
const serve = async route => {
  const url = route.request().url();
  if (url.startsWith(SITE)) return route.fulfill({ contentType: KIND[url.split('.').pop()], body: await readFile(file(`.${new URL(url).pathname}`)) });
  if (url.includes('three.min.js')) return route.fulfill({ contentType: KIND.js, path: fileURLToPath(file('node_modules/three/build/three.min.js')) });
  if (url.startsWith('https://fonts.googleapis.com/')) return route.fulfill({ contentType: KIND.css, body: face });
  if (url.startsWith(FONT)) return route.fulfill({ path: fileURLToPath(file('node_modules/@fontsource-variable/google-sans-flex/files/google-sans-flex-latin-rond-normal.woff2')), headers: { 'Access-Control-Allow-Origin': '*' } });
  return route.abort();
};

export async function cover(browser, name, at, dark) {
  const page = await browser.newPage({ viewport: { width: 550, height: 363 }, deviceScaleFactor: 2, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' });
  await page.route('**/*', serve);
  await page.goto(`${SITE}algorithms/${name}/index.html`);
  await page.evaluate(() => document.fonts.ready);
  // the stage alone fills the window, without its names and buttons
  await page.addStyleTag({ content: 'body>*:not(#stage),#tags,.views{display:none!important}body{display:block!important;padding:0!important}#stage{position:fixed!important;inset:0;border-radius:0!important}#stage::after{display:none}' });
  const picture = await page.evaluate(async at => {
    noChip = () => false;
    detail = 2;
    await mount();
    go(at ?? midway(run), 0);
    scene.shelf(60);                                  // a card shows the upper part of the picture, so that is where the scene goes
    for (let i = 0; i < 4; i++) scene.update(.25);    // with less motion everything is in its place at once
    const from = document.querySelector('#stage canvas:last-of-type'), to = Object.assign(document.createElement('canvas'), { width: 1100, height: 726 });
    to.getContext('2d').drawImage(from, 0, 0, 1100, 726);
    return to.toDataURL('image/webp', .86).split(',')[1];
  }, at && Number(at));
  await page.close();
  return Buffer.from(picture, 'base64');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  for (const [name, at] of process.argv.slice(2).map(arg => arg.split(':'))) for (const dark of [false, true]) {
    await writeFile(file(`algorithms/${name}/cover${dark ? '-dark' : ''}.webp`), await cover(browser, name, at, dark));
    console.log(`${name}, ${dark ? 'dark' : 'light'}`);
  }
  await browser.close();
}
