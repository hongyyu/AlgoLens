/* The tests of COSTS in an engine.js, which is what a page says about the time and space its code takes. That is not taken on trust: the Java of the page
   runs on larger and larger inputs, and what is counted has to grow the way the page says. For the time that is every round of a loop, every call of a
   method and every comparison the library makes. For the space it is how many calls are open at once, what collections of the library hold at most, and
   how long arrays are. A page's test file calls costTests with
     inputs     { name: (size, pick) => the line of such an input }, first the usual kind, and then others that could cost more
     slow       { version: the name of the inputs that cost it the most, or a function of its own that makes them }, for the versions with an average. There
                every pick at random gets the last one, or luck would save the versions that have some
     sizes      the sizes to try, from small to large, if there is more to a size than n
     java       { answer, more }: the Java of a method answer(String line), which gives such a line to the class Solution, and classes that the Solution needs
   For a class whose methods have a cost each, answer hands an object and a series of calls to Series.run(object, "push 1,push 2,top"), and every call is
   counted on its own. An average is then one over all calls of the series: a slow one can be paid for by the many quick ones before it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { runJava, skip } from './java.js';

/* What stands between O( and ), for a size such as { n: 64 }. d, how long a number is, stays the same here. */
const log = Math.log2, GROWTH = {
  '1': () => 1, 'log n': ({ n }) => log(n), 'n': ({ n }) => n, 'n log n': ({ n }) => n * log(n), 'n²': ({ n }) => n * n,
  'k': ({ k }) => k, 'n log k': ({ n, k }) => n * log(k), 'n · d': ({ n }) => n, 'n² · d': ({ n }) => n * n,
  'm + n': ({ m, n }) => m + n, 'm · n': ({ m, n }) => m * n, '2ⁿ · n': ({ n }) => 2 ** n * n, '2ⁿ · n²': ({ n }) => 2 ** n * n * n,
  'm · n · (m + n)': ({ m, n }) => m * n * (m + n), 'm log m + n log n': ({ m, n }) => m * log(m) + n * log(n), 'min(m, n)': ({ m, n }) => Math.min(m, n), 'm': ({ m }) => m,
  'n + k': ({ n, k }) => n + k, 'n · k': ({ n, k }) => n * k, 'n · k log k': ({ n, k }) => n * k * log(k), 'log min(m, n)': ({ m, n }) => log(Math.min(m, n) + 1)
};
const SIZES = [64, 256, 1024].map(n => ({ n })), CLOSE = 1.35, FEW = 8;        // from the first size to the last, n log n grows 1.7 times more than n does

/* Does a number grow like this cost? Divided by it, what is left has to stay about the same for every size, or with atMost only not get larger. What does
   not grow at all does that too, or is never more than a few. */
function growsLike(cost, measure, sizes, about, atMost = false) {
  const amounts = sizes.map(measure), rates = amounts.map((amount, i) => amount / GROWTH[cost](sizes[i])), text = `${about} does not grow like ${cost}: ${rates.map(rate => rate.toPrecision(3)).join(', ')} times that`;
  if (cost === '1' && Math.max(...amounts) <= FEW) return;
  assert.ok(atMost ? rates.at(-1) <= rates[0] * CLOSE : rates[0] > 0 && Math.max(...rates) <= Math.min(...rates) * CLOSE, text);
}

/* Classes with the names of those in java.util, which count what the library does and what it holds. They are in the same package as the Solution, so they
   come first. */
