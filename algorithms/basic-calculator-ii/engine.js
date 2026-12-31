/* Basic Calculator II, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tokens of an expression and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, last: {}, left: {}, end: {} };

const READ = `            char c = s.charAt(i);§read
            if (c == ' ') continue;§space
            if (!Character.isDigit(c)) {§isOperator
                operator = c;§set
                continue;§next
            }
            int number = 0;§number
            while (i < s.length() && Character.isDigit(s.charAt(i))) number = number * 10 + (s.charAt(i++) - '0');§digits
            i--;§stay
`;
const stackJava = `import java.util.*;

class Solution {
    public int calculate(String s) {§root
        // Numbers that only have to be added in the end
        Deque<Integer> stack = new ArrayDeque<>();§stack
        char operator = '+';§operator
        for (int i = 0; i < s.length(); i++) {§loop
${READ}
            if (operator == '+') stack.push(number);§plus
            if (operator == '-') stack.push(-number);§minus
            if (operator == '*') stack.push(stack.pop() * number);§times
            if (operator == '/') stack.push(stack.pop() / number);§over
        }

        int sum = 0;§sum
        while (!stack.isEmpty()) sum += stack.pop();§add
        return sum;§ret
    }
}`;
const lastJava = `class Solution {
    public int calculate(String s) {§root
        // Only the last number can still be changed by * or /
        int sum = 0, last = 0;§stack
        char operator = '+';§operator
        for (int i = 0; i < s.length(); i++) {§loop
${READ}
            if (operator == '+' || operator == '-') {§weak
                sum += last;§add
                last = operator == '+' ? number : -number;§plus
            }
            if (operator == '*') last *= number;§times
            if (operator == '/') last /= number;§over
        }
        return sum + last;§ret
    }
}`;
const leftJava = `class Solution {
    public int calculate(String s) {§root
        int sum = 0;§stack
        char operator = '+';§operator
        for (int i = 0; i < s.length(); i++) {§loop
${READ}
            // Mistake: * and / only belong to the number right before them
            if (operator == '+') sum += number;§plus
            if (operator == '-') sum -= number;§minus
            if (operator == '*') sum *= number;§times
            if (operator == '/') sum /= number;§over
        }
        return sum;§ret
    }
}`;
const endJava = `import java.util.*;

class Solution {
    public int calculate(String s) {§root
        Deque<Integer> stack = new ArrayDeque<>();§stack
        char operator = '+';§operator
        int number = 0;§number
        for (char c : s.toCharArray()) {§loop
            if (c == ' ') continue;§space
            if (Character.isDigit(c)) {§isDigit
                number = number * 10 + (c - '0');§digits
            } else {
                // Mistake: behind the last number no operator comes
                if (operator == '+') stack.push(number);§plus
                if (operator == '-') stack.push(-number);§minus
                if (operator == '*') stack.push(stack.pop() * number);§times
                if (operator == '/') stack.push(stack.pop() / number);§over
                operator = c;§set
                number = 0;§zero
            }
        }

        int sum = 0;§sum
        while (!stack.isEmpty()) sum += stack.pop();§add
        return sum;§ret
    }
}`;
const listing = kind => javaLines({ stack: stackJava, last: lastJava, left: leftJava, end: endJava }[kind]);

/* ---- what each version costs ---- */
const COSTS = {
  stack: {
    time: { worst: 'n', why: 'Each of the n characters is read once, and in the end the numbers on the stack are added up.' },
    space: { worst: 'n', why: 'Every number behind a + or a - waits on the stack until the end, and that can be about half of the n characters.' }
  },
  last: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: '1', why: 'Only sum, last and the operator, however long the text is.' }
  },
  left: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: '1', why: 'Only sum and the operator. That is too little to let * and / go first.' }
  },
  end: {
    time: { worst: 'n', why: 'The same as Stack. Only the last number is left out.' },
    space: { worst: 'n', why: 'The numbers wait on the stack, and toCharArray makes a copy of the n characters.' }
  },
  note: 'Without brackets, only the last number can still change. So Last number needs no stack, and that saves all of the space.'
};
const LINE = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'over' };

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, piled = kind === 'stack' || kind === 'end', want = valueOf(list);
  const board = { sheets: [{ cols: 3, print: piled ? [[0, 'stack'], [2, 'sum']] : kind === 'last' ? [[0, 'sum'], [2, 'last']] : [[1, 'sum']] }, { name: 's', cols: Math.max(n, 4) }] }, all = tape.open(IN, 0);
  const row = list.map((token, col) => tape.add(isNumber(token) ? +token : sign(token), { sheet: 1, col })), pile = makePile(tape, 0, 0), num = id => at[id].text ?? tape.blocks[id].marks[0], put = (id, v) => { at[id].text = v; };
  const total = (list.length + 1) / 2;                // how many numbers there are
  let done = 0;
  const step = (lines, say, more) => snap(lines, say, { done, size: pile.ids.length, tags: pile.ids.length ? [{ name: 'top', id: pile.top, side: 'up', lane: KEPT }] : [], ...more });
  const paint = i => row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i || k === i - 1 ? NOW : IN; });
  const cell = (v, col) => tape.add(v, { sheet: 0, col, lane: KEPT });
  const near = (...ids) => [...ids, pile.top].filter(id => id !== undefined);

  function finish(value, lines, more) {
    const right = value === want;
    vars.ret = `${value}`;
    step(lines, right ? kind === 'left' ? `Right by luck: from left to right, ${w(KEPT, value)} comes out as well.` : kind === 'end' ? `Right by luck: without the last number, ${w(KEPT, value)} comes out as well.` : `Done. The answer is ${w(KEPT, value)}.`
      : `${w(BAD, value)} is wrong. The answer should be ${want}.`, { bad: !right, ...more });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: value, right };
  }

  step(['root', 'stack', 'operator'], kind === 'stack' || kind === 'end' ? '× and ÷ come before + and -. So numbers wait on a stack, and are only added in the end.' : kind === 'last' ? '× and ÷ come before + and -. They only change the last number, so that one is kept apart.' : 'This version works from left to right, and gives every operator the whole sum.');

  const sum = piled ? undefined : cell(0, kind === 'last' ? 0 : 1), last = kind === 'last' ? cell(0, 2) : undefined;
  const note = () => { vars.stack = piled ? `[${pile.ids.map(num).reverse().join(', ')}]` : kind === 'last' ? `sum = ${num(sum)}, last = ${num(last)}` : `sum = ${num(sum)}`; };
  note();

  for (let k = 0; k < total; k++) {
    const i = k * 2, v = +list[i], operator = k ? list[i - 1] : '+', strong = STRENGTH[operator] === 2, bar = tape.open(strong ? NOW : KEPT, 1), here = [row[i], ...k ? [row[i - 1]] : []], lines = [LINE[operator] === 'minus' && kind === 'last' ? 'plus' : LINE[operator]];
    paint(i);
    at[row[i]].lane = NOW;
    if (k) at[row[i - 1]].lane = NOW;
    if (kind === 'last' && !strong) lines.push('add', 'weak');
    vars.number = `number = ${v}`; vars.operator = `operator = '${operator}'`;
    lines.push(...kind === 'end' ? ['loop'] : ['number', 'digits', 'loop']);
    if (kind === 'end' && k === total - 1) {          // nobody comes to work out the last number
      at[row[i]].lane = BAD;
      done = i + 1;
      step(['digits', 'isDigit', 'loop'], `${w(BAD, v)} is the last number. Behind it comes no operator, so this version ${w(BAD, 'forgets')} it.`, { on: 1, ids: near(...here), bad: true });
      tape.close(bar);
      break;
    }
    done = i + 1;
    const before = k ? `${w(NOW, v)} comes after ${w(NOW, sign(operator))}` : `${w(NOW, v)} comes first`;
    if (piled) {
      pile.ids.forEach(id => { at[id].lane = KEPT; });
      if (strong) {
        const id = pile.top, old = num(id), value = work(old, operator, v);
        put(id, value);
        at[id].lane = NOW;
        note();
        step(lines, `${before}, so the top changes at once: ${old} ${sign(operator)} ${v} = ${w(NOW, value)}.`, { ids: near(...here) });
      } else {
        const value = operator === '-' ? 0 - v : v, id = pile.push(tape.copy(row[i], value));
        at[id].lane = NOW;
        note();
        step(lines, `${before}, so ${w(NOW, value)} goes on the stack.`, { ids: near(...here) });
      }
    } else if (kind === 'last') {
      const old = num(last), was = num(sum), value = strong ? work(old, operator, v) : operator === '-' ? 0 - v : v;
      if (!strong) put(sum, was + old);
      put(last, value);
      at[last].lane = NOW; at[sum].lane = KEPT;
      note();
      step(lines, strong ? `${before}, so last changes: ${old} ${sign(operator)} ${v} = ${w(NOW, value)}.` : k ? `${before}. No × or ÷ can change ${old} any more, so it goes to sum, and last is ${w(NOW, value)}.` : `${before}, so last is ${w(NOW, value)}.`, { ids: [last, sum, ...here] });
    } else {
      const old = num(sum), value = work(old, operator, v), weak = list.slice(0, i - 1).findLastIndex(token => STRENGTH[token] === 1), slip = strong && weak >= 0;
      put(sum, value);
      at[sum].lane = slip ? BAD : NOW;
      note();
      step(lines, k ? slip ? `${before}: ${old} ${sign(operator)} ${v} = ${w(BAD, value)}. But only ${weak === i - 3 ? `${num(row[i - 2])} should` : `the part after ${sign(list[weak])} should`} be ${operator === '*' ? 'multiplied' : 'divided'}${weak === i - 3 && `${old}${value}`.length < 9 ? ', not the whole sum' : ''}.` : `${before}: ${old} ${sign(operator)} ${v} = ${w(NOW, value)}.` : `${before}, so sum is ${w(NOW, value)}.`, { ids: [sum, ...here], bad: slip });
    }
    tape.close(bar);
  }
  delete vars.number; delete vars.operator;
  row.forEach(id => { if (at[id].lane !== BAD) at[id].lane = DONE; });

  if (kind === 'last') {
    const value = num(sum) + num(last), a = num(sum), b = num(last);
    Object.assign(at[last], { ...at[sum], text: value, lane: KEPT });
    at[sum].gone = true;
    vars.stack = `sum = ${a}, last = ${b}`;
    return finish(value, ['ret'], { ids: [last] });
  }
  if (kind === 'left') { at[sum].lane = num(sum) === want ? KEPT : BAD; return finish(num(sum), ['ret'], { ids: [sum] }); }

  // everything on the stack is added
  const bar = tape.open(IN, 1);
  let value = 0, box;
  if (!pile.ids.length) { box = cell(0, 2); vars.sum = 'sum = 0'; step(['sum'], 'The stack is empty, so the sum stays 0.', { ids: [box] }); }
  for (let first = true; pile.ids.length; first = false) {
    const id = pile.pop(), v = num(id), old = value;
    value += v;
    if (first) { box = id; Object.assign(at[id], { col: 2, level: 0, lane: NOW }); } else { Object.assign(at[id], { ...at[box], text: v, gone: true }); put(box, value); }
    pile.ids.forEach(id => { at[id].lane = KEPT; });
    note();
    vars.sum = `sum = ${value}`;
    step(['add'], first ? `Now the stack only has to be added up. ${w(NOW, v)} is on top, so it is the first.` : `${old} + ${v < 0 ? `(${v})` : v} = ${w(NOW, value)}.`, { ids: near(box), depth: first ? 1 : 2 });
  }
  tape.close(bar);
  delete vars.sum;
  at[box].lane = value === want ? KEPT : BAD;
  return finish(value, ['ret'], { ids: [box] });
}
