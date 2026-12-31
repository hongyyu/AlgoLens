/* Min Stack, with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records every step on a tape
   from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { two: {}, pair: {}, less: {}, one: {} };

const twoJava = less => `import java.util.*;

class MinStack {
    private final Deque<Integer> stack = new ArrayDeque<>();§stack
    // Every number that was the smallest when it came
    private final Deque<Integer> mins = new ArrayDeque<>();§mins

    public void push(int val) {§push
        stack.push(val);§add
${less ? `        // Mistake: a second one that is just as small counts too
        if (mins.isEmpty() || val < mins.peek()) mins.push(val);§addMin` : '        if (mins.isEmpty() || val <= mins.peek()) mins.push(val);§addMin'}
    }

    public void pop() {§pop
        int val = stack.pop();§take
        if (!mins.isEmpty() && val == mins.peek()) mins.pop();§takeMin
    }

    public int top() {§top
        return stack.peek();§peek
    }

    public int getMin() {§getMin
        return mins.peek();§peekMin
    }
}`;
const pairJava = `import java.util.*;

class MinStack {
    // Every number, and the smallest one up to there
    private final Deque<int[]> stack = new ArrayDeque<>();§stack

    public void push(int val) {§push
        int min = stack.isEmpty() ? val : Math.min(val, stack.peek()[1]);§addMin
        stack.push(new int[] { val, min });§add
    }

    public void pop() {§pop
        stack.pop();§take
    }

    public int top() {§top
        return stack.peek()[0];§peek
    }

    public int getMin() {§getMin
        return stack.peek()[1];§peekMin
    }
}`;
const oneJava = `import java.util.*;

class MinStack {
    private final Deque<Integer> stack = new ArrayDeque<>();§stack
    private int min = Integer.MAX_VALUE;§mins

    public void push(int val) {§push
        stack.push(val);§add
        min = Math.min(min, val);§addMin
    }

    public void pop() {§pop
        // Mistake: if this was the smallest one, min has to change too
        stack.pop();§take
    }

    public int top() {§top
        return stack.peek();§peek
    }

    public int getMin() {§getMin
        return min;§peekMin
    }
}`;
const listing = kind => javaLines({ pair: pairJava, one: oneJava }[kind] || twoJava(kind === 'less'));

/* ---- what each version costs ---- */
const ALL_QUICK = { 'push, pop, top, getMin': { worst: '1' } };
const COSTS = {
  two: {
    time: { calls: ALL_QUICK, why: 'Every method only looks at the top of the two stacks, puts one number there or takes one away.' },
    space: { worst: 'n', why: 'stack holds all n numbers. mins can hold as many again, if each one that comes is the smallest so far.' }
  },
  pair: {
    time: { calls: ALL_QUICK, why: 'Every method only looks at the top of the stack, puts one pair there or takes one away.' },
    space: { worst: 'n', why: 'The stack holds a pair for each of the n numbers.' }
  },
  less: {
    time: { calls: ALL_QUICK, why: 'The same as Two stacks. Only one sign in push is different.' },
    space: { worst: 'n', why: 'stack holds all n numbers, and mins some of them again.' }
  },
  one: {
    time: { calls: ALL_QUICK, why: 'Every method takes a step or two. To be right, pop would have to look for the next smallest number, and that would take O(n).' },
    space: { worst: 'n', why: 'stack holds all n numbers, and min is just one more.' }
  },
  note: 'Both solutions take O(1) time for every method. Two stacks often needs less room, because mins only gets a number that is the smallest so far.'
};

