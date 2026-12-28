/* For the calculators: what an expression comes to, worked out in another way than on the pages. The innermost brackets go first, and in
   what has none, × and ÷ from the left and then + and -. */
export function valueOf(tokens) {
  const left = tokens.map(token => /\d/.test(token) ? +token : token);
  for (let to; (to = left.indexOf(')')) >= 0;) { const from = left.lastIndexOf('(', to); left.splice(from, to - from + 1, flat(left.slice(from + 1, to))); }
  return flat(left);
}
function flat(tokens) {
  const left = [...tokens], work = (i, value) => left.splice(i - 1, 3, value + 0);
  if (left[0] === '-') left.splice(0, 2, 0 - left[1]);
  for (let i; (i = left.findIndex(token => token === '*' || token === '/')) >= 0;) work(i, left[i] === '*' ? left[i - 1] * left[i + 1] : Math.trunc(left[i - 1] / left[i + 1]));
  for (let i; (i = left.findIndex(token => token === '+' || token === '-')) >= 0;) work(i, left[i] === '+' ? left[i - 1] + left[i + 1] : left[i - 1] - left[i + 1]);
  return left[0];
}
export const tokensOf = text => text.match(/\d+|[^\s]/g);
