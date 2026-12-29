/* What is special about the input and the tabs of Valid Palindrome. The rest is in ../shared/inputs.js. */
const palindromeOf = (pick, n, sign) => {              // of n characters, some of which do not count
  const letters = Array.from({ length: Math.ceil(n / 2) }, () => pick(0, 9) < 2 ? String(pick(0, 9)) : 'aemnorstl'[pick(0, 8)]), text = [...letters, ...letters.toReversed().slice(n % 2)].map(c => pick(0, 3) ? c : c.toUpperCase());
  for (let i = 1; i < n / 2 - 1; i++) if (!pick(0, sign)) text[i] = text[n - 1 - i] = i > 1 && text[i - 1] !== ' ' ? ' ' : ',.!-'[pick(0, 3)];
  return text;
};
page({
  keep: 'valid-palindrome-visualizer',
  start: { kind: 'ends', s: "Madam, I'm Adam" },
  boxes: { s: phrase({ most: 30, allowed: '!-~', what: 'letters, numbers and signs' }) },
  fills: {
    random: (pick, n) => ({ s: palindromeOf(pick, n, 4).join('') }),
    off(pick, n) { const text = palindromeOf(pick, n, 4); if (n > 1) { text[0] = 'a'; text[n - 1] = 'k'; if (n > 4) { [text[0], text[n - 1]] = [text[1], text[n - 2]] = ['r', 'r']; const i = pick(1, Math.floor(n / 2) - 1); text[i] = 'b'; text[n - 1 - i] = 'k'; } } return { s: text.join('') }; },
    signs: (pick, n) => ({ s: palindromeOf(pick, n, 1).join('') })
  },
  size: ({ s }) => s.length,
  run: trace,
  tab: ({ kind, right, answer, pairs }) => kind === 'ends' ? `${answer}, ${count(pairs, 'pair')}` : kind === 'clean' ? `${answer}, 2 new texts` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { s: text }) => [`isPalindrome("${text}")`, s.read, text.length, s.pairs, s.pairs === 1 ? 'pair' : 'pairs'],
  words: { left: 'greater', right: 'greater', a: 'greater', b: 'greater' },
  midway({ steps }) {                                 // the mistake, or some pairs into it
    const bad = steps.findIndex(s => s.bad), half = steps.findIndex(s => s.pairs === 4);
    return bad >= 0 ? bad : half >= 0 ? half : Math.min(1, steps.length - 1);
  }
});