const LIBRARY = `
  class Arrays {
    static <T> void sort(T[] all, java.util.Comparator<? super T> order) { java.util.Arrays.sort(all, (a, b) -> { Case.turn(); return order.compare(a, b); }); }
    static void sort(Object[] all) { sort(all, (a, b) -> ((Comparable<Object>) a).compareTo(b)); }
    // numbers and letters are sorted inside the array, by a quick sort that says it takes O(n log n) and never more. It cannot be asked how often it compares
    static void sort(int[] all) { sorted(all.length); java.util.Arrays.sort(all); }
    static void sort(char[] all) { sorted(all.length); java.util.Arrays.sort(all); }
    private static void sorted(int length) { Case.turns += (long) length * Case.levels(length); Case.deepest = Math.max(Case.deepest, Case.open + Case.levels(length)); }
    static int[] copyOf(int[] all, int length) { return java.util.Arrays.copyOf(all, Case.array(length, 1)); }
  }
  class PriorityQueue<T> extends java.util.PriorityQueue<T> {
    private int most;
    PriorityQueue() { this((a, b) -> ((Comparable<T>) a).compareTo(b)); }
    PriorityQueue(java.util.Comparator<? super T> order) { super((a, b) -> { Case.turn(); return order.compare(a, b); }); }
    public boolean offer(T one) { boolean is = super.offer(one); most = Case.holds(size(), most); return is; }
  }
  class ArrayList<T> extends java.util.ArrayList<T> {
    private int most;
    ArrayList() {}
    ArrayList(java.util.Collection<? extends T> all) { super(all); most = Case.array(size(), 1); }
    public void sort(java.util.Comparator<? super T> order) { super.sort((a, b) -> { Case.turn(); return order.compare(a, b); }); }
    public int indexOf(Object one) { int i = super.indexOf(one); Case.turns += i < 0 ? size() : i + 1; return i; }
    public boolean remove(Object one) { Case.turns += size(); return super.remove(one); }        // it looks for it, and what comes behind it moves up
    public T remove(int i) { Case.turns += size() - 1 - i; return super.remove(i); }
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
  }
  class LinkedList<T> extends java.util.LinkedList<T> {
    private int most;
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
  }
  class HashSet<T> extends java.util.HashSet<T> {
    private int most;
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
  }
  class LinkedHashSet<T> extends java.util.LinkedHashSet<T> {
    private int most;
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
  }
  class HashMap<K, V> extends java.util.HashMap<K, V> {
    private int most;
    public V put(K key, V value) { V old = super.put(key, value); most = Case.holds(size(), most, key); return old; }
    public V merge(K key, V value, java.util.function.BiFunction<? super V, ? super V, ? extends V> join) { V now = super.merge(key, value, join); most = Case.holds(size(), most, key); return now; }
    public V computeIfAbsent(K key, java.util.function.Function<? super K, ? extends V> make) { V now = super.computeIfAbsent(key, make); most = Case.holds(size(), most, key); return now; }
  }
  class LinkedHashMap<K, V> extends java.util.LinkedHashMap<K, V> {
    private int most;
    LinkedHashMap() {}
    LinkedHashMap(int room, float full, boolean byUse) { super(room, full, byUse); }
    public V put(K key, V value) { V old = super.put(key, value); most = Case.holds(size(), most, key); return old; }
  }
  class ArrayDeque<T> extends java.util.ArrayDeque<T> {
    private int most;
    public void addFirst(T one) { super.addFirst(one); most = Case.holds(size(), most); }
    public void addLast(T one) { super.addLast(one); most = Case.holds(size(), most); }
    public void clear() { Case.turns += size(); super.clear(); }
    public boolean removeFirstOccurrence(Object one) { for (T each : this) { Case.turn(); if (each.equals(one)) break; } return super.removeFirstOccurrence(one); }
  }
  // going down a tree to its last entry makes no comparisons, so there the levels count
  class TreeMap<K, V> extends java.util.TreeMap<K, V> {
    private int most;
    TreeMap() { super((a, b) -> { Case.turn(); return ((Comparable<K>) a).compareTo(b); }); }
    public V put(K key, V value) { V old = super.put(key, value); most = Case.holds(size(), most); return old; }
    public Map.Entry<K, V> lastEntry() { Case.turns += Case.levels(size()); return super.lastEntry(); }
    public Map.Entry<K, V> pollLastEntry() { Case.turns += Case.levels(size()); return super.pollLastEntry(); }
  }
  class TreeSet<T> extends java.util.TreeSet<T> {
    private int most;
    TreeSet() { this((a, b) -> ((Comparable<T>) a).compareTo(b)); }
    TreeSet(java.util.Comparator<? super T> order) { super((a, b) -> { Case.turn(); return order.compare(a, b); }); }
    public boolean add(T one) { boolean is = super.add(one); most = Case.holds(size(), most); return is; }
    public T last() { Case.turns += Case.levels(size()); return super.last(); }
    public T pollLast() { Case.turns += Case.levels(size()); return super.pollLast(); }
  }
  class StringBuilder {
    private final java.lang.StringBuilder text = new java.lang.StringBuilder();
    private int most;
    private StringBuilder grown() { if (text.length() > most) { Case.held += text.length() - most; most = text.length(); } return this; }
    StringBuilder append(Object more) { text.append(more); return grown(); }
    StringBuilder append(CharSequence more, int from, int to) { text.append(more, from, to); return grown(); }
    StringBuilder reverse() { text.reverse(); return this; }
    char charAt(int i) { return text.charAt(i); }
    int length() { return text.length(); }
    public String toString() { return text.toString(); }
  }
  class Random {
    private final java.util.Random random = new java.util.Random(7);
    int nextInt(int n) { return Case.unlucky ? n - 1 : random.nextInt(n); }
  }
  class Series {
    static void run(Object it, String list) throws Exception {
      for (String call : list.split(",")) {
        String[] part = call.split(" ");
        Class<?>[] types = new Class<?>[part.length - 1];
        Object[] args = new Object[types.length];
        for (int i = 0; i < args.length; i++) { boolean text = !part[i + 1].matches("-?\\\\d+"); types[i] = text ? String.class : int.class; args[i] = text ? part[i + 1] : (Object) Integer.valueOf(part[i + 1]); }
        long before = Case.turns;
        try { it.getClass().getMethod(part[0], types).invoke(it, args); }
        catch (java.lang.reflect.InvocationTargetException error) { return; }       // some mistakes end like this
        Case.most.merge(part[0], Case.turns - before, Math::max);
        Case.made++;
      }
    }
  }`;
