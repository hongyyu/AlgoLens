/* For the calculators. An expression is a list of tokens, such as ['7', '+', '8', '/', '3'], and is worked out the way Java does it with ints. */
const STRENGTH = { '+': 1, '-': 1, '*': 2, '/': 2 }, isNumber = token => /^\d+$/.test(token);
const sign = token => ({ '*': '×', '/': '÷' })[token] || token;                 // how a token stands on its block and in a sentence
const work = (a, operator, b) => operator === '+' ? a + b : operator === '-' ? a - b : operator === '*' ? a * b + 0 : b ? Math.trunc(a / b) + 0 : NaN;

// what it comes to, or NaN if it divides by 0. results gets everything that is worked out on the way
function valueOf(tokens, results = []) {
  let i = 0;
  const note = value => { results.push(value); return value; };
  const part = () => {                                // a number or brackets, with or without a minus in front
    const token = tokens[i++];
    if (token === '-') return note(0 - part());
    if (token !== '(') return +token;
    const value = sum();
    i++;
    return value;
  };
  const chain = (next, strength) => { let value = next(); while (STRENGTH[tokens[i]] === strength) { const operator = tokens[i++]; value = note(work(value, operator, next())); } return value; };
  const product = () => chain(part, 2), sum = () => chain(product, 1);
  return sum();
}

/* a box to type one in, with most numbers. brackets: it may have some. minus: it may have one in front of a number or a bracket.
   names: small letters can stand for numbers, so nobody knows what it comes to */
const expression = ({ operators, most, brackets = false, minus = false, names = false }) => {
  const signs = [...operators, ...brackets ? ['brackets'] : []], TOKENS = 25, isPart = token => isNumber(token) || names && /^[a-z]$/.test(token), things = names ? 'numbers and letters' : 'numbers';
  const read = text => {
    const tokens = text.match(/\d+|[^\s"']/g) || [], numbers = tokens.filter(isPart).length;
    let open = 0, done = false;                       // done: a number or a bracket has ended, so an operator can come
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i], before = tokens[i - 1], starts = isPart(token) || token === '(' && brackets;
      if (starts && done) return { why: `There is nothing between ${before} and ${token}. Put an operator there.` };
      if (isPart(token)) {
        if (+token > 99) return { why: `"${token}" won't work. Use whole numbers from 0 to 99.` };
        done = true;
      } else if (starts) open++;
      else if (token === ')' && brackets) {
        if (!done) return { why: before === '(' ? 'There is nothing between ( and ).' : `There is no number after ${before || 'the start'}.` };
        if (--open < 0) return { why: 'There is a ) that closes nothing.' };
      } else if (operators.includes(token)) {
        if (!done && !(token === '-' && minus && (!i || before === '('))) return { why: i ? `There is no number between ${before} and ${token}.` : `It cannot start with ${token}.` };
        done = false;
      } else return { why: `"${token}" won't work. Use whole numbers, ${names ? 'small letters, ' : ''}${signs.slice(0, -1).join(', ')} and ${signs.at(-1)}.` };
    }
    if (!numbers || numbers > most) return { why: `Type 1 to ${most} ${things}. This has ${numbers}.` };
    if (!done) return { why: `There is no number after ${tokens.at(-1)}.` };
    if (open) return { why: 'There is a ( that is never closed.' };
    if (tokens.length > TOKENS) return { why: `This has ${tokens.length} numbers and signs. There is room for ${TOKENS}.` };
    const results = [], value = tokens.map(token => isNumber(token) ? String(+token) : token);
    if (names) return { value };
    valueOf(value, results);
    if (results.some(Number.isNaN)) return { why: 'This divides by 0.' };
    if (results.some(result => Math.abs(result) > 99999)) return { why: 'A part of this gets larger than 99999.' };
    return { value };
  };
  return { show: value => value.join(''), read, good: value => Array.isArray(value) && value.every(token => typeof token === 'string') && read(value.join(' ')).value?.join() === value.join() };
};

/* A random one with n numbers that can be worked out. With brackets it has them where they are needed, so without them something
   else would come out. */
function someExpression(pick, n, operators, brackets = false) {
  const any = () => operators[pick(0, operators.length - 1)], number = () => String(pick(1, 9));
  const grow = n => {
    if (n === 1) return { strength: 3, tokens: [number()] };
    const operator = any(), strength = STRENGTH[operator], left = pick(1, n - 1), a = grow(left), b = grow(n - left), wrap = ({ tokens }, need) => need ? ['(', ...tokens, ')'] : tokens;
    return { strength, tokens: [...wrap(a, a.strength < strength), operator, ...wrap(b, b.strength < strength || b.strength === strength && operator !== '+')] };
  };
  const row = () => Array.from({ length: n * 2 - 1 }, (_, i) => i % 2 ? any() : number());
  for (;;) {
    const tokens = brackets ? grow(n).tokens : row(), results = [];
    valueOf(tokens, results);
    if (tokens.length <= 25 && results.every(result => Math.abs(result) <= 99999)) return tokens;
  }
}

/* a box for reverse polish notation, where every operator stands behind its two numbers: 2 1 + 3 * is (2 + 1) * 3 */
const postfix = ({ most }) => {
  const read = text => {
    const value = (text.match(/-?\d+|[^\s"',[\]]/g) || []).map(token => /\d/.test(token) ? String(+token) : token), stack = [], results = [];
    for (const token of value) {
      if (/\d/.test(token)) { if (Math.abs(token) > 99) return { why: `"${token}" won't work. Use whole numbers from -99 to 99.` }; stack.push(+token); continue; }
      if (!STRENGTH[token]) return { why: `"${token}" won't work. Use whole numbers, +, -, * and /.` };
      if (stack.length < 2) return { why: `There have to be two numbers in front of ${token}. Here ${stack.length ? 'is only one' : 'is none'}.` };
      const b = stack.pop(), a = stack.pop();
      stack.push(work(a, token, b));
      results.push(stack.at(-1));
    }
    const numbers = value.length - results.length;
    if (!numbers || numbers > most) return { why: `Type 1 to ${most} numbers. This has ${numbers}.` };
    if (stack.length > 1) return { why: `${stack.length} numbers are left in the end. Add ${stack.length === 2 ? 'an operator' : `${stack.length - 1} operators`}.` };
    if (results.some(Number.isNaN)) return { why: 'This divides by 0.' };
    if (results.some(result => Math.abs(result) > 99999)) return { why: 'A part of this gets larger than 99999.' };
    return { value };
  };
  return { show: value => value.join(' '), read, good: value => Array.isArray(value) && value.every(token => typeof token === 'string') && read(value.join(' ')).value?.join() === value.join() };
};
