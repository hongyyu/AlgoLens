/* First Unique Number, with no drawing in this file. trace(kind, { nums, list }) runs the real algorithm on a list of calls and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. In the list, show is showFirstUnique. */
const KINDS = { queue: {}, linked: {}, taken: {} };

const queueJava = taken => `import java.util.*;

class FirstUnique {
    private final Queue<Integer> queue = new LinkedList<>();§root
    private final Map<Integer, Integer> count = new HashMap<>();§map

    public FirstUnique(int[] nums) {
        for (int num : nums) add(num);§each
    }

    public int showFirstUnique() {§show
        // A number that came again is not unique, so it can go
        while (!queue.isEmpty() && count.get(queue.peek()) > 1) {§again
            queue.poll();§poll
        }
${taken ? `        // Mistake: poll takes the answer out, so the next call misses it
        return queue.isEmpty() ? -1 : queue.poll();§ret` : '        return queue.isEmpty() ? -1 : queue.peek();§ret'}
    }

    public void add(int value) {§add
        queue.offer(value);§offer
        count.merge(value, 1, Integer::sum);§merge
    }
}`;
const linkedJava = `import java.util.*;

class FirstUnique {
    private final Set<Integer> seen = new HashSet<>();§map
    // This one also keeps the order in which the numbers came
    private final Set<Integer> unique = new LinkedHashSet<>();§root

    public FirstUnique(int[] nums) {
        for (int num : nums) add(num);§each
    }

    public int showFirstUnique() {§show
        return unique.isEmpty() ? -1 : unique.iterator().next();§ret
    }

    public void add(int value) {§add
        if (seen.add(value)) {§fresh
            unique.add(value);§offer
        } else {
            unique.remove(value);§drop
        }
    }
}`;
const listing = kind => javaLines(kind === 'linked' ? linkedJava : queueJava(kind === 'taken'));

/* ---- what each version costs ---- */
const COSTS = {
  queue: {
    time: { calls: { add: { worst: '1' }, showFirstUnique: { average: '1', worst: 'n' } }, why: 'showFirstUnique throws out the numbers in front that came again, which can be all n of them. But each is only thrown out once, so on average a call takes a few steps.' },
    space: { worst: 'n', why: 'The queue and the map can hold all n numbers so far.' }
  },
  linked: {
    time: { calls: { 'add, showFirstUnique': { worst: '1' } }, why: 'add looks the number up in one set, and puts it into the other or takes it out again. Each of that is about one step, and the first unique number is always at the front.' },
    space: { worst: 'n', why: 'The two sets can hold all n numbers so far.' }
  },
  taken: {
    time: { calls: { add: { worst: '1' }, showFirstUnique: { average: '1', worst: 'n' } }, why: 'The same as Queue and counts, but every call takes one number more out, and that is the answer.' },
    space: { worst: 'n', why: 'The queue and the map can hold all n numbers so far.' }
  },
  note: 'Making the object adds all numbers in nums, which takes one step for each in every version.'
};

// the first number that came once so far, or -1
function answersOf(nums, list) {
  const all = [...nums];
  return list.map(([name, x]) => name === 'add' ? void all.push(x) : all.find(v => all.indexOf(v) === all.lastIndexOf(v)) ?? -1);
}

