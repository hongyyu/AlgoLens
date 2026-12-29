/* Bus Routes without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('bus-routes', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(815), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ list: [[1, 2, 7], [3, 6, 7]], source: 1, target: 6 }, { list: [[1, 2, 7], [3, 6, 7], [2, 9, 4], [4, 6, 8]], source: 1, target: 6 }, { list: [[7, 12], [4, 5, 15], [6], [15, 19], [9, 12, 13]], source: 15, target: 12 }, { list: [[1, 7], [3, 5]], source: 5, target: 5 }, { list: [[1, 2]], source: 9, target: 2 }]
  .concat(Array.from({ length: 220 }, (_, i) => {
    const n = 1 + i % 6, stops = pick(3, 4 + n * 2), any = () => pick(1, stops);
    return { list: Array.from({ length: n }, () => [...new Set(Array.from({ length: pick(1, 4) }, any))]), source: any(), target: any() };
  }));
// the stops that one can get to with one bus more, until there are no new ones
function fewest({ list, source, target }) {
  let reached = new Set([source]);
  for (let buses = 0; ; buses++) {
    if (reached.has(target)) return buses;
    const more = new Set([...reached, ...list.filter(route => route.some(stop => reached.has(stop))).flat()]);
    if (more.size === reached.size) return -1;
    reached = more;
  }
}

pageTests(site, {
  inputs, want: fewest, solutions: ['stops', 'buses'], mistakes: { once: 30, count: 20 },
  java: { answer: 'static String answer(String line) { String[] part = line.split("/"); int[][] routes = Arrays.stream(part[0].split(";")).map(route -> Arrays.stream(route.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new); return "" + new Solution().numBusesToDestination(routes, Integer.parseInt(part[1]), Integer.parseInt(part[2])); }', line: ({ list, source, target }) => `${list.map(String).join(';')}/${source}/${target}` }
});

test('in the end, as many rows are marked as buses are needed, and every change is between two blocks of the same stop', () => {
  for (const input of inputs) for (const kind of ['stops', 'buses']) {
    const run = trace(kind, input), last = run.steps.at(-1), about = `${kind} on ${JSON.stringify(input)}`, stop = id => run.blocks[id].marks[0];
    if (run.answer <= 0) continue;
    assert.equal(last.trays[0].length, run.answer, about);
    assert.equal(last.edges.length, run.answer - 1, about);
    for (const [a, b] of last.edges) assert.ok(stop(a) === stop(b) && last.at[a].row !== last.at[b].row, about);
  }
});
