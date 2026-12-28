/* Top K Frequent Words without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { runJava, skip } from './java.js';

const site = visualizer('top-k-frequent-words', 'trace, listing, KINDS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(692), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), times = (list, v) => list.filter(x => x === v).length;
const text = n => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz'[whole(0, 25)]).join('');
const inputs = [['i love leetcode i love coding', 2], ['the day is sunny the the the sunny is is', 4], ['cow ant pig dog cow ant cow pig ant cow dog', 3], ['a', 1], ['b a', 1], ['b a b a', 2], ['aa a aaa', 3], ['n m l k j i h g f e d c b a', 5]].map(([words, k]) => ({ list: words.split(' '), k }))
  .concat(Array.from({ length: 240 }, (_, i) => { const pool = Array.from({ length: 1 + i % 9 }, () => text(whole(1, i % 5 ? 3 : 8))), list = Array.from({ length: 1 + i % 14 }, () => pool[whole(0, pool.length - 1)]); return { list, k: whole(1, Math.min(5, new Set(list).size)) }; }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list}, k = ${input.k}`); };
// the k words that come first: the most frequent ones, and equally frequent ones in the order of the alphabet
const best = ({ list, k }) => [...new Set(list)].sort().map(word => [word, times(list, word)]).sort((a, b) => b[1] - a[1]).slice(0, k).map(([word]) => word);

test('both solutions give the k most frequent words in the right order', () => {
  for (const kind of ['heap', 'sort']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [best(input), true, false], `${kind} on ${input.list}, k = ${input.k}`);
  }
  assert.deepEqual(inputs.slice(0, 2).map(input => trace('heap', input).answer), [['i', 'love'], ['the', 'is', 'sunny', 'day']]);
});

test('a mistake is called wrong exactly when a word is missing or in another place', () => {
  const seen = { tie: 0, turned: 0 };
  for (const kind of ['tie', 'turned']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input), about = `${kind} on ${input.list}, k = ${input.k}`, fine = answer.join() === best(input).join();
    assert.deepEqual([right, !!steps.at(-1).bad], [fine, !fine], about);
    if (!fine) seen[kind]++;
    if (kind === 'turned') assert.deepEqual(answer, best(input).reverse(), about);
    // a step that loses a word is marked, and so is one that puts it in the wrong place
    const lost = best(input).filter(word => !answer.includes(word)).length, off = answer.filter((word, i) => word !== best(input)[i]).length;
    assert.equal(steps.slice(0, -1).filter(step => step.bad).length, kind === 'tie' ? lost : off, about);
  }
  assert.ok(seen.tie > 60 && seen.turned > 100, JSON.stringify(seen));
  assert.deepEqual(['tie', 'turned'].map(kind => trace(kind, inputs[2]).answer), [['cow', 'ant', 'pig'], ['dog', 'ant', 'cow']]);
});

test('every word stands on its count, in the map and in the heap or the list', () => every((kind, { list }, run, about) => {
  for (const step of run.steps.slice(1)) {
    const map = standing(run, step, 1), keys = map.slice(0, map.length / 2);
    assert.deepEqual([new Set(keys).size, map.slice(keys.length)], [new Set(list).size, keys.map(word => times(list, word))], `step ${step.i}, ${about}`);
    step.at.forEach((place, id) => {
      if (place.gone || place.sheet !== 2 || place.level !== 1) return;
      const under = step.at.findIndex((other, i) => i !== id && !other.gone && other.sheet === 2 && other.col === place.col && other.row === place.row && !other.level);
      assert.equal(run.blocks[under].marks[0], times(list, run.blocks[id].marks[0]), `below ${run.blocks[id].marks[0]} at step ${step.i}, ${about}`);
    });
  }
}));

test('in the end the result stands on the board, blue where it is right and pink where it is not', () => every((kind, input, run, about) => {
  const last = run.steps.at(-1), from = kind === 'sort' ? -1 : run.board.sheets[2].cols - input.k - 1, want = best(input);
  const cells = last.at.flatMap((place, id) => !place.gone && place.sheet === 2 && typeof run.blocks[id].marks[0] === 'string' && place.col > from ? [[place.col, run.blocks[id].marks[0], LANE[place.lane]]] : []).sort((a, b) => a[0] - b[0]).slice(0, input.k);
  assert.deepEqual(cells.map(([, word]) => word), run.answer, about);
  assert.deepEqual(cells.map(([, , lane]) => lane), run.answer.map((word, i) => word === want[i] ? 'less' : 'equal'), about);
  assert.equal(last.vars.ret, `[${run.answer.join(', ')}]`, about);
}));

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right, size }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.size, quiet.steps.length], [answer, right, size, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `import java.util.*;
    public class Case {
        public static String run(String input) {
            String[] part = input.split(" ");
            return "\\"" + String.join(",", new Solution().topKFrequent(part[1].split(","), Integer.parseInt(part[0]))) + "\\"";
        }
    }`, cases.map(([kind, { list, k }]) => [kind, `${k} ${list}`]));
  cases.forEach(([kind, input], i) => assert.equal(got[i], trace(kind, input).answer.join(), `${kind} on ${input.list}, k = ${input.k}`));
});
