/* What is special about the input and the tabs of Design Browser History. The rest is in ../shared/inputs.js. */
const NAMES = ['news', 'mail', 'maps', 'shop', 'chat', 'wiki', 'games', 'music', 'photos', 'books'], site = word({ most: 8 }), far = number({ low: 1, high: 99 });
// names to visit, and none of them twice in a row
const someNames = pick => { let last = -1; return () => NAMES[last = (last + pick(1, NAMES.length - 1)) % NAMES.length]; };
page({
  keep: 'browser-history-visualizer',
  start: { kind: 'two', home: 'home', list: [['visit', 'news'], ['visit', 'mail'], ['visit', 'maps'], ['back', 1], ['back', 1], ['forward', 1], ['visit', 'shop'], ['forward', 2], ['back', 2]] },
  boxes: { home: site, list: calls({ into: 'home', least: 1, most: 14, names: { visit: site, back: far, forward: far } }) },
  fills: {
    random: (pick, n) => { const next = someNames(pick); return { home: 'home', list: Array.from({ length: n }, (_, i) => i < 2 || pick(0, 9) < 4 ? ['visit', next()] : [pick(0, 2) ? 'back' : 'forward', pick(1, 3)]) }; },
    change(pick, n) {                                 // goes back, opens another page, and then wants to go forward
      const next = someNames(pick), k = Math.max(1, n - 3);
      return { home: 'home', list: [...Array.from({ length: k }, () => ['visit', next()]), ['back', 1], ['visit', next()], ['forward', 1]].slice(0, n) };
    },
    there: (pick, n) => { const next = someNames(pick), k = Math.ceil(n / 3); return { home: 'home', list: Array.from({ length: n }, (_, i) => i < k ? ['visit', next()] : [i < 2 * k ? 'back' : 'forward', 1]) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right }) => kind === 'two' ? 'Page by page' : kind === 'list' ? 'Any distance at once' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { home, list }) => [s.call || `BrowserHistory(${home})`, s.done, list.length, s.open],
  words: { url: 'greater', page: 'less', current: 'less' },
  midway({ kind, steps }) {                           // the mistake, or a page that comes back
    const bad = steps.findIndex(s => s.bad), back = steps.findIndex(s => s.lines.includes('back'));
    return bad >= 0 ? bad : back >= 0 ? back : steps.length - 1;
  }
});
