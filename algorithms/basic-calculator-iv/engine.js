/* Basic Calculator IV, with no drawing in this file. trace(kind, { list, given }) runs the real algorithm on the tokens of an expression,
   given being the letters with a value, [['e', 1]], and records every step on a tape from ../shared/board.js. listing(kind) is the Java
   shown beside it. A part of the expression is a sum of terms, { 'a*b': 2, '': 5 } for 2ab + 5. */
const KINDS = { two: {}, calls: {}, mixed: {} };

const HEAD = `import java.util.*;

class Solution {
    // A part is a sum of terms: the letters of each, such as a*a*b, and how many there are of it
`;
const tail = mixed => `
    private Map<String, Integer> work(Map<String, Integer> a, String operator, Map<String, Integer> b) {§work
        Map<String, Integer> result = new HashMap<>();§fresh
        if (operator.equals("*")) {§isTimes
            // Every term of one with every term of the other
            for (String x : a.keySet()) for (String y : b.keySet()) result.merge(join(x, y), a.get(x) * b.get(y), Integer::sum);§times
        } else {
            result.putAll(a);§copy
            for (String y : b.keySet()) result.merge(y, operator.equals("+") ? b.get(y) : -b.get(y), Integer::sum);§plus
        }
        return result;§workRet
    }

    private String join(String x, String y) {§join
        if (x.isEmpty() || y.isEmpty()) return x + y;§alone
${mixed ? `        // Mistake: a*b and b*a are the same, so the letters need one order
        return x + "*" + y;§order` : `        String[] letters = (x + "*" + y).split("\\\\*");§letters
        Arrays.sort(letters);§order
        return String.join("*", letters);§joined`}
    }

    // The most letters first, then by the alphabet
    private List<String> list(Map<String, Integer> sum) {§list
        List<String> terms = new ArrayList<>(sum.keySet());§terms
        terms.removeIf(term -> sum.get(term) == 0);§zeros
        terms.sort(Comparator.comparingInt((String term) -> term.isEmpty() ? 0 : -term.split("\\\\*").length).thenComparing(term -> term));§sort
        terms.replaceAll(term -> sum.get(term) + (term.isEmpty() ? "" : "*" + term));§write
        return terms;§ret
    }
}`;
const twoJava = mixed => `${HEAD}    private final Deque<Map<String, Integer>> parts = new ArrayDeque<>();§parts
    private final Deque<String> operators = new ArrayDeque<>();§operators

    public List<String> basicCalculatorIV(String expression, String[] evalvars, int[] evalints) {§root
        Map<String, Integer> known = new HashMap<>();§known
        for (int i = 0; i < evalvars.length; i++) known.put(evalvars[i], evalints[i]);§fill
        for (String token : expression.replace("(", "( ").replace(")", " )").split(" ")) {§loop
            if (token.equals("(")) {§opens
                operators.push(token);§open
            } else if (token.equals(")")) {§closes
                while (!operators.peek().equals("(")) apply();§inside
                operators.pop();§close
            } else if ("+-*".contains(token)) {§isOperator
                while (!operators.isEmpty() && strength(operators.peek()) >= strength(token)) apply();§first
                operators.push(token);§wait
            } else if (known.containsKey(token)) {§isKnown
                parts.push(Map.of("", known.get(token)));§value
            } else if (Character.isDigit(token.charAt(0))) {§isDigit
                parts.push(Map.of("", Integer.parseInt(token)));§number
            } else {
                parts.push(Map.of(token, 1));§letter
            }
        }
        while (!operators.isEmpty()) apply();§rest
        return list(parts.pop());§end
    }

    private int strength(String operator) {§strength
        return operator.equals("(") ? 0 : operator.equals("*") ? 2 : 1;§strengths
    }

    private void apply() {§apply
        Map<String, Integer> b = parts.pop(), a = parts.pop();§pop
        parts.push(work(a, operators.pop(), b));§push
    }
${tail(mixed)}`;
const callsJava = `${HEAD}    private final Map<String, Integer> known = new HashMap<>();§known
    private String[] tokens;§tokens
    private int i = 0;§i

    public List<String> basicCalculatorIV(String expression, String[] evalvars, int[] evalints) {§root
        for (int k = 0; k < evalvars.length; k++) known.put(evalvars[k], evalints[k]);§fill
        tokens = expression.replace("(", "( ").replace(")", " )").split(" ");§split
        return list(sum());§end
    }

    private Map<String, Integer> sum() {§sum
        Map<String, Integer> a = product();§sumFirst
        while (i < tokens.length && "+-".contains(tokens[i])) a = work(a, tokens[i++], product());§sumNext
        return a;§sumRet
    }

    private Map<String, Integer> product() {§product
        Map<String, Integer> a = part();§productFirst
        while (i < tokens.length && tokens[i].equals("*")) a = work(a, tokens[i++], part());§productNext
        return a;§productRet
    }

    private Map<String, Integer> part() {§part
        String token = tokens[i++];§token
        if (token.equals("(")) {§opens
            Map<String, Integer> inside = sum();§inside
            i++;§close
            return inside;§insideRet
        }
        if (known.containsKey(token)) return Map.of("", known.get(token));§value
        if (Character.isDigit(token.charAt(0))) return Map.of("", Integer.parseInt(token));§number
        return Map.of(token, 1);§letter
    }
${tail(false)}`;
const listing = kind => javaLines(kind === 'calls' ? callsJava : twoJava(kind === 'mixed'));

