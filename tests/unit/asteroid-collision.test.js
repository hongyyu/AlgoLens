/* Asteroid Collision without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('asteroid-collision', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(735), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[5, 10, -5], [8, -8], [10, 2, -5], [-2, -1, 1, 2], [-2, 4, 7, -7, -3, 6, 1, -5], [5, 3, -3], [1], [-1], [9, 8, 7, 6, 5, 4, 3, 2, 1, -10], ...Array.from({ length: 240 }, (_, i) => Array.from({ length: 1 + i % 14 }, () => whole(1, 3 + i % 6) * (random() < .5 ? -1 : 1)))].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on [${input.list}]`); };
// the other way round: from the right, with a stack of those that fly left
function left(list) {
  const flying = [];
  for (const a of [...list].reverse()) {
    let alive = true;
    while (alive && a > 0 && flying.length && flying.at(-1) < 0) { const b = -flying.at(-1); if (b <= a) flying.pop(); alive = b < a; }
    if (alive) flying.push(a);
  }
  return flying.reverse();
}

test('both solutions leave the ones that no larger one meets', () => {
  for (const kind of ['stack', 'place']) for (const { list } of inputs) {
    const { answer, right, went, steps } = trace(kind, { list }), want = left(list);
    assert.deepEqual([answer, right, went, steps.some(step => step.bad)], [want, true, list.length - want.length, false], `${kind} on [${list}]`);
  }
});

test('each mistake is called wrong exactly when the answer is, and shown where it happens', () => {
  for (const kind of ['equal', 'apart']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list }), last = steps.at(-1);
    assert.equal(right, answer.join() === left(list).join(), `${kind} on [${list}]`);
    assert.equal(last.bad, !right);
    if (!right) assert.ok(steps.slice(0, -1).some(step => step.bad), `${kind} on [${list}]`);
  }
  assert.deepEqual([trace('equal', { list: [8, -8] }).answer, trace('apart', { list: [-2, 4] }).answer], [[-8], [4]]);
});

test('the answer stands in order at the end', () => every((kind, input, run, about) => assert.deepEqual(standing(run, run.steps.at(-1), run.board.sheets.length - 1), run.answer, about)));

test('what flies right is amber, and what flies left is blue, unless it explodes', () => every((kind, input, run, about) => {
  for (const { at, i } of run.steps) at.forEach(({ lane }, id) => { const colour = site.LANE[lane]; assert.ok(colour === 'equal' || colour === (input.list[id] > 0 ? 'greater' : 'less'), `asteroid ${id} at step ${i}, ${about}`); });
}));

test('an asteroid has the same colour in the sentence as on the board', () => every((kind, input, run, about) => run.steps.forEach((step, i) => {
  const colours = step.at.flatMap(({ gone, lane }, id) => gone ? [] : `${site.LANE[lane]} ${run.blocks[id].marks[0]}`);
  for (const [, lane, text] of step.say.matchAll(/<b class="(\w+)">(-?\d+)<\/b>/g)) assert.ok(colours.includes(`${lane} ${text}`), `${lane} ${text} at step ${i}, ${about}`);
})));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, went }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.went, quiet.steps.length], [answer, went, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        public static String run(String input) { return Arrays.toString(new Solution().asteroidCollision(Arrays.stream(input.split(",")).mapToInt(Integer::parseInt).toArray())); }
    }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on [${input.list}]`));
});

const row = way => ({ n }, pick) => Array.from({ length: n }, (_, i) => pick(1, 999) * way(i / n, pick)).join();
costTests(site, {
  inputs: { apart: row(at => at < .5 ? -1 : 1), mixed: row((_, pick) => pick(0, 1) ? 1 : -1), 'towards each other': row(at => at < .5 ? 1 : -1), 'one way': row(() => 1), 'one large one': ({ n }) => [...Array(n - 1).fill(1), -1000].join() },
  java: { answer: 'static void answer(String line) { new Solution().asteroidCollision(java.util.Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray()); }' }
});
