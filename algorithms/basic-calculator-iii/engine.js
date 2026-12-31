/* Basic Calculator III, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tokens of an expression and
   records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { two: {}, calls: {}, tie: {} };

const twoJava = tie => `import java.util.*;

class Solution {
    private final Deque<Integer> numbers = new ArrayDeque<>();§numbers
    private final Deque<Character> operators = new ArrayDeque<>();§operators

    public int calculate(String s) {§root
        for (int i = 0; i < s.length(); i++) {§loop
            char c = s.charAt(i);§read
            if (Character.isDigit(c)) {§isDigit
                int number = 0;§number
                while (i < s.length() && Character.isDigit(s.charAt(i))) number = number * 10 + (s.charAt(i++) - '0');§digits
                i--;§stay
                numbers.push(number);§push
            } else if (c == '(') {§opens
                operators.push(c);§open
            } else if (c == ')') {§closes
                while (operators.peek() != '(') work();§inside
                operators.pop();§close
            } else {
${tie ? `                // Mistake: of two equally strong ones, the first has to go first
                while (!operators.isEmpty() && strength(operators.peek()) > strength(c)) work();§first` : `                // What waits and is at least as strong goes first
                while (!operators.isEmpty() && strength(operators.peek()) >= strength(c)) work();§first`}
                operators.push(c);§wait
            }
        }
        while (!operators.isEmpty()) work();§rest
        return numbers.pop();§ret
    }

    private int strength(char operator) {§strength
        return operator == '(' ? 0 : operator == '+' || operator == '-' ? 1 : 2;§strengths
    }

    private void work() {§work
        int b = numbers.pop(), a = numbers.pop();§pop
        char operator = operators.pop();§popOperator
        if (operator == '+') numbers.push(a + b);§plus
        if (operator == '-') numbers.push(a - b);§minus
        if (operator == '*') numbers.push(a * b);§times
        if (operator == '/') numbers.push(a / b);§over
    }
}`;
const callsJava = `class Solution {
    private int i = 0;§i

    // Every bracket is a call of its own, which waits until the one inside is done
    public int calculate(String s) {§root
        int sum = 0, last = 0;§start
        char operator = '+';§operator
        while (i < s.length() && s.charAt(i) != ')') {§loop
            char c = s.charAt(i++);§read
            int number = 0;§number
            if (c == '(') {§opens
                number = calculate(s);§call
            } else if (Character.isDigit(c)) {§isDigit
                number = c - '0';§digit
                while (i < s.length() && Character.isDigit(s.charAt(i))) number = number * 10 + (s.charAt(i++) - '0');§digits
            } else {
                operator = c;§set
                continue;§next
            }

            if (operator == '+' || operator == '-') {§weak
                sum += last;§add
                last = operator == '+' ? number : -number;§plus
            }
            if (operator == '*') last *= number;§times
            if (operator == '/') last /= number;§over
        }
        i++;§close
        return sum + last;§ret
    }
}`;
const listing = kind => javaLines(kind === 'calls' ? callsJava : twoJava(kind === 'tie'));

/* ---- what each version costs ---- */
const COSTS = {
  two: {
    time: { worst: 'n', why: 'Each of the n characters is read once. Every number and operator goes onto its stack once and comes off once.' },
    space: { worst: 'n', why: 'With brackets inside of brackets, almost everything can have to wait on the two stacks.' }
  },
  calls: {
    time: { worst: 'n', why: 'Each of the n characters is read once, in one call or another.' },
    space: { worst: 'n', why: 'There is an open call for every open bracket. With brackets inside of brackets, that grows with the length of the text.' }
  },
  tie: {
    time: { worst: 'n', why: 'The same as Two stacks. Only one sign is different.' },
    space: { worst: 'n', why: 'The same as Two stacks, and numbers wait longer, because equally strong operators do not go first.' }
  },
  note: 'Both solutions grow in the same way. A bracket that waits on the stack in one of them is an open call in the other.'
};
const LINE = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'over' };

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, nested = kind === 'calls', tie = kind === 'tie', want = valueOf(list);
  const board = { sheets: [{ cols: 3.3, print: nested ? [[0, 'sum'], [1, 'last'], [2.2, 'operator', undefined, 1.6]] : [[.1, 'numbers', undefined, 1.8], [2.1, 'operators', undefined, 1.8]] }, { name: 's', cols: Math.max(n, 4) }] }, all = tape.open(IN, 0);
  const row = list.map((token, col) => tape.add(isNumber(token) ? +token : sign(token), { sheet: 1, col })), num = id => at[id].text ?? tape.blocks[id].marks[0], put = (id, v) => { at[id].text = v; };
  const [numbers, middle, operators] = (nested ? [0, 1, 2.2] : [.1, 1, 2.1]).map(col => makePile(tape, 0, col)), token = id => ({ '×': '*', '÷': '/' })[num(id)] || num(id), brace = v => v < 0 ? `(${v})` : v;
  let done = 0, open = 0, broken = false, bar = null;
  const begin = lane => { bar = tape.open(lane, 1); }, end = () => { tape.close(bar); bar = null; };
  const step = (lines, say, more) => snap(lines, say, { done, open, size: numbers.ids.length, tags: [], ...more });
  const paint = i => { row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; }); [numbers, middle, operators].forEach(({ ids }) => ids.forEach(id => { at[id].lane = KEPT; })); };
  const near = (...ids) => [...ids, numbers.top, middle.top, operators.top].filter(id => id !== undefined), hide = id => { at[id].gone = true; };

  function finish(value, lines) {
    const right = value === want;
    vars.ret = `${value}`;
    step(lines, broken ? `Java stops with ${w(BAD, 'an error')}, because nothing can be divided by 0. The answer should be ${want}.` : right ? tie ? `Right by luck: ${w(KEPT, value)} comes out as well.` : `Done. The answer is ${w(KEPT, value)}.` : `${w(BAD, value)} is wrong. The answer should be ${want}.`, { bad: !right, depth: bar && tape.now > bar.start ? 2 : 1 });
    if (bar) end();
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: value, right, broken };
  }

  if (nested) {
    const starts = [], cell = (v, pile) => pile.push(tape.add(v, { sheet: 0, level: pile.ids.length, lane: KEPT }));
    let first = true;                                 // whether the call that runs has had no number yet
    const enter = () => { cell(0, numbers); cell(0, middle); cell('+', operators); first = true; };
    const note = () => { vars.start = `sum = ${num(numbers.top)}, last = ${num(middle.top)}`; vars.operator = `operator = '${token(operators.top)}'`; };
    // a number, or what a bracket came to, goes in by way of the operator before it
    const take = v => {
      const operator = token(operators.top), old = num(middle.top), sum = num(numbers.top), strong = STRENGTH[operator] === 2, value = strong ? work(old, operator, v) : operator === '-' ? 0 - v : v;
      if (!strong) put(numbers.top, sum + old);
      put(middle.top, value);
      at[middle.top].lane = NOW;
      note();
      const where = first ? 'first' : `after ${sign(operator)}`;
      first = false;
      return { operator, old, strong, value, where };
    };
    const tell = ({ operator, old, strong, value }, v) => strong ? `${old} ${sign(operator)} ${brace(v)} = ${w(NOW, value)}` : old ? `${old} goes to sum, last is ${w(NOW, value)}` : `last is ${w(NOW, value)}`;
    step(['root', 'i'], 'Every bracket is a call of its own. The calls around it wait, one on top of the other.');
    enter();
    note();
    for (let i = 0; i < n; i++) {
      const c = list[i];
      begin(c === '(' ? NOW : c === ')' ? KEPT : IN);
      paint(i);
      done = i + 1;
      vars.read = `c = '${c[0]}'`;
      if (isNumber(c)) {
        const v = +c, got = take(v);
        step([got.operator === '-' ? 'plus' : LINE[got.operator], ...got.strong ? [] : ['add', 'weak'], 'isDigit', 'digit', 'digits', 'read'], `${w(NOW, v)} comes ${got.where}: ${tell(got, v)}.`, { ids: near(row[i]) });
      } else if (c === '(') {
        open++;
        starts.push(first);
        const waits = [num(numbers.top), num(middle.top), num(operators.top)];
        enter();
        [numbers, middle, operators].forEach(({ top }) => { at[top].lane = NOW; });
        note();
        step(['call', 'opens', 'start', 'operator', 'read'], `${w(NOW, '(')} starts a new call. The one below waits, with ${waits[0]}, ${waits[1]} and ${waits[2]}.`, { ids: near(row[i]) });
      } else if (c === ')') {
        open--;
        const sum = num(numbers.top), last = num(middle.top), v = sum + last;
        [numbers, middle, operators].forEach(pile => hide(pile.pop()));
        first = starts.pop();
        note();
        const got = take(v);
        step(['ret', 'close', 'call', got.operator === '-' ? 'plus' : LINE[got.operator]], `It returns ${sum} + ${brace(last)} = ${v}. Below, it comes ${got.where}: ${tell(got, v)}.`, { ids: near(row[i]) });
      } else {
        put(operators.top, sign(c));
        at[operators.top].lane = NOW;
        note();
        step(['set', 'next', 'read'], `${w(NOW, sign(c))} is for the next number, or the next bracket.`, { ids: near(row[i]) });
      }
      end();
    }
    delete vars.read;
    paint(n);
    const value = num(numbers.top) + num(middle.top);
    Object.assign(at[middle.top], { ...at[numbers.top], text: num(middle.top), gone: true });       // last goes to sum, and that is the answer
    put(numbers.top, value);
    return finish(value, ['ret']);
  }

  const note = () => { vars.numbers = `[${numbers.ids.map(num).reverse().join(', ')}]`; vars.operators = `[${operators.ids.map(token).reverse().join(', ')}]`; };
  // works out the operator on top with the two numbers on top
  function apply(line, why, first) {
    const op = operators.pop(), operator = token(op), right = numbers.pop(), left = numbers.pop(), a = num(left), b = num(right), value = work(a, operator, b);
    broken = Number.isNaN(value);
    if (broken) { numbers.push(left); numbers.push(right); operators.push(op); [left, right, op].forEach(id => { at[id].lane = BAD; }); return; }
    put(left, value);
    numbers.push(left);
    Object.assign(at[right], { ...at[left], text: b, gone: true }); Object.assign(at[op], { ...at[left], text: num(op), gone: true });
    at[left].lane = NOW;
    note();
    step([line, LINE[operator], 'work', 'pop', 'popOperator'], `${why(operator)} ${a} ${sign(operator)} ${brace(b)} = ${w(NOW, value)}.`, { ids: near(right, op), depth: first ? 1 : 2 });
  }

  step(['root', 'numbers', 'operators'], tie ? 'Numbers and operators each have a stack. Here, only stronger operators go before a new one.' : 'Numbers and operators each have a stack. An operator waits while a stronger one can come.');
  note();
  for (let i = 0; i < n; i++) {
    const c = list[i];
    begin(c === '(' ? NOW : c === ')' ? KEPT : IN);
    paint(i);
    vars.read = `c = '${c[0]}'`;
    if (isNumber(c)) {
      const id = numbers.push(tape.copy(row[i]));
      at[id].lane = NOW;
      done = i + 1;
      note();
      step(['push', 'isDigit', 'number', 'digits', 'read'], `${w(NOW, c)} goes on the stack of numbers.`, { ids: near(row[i]) });
    } else if (c === '(') {
      open++;
      const id = operators.push(tape.copy(row[i]));
      at[id].lane = NOW;
      done = i + 1;
      note();
      step(['open', 'opens', 'read'], `${w(NOW, '(')} goes on the stack of operators. Nothing below it can be worked out before ).`, { ids: near(row[i]) });
    } else if (c === ')') {
      let first = true;
      while (!broken && token(operators.top) !== '(') { apply('inside', () => first ? `${w(NOW, ')')} ends the bracket, so all in it is worked out:` : 'And the next one:', first); first = false; if (!broken) paint(i); }
      if (broken) return finish('error', ['over', 'work']);
      open--;
      hide(operators.pop());
      done = i + 1;
      note();
      step(['close', 'closes', 'read'], `Nothing is left in the bracket, so ${w(KEPT, '(')} leaves the stack. It came to ${w(NOW, num(numbers.top))}.`, { ids: near(row[i]), depth: first ? 1 : 2 });
    } else {
      let first = true;
      const goes = () => operators.ids.length && (tie ? (STRENGTH[token(operators.top)] || 0) > STRENGTH[c] : (STRENGTH[token(operators.top)] || 0) >= STRENGTH[c]);
      while (!broken && goes()) { apply('first', operator => `${sign(operator)} is ${STRENGTH[operator] === STRENGTH[c] ? 'as strong as' : 'stronger than'} ${w(NOW, sign(c))} and came first:`, first); first = false; if (!broken) paint(i); }
      if (broken) return finish('error', ['over', 'work']);
      const under = operators.ids.length ? token(operators.top) : undefined, slip = tie && STRENGTH[under] === STRENGTH[c];
      const id = operators.push(tape.copy(row[i]));
      at[id].lane = slip ? BAD : NOW;
      if (slip) at[operators.ids.at(-2)].lane = BAD;
      done = i + 1;
      note();
      step(['wait', ...slip ? ['first'] : [], 'read'], slip ? `${w(BAD, sign(c))} goes on top of ${w(BAD, sign(under))}. But that is just as strong and came first, so it should go first.`
        : under === undefined ? `${w(NOW, sign(c))} has to wait, as its second number is still to come.` : under === '(' ? `${w(NOW, sign(c))} goes on top of (, and has to wait there for its second number.` : `${w(NOW, sign(c))} is stronger than ${sign(under)}, so it goes on top and will be first.`, { ids: near(row[i]), depth: first ? 1 : 2, bad: slip });
    }
    end();
  }
  delete vars.read;
  paint(n);
  if (operators.ids.length) {
    begin(KEPT);
    let first = true;
    while (!broken && operators.ids.length) { apply('rest', () => first ? 'Nothing more comes, so what waits is worked out:' : 'And the next one:', first); first = false; if (!broken) paint(n); }
    if (broken) return finish('error', ['over', 'work']);
    end();
  }
  if (num(numbers.top) !== want) at[numbers.top].lane = BAD;
  return finish(num(numbers.top), ['ret']);
}
