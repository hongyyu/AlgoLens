/* Sqrt(x) without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('sqrtx', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE, layout } = site;
const random = rng(69), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), LARGEST = 2147483647;
const inputs = [...Array.from({ length: 30 }, (_, i) => i), 99, 100, 101, 92681, 92682, 100000, 150000, 2147395599, 2147395600, LARGEST, LARGEST - 1, LARGEST - 2, LARGEST - 7, LARGEST - 9,
  ...Array.from({ length: 60 }, (_, i) => { const n = 1 + i % 10; return whole(10 ** (n - 1), Math.min(10 ** n - 1, LARGEST)); }), ...Array.from({ length: 60 }, () => whole(90000, 5e6)), ...Array.from({ length: 30 }, () => whole(1, 46340) ** 2)].map(x => ({ x }));

pageTests(site, {
  inputs, want: ({ x }) => Math.floor(Math.sqrt(x)), solutions: ['half', 'newton'], mistakes: { small: 60, far: inputs.length }, counts: ['rounds'],
  java: { answer: 'static String answer(String line) { return String.valueOf(new Solution().mySqrt(Integer.parseInt(line))); }', line: ({ x }) => `${x}` }
});

test('an int only goes wrong when a square is too large for it', () => {
  for (const { x } of inputs) {
    const { right, stuck, steps } = trace('small', { x });
    if (x < 92682) assert.ok(right, `${x}`);                                             // the first square is that of half of x, which is less than 46341
    for (const { bad, vars, lines } of steps) if (bad && lines[0] === 'mid') assert.ok(+vars.mid.match(/\d+/)[0] > 46340, `${x}`);
    if (stuck) assert.ok(x > LARGEST - 9, `${x}`);
  }
});

test('the bar of a square is as long as it is in proportion to x, and ends at the pane if it is just as large', () => {
  for (const kind of ['half', 'newton', 'far']) for (const { x } of inputs) {
    const run = trace(kind, { x }), { steps } = run;
    for (const step of steps) {
      const [whole, square] = [0, 1].map(id => layout.place(run, step, id)), start = place => place.x - place.w / 2;
      if (square.gone) continue;
      assert.ok(Math.abs(start(whole) - start(square)) < 1e-9, `${kind} on ${x}`);
      const size = Number(square.marks[0]);
      assert.ok(size <= x ? square.w <= whole.w + 1e-9 || square.w < 3.2 : square.w > whole.w - 1e-9 || square.w < 3.2, `${size} of ${x}, step ${step.i} of ${kind}`);
      if (['mid', 'low', 'high', 'next'].includes(step.lines[0])) assert.equal(LANE[square.lane], step.depth === 2 && size <= x ? 'less' : 'greater', `the colour in step ${step.i}, ${kind} on ${x}`);
    }
    const last = layout.place(run, steps.at(-1), 1);
    assert.equal(Number(last.marks[0]), run.answer ** 2);
  }
});

test('Newton takes fewer rounds than halving when x is large', () => {
  const rounds = kind => inputs.filter(({ x }) => x > 1e5).reduce((sum, input) => sum + trace(kind, input).rounds, 0);
  assert.ok(rounds('newton') < rounds('half') * .8);
});
