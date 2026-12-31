/* Max Stack, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { two: {}, sorted: {}, stale: {} };

const twoJava = stale => `import java.util.*;

class MaxStack {
    private final Deque<Integer> stack = new ArrayDeque<>();§stack
    // The largest number up to each place
    private final Deque<Integer> maxes = new ArrayDeque<>();§maxes

    public void push(int x) {§push
        maxes.push(stack.isEmpty() ? x : Math.max(x, maxes.peek()));§addMax
        stack.push(x);§add
    }

    public int pop() {§pop
        maxes.pop();§takeMax
        return stack.pop();§take
    }

    public int top() {§top
        return stack.peek();§peek
    }

    public int peekMax() {§peekMax
        return maxes.peek();§peekOne
    }

    public int popMax() {§popMax
${stale ? `        int max = maxes.peek();§find
        // Mistake: maxes can have it more than once, and only one of them goes
        if (stack.removeFirstOccurrence(max)) maxes.pop();§out
        return max;§ret` : `        int max = maxes.peek();§find
        // What is above it has to wait somewhere
        Deque<Integer> above = new ArrayDeque<>();§above
        while (stack.peek() != max) above.push(pop());§wait
        pop();§out
        while (!above.isEmpty()) push(above.pop());§back
        return max;§ret`}
    }
}`;
const sortedJava = `import java.util.*;

class MaxStack {
    // Every number twice: in the order they came, and by size
    private final TreeMap<Integer, Integer> stack = new TreeMap<>();§stack
    private final TreeSet<int[]> sorted = new TreeSet<>((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));§maxes
    private int turn = 0;§turn

    public void push(int x) {§push
        stack.put(++turn, x);§add
        sorted.add(new int[] { x, turn });§addMax
    }

    public int pop() {§pop
        Map.Entry<Integer, Integer> last = stack.pollLastEntry();§take
        sorted.remove(new int[] { last.getValue(), last.getKey() });§takeMax
        return last.getValue();§popRet
    }

    public int top() {§top
        return stack.lastEntry().getValue();§peek
    }

    public int peekMax() {§peekMax
        return sorted.last()[0];§peekOne
    }

    public int popMax() {§popMax
        int[] max = sorted.pollLast();§find
        stack.remove(max[1]);§out
        return max[0];§ret
    }
}`;
const listing = kind => javaLines(kind === 'sorted' ? sortedJava : twoJava(kind === 'stale'));

/* ---- what each version costs ---- */
const COSTS = {
  two: {
    time: { calls: { 'push, pop, top, peekMax': { worst: '1' }, popMax: { worst: 'n' } }, why: 'popMax has to take out everything above the largest number and put it back again, and that can be almost all n numbers.' },
    space: { worst: 'n', why: 'Both stacks hold n numbers, and above can hold almost as many for a moment.' }
  },
  sorted: {
    time: { calls: { 'push, pop, top, peekMax, popMax': { worst: 'log n' } }, why: 'Both trees stay in order and have about log n levels. Every method goes down one of them or both.' },
    space: { worst: 'n', why: 'Each of the n numbers is in both trees.' }
  },
  stale: {
    time: { calls: { 'push, pop, top, peekMax': { worst: '1' }, popMax: { worst: 'n' } }, why: 'removeFirstOccurrence looks through the stack from the top, and that can be all n numbers.' },
    space: { worst: 'n', why: 'Both stacks hold up to n numbers.' }
  },
  note: 'Two stacks is better if popMax is rare. Stack and sorted set is better if it comes often, because none of its methods is ever slow.'
};