/* ---- what each version costs ---- */
const LONG_ANSWER = { worst: '2ⁿ · n', why: 'The answer alone has 2ⁿ terms, each with n letters.' };
const COSTS = {
  two: { time: { worst: '2ⁿ · n²', why: 'If n brackets such as (a + b) are multiplied, the answer has 2ⁿ terms with n letters each. To sort them, each is compared about n times, and a comparison can read all n letters.' }, space: LONG_ANSWER },
  calls: { time: { worst: '2ⁿ · n²', why: 'The same terms as in Two stacks. If n brackets such as (a + b) are multiplied, there are 2ⁿ of them, and they have to be made and sorted.' }, space: LONG_ANSWER },
  mixed: { time: { worst: '2ⁿ · n²', why: 'The same as Two stacks. But if letters come more than once, there can be many more terms, because ab and ba are not added up.' }, space: LONG_ANSWER },
  note: 'No solution can be faster than writing down the answer, and that can have 2ⁿ terms. If the same letters come again and again, there are far fewer.'
};

const degree = term => term ? term.split('*').length : 0, byRank = (a, b) => degree(b) - degree(a) || (a < b ? -1 : 1);
// the terms of a part in the order they are written, without those that have cancelled out
const termsOf = part => Object.keys(part).filter(term => part[term]).sort(byRank);
const combine = (a, operator, b, sorted) => {
  const result = {}, add = (term, n) => { result[term] = (result[term] || 0) + n; };
  if (operator === '*') for (const x in a) for (const y in b) add(!x || !y ? x + y : sorted ? `${x}*${y}`.split('*').sort().join('*') : `${x}*${y}`, a[x] * b[y]);
  else { for (const x in a) add(x, a[x]); for (const y in b) add(y, operator === '+' ? b[y] : -b[y]); }
  return result;
};
// how a term stands on its block, 2ab, and a part in a sentence, 2ab - 5
const brief = (term, n) => { const letters = term.replaceAll('*', ''); return !letters ? `${n}` : `${n === 1 ? '' : n === -1 ? '-' : n}${letters}`; };
const written = part => termsOf(part).map((term, i) => { const text = brief(term, part[term]); return !i ? text : text[0] === '-' ? `- ${text.slice(1)}` : `+ ${text}`; }).join(' ') || '0';
// the whole expression as one part. seen gets every part on the way
function simplify(tokens, given, sorted = true, seen = () => {}) {
  let i = 0;
  const join = (a, operator, b) => { const result = combine(a, operator, b, sorted); seen(result); return result; };
  const part = () => { const token = tokens[i++]; if (token === '(') { const inside = sum(); i++; return inside; } return isNumber(token) ? { '': +token } : token in given ? { '': given[token] } : { [token]: 1 }; };
  const product = () => { let a = part(); while (tokens[i] === '*') { i++; a = join(a, '*', part()); } return a; };
  const sum = () => { let a = product(); while (tokens[i] === '+' || tokens[i] === '-') a = join(a, tokens[i++], product()); return a; };
  return sum();
}
const answerOf = part => termsOf(part).map(term => `${part[term]}${term && `*${term}`}`);

