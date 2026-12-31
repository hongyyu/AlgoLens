/* types/catalog.js, the list types.html is drawn from: nothing in it is missing, listed twice or left over. */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { file, load } from '../load.js';

const { TYPES, PAGES, QUESTIONS } = load(['types/catalog.js'], 'TYPES, PAGES, QUESTIONS');
const types = Object.values(TYPES).flat(), listed = type => Object.values(type.questions).flat();
const repeats = items => items.filter((item, i) => items.indexOf(item) !== i);

test('every question in a type has a name and a level', () => {
  for (const type of types) assert.deepEqual(listed(type).filter(n => !QUESTIONS[n]), [], `${type.name} has numbers that are not in QUESTIONS`);
});

test('every question is in a type, once', () => {
  const used = new Set(types.flatMap(listed));
  assert.deepEqual(Object.keys(QUESTIONS).filter(n => !used.has(+n)), [], 'these are in QUESTIONS but in no type');
  for (const type of types) assert.deepEqual(repeats(listed(type)), [], `${type.name} lists these twice`);
});

test('every question is written the way types.js reads it', () => {
  for (const [n, [name, level, premium, ...more]] of Object.entries(QUESTIONS)) {
    assert.ok(name && name === name.trim(), `${n} has no proper name`);
    assert.ok(['Easy', 'Medium', 'Hard'].includes(level), `${n} is "${level}"`);
    assert.ok([undefined, 'Premium'].includes(premium) && !more.length, `${n} has more than a name, a level and Premium`);
  }
  assert.deepEqual(repeats(Object.values(QUESTIONS).map(([name]) => name)), [], 'two questions would have the same link');
});

test('every type has a name of its own, a line about it, and questions', () => {
  assert.deepEqual(repeats(types.map(type => type.name)), []);
  for (const type of types) assert.ok(type.about && listed(type).length, type.name);
});

test('every 3D page is complete and can be found from a type', () => {
  for (const [n, { folder, about, picture }] of Object.entries(PAGES)) {
    assert.ok(QUESTIONS[n] && types.some(type => listed(type).includes(+n)), `${folder} is not under any type`);
    assert.ok(about && picture, `${folder} needs a description and words for its picture`);
    assert.ok(!/"/.test(about + picture), `${folder} has a " in one of them, which ends an attribute in types.js`);
    for (const name of ['index.html', 'cover.webp', 'cover-dark.webp']) assert.ok(existsSync(file(`${folder}/${name}`)), `${folder}/${name} is missing`);
  }
});

test('every 3D page has tests of its own', () => {
  for (const { folder } of Object.values(PAGES)) {
    const name = folder.split('/').pop();
    for (const path of [`tests/unit/${name}.test.js`, `tests/browser/${name}.spec.js`]) assert.ok(existsSync(file(path)), `${path} is missing`);
  }
});

// The types whose 3D pages all say how much time and space their code takes, or the groups of a type that do. Add the next one here once it is done.
const COSTED = { 'Sorting': ['Basics', 'Advanced'], 'Linked list': ['Basics', 'Advanced'], 'Heap, stack, queue, hash map': ['Queue', 'Stack', 'Hash map and hash set'] };
test('every 3D page of these types says what its code costs, and has a test that counts it', () => {
  for (const n of Object.entries(COSTED).flatMap(([name, groups]) => groups.flatMap(group => types.find(type => type.name === name).questions[group]))) if (PAGES[n]) {
    const { folder } = PAGES[n], text = path => readFileSync(file(path), 'utf8');
    assert.match(text(`${folder}/engine.js`), /^const COSTS = /m, folder);
    assert.match(text(`tests/unit/${folder.split('/').pop()}.test.js`), /^costTests\(/m, folder);
  }
});

test('every folder of algorithms is a 3D page in the catalog', () => {
  const folders = readdirSync(file('algorithms'), { withFileTypes: true }).filter(entry => entry.isDirectory() && entry.name !== 'shared').map(entry => `algorithms/${entry.name}`);
  assert.deepEqual(folders.sort(), Object.values(PAGES).map(page => page.folder).sort());
});
