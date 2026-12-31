/* Basic Calculator, with no drawing in this file. trace(kind, { list }) runs the real algorithm on the tokens of an expression and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stack: {}, signs: {}, flat: {} };

const java = kind => `${kind === 'flat' ? '' : 'import java.util.*;\n\n'}class Solution {
    public int calculate(String s) {§root
${{ stack: `        // For every open bracket: the result before it, and its sign on top
        Deque<Integer> stack = new ArrayDeque<>();§stack
`, signs: `        // How everything in a bracket counts: 1 or -1 for each that is open
        Deque<Integer> signs = new ArrayDeque<>();§stack
        signs.push(1);§first
`, flat: '' }[kind]}        int result = 0, sign = 1;§start
        for (int i = 0; i < s.length(); i++) {§loop
            char c = s.charAt(i);§read
            if (Character.isDigit(c)) {§isDigit
                int number = 0;§number
                while (i < s.length() && Character.isDigit(s.charAt(i))) number = number * 10 + (s.charAt(i++) - '0');§digits
                i--;§stay
                result += sign * number;§add
            }
${{ stack: `            if (c == '+') sign = 1;§plus
            if (c == '-') sign = -1;§minus
            if (c == '(') {§opens
                stack.push(result);§pushResult
                stack.push(sign);§pushSign
                result = 0;§zero
                sign = 1;§one
            }
            if (c == ')') result = result * stack.pop() + stack.pop();§closes`, signs: `            if (c == '+') sign = signs.peek();§plus
            if (c == '-') sign = -signs.peek();§minus
            if (c == '(') signs.push(sign);§opens
            if (c == ')') signs.pop();§closes`, flat: `            if (c == '+') sign = 1;§plus
            if (c == '-') sign = -1;§minus
            // Mistake: a minus before a bracket is for everything in it
            if (c == '(' || c == ')') continue;§opens` }[kind]}
        }
        return result;§ret
    }
}`;
const listing = kind => javaLines(java(kind));

/* ---- what each version costs ---- */
const COSTS = {
  stack: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: 'n', why: 'Every open bracket puts two numbers on the stack. With brackets inside of brackets, that grows with the length of the text.' }
  },
  signs: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: 'n', why: 'Every open bracket puts one sign on the stack. With brackets inside of brackets, that grows with the length of the text.' }
  },
  flat: {
    time: { worst: 'n', why: 'Each of the n characters is read once.' },
    space: { worst: '1', why: 'Only result and sign. Nothing is kept for the brackets, and that is the mistake.' }
  },
  note: 'It is only the brackets that need the stack. Stack of signs keeps one number for each open one, and Stack of results two.'
};

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, signs = kind === 'signs', flat = kind === 'flat', want = valueOf(list);
  const board = { sheets: [{ cols: 5, print: [...flat ? [] : [[0, signs ? 'signs' : 'stack']], [2, 'result'], [4, 'sign']] }, { name: 's', cols: Math.max(n, 4) }] }, all = tape.open(IN, 0);
  const row = list.map((token, col) => tape.add(isNumber(token) ? +token : token, { sheet: 1, col })), pile = makePile(tape, 0, 0), num = id => at[id].text ?? tape.blocks[id].marks[0], put = (id, v) => { at[id].text = v; };
  const mark = s => s > 0 ? '+' : '-', happens = s => s > 0 ? 'added' : 'taken away', cell = (v, col) => tape.add(v, { sheet: 0, col, lane: KEPT });
  // how each number has to count, with all the brackets around it: what the mistake gets wrong
  const around = [1];
  let own = 1;
  const counts = list.map(token => { if (token === '+') own = around.at(-1); else if (token === '-') own = -around.at(-1); else if (token === '(') { around.push(own); } else if (token === ')') around.pop(); return own; });
  let done = 0, depth = 0;
  const step = (lines, say, more) => snap(lines, say, { done, open: depth, tags: pile.ids.length ? [{ name: 'top', id: pile.top, side: 'up', lane: IN }] : [], ...more });
  const paint = i => { row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; }); [...pile.ids, result, sign].forEach(id => { at[id].lane = KEPT; }); };
  const near = (...ids) => [...ids, result, sign, pile.top].filter(id => id !== undefined);

  step(['root', ...flat ? [] : ['stack']], flat ? 'This version leaves out the brackets, and only looks at the sign right before each number.' : signs ? 'In the end, numbers are only added or taken away. The stack has a sign for every open bracket.' : 'A bracket is worked out on its own. What came before it waits on a stack until then.');
  let result = cell(0, 2), sign = cell('+', 4), s = 1;
  if (signs) pile.push(cell('+', 0));
  const note = () => { vars.start = `result = ${num(result)}, sign = ${s}`; if (!flat) vars.stack = `[${pile.ids.map(id => num(id) === '+' ? 1 : num(id) === '-' ? -1 : num(id)).reverse().join(', ')}]`; };
  note();

  for (let i = 0; i < n; i++) {
    const token = list[i], bar = tape.open(token === '(' ? NOW : token === ')' ? KEPT : IN, 1);
    paint(i);
    done = i + 1;
    vars.read = `c = '${token[0]}'`;
    if (isNumber(token)) {
      const v = +token, old = num(result), right = !flat || s === counts[i];
      put(result, old + s * v);
      at[result].lane = right ? NOW : BAD;
      if (!right) { at[row[i]].lane = BAD; at[sign].lane = BAD; }
      vars.number = `number = ${v}`;
      note();
      step(['add', 'number', 'digits', 'isDigit', 'read'], right ? `${w(NOW, v)} is ${happens(s)}: ${old} ${mark(s)} ${v} = ${w(NOW, num(result))}.` : `${old} ${mark(s)} ${v} = ${w(BAD, num(result))}. But with the brackets, ${w(BAD, v)} should be ${happens(counts[i])}.`, { ids: near(row[i]), bad: !right });
      delete vars.number;
    } else if (token === '+' || token === '-') {
      const own = token === '+' ? 1 : -1, outer = signs ? num(pile.top) === '+' ? 1 : -1 : 1;
      s = own * outer;
      put(sign, mark(s));
      at[sign].lane = NOW;
      note();
      step([own > 0 ? 'plus' : 'minus', 'read'], outer < 0 ? `With ${w(KEPT, '-')} on top of the stack, ${w(NOW, token)} turns into ${w(NOW, mark(s))}. So what comes next is ${happens(s)}.` : `${w(NOW, token)} says that what comes next is ${happens(s)}.`, { ids: near(row[i]) });
    } else if (token === '(') {
      depth++;
      if (flat) step(['opens', 'read'], `${w(NOW, '(')} opens a bracket, but this version does not care.`, { ids: near(row[i]) });
      else if (signs) {
        const id = pile.push(tape.copy(sign));
        at[id].lane = NOW;
        note();
        step(['opens', 'read'], `The sign before ${w(NOW, '(')} is ${w(NOW, mark(s))}. It goes on the stack, because it is for everything in the bracket.`, { ids: near(row[i]) });
      } else {
        const old = num(result);
        pile.push(result); pile.push(sign);
        const was = mark(s);
        result = cell(0, 2); sign = cell('+', 4); s = 1;
        at[pile.ids.at(-2)].lane = at[pile.top].lane = NOW;
        note();
        step(['pushResult', 'pushSign', 'zero', 'one', 'opens', 'read'], `${w(NOW, old)} and the sign ${w(NOW, was)} have to wait. In the bracket, result starts from 0 again.`, { ids: near(row[i], pile.ids.at(-2)) });
      }
    } else {
      depth--;
      if (flat) step(['opens', 'read'], `${w(NOW, ')')} closes a bracket, but this version does not care.`, { ids: near(row[i]) });
      else if (signs) {
        const id = pile.pop();
        at[id].gone = true;
        note();
        step(['closes', 'read'], `${w(NOW, ')')} closes the bracket, so its sign leaves the stack. Now ${w(KEPT, num(pile.top))} is on top again.`, { ids: near(id, row[i]) });
      } else {
        const inside = num(result), sid = pile.pop(), before = pile.pop(), old = num(before), minus = num(sid) === '-', value = old + (minus ? -inside : inside);
        // what waited comes back, and takes in what the bracket came to
        [sid, result].forEach(id => { at[id].gone = true; });
        Object.assign(at[before], { sheet: 0, col: 2, level: 0 });
        put(before, value);
        result = before;
        at[result].lane = NOW;
        note();
        step(['closes', 'read'], `The bracket came to ${inside}. ${old} and ${minus ? '-' : '+'} were waiting: ${old} ${minus ? '-' : '+'} ${inside < 0 ? `(${inside})` : inside} = ${w(NOW, value)}.`, { ids: near(row[i], sid) });
      }
    }
    tape.close(bar);
  }

  delete vars.read;
  paint(n);
  const value = num(result), right = value === want;
  if (!right) at[result].lane = BAD;
  vars.ret = `${value}`;
  step(['ret'], right ? flat ? `Right by luck: without the brackets, ${w(KEPT, value)} comes out as well.` : `Done. The answer is ${w(KEPT, value)}.` : `${w(BAD, value)} is wrong. With the brackets, the answer is ${want}.`, { bad: !right });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: value, right };
}
