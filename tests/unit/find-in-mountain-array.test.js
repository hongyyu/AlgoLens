/* Find in Mountain Array without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('find-in-mountain-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(1095), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
// different numbers up to the peak, and different ones after it
function some(n) {
  const at = whole(1, n - 2), top = n + whole(0, 3), side = k => { const all = Array.from({ length: top }, (_, i) => i); return Array.from({ length: k }, () => all.splice(whole(0, all.length - 1), 1)[0]).sort((a, b) => a - b); };
  return [...side(at), top, ...side(n - 1 - at).reverse()];
}
const inputs = [[[1, 2, 3, 4, 5, 3, 1], 3], [[0, 1, 2, 4, 2, 1], 3], [[1, 3, 5, 2], 2], [[1, 2, 1], 1], [[1, 2, 1], 2], [[0, 5, 1], 1], [[3, 6, 8, 9, 8, 7, 6, 5, 4, 3, 1], 8],
  ...Array.from({ length: 260 }, (_, i) => { const list = some(3 + i % 12), twice = list.filter((v, i) => list.indexOf(v) < i); return [list, i % 3 && twice.length ? twice[whole(0, twice.length - 1)] : i % 7 ? list[whole(0, list.length - 1)] : whole(-1, 20)]; })].map(([list, target]) => ({ list, target }));

pageTests(site, {
  inputs, want: ({ list, target }) => list.indexOf(target), solutions: ['three', 'seen'], mistakes: { right: 120, plain: 60 }, counts: ['rounds', 'reads'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      int[] list = Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), reads = new int[1];
      MountainArray mountain = new MountainArray() {
        public int get(int index) { reads[0]++; return list[index]; }
        public int length() { return list.length; }
      };
      return Arrays.asList(new Solution().findInMountainArray(Integer.parseInt(part[0]), mountain), reads[0]).toString();
    }`,
    more: 'interface MountainArray { int get(int index); int length(); }', line: ({ list, target }) => `${target} ${list}`, also: ['reads']
  }
});

test('a cache saves calls, and every number that was read stands in it once', () => {
  let saved = 0;
  for (const input of inputs) {
    const three = trace('three', input), seen = trace('seen', input), about = JSON.stringify(input), kept = standing(seen, seen.steps.at(-1), 1);
    assert.ok(seen.reads <= three.reads && seen.rounds === three.rounds, about);
    assert.equal(kept.length, seen.reads, about);
    for (const { at } of seen.steps) for (const { sheet, col, gone } of at.slice(input.list.length + 1)) assert.ok(gone || sheet === 1 && col < input.list.length, about);
    saved += three.reads - seen.reads;
  }
  assert.ok(saved > 400);
});

test('the right side first is wrong exactly when the target is on both sides', () => {
  for (const input of inputs) assert.equal(trace('right', input).right, input.list.indexOf(input.target) === input.list.lastIndexOf(input.target), JSON.stringify(input));
});

test('what is still possible is blue in every search', () => {
  for (const kind of ['three', 'seen', 'right', 'plain']) for (const input of inputs) {
    const { steps } = trace(kind, input);
    rangeShown({ steps: steps.filter(step => step.depth === 2) }, site, { n: input.list.length, range: ['range', 'find'], mid: ['mid', 'mid2'] }, `${kind} on ${JSON.stringify(input)}`);
  }
});
