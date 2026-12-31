/* Evaluate Reverse Polish Notation, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tokens and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, back: {}, order: {} };

const stackJava = order => `import java.util.*;

class Solution {
    public int evalRPN(String[] tokens) {§root
        Deque<Integer> stack = new ArrayDeque<>();§stack
        for (String token : tokens) {§loop
            if (!"+-*/".contains(token)) {§isNumber
                stack.push(Integer.parseInt(token));§number
            } else {
${order ? `                // Mistake: the number on top came last, so it is b
                int a = stack.pop(), b = stack.pop();§pop` : `                // The number on top came last
                int b = stack.pop(), a = stack.pop();§pop`}
                if (token.equals("+")) stack.push(a + b);§plus
                if (token.equals("-")) stack.push(a - b);§minus
                if (token.equals("*")) stack.push(a * b);§times
                if (token.equals("/")) stack.push(a / b);§over
            }
        }
        return stack.pop();§ret
    }
}`;
const backJava = `class Solution {
    private int i;§i

    public int evalRPN(String[] tokens) {§root
        i = tokens.length;§start
        return value(tokens);§ret
    }

    // From the end: an operator, then its second number, then its first
    private int value(String[] tokens) {§value
        String token = tokens[--i];§read
        if (!"+-*/".contains(token)) return Integer.parseInt(token);§number
        int b = value(tokens);§second
        int a = value(tokens);§first
        if (token.equals("+")) return a + b;§plus
        if (token.equals("-")) return a - b;§minus
        if (token.equals("*")) return a * b;§times
        return a / b;§over
    }
}`;
const listing = kind => javaLines(kind === 'back' ? backJava : stackJava(kind === 'order'));

/* ---- what each version costs ---- */
const COSTS = {
  stack: {
    time: { worst: 'n', why: 'There is one round for each of the n tokens, and it takes a few steps.' },
    space: { worst: 'n', why: 'Numbers wait on the stack for their operator. If all of them come first, that is about half of the n tokens.' }
  },
  back: {
    time: { worst: 'n', why: 'There is one call for each of the n tokens, and it takes a few steps.' },
    space: { worst: 'n', why: 'The call of an operator stays open until both of its numbers are known. That can be about half of the n tokens.' }
  },
  order: {
    time: { worst: 'n', why: 'The same as Stack. Only a and b are taken the other way round.' },
    space: { worst: 'n', why: 'Numbers wait on the stack for their operator, like in the solution.' }
  },
  note: 'Both solutions do the same work. What waits on the stack in one of them is an open call in the other.'
};
const LINE = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'over' };

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, back = kind === 'back', order = kind === 'order', isOperator = token => token in STRENGTH;
  const board = { sheets: [back ? { cols: 3, print: [[1, 'waiting']] } : { cols: 5, print: [[0, 'stack'], [2, 'a'], [4, 'b']] }, { name: 'tokens', cols: Math.max(n, 4) }] }, all = tape.open(IN, 0);
  const row = list.map((token, col) => tape.add(isOperator(token) ? sign(token) : +token, { sheet: 1, col })), pile = makePile(tape, 0, back ? 1 : 0), want = (() => { const stack = []; for (const token of list) stack.push(isOperator(token) ? (b => work(stack.pop(), token, b))(stack.pop()) : +token); return stack[0]; })();
  const num = id => at[id].text ?? tape.blocks[id].marks[0], put = (id, v) => { at[id].text = v; }, near = (...ids) => [...ids, pile.top].filter(id => id !== undefined);
  let done = 0, broken = false;
  const step = (lines, say, more) => snap(lines, say, { done, size: pile.ids.length, tags: pile.ids.length ? [{ name: 'top', id: pile.top, side: 'up', lane: KEPT }] : [], ...more });
  const paint = i => { row.forEach((id, k) => { at[id].lane = (back ? k > i : k < i) ? DONE : k === i ? NOW : IN; }); pile.ids.forEach(id => { at[id].lane = KEPT; }); };

  function finish(value, lines) {
    const right = value === want;
    if (!right && !broken) at[pile.top].lane = BAD;
    vars.ret = `${value}`;
    step(lines, broken ? `Java stops with ${w(BAD, 'an error')}, because nothing can be divided by 0. The answer should be ${want}.` : right ? order ? `Right by luck: the answer is ${w(KEPT, value)}, though a and b were the wrong way round.` : back ? `Done. The first call has its value now, ${w(KEPT, value)}.` : `Done. The only number that is left is the answer, ${w(KEPT, value)}.`
      : `${w(BAD, value)} is wrong. With a and b the right way round it is ${want}.`, { bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: value, right, broken };
  }

  if (back) {
    const frames = [];                                // the calls that wait: { token, b }, each a block of the pile
    step(['root', 'start', 'value'], 'The last token is always the last thing to work out. So this version reads from the end.');
    let value;
    for (let i = n - 1; i >= 0; i--) {
      const token = list[i], bar = tape.open(isOperator(token) ? NOW : KEPT, 1);
      paint(i);
      done = n - i;
      vars.i = `i = ${i}`;
      if (isOperator(token)) {
        frames.push({ token });
        at[pile.push(tape.copy(row[i]))].lane = NOW;
        step(['read', 'value', ...frames.length > 1 ? [frames.at(-2).b === undefined ? 'second' : 'first'] : ['ret']], `${w(NOW, sign(token))} needs two numbers, and they stand before it. Until they are found, this call waits.`, { ids: near(row[i]) });
      } else {
        value = +token;
        let from = row[i], fresh = true;
        if (n === 1) { pile.push(tape.copy(row[i])); step(['number', 'read'], `${w(NOW, value)} is a number, so that is its value.`, { ids: near(row[i]) }); }
        // a value goes back to the call that waits for it. With both its numbers that one has a value too, and so on
        for (; frames.length; fresh = false) {
          const frame = frames.at(-1), id = pile.top;
          if (frame.b === undefined) {
            frame.b = value;
            put(id, `?${sign(frame.token)}${value}`);
            step(['second', ...fresh ? ['number', 'read'] : []], `${w(fresh ? NOW : KEPT, value)} ${fresh ? 'is a number, the' : 'goes back, as the'} second one of ${w(KEPT, sign(frame.token))}. The first one is still missing.`, { ids: near(from), depth: fresh ? 1 : 2 });
            break;
          }
          const result = work(value, frame.token, frame.b), text = `${value} ${sign(frame.token)} ${frame.b} = ${w(KEPT, result)}`;
          frames.pop(); pile.pop();
          put(id, result);
          at[id].gone = frames.length > 0;
          if (!frames.length) pile.push(id);
          at[id].lane = KEPT;
          step([LINE[frame.token], 'first', ...fresh ? ['number', 'read'] : []], `${w(fresh ? NOW : KEPT, value)} is the first one, so ${text}.${frames.length ? ' That goes back to the call below.' : ''}`, { ids: near(from, id), depth: fresh ? 1 : 2 });
          value = result; from = id;
        }
      }
      tape.close(bar);
    }
    delete vars.i;
    paint(-1);
    return finish(value, ['ret']);
  }

  step(['root', 'stack'], 'An operator stands behind its two numbers. So the numbers wait on a stack until it comes.');
  for (let i = 0; i < n; i++) {
    const token = list[i], bar = tape.open(isOperator(token) ? NOW : KEPT, 1);
    paint(i);
    vars.loop = `token = "${token}"`;
    done = i + 1;
    if (!isOperator(token)) {
      const id = pile.push(tape.copy(row[i]));
      at[id].lane = NOW;
      step(['number', 'isNumber', 'loop'], `${w(NOW, token)} is a number, so it goes on the stack.`, { ids: near(row[i]) });
    } else {
      const top = pile.pop(), below = pile.pop(), [a, b] = order ? [top, below] : [below, top], x = num(a), y = num(b), op = tape.copy(row[i]), swapped = order && '-/'.includes(token) && x !== y;
      Object.assign(at[a], { col: 2, level: 0, lane: swapped ? BAD : KEPT });
      Object.assign(at[op], { sheet: 0, col: 3, lane: NOW });
      Object.assign(at[b], { col: 4, level: 0, lane: swapped ? BAD : KEPT });
      vars.pop = `a = ${x}, b = ${y}`;
      step(['pop', 'loop'], swapped ? `${w(NOW, sign(token))} takes two numbers. But ${w(BAD, num(top))} came last, so it should be b and not a.`
        : `${w(NOW, sign(token))} takes two numbers off the stack. ${!order ? `${num(top)} came last, so it is b, and ${num(below)} is a` : x === y ? `Both are ${x}, so it does not matter which is a` : `For ${sign(token)} it does not matter which one is a`}.`, { ids: near(a, op, b), bad: swapped });
      const result = work(x, token, y), right = work(num(below), token, num(top));
      broken = Number.isNaN(result);
      if (broken) { tape.close(bar); return finish('error', [LINE[token]]); }
      [op, b].forEach(id => { at[id].gone = true; });
      put(a, result);
      pile.push(a);
      Object.assign(at[op], { ...at[a], gone: true }); Object.assign(at[b], { ...at[a], text: at[b].text, gone: true });
      at[a].lane = result === right ? NOW : BAD;
      step([LINE[token], 'pop'], `${x} ${sign(token)} ${y < 0 ? `(${y})` : y} = ${w(result === right ? NOW : BAD, result)}${result === right ? '. That goes on the stack' : Number.isNaN(right) ? ', but these two are the wrong way round' : `, but it should be ${right}`}.`, { ids: near(a), depth: 2, bad: result !== right });
      delete vars.pop;
    }
    tape.close(bar);
  }
  delete vars.loop;
  paint(n);
  return finish(num(pile.top), ['ret']);
}
