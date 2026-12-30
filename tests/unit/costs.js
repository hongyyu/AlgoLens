/* The tests of COSTS in an engine.js, which is what a page says about the time and space its code takes. The time is not taken on trust: the Java of the
   page runs on larger and larger inputs with a counter in every loop, and the count has to grow the way the page says. A page's test file calls costTests with
     inputs     { name: (size, pick) => the line of such an input }, first the usual kind, and then others that could cost more
     slow       { version: the name of the inputs that cost it the most }, for the versions with an average. There every pick at random gets the last one, or
                luck would save the versions that have some
     sizes      the sizes to try, from small to large, if there is more to a size than n
     java       { answer, more }: the Java of a method answer(String line), which gives such a line to the class Solution, and classes that the Solution needs */
import assert from 'node:assert/strict';
import test from 'node:test';
import { runJava, skip } from './java.js';

/* What stands between O( and ), for a size such as { n: 64 }. d is how long the numbers are, which stays the same here. */
const log = Math.log2, GROWTH = {
  '1': () => 1, 'log n': ({ n }) => log(n), 'n': ({ n }) => n, 'n log n': ({ n }) => n * log(n), 'n²': ({ n }) => n * n,
  'k': ({ k }) => k, 'n log k': ({ n, k }) => n * log(k), 'n · d': ({ n }) => n, 'n² · d': ({ n }) => n * n,
  'm + n': ({ m, n }) => m + n, 'log min(m, n)': ({ m, n }) => log(Math.min(m, n) + 1)
};
const SIZES = [64, 256, 1024].map(n => ({ n })), CLOSE = 1.35;        // from the first size to the last, n log n grows 1.7 times more than n does

/* Does a number grow like this cost? Divided by it, what is left has to stay about the same for every size, or with atMost only not get larger. */
export function growsLike(cost, measure, about, { sizes = SIZES, atMost = false } = {}) {
  const rates = sizes.map(size => measure(size) / GROWTH[cost](size)), text = `${about} does not grow like ${cost}: ${rates.map(rate => rate.toPrecision(3)).join(', ')} times that`;
  assert.ok(atMost ? rates.at(-1) <= rates[0] * CLOSE : Math.max(...rates) <= Math.min(...rates) * CLOSE, text);
}

/* Classes with the names of those in java.util, which count what the library does. They are in the same package as the Solution, so they come first. */
const LIBRARY = `
  class Arrays {
    static <T> void sort(T[] all, java.util.Comparator<? super T> order) { java.util.Arrays.sort(all, (a, b) -> { Case.turn(); return order.compare(a, b); }); }
  }
  class PriorityQueue<T> extends java.util.PriorityQueue<T> {
    PriorityQueue() { this((a, b) -> ((Comparable<T>) a).compareTo(b)); }
    PriorityQueue(java.util.Comparator<? super T> order) { super((a, b) -> { Case.turn(); return order.compare(a, b); }); }
  }
  class Random {
    private final java.util.Random random = new java.util.Random(7);
    int nextInt(int n) { return Case.unlucky ? n - 1 : random.nextInt(n); }
  }`;

export function costTests({ COSTS, KINDS, listing, rng }, { inputs, slow = {}, sizes = SIZES, java, times = 20 }) {
  const kinds = Object.keys(KINDS), names = Object.keys(inputs);

  test('every version says what it costs and why, and the question what to make of that', () => {
    const { note, ...costs } = COSTS;
    assert.deepEqual(Object.keys(costs), kinds);
    for (const kind of kinds) {
      assert.deepEqual(Object.keys(costs[kind]), ['time', 'space'], kind);
      for (const { average, worst, why, ...more } of Object.values(costs[kind])) {
        assert.ok(GROWTH[worst] && (average === undefined || GROWTH[average] && average !== worst), `${kind}: O(${average}) and O(${worst})`);
        assert.match(why, /^\S.*\.$/, kind);
        assert.deepEqual(more, {}, kind);
      }
    }
    assert.match(note, /^\S.*\.$/);
    assert.deepEqual(Object.keys(slow), kinds.filter(kind => costs[kind].time.average), 'the versions with an average, and the inputs that are the worst for them');
  });

  test('the Java on the page takes as many steps as the page says', { skip }, () => {
    const random = rng(1), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), cases = [], at = new Map;
    const ask = (kind, name, size, luck) => { at.set([kind, name, sizes.indexOf(size), luck].join(), cases.length); for (let i = 0; i < times; i++) cases.push([kind, `${luck} ${inputs[name](size, pick)}`]); };
    for (const kind of kinds) for (const size of sizes) { for (const name of names) ask(kind, name, size, 'any'); if (slow[kind]) ask(kind, slow[kind], size, 'bad'); }
    // an import of a single class would come before the class of that name in LIBRARY
    const counted = text => text.replace(/^import java\.util\.\w+;$/, 'import java.util.*;').replace(/^\s*(?:while|for) \(.*\) \{$/, '$& Case.turn();');
    const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(({ text }) => counted(text)).join('\n')]));
    const turns = runJava(programs, `import java.util.*;
      public class Case {
        static long turns;
        static boolean unlucky;
        static void turn() { turns++; }
        ${java.answer}
        public static String run(String line) {
          turns = 0;
          unlucky = line.startsWith("bad ");
          answer(line.substring(4));
          return String.valueOf(turns);
        }
      }
      ${LIBRARY}
      ${java.more || ''}`, cases);
    const mean = (kind, name, luck) => size => { const from = at.get([kind, name, sizes.indexOf(size), luck].join()); return turns.slice(from, from + times).reduce((sum, n) => sum + n, 0) / times; };
    for (const kind of kinds) {
      const { average, worst } = COSTS[kind].time;
      growsLike(average ?? worst, mean(kind, names[0], 'any'), `${kind} on ${names[0]} inputs`, { sizes });
      if (average) growsLike(worst, mean(kind, slow[kind], 'bad'), `${kind} on ${slow[kind]} inputs`, { sizes });
      for (const name of names) growsLike(worst, mean(kind, name, 'any'), `${kind} on ${name} inputs`, { sizes, atMost: true });
    }
  });
}

/* Lists of n numbers for a page that gets one, as the text 3,1,2. */
const upTo = ({ n }) => Array.from({ length: n }, (_, i) => i + 1);
export const LISTS = {
  random: ({ n }, pick) => Array.from({ length: n }, () => pick(1, 9999)).join(),
  sorted: size => upTo(size).join(),
  reversed: size => upTo(size).reverse().join(),
  same: ({ n }) => Array(n).fill(7).join()
};
export const READ_LIST = 'static int[] list(String text) { return java.util.Arrays.stream(text.split(",")).mapToInt(Integer::parseInt).toArray(); }';
