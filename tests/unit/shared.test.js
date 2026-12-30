/* The parts of algorithms/shared that are plain functions and tables. The rest needs a page: see tests/browser. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { file, scriptsOf, visualizer } from '../load.js';

const { rng, esc, tint, clamp, ease, LANE, DAY, NIGHT } = visualizer('sort-list', 'rng, esc, tint, clamp, ease, LANE, DAY, NIGHT');      // any visualizer has them

test('the same seed gives the same numbers, spread evenly from 0 to 1', () => {
  const draw = (seed, n = 2000) => { const next = rng(seed); return Array.from({ length: n }, next); }, some = draw(27);
  assert.deepEqual(draw(27), some);
  assert.notDeepEqual(draw(28), some);
  assert.ok(some.every(x => x >= 0 && x < 1));
  for (let i = 0; i < 10; i++) assert.ok(Math.abs(some.filter(x => Math.floor(x * 10) === i).length - 200) < 60, `too many or too few from ${i / 10}`);
});

test('no two scripts of a page have a function of the same name, because the second one would take the place of the first and nobody would be told', () => {
  for (const folder of readdirSync(file('algorithms')).filter(name => name !== 'shared' && !name.startsWith('.'))) {
    const names = scriptsOf(folder).flatMap(path => [...readFileSync(file(path), 'utf8').matchAll(/^(?:async )?function (\w+)/gm)].map(([, name]) => name));
    assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), [], folder);
  }
});

test('code is escaped before it goes into the page', () => {
  assert.equal(esc('List<int[]> a && b'), 'List&lt;int[]&gt; a &amp;&amp; b');
  assert.equal(tint('a < b', {}), 'a &lt; b');
});

test('code is coloured: words of the language, the names that stand for a block, and comments', () => {
  const words = { less: 'less', pivot: 'equal' };
  assert.equal(tint('int pivot = head.val;', words), '<s>int</s> <span class="equal">pivot</span> = head.val;');
  assert.equal(tint('less.next = head; // less is not coloured here', words), '<span class="less">less</span>.next = head; <em>// less is not coloured here</em>');
  assert.equal(tint('// Mistake: >= splits', words), '<em class="equal">// Mistake: &gt;= splits</em>');
  assert.equal(tint('pivotNode intern constructor', words), 'pivotNode intern constructor', 'only whole words, and nothing every object has');
});

test('clamp and ease stay between their ends', () => {
  assert.deepEqual([clamp(-1), clamp(.3), clamp(2), clamp(5, 6, 8), clamp(9, 6, 8)], [0, .3, 1, 6, 8]);
  assert.deepEqual([ease(0), ease(.5), ease(1)], [0, .5, 1]);
  for (let t = 0; t < 1; t += .01) assert.ok(ease(t + .01) > ease(t));
});

test('the light and the dark look have a colour for everything a block and a sheet can be', () => {
  assert.deepEqual(Object.keys(NIGHT).sort(), Object.keys(DAY).sort());
  for (const look of [DAY, NIGHT]) {
    for (const colours of [look.block, look.ink]) assert.equal(colours.length, LANE.length);
    const single = ['rim', 'middle', 'shade', 'face', 'ring', 'link', 'behind'].map(name => look[name]);
    for (const colour of [...single, look.fence[0], look.sun[0], ...look.sky.slice(0, 2), ...look.block, ...look.ink, ...look.edge, ...look.part.slice(1)]) assert.match(colour, /^#[0-9a-f]{6}$/);
  }
});
