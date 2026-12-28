/* Runs the site's own scripts the way a page does, one after another in one shared scope, but in Node.
   Every test file has a process of its own, so two engines never meet even though both have a trace(). */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export const file = path => new URL(`../${path}`, import.meta.url);

export function load(paths, names) {
  for (const path of paths) vm.runInThisContext(readFileSync(file(path), 'utf8'), { filename: file(path).href });
  return vm.runInThisContext(`({ ${names} })`);
}

/* A visualizer without its page: everything but app.js, in the order the page has it.
   While these scripts load, all they want from a page is to add listeners, so a stand-in that ignores them is enough. */
export function visualizer(folder, names) {
  const idle = { addEventListener() {} };
  Object.assign(globalThis, idle, { document: { ...idle, getElementById: () => idle }, matchMedia: () => ({ matches: false }) });
  return load(['shared/look.js', 'shared/scene.js', 'shared/player.js', `${folder}/engine.js`, `${folder}/layout.js`].map(path => `algorithms/${path}`), names);
}
