/* Runs the site's own scripts the way a page does, one after another in one shared scope, but in Node.
   Every test file has a process of its own, so two engines never meet even though both have a trace(). */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export const file = path => new URL(`../${path}`, import.meta.url);

export function load(paths, names) {
  for (const path of paths) vm.runInThisContext(readFileSync(file(path), 'utf8'), { filename: file(path).href });
  return vm.runInThisContext(`({ ${names} })`);
}

// the scripts that the index.html of a visualizer names, in their order, but for three.js, which is not ours
export const scriptsOf = folder => [...readFileSync(file(`algorithms/${folder}/index.html`), 'utf8').matchAll(/<script[^>]* src="([^":]+)"/g)].map(([, path]) => new URL(path, `file:///algorithms/${folder}/`).pathname.slice(1));

/* A visualizer without its page: the scripts its index.html names, in that order, but for three.js, app.js and frame.js, which needs a page.
   While these scripts load, all they want from a page is to add listeners, so a stand-in that ignores them is enough. */
export function visualizer(folder, names) {
  const idle = { addEventListener() {} };
  Object.assign(globalThis, idle, { document: { ...idle, getElementById: () => idle }, matchMedia: () => ({ matches: false }) });
  return load(scriptsOf(folder).filter(path => !/theme\.js|frame\.js|app\.js/.test(path)), names);
}
