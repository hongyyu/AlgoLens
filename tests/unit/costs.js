/* The tests of COSTS in an engine.js, which is what a page says about the time and space its code takes. That is not taken on trust: the Java of the page
   runs on larger and larger inputs, and what is counted has to grow the way the page says. For the time that is every round of a loop, every call of a
   method and every comparison the library makes. For the space it is how many calls are open at once, what collections of the library hold at most, and
   how long arrays are. A page's test file calls costTests with
     inputs     { name: (size, pick) => the line of such an input }, first the usual kind, and then others that could cost more
     slow       { version: the name of the inputs that cost it the most, or a function of its own that makes them }, for the versions with an average. There
                every pick at random gets the last one, or luck would save the versions that have some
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
const SIZES = [64, 256, 1024].map(n => ({ n })), CLOSE = 1.35, FEW = 8;        // from the first size to the last, n log n grows 1.7 times more than n does

/* Does a number grow like this cost? Divided by it, what is left has to stay about the same for every size, or with atMost only not get larger. What does
   not grow at all is never more than a few. */
function growsLike(cost, measure, sizes, about, atMost = false) {
  const amounts = sizes.map(measure), rates = amounts.map((amount, i) => amount / GROWTH[cost](sizes[i])), text = `${about} does not grow like ${cost}: ${rates.map(rate => rate.toPrecision(3)).join(', ')} times that`;
  if (cost === '1') assert.ok(Math.max(...amounts) <= FEW, text);
  else assert.ok(atMost ? rates.at(-1) <= rates[0] * CLOSE : rates[0] > 0 && Math.max(...rates) <= Math.min(...rates) * CLOSE, text);
}

/* Classes with the names of those in java.util, which count what the library does and what it holds. They are in the same package as the Solution, so they
   come first. */
const LIBRARY = `
  class Arrays {
    static <T> void sort(T[] all, java.util.Comparator<? super T> order) { java.util.Arrays.sort(all, (a, b) -> { Case.turn(); return order.compare(a, b); }); }
  }
  class PriorityQueue<T> extends java.util.PriorityQueue<T> {
    private int most;
    PriorityQueue() { this((a, b) -> ((Comparable<T>) a).compareTo(b)); }
    PriorityQueue(java.util.Comparator<? super T> order) { super((a, b) -> { Case.turn(); return order.compare(a, b); }); }
    public boolean offer(T one) { boolean is = super.offer(one); most = Case.holds(size(), most); return is; }
  }
  class ArrayList<T> extends java.util.ArrayList<T> {
    private int most;
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
  }
  class HashSet<T> extends java.util.HashSet<T> {
    private int most;
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
  }
  class Random {
    private final java.util.Random random = new java.util.Random(7);
    int nextInt(int n) { return Case.unlucky ? n - 1 : random.nextInt(n); }
  }`;
/* The Java of a page with the counters in it: in every loop, at both ends of every method, and in the length of every array. An import of a single class
   would come before the class of that name in LIBRARY. */
function rounds(text) {
  const [head] = text.match(/^\s*(?:while|for) \(|^\s*do(?= \{$)/) || [];
  if (!head) return text;
  let end = head.length, open = head.endsWith('(') ? 1 : 0;
  while (open) open += { '(': 1, ')': -1 }[text[end++]] ?? 0;
  const body = text.slice(end).trim();
  assert.ok(body, `there is no place for a counter in "${text}"`);
  return body === '{' ? `${text} Case.turn();` : `${text.slice(0, end)} { Case.turn(); ${rounds(body)} }`;      // a loop with a single statement gets braces for it
}
const counted = lines => lines.map(({ text }) => rounds(text.replace(/^import java\.util\.\w+;$/, 'import java.util.*;'))
  .replace(/^ {4}(?:public|private) .*\) \{$/, '$& Case.call(); try {').replace(/^ {4}\}$/, '    } finally { Case.over(); } }').replace(/new (\w+)\[([^\]]+)\]/g, 'new $1[Case.array($2)]')).join('\n');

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
    assert.deepEqual(Object.keys(slow), kinds.filter(kind => costs[kind].time.average || costs[kind].space.average), 'the versions with an average, and the inputs that are the worst for them');
  });

  test('the Java on the page takes as much time and space as the page says', { skip }, () => {
    const random = rng(1), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), cases = [], at = new Map;
    const ask = (kind, name, size, luck, make = inputs[name]) => { at.set([kind, name, sizes.indexOf(size), luck].join(), cases.length); for (let i = 0; i < times; i++) cases.push([kind, `${luck} ${make(size, pick)}`]); };
    for (const kind of kinds) for (const size of sizes) { for (const name of names) ask(kind, name, size, 'any'); if (slow[kind]) ask(kind, 'slow', size, 'bad', inputs[slow[kind]] ?? slow[kind]); }
    const got = runJava(Object.fromEntries(kinds.map(kind => [kind, counted(listing(kind))])), `import java.util.*;
      public class Case {
        static long turns, held;
        static int open, deepest;
        static boolean unlucky;
        static void turn() { turns++; }
        static void call() { turns++; deepest = Math.max(deepest, ++open); }
        static void over() { open--; }
        static int array(int length) { held += length; return length; }
        static int holds(int size, int most) { if (size > most) held++; return Math.max(size, most); }
        ${java.answer}
        public static String run(String line) {
          turns = held = open = deepest = 0;
          unlucky = line.startsWith("bad ");
          answer(line.substring(4));
          return "[" + turns + "," + (deepest - 1 + held) + "]";       // every version has the first call
        }
      }
      ${LIBRARY}
      ${java.more || ''}`, cases);
    ['time', 'space'].forEach((what, i) => {
      const mean = (kind, name, luck) => size => { const from = at.get([kind, name, sizes.indexOf(size), luck].join()); return got.slice(from, from + times).reduce((sum, counts) => sum + counts[i], 0) / times; };
      for (const kind of kinds) {
        const { average, worst } = COSTS[kind][what], about = name => `the ${what} of ${kind} on ${name} inputs`, flawed = listing(kind).some(({ text }) => /Mistake/.test(text));
        const grows = (cost, name, luck, atMost) => growsLike(cost, mean(kind, name, luck), sizes, about(name), atMost), fits = (...all) => { try { grows(...all); return true; } catch { return false; } };
        for (const name of names) grows(worst, name, 'any', true);
        if (average) grows(worst, 'slow', 'bad');
        // the usual inputs cost what is said about the average, or else as much as the worst. With a mistake in it, a version only needs some that do
        if (!flawed || !names.some(name => fits(worst, name, 'any'))) grows(average ?? worst, names[0], 'any');
      }
    });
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
