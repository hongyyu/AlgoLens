/* What every page test starts from. The site gets a server of its own, three.js and the fonts come from this computer instead
   of their CDNs, and after each test the page must have logged no error and asked for nothing else. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { test as base, expect } from '@playwright/test';
import { file, load } from '../load.js';

export { expect };
export const { TYPES, PAGES, QUESTIONS } = load(['types/catalog.js'], 'TYPES, PAGES, QUESTIONS');

const { version } = JSON.parse(await readFile(file('node_modules/three/package.json')));
const THREE = `https://cdnjs.cloudflare.com/ajax/libs/three.js/${version}/three.min.js`;          // so the pages have to ask for the version that is tested
const FONTS = 'https://fonts.googleapis.com/css2?', FONT = 'https://fonts.gstatic.com/';
const FACES = Object.entries({ 'Google Sans Flex': 'google-sans-flex/files/google-sans-flex-latin-rond-normal', 'Google Sans Code': 'google-sans-code/files/google-sans-code-latin-wght-normal' })
  .map(([name, path]) => `@font-face{font-family:"${name}";font-weight:100 900;src:url(${FONT}${path}.woff2)}`).join('');      // as wide as Google's own, so lines break where they do on the site
const KIND = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webp: 'image/webp' };

export const test = base.extend({
  // test.use({ three: true }) for the 3D view. The rest of a page has to work without it, and tests are quicker that way.
  three: [false, { option: true }],

  // what went wrong on any page of the test. A test that breaks something on purpose takes it out: problems.splice(0)
  problems: async ({}, use) => use([]),

  site: [async ({}, use) => {
    const server = createServer(async (request, response) => {
      const { pathname } = new URL(request.url, 'http://site'), body = await readFile(file(`.${pathname}`)).catch(() => null);
      response.writeHead(body ? 200 : 404, { 'Content-Type': KIND[pathname.split('.').pop()] || 'text/plain' }).end(body);
    });
    await new Promise(ready => server.listen(0, '127.0.0.1', ready));
    await use(`http://127.0.0.1:${server.address().port}/`);
    server.close();
  }, { scope: 'worker' }],

  baseURL: async ({ site }, use) => use(site),

  context: async ({ context, site, three, problems }, use) => {
    context.on('weberror', error => problems.push(String(error.error())));
    context.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
    context.on('response', response => { if (response.status() >= 400) problems.push(`${response.status()} for ${response.url()}`); });
    await context.route(url => !url.href.startsWith(site), route => {
      const url = route.request().url();
      if (url === THREE) return route.fulfill({ contentType: KIND.js, ...three ? { path: fileURLToPath(file('node_modules/three/build/three.min.js')) } : { body: '' } });
      if (url.startsWith(FONTS)) return route.fulfill({ contentType: KIND.css, body: FACES });
      if (url.startsWith(FONT)) return route.fulfill({ path: fileURLToPath(file(`node_modules/@fontsource-variable/${url.slice(FONT.length)}`)), headers: { 'Access-Control-Allow-Origin': '*' } });
      problems.push(`asked for ${url}`);
      return route.abort();
    });
    await use(context);
    expect(problems, 'errors on the page').toEqual([]);
  }
});

/* The playback pane is the same on every visualizer. The value of the timeline's slider is the step that is shown. */
export const step = page => page.locator('#scrub');
export const goTo = async (page, at) => { await step(page).fill(`${at}`); await step(page).blur(); };        // let go of it, or the next arrow key is for the slider
export const idea = page => page.evaluate(() => go(midway(run), 0));       // to the step on the page's picture, where there is more to see than on the first one
export const button = (page, name) => page.getByRole('button', { name, exact: true });
export const versions = page => page.locator('#tabs button');
