/* High Five without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('high-five', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(1086), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), shuffled = all => { const left = [...all]; return all.map(() => left.splice(whole(0, left.length - 1), 1)[0]); };
const inputs = [[[1, 91], [1, 92], [2, 93], [2, 97], [1, 60], [2, 77], [1, 65], [1, 87], [1, 100], [2, 100], [2, 76]], [[1, 100], [7, 100], [1, 100], [7, 100], [1, 100], [7, 100], [1, 100], [7, 100], [1, 100], [7, 100]],
  [[7, 91], [7, 92], [21, 93], [21, 97], [7, 60], [21, 77], [7, 65], [7, 87], [7, 100], [21, 100], [21, 76]], [[5, 0], [5, 0], [5, 0], [5, 0], [5, 4]],
  ...Array.from({ length: 200 }, (_, i) => { const n = 5 + i % 11, ids = [...new Set(Array.from({ length: 1 + i % Math.floor(n / 5) }, () => whole(1, i % 3 ? 40 : 999)))]; return shuffled(Array.from({ length: n }, (_, k) => [ids[k % ids.length], i % 4 ? whole(0, 100) : whole(0, 20) * 5])); })].map(list => ({ list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input.list)}`); };
const sum = all => all.reduce((a, b) => a + b, 0), top = (list, id) => list.filter(item => item[0] === id).map(([, score]) => score).sort((a, b) => b - a).slice(0, 5);
const best = ({ list }) => [...new Set(list.map(([id]) => id))].sort((a, b) => a - b).map(id => [id, Math.floor(sum(top(list, id)) / 5)]);

test('both solutions give every student, by id, with the average of the five best scores', () => {
  for (const kind of ['heap', 'sort']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [best(input), true, false], `${kind} on ${JSON.stringify(input.list)}`);
  }
  assert.deepEqual(trace('heap', inputs[0]).answer, [[1, 87], [2, 88]]);
});

test('a mistake is called wrong exactly when an average is, or the order of the ids', () => {
  const seen = { early: 0, hash: 0 };
  for (const input of inputs) {
    const early = trace('early', input), hash = trace('hash', input), want = best(input), about = JSON.stringify(input.list);
    assert.deepEqual(early.answer, want.map(([id]) => [id, sum(top(input.list, id).map(v => Math.floor(v / 5)))]), about);
    assert.deepEqual([...hash.answer].sort((a, b) => a[0] - b[0]), want, about);
    for (const [kind, run] of [['early', early], ['hash', hash]]) {
      const off = run.answer.filter((pair, i) => pair.join() !== want[i].join()).length;
      assert.deepEqual([run.right, run.steps.filter(step => step.bad).length], [!off, off ? off + 1 : 0], `${kind} on ${about}`);
      if (off) seen[kind]++;
    }
  }
  assert.ok(seen.early > 60 && seen.hash > 20, JSON.stringify(seen));
  assert.deepEqual(['early', 'hash'].map(kind => trace(kind, inputs[2]).answer), [[[7, 86], [21, 87]], [[21, 88], [7, 87]]]);
});

test('a heap has the best scores of its student so far, never more than 6, and they are blue in the list', () => {
  for (const kind of ['heap', 'early', 'hash']) for (const { list } of inputs) {
    const run = trace(kind, { list });
    for (const step of run.steps.filter(step => step.seen)) {
      const about = `step ${step.i}, ${kind} on ${JSON.stringify(list)}`, blocks = step.at.flatMap((place, id) => !place.gone && place.sheet === 1 ? [{ ...place, v: run.blocks[id].marks[0] }] : []), zones = [...new Set(blocks.map(({ col }) => Math.floor(col / 5)))];
      let kept = 0;
      for (const zone of zones) {
        const here = blocks.filter(({ col }) => Math.floor(col / 5) === zone), { v: id } = here.find(({ row, col }) => !row && col === zone * 5), scores = here.filter(({ row, col }) => row || col !== zone * 5).map(({ v }) => v), all = list.slice(0, step.seen).filter(item => item[0] === id).map(([, score]) => score).sort((a, b) => b - a);
        kept += scores.length;
        assert.deepEqual(scores.sort((a, b) => b - a).slice(0, 5), all.slice(0, 5), about);
        assert.ok(scores.length >= Math.min(5, all.length) && scores.length <= 6, about);
      }
      assert.deepEqual([kept, zones.length], [step.kept, new Set(list.slice(0, step.seen).map(([id]) => id)).size], about);
      const lit = step.at.slice(0, list.length * 2).filter((place, i) => i % 2 === 0 && ['less', 'greater'].includes(LANE[place.lane])).length;
      assert.ok(lit === kept, `${lit} of ${kept} are lit, ${about}`);
    }
  }
});

test('in the end the result stands on the board, every id on its average, with what is wrong in pink', () => every((kind, input, run, about) => {
  const last = run.steps.at(-1), want = best(input), lanes = level => last.at.filter(place => !place.gone && place.sheet === 2 && (place.level || 0) === level).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]);
  assert.deepEqual(standing(run, last, 2), run.answer.flatMap(([id, average]) => [average, id]), about);
  assert.deepEqual(lanes(1), run.answer.map(([id], i) => id === want[i][0] ? 'less' : 'equal'), about);
  assert.deepEqual(lanes(0), run.answer.map(([id, average], i) => id === want[i][0] && average !== want[i][1] ? 'equal' : 'in'), about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `import java.util.*;
    public class Case {
        public static String run(String input) {
            return Arrays.deepToString(new Solution().highFive(Arrays.stream(input.split(";")).map(item -> Arrays.stream(item.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new)));
        }
    }`, cases.map(([kind, { list }]) => [kind, list.map(item => item.join()).join(';')]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input.list)}`));
});