// what the calls should return
function answersOf(list) {
  const stack = [];
  return list.map(([name, x]) => name === 'push' ? void stack.push(x) : name === 'pop' ? stack.pop() : name === 'top' ? stack.at(-1) : name === 'peekMax' ? Math.max(...stack) : stack.splice(stack.lastIndexOf(Math.max(...stack)), 1)[0]);
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, MOST = LESS, BAD = EQUAL, sorted = kind === 'sorted';
  const series = makeSeries(tape, 1, list, answersOf(list)), names = ['stack', sorted ? 'sorted' : 'maxes', ...kind === 'two' ? ['above'] : []];
  const board = { sheets: [{ cols: 3, print: names.map((name, col) => [col, name]) }, series.sheet(Math.max(series.count, 4))] }, all = tape.open(IN, 0);
  const [stack, maxes, above] = [0, 1, 2].map(col => makePile(tape, 0, col)), num = id => tape.blocks[id].marks[0], values = pile => pile.ids.map(num), twin = new Map;        // twin: the same number in the other pile
  let moves = 0;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, size: stack.ids.length, moves, tags: stack.ids.length ? [{ name: 'top', id: stack.top, side: 'up', lane: IN }] : [], ...more });
  const paint = () => { [stack, maxes, above].forEach(({ ids }) => ids.forEach(id => { at[id].lane = IN; })); if (maxes.ids.length) at[maxes.top].lane = MOST; };
  const note = () => { vars.stack = `[${values(stack).reverse().join(', ')}]`; vars.maxes = `[${values(maxes).reverse().join(', ')}]`; };
  const near = (...ids) => [...ids, stack.top, maxes.top].filter(id => id !== undefined), hide = id => { at[id].gone = true; };

  step(['stack', 'maxes'], sorted ? 'Every number is there twice: in the order they came, and sorted, with the largest on top.' : 'Next to the stack there is a second one. Its top is always the largest number.');
  note();

  // puts a number on both piles. from is its block, if it has one already
  function add(x, from) {
    const old = maxes.ids.length ? num(maxes.top) : undefined, id = stack.push(from ?? tape.add(x, { sheet: 0, level: stack.ids.length }));
    const max = sorted || old === undefined ? x : Math.max(old, x), level = sorted ? maxes.ids.filter(other => num(other) <= x).length : maxes.ids.length;
    const other = tape.add(max, { sheet: 0, col: 1, level });
    maxes.push(other, level);
    twin.set(id, other).set(other, id);
    moves++;
    paint();
    return { id, other, old, max };
  }

  for (const call of list) {
    const [name, x] = call;
    series.begin(name === 'push' ? NEW : name.endsWith('Max') ? MOST : IN, callText(call));
    if (name === 'push') {
      const { id, other, old, max } = add(x);
      at[id].lane = NEW;
      if (sorted) at[other].lane = NEW;
      vars.push = `x = ${x}`;
      note();
      const below = sorted && maxes.ids.indexOf(other), real = Math.max(...values(stack)), stale = !sorted && max !== real;
      if (stale) at[other].lane = BAD;
      step(['add', 'addMax', 'push'], sorted ? `${w(NEW, x)} goes on the stack, and ${old === undefined ? 'on the sorted pile too' : below === maxes.ids.length - 1 ? 'on top of the sorted pile, as nothing is larger' : below ? `between ${num(maxes.ids[below - 1])} and ${num(maxes.ids[below + 1])} in the sorted pile` : 'under the sorted pile, as nothing is smaller'}.`
        : stale ? `${w(NEW, x)} goes on the stack. maxes still has ${w(BAD, max)} on top, but that number is gone.` : `${w(NEW, x)} goes on the stack. The largest number up to there is ${w(MOST, max)}, so that goes on maxes.`, { ids: near(id, other), bad: stale });
      delete vars.push;
    } else if (name === 'pop') {
      const id = stack.pop(), other = sorted ? maxes.take(twin.get(id)) : maxes.pop(), { id: answer } = series.give(num(id), id, true);
      hide(other); moves++;
      paint();
      at[answer].lane = MOST;
      note();
      step(['take', 'takeMax', 'pop'], sorted ? `pop takes ${w(MOST, num(id))} off the stack, and out of the sorted pile too.` : `pop takes ${w(MOST, num(id))} off the stack, and the top off maxes.`, { on: 1, ids: near(answer) });
    } else if (name === 'top') {
      const { id } = series.give(num(stack.top), stack.top);
      step(['peek', 'top'], `${num(stack.top)} is on top of the stack, so top returns it.`, { on: 1, ids: near(id) });
    } else if (name === 'peekMax') {
      const v = num(maxes.top), { id, right } = series.give(v, maxes.top);
      if (!right) at[maxes.top].lane = BAD;
      step(['peekOne', 'peekMax'], right ? `The top of ${sorted ? 'the sorted pile' : 'maxes'} is the largest number, ${w(MOST, v)}.` : `peekMax returns ${w(BAD, v)}, but the largest number on the stack is ${series.want()}.`, { on: 1, ids: near(id), bad: !right });
    } else if (sorted) {
      const max = maxes.pop(), v = num(max), onTop = stack.top === twin.get(max), other = stack.take(twin.get(max)), { id } = series.give(v, max, true);
      hide(other); moves++;
      paint();
      at[id].lane = MOST;
      note();
      step(['find', 'out', 'ret', 'popMax'], `popMax takes ${w(MOST, v)} off the sorted pile, and ${onTop ? 'off' : 'out of the middle of'} the stack at once.`, { on: 1, ids: near(id) });
    } else if (kind === 'stale') {
      const v = num(maxes.top), from = stack.ids.findLast(id => num(id) === v), had = from !== undefined;
      if (had) { stack.take(from); hide(maxes.pop()); moves++; }
      const { id, right } = series.give(v, had ? from : maxes.top, had);
      paint();
      const real = stack.ids.length ? Math.max(...values(stack)) : undefined, stale = maxes.ids.length > 0 && num(maxes.top) !== real;
      if (stale) at[maxes.top].lane = BAD;
      note();
      step(['find', 'out', 'ret', 'popMax'], !right ? `popMax returns ${w(BAD, v)}, a number that is gone. The largest one on the stack is ${series.want()}.` : stale ? `popMax takes ${w(MOST, v)} out of the stack. But maxes still has a ${w(BAD, num(maxes.top))} that is gone.` : `popMax takes ${w(MOST, v)} out of the stack, and the top off maxes.`, { on: 1, ids: near(id), bad: !right || stale });
    } else {
      const v = num(maxes.top);
      step(['find', 'popMax'], `The largest number is ${w(MOST, v)}. ${num(stack.top) === v ? 'It is on top of the stack.' : 'What is above it on the stack has to wait.'}`, { ids: near() });
      while (num(stack.top) !== v) {
        const id = stack.pop();
        hide(maxes.pop());
        above.push(id); moves++;
        paint();
        note();
        step(['wait', 'above'], `${num(id)} is not ${w(MOST, v)}, so it waits in above.`, { ids: near(id) });
      }
      const from = stack.pop();
      hide(maxes.pop());
      const { id } = series.give(v, from, true);
      moves++;
      paint();
      at[id].lane = MOST;
      note();
      step(['out', 'ret'], `Now ${w(MOST, v)} is on top, so popMax takes it.`, { on: 1, ids: near(id) });
      while (above.ids.length) {
        const back = above.pop(), { max } = add(num(back), back);
        note();
        step(['back'], `${num(back)} goes back on the stack. The largest number up to there is ${w(MOST, max)} now.`, { ids: near(back) });
      }
    }
    series.end();
    paint();
  }

  const wrong = series.wrong();
  step(['stack'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because maxes still had a number that was gone.` : kind === 'stale' ? 'Right by luck: no call saw a number in maxes that was gone.'
    : sorted ? 'Done. Even popMax never had to move the other numbers one by one.' : 'Done. Only popMax can take longer, if many numbers are above the largest one.', { on: 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, moves };
}