// what the calls should return
function answersOf(list) {
  const stack = [];
  return list.map(([name, x]) => name === 'push' ? void stack.push(x) : name === 'pop' ? void stack.pop() : name === 'top' ? stack.at(-1) : Math.min(...stack));
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, LEAST = LESS, BAD = EQUAL, pair = kind === 'pair', one = kind === 'one';
  const series = makeSeries(tape, 1, list, answersOf(list)), board = { sheets: [{ cols: 3, print: [[0, pair ? 'val' : 'stack'], [1, pair || one ? 'min' : 'mins']] }, series.sheet(Math.max(series.count, 4))] }, all = tape.open(IN, 0);
  const stack = makePile(tape, 0, 0), mins = makePile(tape, 0, 1), num = id => at[id].text ?? tape.blocks[id].marks[0], values = pile => pile.ids.map(num);
  let broken = false;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, size: stack.ids.length, tags: stack.ids.length ? [{ name: 'top', id: stack.top, side: 'up', lane: IN }] : [], ...more });
  const paint = () => { stack.ids.forEach(id => { at[id].lane = IN; }); mins.ids.forEach((id, i) => { at[id].lane = one || i === mins.ids.length - 1 ? LEAST : IN; }); };
  const note = () => {
    vars.stack = pair ? `[${stack.ids.map((id, i) => `${num(id)} ${num(mins.ids[i])}`).reverse().join(', ')}]` : `[${values(stack).reverse().join(', ')}]`;
    if (!pair) vars.mins = one ? mins.ids.length ? `min = ${num(mins.top)}` : 'as large as an int can be' : `[${values(mins).reverse().join(', ')}]`;
  };
  const near = (...ids) => [...ids, stack.top, mins.top].filter(id => id !== undefined);

  step(['stack', ...pair ? [] : ['mins']], pair ? 'Every number goes on the stack together with the smallest one up to there.' : one ? 'This version keeps the smallest number in one variable, min.' : 'Next to the stack there is a second one. Its top is always the smallest number.');
  note();

  for (const call of list) {
    const [name, x] = call;
    series.begin(name === 'push' ? NEW : name === 'getMin' ? LEAST : IN, callText(call));
    if (name === 'push') {
      const first = !stack.ids.length, old = mins.ids.length ? num(mins.top) : undefined, id = stack.push(tape.add(x, { sheet: 0, level: stack.ids.length }));
      const kept = pair || old === undefined || (kind === 'less' ? x < old : x <= old), lost = !kept && x === old;
      if (one) { if (old === undefined) mins.push(tape.add(x, { sheet: 0, col: 1 })); else at[mins.top].text = Math.min(old, x); }
      else if (kept) mins.push(tape.add(pair && old !== undefined ? Math.min(old, x) : x, { sheet: 0, col: 1, level: mins.ids.length }));
      paint();
      at[id].lane = NEW;
      if (lost) at[mins.top].lane = BAD;
      vars.push = `val = ${x}`;
      note();
      const min = num(mins.top), stale = one && min !== Math.min(...values(stack));
      if (stale) at[mins.top].lane = BAD;
      step([...one || kept ? ['addMin', 'add'] : ['add', 'addMin'], 'push'], pair ? first ? `${w(NEW, x)} goes on the stack. It is the only number, so it is also the smallest.` : x <= old ? `${w(NEW, x)} goes on the stack. Nothing below it is smaller, so its min is ${w(LEAST, x)}.` : `${w(NEW, x)} goes on the stack. ${old} is smaller, so its min is ${w(LEAST, old)}.`
        : stale ? `${w(NEW, x)} goes on the stack, but min stays ${w(BAD, min)}. That number is not there any more.`
        : one ? old === undefined ? `${w(NEW, x)} goes on the stack, and min is ${w(LEAST, x)}.` : `${w(NEW, x)} goes on the stack, and min ${min === old ? 'stays' : 'goes down to'} ${w(LEAST, min)}.`
        : lost ? `${w(NEW, x)} goes on the stack. It is as small as the top of mins, but this version ${w(BAD, 'leaves it out')}.`
        : first ? `${w(NEW, x)} goes on the stack, and on mins too, as it is the only number.` : kept ? `${w(NEW, x)} goes on the stack, and on mins too, as it is ${x === old ? 'just as small as' : 'smaller than'} the top there.` : `${w(NEW, x)} goes on the stack. It is larger than ${w(LEAST, old)}, so mins stays as it is.`, { ids: near(id), bad: lost || stale });
      delete vars.push;
    } else if (name === 'pop') {
      const id = stack.pop(), v = num(id), was = mins.ids.length ? num(mins.top) : undefined, both = pair || !one && v === was, other = both ? mins.pop() : undefined;
      for (const gone of [id, other]) if (gone !== undefined) at[gone].gone = true;
      paint();
      const real = stack.ids.length ? Math.min(...values(stack)) : undefined, min = mins.ids.length ? num(mins.top) : undefined;
      const forgot = !pair && real !== undefined && min !== real, copy = forgot && !one && v === real;
      if (forgot && mins.ids.length) at[mins.top].lane = BAD;
      if (forgot) stack.ids.forEach(id => { if (num(id) === real) at[id].lane = BAD; });
      note();
      step(['take', ...both && !pair ? ['takeMin'] : [], 'pop'], !stack.ids.length ? `${v} leaves the stack${one ? `. Now it is empty, but min is still ${w(LEAST, min)}` : ', and now it is empty'}.`
        : pair ? `${v} leaves the stack with its min. The ${num(stack.top)} below still knows its own: ${w(LEAST, min)}.`
        : forgot ? one ? `${v} leaves the stack, but min is still ${w(BAD, min)}. The smallest number is ${w(BAD, real)} now.` : copy ? `${v} leaves the stack and mins. But the stack has ${w(BAD, `another ${v}`)}, which mins does not know.` : `${v} leaves the stack${both ? ' and mins' : ''}. But mins still does not have the ${w(BAD, real)} that is there.`
        : both ? `${v} leaves the stack. It was the smallest, so it leaves mins too. Now the smallest is ${w(LEAST, min)}.` : `${v} leaves the stack. ${v < real ? 'Now the smallest really is' : 'The smallest is still'} ${w(LEAST, min)}.`, { ids: near(id), bad: forgot });
    } else if (name === 'top') {
      const v = num(stack.top), { id } = series.give(v, stack.top);
      step(['peek', 'top'], `${v} is on top of the stack, so top returns it.`, { on: 1, ids: near(id) });
    } else {
      const from = mins.top, { id, right } = series.give(from === undefined ? 'error' : num(from), from), want = series.want();
      if (!right) { if (from !== undefined) at[from].lane = BAD; stack.ids.forEach(id => { if (num(id) === want) at[id].lane = BAD; }); }
      broken = from === undefined;
      step(['peekMin', 'getMin'], broken ? `mins is empty, so Java stops with ${w(BAD, 'an error')}. The answer should be ${want}.` : right ? pair ? `The number on top knows the smallest one up to there: ${w(LEAST, want)}.` : one ? `getMin returns min, ${w(LEAST, want)}.` : `The top of mins is the smallest number, ${w(LEAST, want)}.`
        : `getMin returns ${w(BAD, num(from))}, but the smallest number on the stack is ${want}.`, { on: 1, ids: near(id), bad: !right });
    }
    paint();
    series.end();
    if (broken) break;
  }

  const wrong = series.wrong();
  step(['stack'], broken ? `The ${w(BAD, 'error')} ends the program, because a number was missing in mins.` : wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because ${one ? 'min did not change when the smallest number left' : 'a number was missing in mins'}.`
    : kind === 'less' || one ? 'Right by luck: getMin was never asked for a number that had been lost.' : 'Done. No call had to look further than the top.', { on: 1, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !wrong, broken };
}
