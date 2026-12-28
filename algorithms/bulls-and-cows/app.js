/* What is special about the input and the tabs of Bulls and Cows. The rest is in ../shared/inputs.js. */
const digits = letters({ least: 1, most: 10, allowed: '0-9', what: 'the digits 0 to 9' });
const draw = (pick, n, most = 9) => Array.from({ length: n }, () => pick(0, most));
page({
  keep: 'bulls-and-cows-visualizer',
  start: { kind: 'counts', secret: '1807321', guess: '7810112' },
  boxes: { secret: digits, guess: digits },
  settle: ({ secret, guess }, from) => secret.length === guess.length ? null : { box: from === 'secret' ? 'secret' : 'guess', why: `Both have to be equally long. The secret has ${secret.length} and the guess ${count(guess.length, 'digit')}.` },
  fills: {
    random(pick, n) { const secret = draw(pick, n); return { secret: secret.join(''), guess: secret.map((_, i) => pick(0, 2) ? secret[pick(0, n - 1)] : pick(0, 9)).join('') }; },
    turned(pick, n) { const secret = draw(pick, n), by = n > 1 ? pick(1, n - 1) : 0; return { secret: secret.join(''), guess: secret.map((_, i) => secret[(i + by) % n]).join('') }; },          // the same digits, but not in their places
    again: (pick, n) => ({ secret: draw(pick, n, 2).join(''), guess: draw(pick, n, 2).join('') })                                                    // three digits, so they come again and again
  },
  size: ({ secret }) => secret.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'there' || kind === 'both' ? right ? `${answer}, right by luck` : `${answer}, wrong` : answer,
  readout: (s, { secret, guess }) => [`secret = "${secret}", guess = "${guess}"`, s.read, secret.length, s.cows, s.cows === 1 ? 'cow' : 'cows'],
  words: { secret: 'greater', guess: 'greater', bulls: 'less', cows: 'greater', left: 'less' },
  midway({ steps }) {                                 // the mistake, or a cow, best of all one from two piles that are not equally high
    const bad = steps.findIndex(s => s.bad), uneven = steps.findIndex(s => s.say.includes('smaller count')), cow = steps.findIndex(s => s.cows);
    return bad >= 0 ? bad : uneven >= 0 ? uneven : cow >= 0 ? cow : Math.min(2, steps.length - 1);
  }
});