/* The Java of a page with the counters in it: in every loop, at both ends of every method, and in the length of every array. An import of a single class
   would come before the class of that name in LIBRARY. */
function rounds(text) {
  const [head] = text.match(/^\s*(?:while|for) \(|^\s*do(?= \{$)/) || [];
  if (!head) return text;
  const bare = text.replace(/'.'|"[^"]*"/g, quote => '_'.repeat(quote.length));                  // a bracket in quotes is none
  let end = head.length, open = head.endsWith('(') ? 1 : 0;
  while (open && end < text.length) open += { '(': 1, ')': -1 }[bare[end++]] ?? 0;
  const body = text.slice(end).trim();
  assert.ok(body, `there is no place for a counter in "${text}"`);
  return body === '{' ? `${text} Case.turn();` : `${text.slice(0, end)} { Case.turn(); ${rounds(body)} }`;      // a loop with a single statement gets braces for it
}
function counted(lines) {
  let method = false;
  return lines.map(({ text }, i) => {
    if (/^ {4}(?:public|private) .*\) \{$/.test(text) && !/^\s*(?:super|this)\(/.test(lines.slice(i + 1).find(({ text }) => !/^\s*\/\//.test(text)).text)) { method = true; return `${text} Case.call(); try {`; }
    if (method && text === '    }') { method = false; return '    } finally { Case.over(); } }'; }
    return rounds(text.replace(/^import java\.util\.\w+;$/, 'import java.util.*;')).replace(/new (\w+)\[([^\]]+)\]\[([^\]]+)\]/g, 'new $1[Case.array($2, $3)][$3]').replace(/new (\w+)\[((?!Case)[^\]]+)\]/g, 'new $1[Case.array($2, 1)]')
      .replace(/\w+\.toCharArray\(\)/g, 'Case.copy($&)').replace(/\b(\w+)\.split\(/g, 'Case.split($1, ').replace(/\b(secret)\.indexOf\(/g, 'Case.find($1, ');
  }).join('\n');
}

export function costTests({ COSTS, KINDS, listing, rng }, { inputs, slow = {}, sizes = SIZES, java, times = 20 }) {
  const kinds = Object.keys(KINDS), names = Object.keys(inputs), namesOf = (calls = {}) => Object.keys(calls).flatMap(names => names.split(', '));
  const hasAverage = kind => [COSTS[kind].time, COSTS[kind].space, ...Object.values(COSTS[kind].time.calls ?? {})].some(({ average }) => average);

  test('every version says what it costs and why, and the question what to make of that', () => {
    const { note, ...costs } = COSTS;
    assert.deepEqual(Object.keys(costs), kinds);
    for (const kind of kinds) {
      assert.deepEqual(Object.keys(costs[kind]), ['time', 'space'], kind);
      for (const { calls, why, ...cost } of Object.values(costs[kind])) {
        for (const { average, worst, ...more } of Object.values(calls ?? { all: cost })) {
          assert.ok(GROWTH[worst] && (average === undefined || GROWTH[average] && average !== worst), `${kind}: O(${average}) and O(${worst})`);
          assert.deepEqual(more, {}, kind);
        }
        for (const name of namesOf(calls)) assert.ok(listing(kind).some(({ text }) => text.startsWith('    public ') && text.includes(` ${name}(`)), `${kind} has no method ${name}`);
        assert.match(why, /^\S.*\.$/, kind);
      }
    }
    assert.match(note, /^\S.*\.$/);
    assert.deepEqual(Object.keys(slow), kinds.filter(hasAverage), 'the versions with an average, and the inputs that are the worst for them');
  });

  test('the Java on the page takes as much time and space as the page says', { skip }, () => {
    const random = rng(1), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), cases = [], at = new Map;
    const ask = (kind, name, size, luck, make = inputs[name]) => { at.set([kind, name, sizes.indexOf(size), luck].join(), cases.length); for (let i = 0; i < times; i++) cases.push([kind, `${luck} ${make(size, pick)}`]); };
    for (const kind of kinds) for (const size of sizes) { for (const name of names) ask(kind, name, size, 'any'); if (slow[kind]) ask(kind, 'slow', size, 'bad', inputs[slow[kind]] ?? slow[kind]); }
    const got = runJava(Object.fromEntries(kinds.map(kind => [kind, counted(listing(kind))])), `import java.util.*;
      public class Case {
        static long turns, held, copied, made;
        static Map<String, Long> most;
        static int open, deepest;
        static boolean unlucky;
        static void turn() { turns++; }
        static void call() { turns++; deepest = Math.max(deepest, ++open); }
        static void over() { open--; }
        static int array(int length, int each) { held += (long) length * each; return length; }
        // a copy of a text is only needed for a moment, so the longest one counts
        static void copy(int length) { turns += length; copied = Math.max(copied, length); }
        static char[] copy(char[] text) { copy(text.length); return text; }
        static String[] split(String text, String by) { copy(text.length()); return text.split(by); }
        static int find(String text, char c) { int i = text.indexOf(c); turns += i < 0 ? text.length() : i + 1; return i; }
        static int levels(int size) { return 32 - Integer.numberOfLeadingZeros(size); }
        static int holds(int size, int most) { return holds(size, most, null); }
        // a key can be a text, or a set, which is as large as what is in it
        static int holds(int size, int most, Object key) { if (size > most) held += key instanceof String text ? Math.max(1, text.length()) : 1; return Math.max(size, most); }
        ${java.answer}
        public static String run(String line) throws Exception {
          turns = held = copied = made = open = deepest = 0;
          most = new TreeMap<>();
          unlucky = line.startsWith("bad ");
          answer(line.substring(4));
          java.lang.StringBuilder each = new java.lang.StringBuilder();
          most.forEach((name, number) -> each.append(",\\"" + name + "\\":" + number));
          return "{\\"time\\":" + turns + ",\\"space\\":" + (deepest - 1 + held + copied) + ",\\"made\\":" + made + each + "}";       // every version has the first call
        }
      }
      ${LIBRARY}
      ${java.more || ''}`, cases);
    const mean = (kind, name, luck, count) => size => { const from = at.get([kind, name, sizes.indexOf(size), luck].join()); return got.slice(from, from + times).reduce((sum, run) => sum + count(run), 0) / times; };
    // one cost of a version: count gives what is counted from a run, and usual the same for the average
    const check = (kind, { average, worst }, what, count, usual = count) => {
      const flawed = listing(kind).some(({ text }) => /Mistake/.test(text)), grows = (cost, name, luck, by, atMost) => growsLike(cost, mean(kind, name, luck, by), sizes, `the ${what} of ${kind} on ${name} inputs`, atMost);
      const fits = (...all) => { try { grows(...all); return true; } catch { return false; } };
      for (const name of names) grows(worst, name, 'any', count, true);
      if (average) grows(worst, 'slow', 'bad', count);
      // the usual inputs cost what is said about the average, or else as much as the worst. With a mistake in it, a version only needs some that do
      if (!flawed || !names.some(name => fits(worst, name, 'any', count))) grows(average ?? worst, names[0], 'any', average ? usual : count);
    };
    for (const kind of kinds) {
      const { time: { calls, ...time }, space } = COSTS[kind];
      check(kind, space, 'space', run => run.space);
      if (calls) for (const [names, cost] of Object.entries(calls)) for (const name of names.split(', ')) check(kind, cost, `time for ${name}`, run => run[name], run => run.time / run.made);
      else check(kind, time, 'time', run => run.time);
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