function trace(kind, { nums, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, NEXT = LESS, BAD = EQUAL, linked = kind === 'linked', wants = answersOf(nums, list);
  const all = [...nums, ...list.flatMap(([name, x]) => name === 'add' ? x : [])], keys = [...new Set(all)], series = makeSeries(tape, 2, list, wants);
  const cols = Math.max(linked ? keys.length : all.length, keys.length + (linked ? 0 : 1), series.count, 4);
  const board = { sheets: [{ name: linked ? 'unique' : 'queue', cols }, linked ? { name: 'seen', cols } : { name: 'count', cols, rows: 2, pitch: 1.2, print: [[0, 'num', 0], [0, 'count', 1]] }, series.sheet(cols)] }, whole = tape.open(IN, 0);
  const row = makeLine(tape, 0), num = id => tape.blocks[id].marks[0], times = new Map, cell = new Map;                 // cell: the two blocks of a number on the sheet in the middle
  let moves = 0;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, moves, tags: row.ids.length ? [{ name: linked ? 'first' : 'front', id: row.ids[0], side: 'up', lane: NEXT }] : [], ...more });
  const often = n => n === 2 ? 'twice' : `${n} times`;
  const plain = () => { row.ids.forEach(id => { at[id].lane = IN; }); cell.forEach(ids => ids.forEach(id => { at[id].lane = IN; })); };
  const note = () => { vars.root = `[${row.ids.map(num).join(', ')}]`; vars.map = linked ? `[${[...times.keys()].join(', ')}]` : `{${[...times].map(([x, n]) => `${x}=${n}`).join(', ')}}`; };

  step(['root', 'map'], linked ? 'One set has every number that came, and the other the ones that came once.' : 'Numbers wait in a queue in the order they came. A map counts how often each one came.');

  function add(x, first) {
    const n = (times.get(x) || 0) + 1, col = keys.indexOf(x) + (linked ? 0 : 1);
    times.set(x, n); moves++;
    plain();
    vars.add = `value = ${x}`;
    const enter = () => { const id = tape.add(x, { sheet: 0, col: cols - 1, gone: true }); at[id].gone = false; row.offer(id); return id; };
    if (n === 1) cell.set(x, linked ? [tape.add(x, { sheet: 1, col, gone: false })] : [tape.add(x, { sheet: 1, col, row: 0 }), tape.add(n, { sheet: 1, col, row: 1 })]);
    const lines = first ? ['each'] : [];
    if (!linked) {
      const id = enter();
      at[cell.get(x)[1]].text = n;
      for (const block of [id, ...cell.get(x)]) at[block].lane = NEW;
      note();
      step(['offer', 'merge', 'add', ...lines], n === 1 ? `${w(NEW, x)} is new. It goes to the back of the queue, and its count is 1.` : `${w(NEW, x)} goes to the back of the queue, and its count goes up to ${n}.`, { ids: [id, ...cell.get(x), row.ids[0]] });
    } else if (n === 1) {
      const id = enter();
      for (const block of [id, ...cell.get(x)]) at[block].lane = NEW;
      note();
      step(['offer', 'fresh', 'add', ...lines], `${w(NEW, x)} is new, so it goes into both sets, and to the end of unique.`, { ids: [id, ...cell.get(x), row.ids[0]] });
    } else {
      const place = row.ids.findIndex(id => num(id) === x), old = row.ids[place];
      at[cell.get(x)[0]].lane = NEW;
      if (place >= 0) { row.ids.splice(place, 1); row.seat(); at[old].gone = true; }
      note();
      step(['drop', 'fresh', 'add', ...lines], place >= 0 ? `${w(NEW, x)} came before, so it is not unique any more and leaves that set.` : `${w(NEW, x)} came ${often(n - 1)} before. It has left unique already, so nothing changes.`, { ids: [...cell.get(x), ...row.ids] });
    }
    delete vars.add;
  }

  if (nums.length) {
    series.begin(NEW, `FirstUnique([${nums.join(', ')}])`, false);
    for (const x of nums) add(x, true);
    series.end();
  }
  for (const [name, x] of list) {
    series.begin(name === 'add' ? NEW : NEXT, name === 'add' ? `add(${x})` : 'showFirstUnique()');
    if (name === 'add') add(x); else {
      plain();
      while (!linked && row.ids.length && times.get(num(row.ids[0])) > 1) {
        const id = row.ids[0], v = num(id), n = times.get(v);
        row.poll(); moves++;
        at[id].gone = true;
        cell.get(v).forEach(block => { at[block].lane = NEW; });
        note();
        vars.again = `${v} came ${often(n)}`;
        step(['poll', 'again', 'show'], `${w(NEW, v)} was in front, but it came ${often(n)}, so it leaves the queue for good.`, { ids: [id, ...cell.get(v), ...row.ids.slice(0, 1)] });
        cell.get(v).forEach(block => { at[block].lane = IN; });
      }
      const from = row.ids[0], value = from === undefined ? -1 : num(from), take = kind === 'taken' && from !== undefined;
      if (take) { row.poll(); moves++; }
      const { id, right } = series.give(value, from, take);
      if (from !== undefined && !take) at[from].lane = NEXT;
      note();
      delete vars.again;
      vars.ret = `${value}`;
      step(['ret', 'show'], !right ? `The answer is ${w(BAD, value)}, but ${w(BAD, series.want())} came earlier and is still unique. A call before took it out.`
        : take ? `The answer is ${w(NEXT, value)}, but poll ${w(BAD, 'takes it out')} of the queue. The next call will not find it.`
        : from === undefined ? `${linked ? 'unique' : 'The queue'} is empty, so no number came just once. The answer is ${w(NEXT, -1)}.` : linked ? `The first number in unique is ${w(NEXT, value)}.` : `${w(NEXT, value)} is in front and came once, so it is the first unique number.`, { on: 2, ids: [id, ...row.ids.slice(0, 2)], bad: !right || take });
      delete vars.ret;
    }
    series.end();
  }

  plain();
  const wrong = series.wrong();
  step(['root'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because looking at the first number also took it out.`
    : kind === 'taken' ? 'Right by luck: no call needed a number that was taken out.' : !series.count ? 'Done. No call has asked for the first unique number yet.' : linked ? 'Done. Every call took the same short time, with no loop.' : 'Done. Each number goes into the queue once, and leaves it once at most.', { on: 2, bad: wrong > 0 });
  tape.close(whole);
  return { kind, nums, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, moves };
}
