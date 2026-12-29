/* Open the Lock without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { runJava, skip } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('open-the-lock', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, listing } = site;
const random = rng(752), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), code = () => `${pick(0, 9)}${pick(0, 9)}`;
const inputs = [{ list: ['05', '55', '89', '98'], target: '88' }, { list: ['88'], target: '09' }, { list: ['00'], target: '88' }, { list: [], target: '00' }, { list: ['87', '89', '78', '98'], target: '88' }, { list: ['01', '09', '10', '90'], target: '55' }]
  .concat(Array.from({ length: 150 }, (_, i) => { const target = code(); return { list: [...new Set(Array.from({ length: i % 30 }, code))].filter(one => one !== target && (one !== '00' || i % 9 === 8)), target }; }));
// every code takes the best of the four beside it, until nothing changes any more
function fewest({ list, target }) {
  const far = Array.from({ length: 100 }, () => Infinity), dead = new Set(list.map(Number));
  if (!dead.has(0)) far[0] = 0;
  for (let again = true; again;) { again = false; far.forEach((v, k) => { const [a, b] = [Math.floor(k / 10), k % 10]; for (const [x, y] of [[a + 1, b], [a + 9, b], [a, b + 1], [a, b + 9]]) { const near = far[x % 10 * 10 + y % 10] + 1; if (!dead.has(k) && near < far[k]) { far[k] = near; again = true; } } }); }
  return Number.isFinite(far[+target]) ? far[+target] : -1;
}

pageTests(site, {
  inputs, want: fewest, solutions: ['queue', 'both'], mistakes: { edge: 90, alone: 15 },
  java: { answer: 'static String answer(String line) { String[] part = line.split("/"); return "" + new Solution().openLock(part[0].isEmpty() ? new String[0] : part[0].split(","), part[1]); }', line: ({ list, target }) => `${list}/${target}` }
});

test('the Java is right for the four wheels of LeetCode too', { skip }, () => {
  const programs = Object.fromEntries(['queue', 'both'].map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = [['0201,0101,0102,1212,2002', '0202', 6], ['8888', '0009', 1], ['8887,8889,8878,8898,8788,8988,7888,9888', '8888', -1], ['0000', '8888', -1]];
  const got = runJava(programs, 'public class Case { public static String run(String line) { String[] part = line.split("/"); return "" + new Solution().openLock(part[0].split(","), part[1]); } }', ['queue', 'both'].flatMap(kind => cases.map(([dead, target]) => [kind, `${dead}/${target}`])));
  assert.deepEqual(got, [...cases, ...cases].map(([,, turns]) => turns));
});

test('the way at the end turns one wheel by one each time, and never over a dead end unless the version is wrong', () => {
  for (const input of inputs) for (const kind of ['queue', 'both', 'edge']) {
    const run = trace(kind, input), ids = run.steps.at(-1).ids, about = `${kind} on ${JSON.stringify(input)}`;
    if (run.answer < 0) continue;
    assert.deepEqual([ids.length, ids[0], ids.at(-1)], [run.answer + 1, 0, +input.target], about);
    ids.forEach((id, i) => { const apart = i ? [[Math.floor(id / 10), Math.floor(ids[i - 1] / 10)], [id % 10, ids[i - 1] % 10]].map(([a, b]) => Math.min((a - b + 10) % 10, (b - a + 10) % 10)) : [0, 1]; assert.equal(apart[0] + apart[1], 1, about); assert.ok(!input.list.includes(String(id).padStart(2, '0')), about); });
  }
});