function trace(kind, { list, given }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, nested = kind === 'calls', mixed = kind === 'mixed', known = Object.fromEntries(given), want = answerOf(simplify(list, known));
  // how much room the parts need, from a run without blocks
  const { rows, cols } = room(), board = { sheets: [{ cols: cols + 2, rows, print: [[.3, nested ? 'waiting' : 'operators', undefined, 1.8], [2 + (cols - 1) / 2, 'parts']] }, { name: 'expression', cols: Math.max(n, 4) }] }, all = tape.open(IN, 0);
  const row = list.map((token, col) => tape.add(isNumber(token) ? +token : sign(token), { sheet: 1, col })), operators = makePile(tape, 0, .3, rows - 1), parts = [];             // parts: { part, blocks: { term: id } }
  const token = id => ({ '×': '*' })[tape.blocks[id].marks[0]] || tape.blocks[id].marks[0], hide = id => { at[id].gone = true; };
  let done = 0, open = 0, split = false;              // split: the mistake has kept two terms apart that are the same
  const step = (lines, say, more) => snap(lines, say, { done, open, size: parts.length, ...more });
  const near = (...ids) => [...ids, operators.top, ...parts.slice(-2).flatMap(({ blocks }) => Object.values(blocks))].filter(id => id !== undefined);
  const paint = i => { row.forEach((id, k) => { at[id].lane = k < i ? DONE : k === i ? NOW : IN; }); operators.ids.forEach(id => { at[id].lane = KEPT; }); parts.forEach(({ blocks }) => Object.values(blocks).forEach(id => { at[id].lane = KEPT; })); };
  const note = () => { if (nested) vars.i = `i = ${done}`; else { vars.parts = `[${parts.map(({ part }) => written(part)).reverse().join(', ')}]`; vars.operators = `[${operators.ids.map(token).reverse().join(', ')}]`; } };
  // two terms that have the same letters
  const twins = part => { const seen = {}; for (const term of termsOf(part)) { const key = term.split('*').sort().join('*'); if (seen[key]) return [seen[key], term]; seen[key] = term; } return null; };

  function room() {
    const sizes = [], waiting = [];
    let rows = 1, cols = 1;
    const measure = () => { rows = Math.max(rows, sizes.length); cols = Math.max(cols, ...sizes.map(part => termsOf(part).length)); }, apply = () => { const b = sizes.pop(), a = sizes.pop(); sizes.push(combine(a, waiting.pop(), b, !mixed)); measure(); };
    for (const token of list) {
      if (token === '(') waiting.push(token);
      else if (token === ')') { while (waiting.at(-1) !== '(') apply(); waiting.pop(); } else if (STRENGTH[token]) { while ((STRENGTH[waiting.at(-1)] || 0) >= STRENGTH[token]) apply(); waiting.push(token); } else { sizes.push(isNumber(token) ? { '': +token } : token in known ? { '': known[token] } : { [token]: 1 }); measure(); }
    }
    while (waiting.length) apply();
    return { rows, cols };
  }
  // puts a part on its row, with the blocks it can use again
  function place(part, level, spare = {}) {
    const blocks = {}, left = Object.entries(spare), terms = termsOf(part), shown = terms.length ? terms : [''];
    for (const term of shown) if (spare[term] !== undefined) { blocks[term] = spare[term]; left.splice(left.findIndex(([key]) => key === term), 1); }
    shown.forEach((term, k) => {
      const text = brief(term, part[term] || 0), home = { sheet: 0, col: 2 + k, row: level, level: 0, gone: false };
      if (blocks[term] === undefined) blocks[term] = left.length ? left.shift()[1] : tape.add(text, { ...home });
      Object.assign(at[blocks[term]], home, { text });
    });
    left.forEach(([, id]) => { Object.assign(at[id], { sheet: 0, col: 2, row: level, gone: true }); });
    parts.push({ part, blocks });
    return Object.values(blocks);
  }
  // works out the operator on top with the two parts on top
  function apply(lines, why, first) {
    const op = operators.pop(), operator = token(op), b = parts.pop(), a = parts.pop(), part = combine(a.part, operator, b.part, !mixed), both = { ...b.blocks };
    // the blocks of the first part stay, and those of the second come over
    Object.entries(a.blocks).forEach(([term, id]) => { if (both[term] !== undefined) both[`${term}|`] = both[term]; both[term] = id; });
    const ids = place(part, parts.length, both), pair = mixed && !twins(a.part) && !twins(b.part) && twins(part), text = [a.part, b.part].map((p, i) => termsOf(p).length > 1 && (operator === '*' || i && operator === '-') || i && written(p)[0] === '-' ? `(${written(p)})` : written(p)).join(` ${sign(operator)} `), result = written(part);
    hide(op);
    ids.forEach(id => { at[id].lane = NOW; });
    if (pair) { split = true; pair.forEach(term => { at[parts.at(-1).blocks[term]].lane = BAD; }); }
    note();
    const [x, y] = pair || [], whole = `${text} = ${w(NOW, result)}`, long = `${why} ${whole}.`.replace(/<[^>]+>/g, '').length > 92, terms = termsOf(part).length;
    step([...lines, operator === '*' ? 'times' : 'plus', ...operator === '*' && pair ? ['order'] : [], 'work'], pair ? `${w(BAD, x.replaceAll('*', ''))} and ${w(BAD, y.replaceAll('*', ''))} are the same, but this version keeps them apart: ${long || result.length > 24 ? `${terms} terms` : result}.`
      : text === result ? `${why} ${w(NOW, text)} stays as it is${`${why}${text}`.replace(/<[^>]+>/g, '').length < 46 ? ', as no two terms are the same' : ''}.`
      : long ? whole.replace(/<[^>]+>/g, '').length > 90 ? `${why} ${sign(operator)} makes ${w(NOW, count(terms, 'term'))} of ${termsOf(a.part).length} and ${termsOf(b.part).length}.` : `${whole}.` : `${why} ${whole}.`, { ids: near(op), depth: first ? 1 : 2, bad: !!pair });
  }

  step(['root', 'known', ...nested ? [] : ['parts', 'operators']], nested ? 'A sum asks for products, and a product for parts. Whoever asks has to wait for the answer.' : 'Like a calculator with two stacks, but each part is a sum of terms and not just a number.');
  if (given.length) vars.known = `{${given.map(([name, v]) => `${name}=${v}`).join(', ')}}`;
  note();

  for (let i = 0; i < n; i++) {
    const c = list[i], bar = tape.open(c === '(' ? NOW : c === ')' ? KEPT : IN, 1);
    // nobody waits longer than needed: with calls a product is worked out at once, and a sum when no × comes next
    const ready = () => operators.ids.length && (token(operators.top) === '*' || STRENGTH[token(operators.top)] === 1 && list[i + 1] !== '*');
    paint(i);
    if (!nested) vars.loop = `token = "${c}"`;
    if (c === '(') {
      open++;
      const id = operators.push(tape.copy(row[i]));
      at[id].lane = NOW;
      done = i + 1;
      note();
      step(nested ? ['inside', 'opens', 'token'] : ['open', 'opens', 'loop'], nested ? `${w(NOW, '(')} starts a new sum. What came before it waits.` : `${w(NOW, '(')} goes on the stack of operators, and waits for ).`, { ids: near(row[i]) });
    } else if (c === ')') {
      let first = true;
      while (token(operators.top) !== '(') { apply(['inside', ...nested ? [] : ['apply', 'closes']], first ? `${w(NOW, ')')} ends the bracket:` : 'Next:', first); first = false; paint(i); }
      open--;
      hide(operators.pop());
      done = i + 1;
      note();
      step(nested ? ['insideRet', 'close'] : ['close', 'closes', 'loop'], `The bracket is done. It came to ${w(NOW, written(parts.at(-1).part).length < 50 ? written(parts.at(-1).part) : count(termsOf(parts.at(-1).part).length, 'term'))}.`, { ids: near(row[i]), depth: first ? 1 : 2 });
      if (nested) while (ready()) { const product = token(operators.top) === '*'; apply([product ? 'productNext' : 'sumNext'], 'Now what waited:', false); paint(i); }
    } else if (STRENGTH[c]) {
      let first = true;
      if (!nested) while (operators.ids.length && (STRENGTH[token(operators.top)] || 0) >= STRENGTH[c]) { const operator = token(operators.top); apply(['first', 'apply'], `${sign(operator)} is ${STRENGTH[operator] === STRENGTH[c] ? 'as strong as' : 'stronger than'} ${w(NOW, sign(c))} and came first:`, first); first = false; paint(i); }
      const id = operators.push(tape.copy(row[i]));
      at[id].lane = NOW;
      done = i + 1;
      note();
      step(nested ? [c === '*' ? 'productNext' : 'sumNext', c === '*' ? 'product' : 'sum'] : ['wait', 'isOperator', 'loop'], nested ? `${w(NOW, sign(c))} needs another ${c === '*' ? 'part' : 'product'}, so ${written(parts.at(-1).part).length < 40 ? written(parts.at(-1).part) : 'the part before it'} waits.` : `${w(NOW, sign(c))} has to wait, as its second part is still to come.`, { ids: near(row[i]), depth: first ? 1 : 2 });
    } else {
      const has = c in known, ids = place(isNumber(c) ? { '': +c } : has ? { '': known[c] } : { [c]: 1 }, parts.length);
      ids.forEach(id => { at[id].lane = NOW; });
      done = i + 1;
      note();
      step([has ? 'value' : isNumber(c) ? 'number' : 'letter', ...nested ? ['token'] : has ? ['isKnown', 'loop'] : isNumber(c) ? ['isDigit', 'loop'] : ['loop']], has ? `${w(NOW, c)} has a value, ${w(NOW, known[c])}.` : isNumber(c) ? `${w(NOW, c)} is a number, a part with one term.` : `${w(NOW, c)} has no value, so it stays a letter.`, { ids: near(row[i]) });
      if (nested) while (ready()) { const product = token(operators.top) === '*'; apply([product ? 'productNext' : 'sumNext'], 'Now both are there:', false); paint(i); }
    }
    tape.close(bar);
  }
  delete vars.loop;
  paint(n);
  if (operators.ids.length) {
    const bar = tape.open(KEPT, 1);
    for (let first = true; operators.ids.length; first = false) { apply(['rest', 'apply'], first ? 'Nothing more comes:' : 'Next:', first); paint(n); }
    tape.close(bar);
  }

  const { part, blocks } = parts.pop(), answer = answerOf(part), right = answer.join() === want.join(), terms = termsOf(part), pair = mixed && twins(part);
  board.sheets.push({ name: 'answer', cols: Math.max(terms.length, 4), start: tape.now });
  if (!terms.length) Object.values(blocks).forEach(hide);
  terms.forEach((term, col) => Object.assign(at[blocks[term]], { sheet: 2, col, row: 0, lane: pair && pair.includes(term) ? BAD : KEPT }));
  vars.ret = `[${answer.join(', ')}]`;
  step(['ret', 'list', 'sort', 'write'], right ? mixed ? split ? 'Right by luck: what was kept apart has cancelled out in the end.' : 'Right by luck: no two letters came in both orders.' : !terms.length ? 'Done. Everything has cancelled out, so the answer is empty.' : `Done. The answer has ${count(terms.length, 'term')}, those with the most letters first.`
    : `${w(BAD, 'Wrong answer')}: ${count(terms.length, 'term')}, but ${want.length === 1 ? 'one would do' : `${want.length || 'none'} would do`}, as some of them are the same.`, { on: 2, ids: terms.length ? terms.map(term => blocks[term]) : null, bad: !right });
  tape.close(all);
  return { kind, list, given, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
}
