/* The input and the tabs of a visualizer, for pages with one or more boxes to type in. A page's app.js calls page() with
     keep       the name its settings are remembered under
     start      the kind and the values it opens with, one value for every box, by the id of the box
     boxes      { id: numbers(...), number(...), decimal(...), letters(...), phrase(...), wordList(...), tree(...), pointerTree(...), cells(...),
                matrix(...), pairs(...), lists(...) or calls(...) }: how the text of a box is read
     settle     what has to hold between the boxes: changes the new values so that they fit, or returns { box, why } if they cannot
     fills      { name: (pick, n, state) => values }, one for every data-fill button. pick(a, b) is a whole number from a to b. A page
                with no such button, where one number is all there is to type, still needs one of these for the slider
     size       how many items the values have, for the slider
     run, tab   makes the run of a kind, and says what the kind's tab says about it
     readout    for a step: the heading of the code panel, and the numbers beside the playback keys
     words      the names in the code that have a colour, by kind
     midway     the step that shows the idea, for the picture of the page
   and it hands player.js what that asks for. */
const showList = list => `[${list.join(',')}]`;
// the same things in another order, for the buttons that fill the box
const mixed = (pick, all) => { const list = [...all]; for (let i = list.length - 1; i > 0; i--) { const k = pick(0, i); [list[i], list[k]] = [list[k], list[i]]; } return list; };
const whole = (low, high) => high === low + 1 ? `Use only ${low} and ${high}.` : `Use whole numbers from ${low} to ${high}.`;

const numbers = ({ least = 1, most, low, high, sorted = false }) => ({
  show: showList,
  good: v => Array.isArray(v) && v.length >= least && v.length <= most && v.every((x, i) => Number.isInteger(x) && x >= low && x <= high && (!sorted || !i || v[i - 1] <= x)),
  read(text) {
    const bits = text.split(/[\s,\[\]{}()]+/).filter(Boolean), bad = bits.find(b => !/^-?\d+$/.test(b) || +b < low || +b > high);
    if (bad !== undefined) return { why: `"${bad}" won't work. ${whole(low, high)}` };
    if (bits.length < least || bits.length > most) return { why: least === most ? `Type ${most} numbers. This has ${bits.length}.` : `Type ${least} to ${most} numbers. This list has ${bits.length}.` };
    const value = bits.map(b => +b + 0);              // + 0 turns -0 into 0
    return { value: sorted ? value.sort((a, b) => a - b) : value };
  }
});
const number = ({ low, high }) => ({
  what: 'a number', like: 3,                          // for a call that needs one
  show: String,
  good: v => Number.isInteger(v) && v >= low && v <= high,
  read: text => /^\s*-?\d+\s*$/.test(text) && +text >= low && +text <= high ? { value: +text + 0 } : { why: `"${text.trim()}" won't work. Use a whole number from ${low} to ${high}.` }
});

// a number that can have a point: 3.714286
const decimal = ({ low, high }) => ({
  show: String,
  good: v => typeof v === 'number' && v >= low && v <= high && /^-?\d+(\.\d{1,6})?$/.test(String(v)),
  read: text => /^\s*-?\d+(\.\d{1,6})?\s*$/.test(text) && +text >= low && +text <= high ? { value: +text + 0 } : { why: `"${text.trim()}" won't work. Use a number from ${low} to ${high}, with up to 6 digits after the point.` }
});

// a name of small letters and numbers, such as that of a website: www.leetcode.com is leetcode
const word = ({ most }) => {
  const good = v => typeof v === 'string' && RegExp(`^[a-z0-9]{1,${most}}$`).test(v);
  return {
    what: 'a name', like: 'news', show: v => v, good,
    read(text) {
      const value = text.replace(/["'\s]/g, '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\..*/, '');
      return good(value) ? { value } : { why: `"${text.trim()}" won't work. Use a name of up to ${most} letters, like news.` };
    }
  };
};

// a text with certain characters only. allowed is what a regular expression has between [ and ], and what says it in words
const letters = ({ least = 1, most, allowed, what }) => ({
  show: v => v,
  good: v => typeof v === 'string' && v.length >= least && v.length <= most && !RegExp(`[^${allowed}]`).test(v),
  read(text) {
    const value = text.replace(/["'\s]/g, ''), [bad] = value.match(RegExp(`[^${allowed}]`)) || [];
    if (bad) return { why: `"${bad}" won't work. Use only ${what}.` };
    return value.length < least || value.length > most ? { why: `Type ${least} to ${most} characters. This has ${value.length}.` } : { value };
  }
});

// a text with spaces, such as Step on no pets. LeetCode writes it in quotes, or as a list of its characters: ["S","t"," "]. Between two words,
// and around them, there is never more than one space
const phrase = ({ least = 1, most, allowed, what }) => {
  const plain = text => text.replace(/\s+/g, ' '), bad = text => (text.match(RegExp(`[^ ${allowed}]`)) || [])[0];
  return {
    show: v => v,
    good: v => typeof v === 'string' && v.length >= least && v.length <= most && !bad(v) && plain(v) === v,
    read(text) {
      const typed = text.trim().replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'"), list = /^\[.*\]$/.test(typed) && typed.match(/(["']).\1/g), value = plain(list ? list.map(c => c[1]).join('') : typed.replace(/^"(.*)"$/, '$1'));
      if (bad(value)) return { why: `"${bad(value)}" won't work. Use only ${what}.` };
      return value.length < least || value.length > most ? { why: `Type ${least} to ${most} characters. This has ${value.length}.` } : { value };
    }
  };
};

// a binary tree the way LeetCode writes it: [3,9,20,null,null,15,7], level by level, with null where a child is missing. deep is how many levels it
// can have, once says that no number comes twice, and sorted that it has to be a binary search tree
const tree = ({ least = 1, most, deep, low, high, sorted = false, once = sorted }) => {
  const trim = list => { const end = list.findLastIndex(v => v !== null); return list.slice(0, end + 1); };
  // what is wrong with a list, or nothing: every number needs one above it
  const flaw = list => {
    const levels = list.length && list[0] !== null ? [0] : [], size = list.filter(v => v !== null).length;       // the level of every node that can have children
    if (size < least || size > most) return `Type ${least} to ${most} numbers. This tree has ${size}.`;
    for (let i = 1; i < list.length; i++) {
      const above = levels[i - 1 >> 1];
      if (above === undefined) return `There is no number above ${list.slice(i).find(v => v !== null)}. Only the children of numbers are in the list.`;
      if (list[i] !== null) levels.push(above + 1);
    }
    const twice = once && list.find((v, i) => v !== null && list.indexOf(v) < i);
    if (twice || twice === 0) return `Every node needs a number of its own, but ${twice} comes twice.`;
    if (Math.max(0, ...levels) >= deep) return `This tree has ${Math.max(...levels) + 1} levels. Up to ${deep} fit here.`;
    // of two that come one after the other, one is always below the other one
    const order = sorted ? inOrder(treeOf(list)[0]) : [], k = order.findIndex((node, i) => i && order[i - 1].val > node.val), [a, b] = [order[k - 1], order[k]];
    return k < 0 ? '' : `This is no binary search tree: ${a.deep > b.deep ? `${a.val} is on the left of ${b.val}, but larger` : `${b.val} is on the right of ${a.val}, but smaller`}.`;
  };
  return {
    show: list => `[${list.map(String).join(',')}]`,
    good: list => Array.isArray(list) && list.every(v => v === null || Number.isInteger(v) && v >= low && v <= high) && list.at(-1) !== null && !flaw(list),
    read(text) {
      const bits = text.split(/[\s,\[\]{}()]+/).filter(Boolean).map(b => /^(null|n|none|#)$/i.test(b) ? null : b), bad = bits.find(b => b !== null && (!/^-?\d+$/.test(b) || +b < low || +b > high));
      if (bad !== undefined) return { why: `"${bad}" won't work. ${whole(low, high).replace('.', ',')} and null for a missing child.` };
      const value = trim(bits.map(b => b === null ? null : +b + 0)), why = flaw(value);
      return why ? { why } : { value };
    }
  };
};

// a binary tree whose nodes also have a random pointer, the way LeetCode writes it: [[1,null],null,[4,3],[7,0]]. The second number of a node is the place
// in this list of the node that its pointer leads to
const pointerTree = options => {
  const plain = tree(options), numbers = list => list.map(one => one && one[0]), lost = list => list.find(one => one && one[1] !== null && !list[one[1]]);
  return {
    show: list => JSON.stringify(list),
    good: list => Array.isArray(list) && list.every(one => one === null || Array.isArray(one) && one.length === 2 && (one[1] === null || Number.isInteger(one[1]))) && plain.good(numbers(list)) && !lost(list),
    read(text) {
      const inner = text.trim().replace(/^\[\s*(?=\[|null)([\s\S]*)\]$/, '$1'), bits = inner.match(/\[[^\[\]]*\]|[^\s,\[\]]+/g) || [], list = bits.map(bit => /^null$/i.test(bit) ? null : /^\[\s*-?\d+\s*,\s*(\d+|null)\s*\]$/i.test(bit) ? bit.slice(1, -1).split(',').map(b => /null/i.test(b) ? null : +b + 0) : undefined), odd = list.indexOf(undefined);
      if (odd >= 0) return { why: `"${bits[odd]}" won't work. Every node is a pair like [4,3] or [1,null], and a missing child is null.` };
      while (list.at(-1) === null) list.pop();
      const { why } = plain.read(numbers(list).map(String).join()), off = lost(list);
      if (why) return { why };
      return off ? { why: `The random pointer of ${off[0]} leads to place ${off[1]}, but there is no node.` } : { value: list };
    }
  };
};

// words of small letters: eat tea ate, or ["eat","tea","ate"]
const wordList = ({ least = 1, most, long, short = 1, allowed = 'a-z', how = `Use small letters, up to ${long} in a word.`, one = 'word' }) => {
  const fits = v => typeof v === 'string' && RegExp(`^[${allowed}]{${short},${long}}$`).test(v);
  return {
    show: list => list.join(' '),
    good: list => Array.isArray(list) && list.length >= least && list.length <= most && list.every(fits),
    read(text) {
      const value = text.split(/[\s,"'[\]]+/).filter(Boolean), bad = value.find(v => !fits(v));
      if (bad !== undefined) return { why: `"${bad}" won't work. ${how}` };
      return value.length < least || value.length > most ? { why: `Type ${least} to ${most} ${one}s. This has ${value.length}.` } : { value };
    }
  };
};

// a grid with one character in every cell: 110 010 001, or the way LeetCode writes it, [["1","1","0"],["0","1","0"],["0","0","1"]]. rows and cols are
// the fewest and the most of each, and what says what can stand in a cell
const cells = ({ rows: [fewest, most], cols: [narrowest, widest], allowed, what, square = false }) => {
  const good = v => Array.isArray(v) && v.length >= fewest && v.length <= most && v.every(row => typeof row === 'string' && row.length === v[0].length && row.length >= narrowest && row.length <= widest && !RegExp(`[^${allowed}]`).test(row)) && (!square || v.length === v[0].length);
  return {
    show: v => v.join(' '), good,
    read(text) {
      const nested = text.match(/\[[^[\]]*\]/g), lists = nested && (nested.length > 1 || /\[\s*\[/.test(text)), value = (lists ? nested : text.split(/[\s,;]+/)).map(row => row.replace(/[\s,"'[\]]/g, '').toUpperCase()).filter(Boolean), [bad] = value.join('').match(RegExp(`[^${allowed}]`)) || [];
      if (bad) return { why: `"${bad}" won't work. Use only ${what}.` };
      if (value.length < fewest || value.length > most) return { why: `Type ${fewest} to ${most} rows with a space between them. This has ${value.length}.` };
      const uneven = value.findIndex(row => row.length !== value[0].length);
      if (uneven > 0) return { why: `Every row has to be equally long. Row 0 has ${value[0].length}, and row ${uneven} has ${value[uneven].length}.` };
      if (square && value.length !== value[0].length) return { why: `This has ${value.length} ${value.length === 1 ? 'row' : 'rows'} of ${value[0].length}. It needs as many rows as columns.` };
      return value[0].length < narrowest || value[0].length > widest ? { why: `Type ${narrowest} to ${widest} cells in every row. These have ${value[0].length}.` } : { value };
    }
  };
};

// rows of numbers as they are typed: [[1,2,3],[4,5,6]], or 1 2 3; 4 5 6
const rowsOf = text => (text.match(/\[[^[\]]*\]/g) || text.split(';')).map(row => row.split(/[\s,[\]{}();]+/).filter(Boolean));
const notFit = (bits, low, high) => bits.find(b => !/^-?\d+$/.test(b) || +b < low || +b > high);
const showRows = rows => `[${rows.map(showList).join(',')}]`, wholeRows = rows => rows.map(row => row.map(b => +b + 0));

// rows that are all equally long. exactly is how many of them there have to be, if that is given, and like an example of such rows
const matrix = ({ most, low, high, exactly = 0, like = '[[1,2],[3,4]]' }) => ({
  show: showRows,
  good: rows => Array.isArray(rows) && rows.length > 0 && (exactly ? rows.length === exactly : rows.length <= most) && rows.every(row => Array.isArray(row) && row.length > 0 && row.length <= most && row.length === rows[0].length && row.every(x => Number.isInteger(x) && x >= low && x <= high)),
  read(text) {
    const rows = rowsOf(text), bad = notFit(rows.flat(), low, high);
    if (bad !== undefined) return { why: `"${bad}" won't work. ${whole(low, high)}` };
    const uneven = rows.findIndex(row => row.length !== rows[0].length);
    if (uneven > 0) return { why: `Every row has to be equally long. Row 1 has ${rows[0].length}, and row ${uneven + 1} has ${rows[uneven].length}.` };
    if ((exactly ? rows.length !== exactly : rows.length > most) || !rows[0].length || rows[0].length > most) return { why: `Type ${exactly || `1 to ${most}`} rows with 1 to ${most} numbers each, like ${like}.` };
    return { value: wholeRows(rows) };
  }
});

// pairs of numbers, such as points: [[1,3],[-2,2]], or 1 3; -2 2, or just 1 3 -2 2. each has { low, high, like } for both numbers
const pairs = ({ least = 1, most, each, one, many = one + 's' }) => ({
  show: showRows,
  good: rows => Array.isArray(rows) && rows.length >= least && rows.length <= most && rows.every(row => Array.isArray(row) && row.length === 2 && row.every((x, i) => Number.isInteger(x) && x >= each[i].low && x <= each[i].high)),
  read(text) {
    let rows = rowsOf(text).filter(row => row.length);
    if (rows.length === 1 && rows[0].length % 2 === 0) rows = rows[0].flatMap((b, i, row) => i % 2 ? [] : [[b, row[i + 1]]]);
    if (rows.some(row => row.length !== 2)) return { why: `Every ${one} needs two numbers, like ${showList(each.map(({ like }) => like))}.` };
    for (const [i, { low, high }] of each.entries()) { const bad = notFit(rows.map(row => row[i]), low, high); if (bad !== undefined) return { why: `"${bad}" won't work. ${whole(low, high)}` }; }
    return rows.length < least || rows.length > most ? { why: `Type ${least} to ${most} ${many}. This has ${rows.length}.` } : { value: wholeRows(rows) };
  }
});

// lists of numbers from small to large, which can be empty: [[1,4,5],[],[2,6]], or 1 4 5; ; 2 6. all is how many numbers they can have together,
// and with sorted: false their order stays as it is
const lists = ({ least = 0, most, all, low, high, sorted = true }) => ({
  show: showRows,
  good: rows => Array.isArray(rows) && rows.length >= least && rows.length <= most && rows.every(Array.isArray) && rows.flat().length <= all && rows.every(row => row.every((x, i) => Number.isInteger(x) && x >= low && x <= high && (!i || !sorted || row[i - 1] <= x))),
  read(text) {
    const rows = /^[[\]\s]*$/.test(text) && !/\[\s*\[/.test(text) ? [] : rowsOf(text), bad = notFit(rows.flat(), low, high), sum = rows.flat().length;          // [] is no list at all, and [[]] an empty one
    if (bad !== undefined) return { why: `"${bad}" won't work. ${whole(low, high)}` };
    if (rows.length > most || rows.length < least) return { why: `Type ${least ? `${least} to` : 'up to'} ${most} lists, like [[1,4],[2]]. This has ${rows.length}.` };
    return sum > all ? { why: `Type up to ${all} numbers in all. This has ${sum}.` } : { value: wholeRows(rows).map(row => sorted ? row.sort((a, b) => a - b) : row) };
  }
});

/* calls of a class, such as push(3) pop(), as [['push', 3], ['pop']]. names is { push: number(...), pop: null }: what each call needs, in
   a list if that is more than one thing. long has the full names of calls with a short one here, { showFirstUnique: 'show' }. into is the
   box that has what the constructor gets */
const calls = ({ least = 1, most, names, long = {}, into }) => {
  const known = Object.keys(names), same = (a, b) => a.toLowerCase() === b.toLowerCase(), needs = name => [names[name] || []].flat();
  const find = word => known.find(name => same(name, word)) || long[Object.keys(long).find(name => same(name, word))];
  // LeetCode writes them as two lists, ["MyStack","push","pop"] and [[],[3],[]], where the first is the constructor
  const pasted = text => { try { return JSON.parse(`[${text.replace(/\]\s*,?\s*\[\s*\[/, '],[[')}]`); } catch { return null; } };
  const listed = (all, last) => all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} ${last} ${all.at(-1)}`;
  return {
    into, given: text => pasted(text)?.[1]?.[0]?.join?.(' '),
    show: v => v.map(callText).join(' '),
    good: v => Array.isArray(v) && v.length >= least && v.length <= most && v.every(call => Array.isArray(call) && Object.hasOwn(names, call[0]) && call.length === needs(call[0]).length + 1 && needs(call[0]).every((need, i) => need.good(call[i + 1]))),
    read(text) {
      const [words, args] = pasted(text) || [], bits = Array.isArray(words) && Array.isArray(args) ? words.slice(1).flatMap((word, i) => [word, ...[args[i + 1] ?? []].flat()].map(String)) : text.match(/[^\s,;()[\]{}"']+/g) || [], value = [];
      for (let i = 0; i < bits.length; i++) {
        const name = find(bits[i]), call = [name];
        if (!name) return { why: `"${bits[i]}" is not a call here. Use ${known.length > 1 ? listed(known, 'or') : `${callText([known[0], ...needs(known[0]).map(need => need.like)])}`}.` };
        for (const need of needs(name)) {
          if (bits[i + 1] === undefined || find(bits[i + 1])) return { why: `${name} needs ${listed(needs(name).map(({ what }) => what), 'and')}, like ${callText([name, ...needs(name).map(({ like }) => like)])}.` };
          const { value: arg, why } = need.read(bits[++i]);
          if (why) return { why };
          call.push(arg);
        }
        value.push(call);
      }
      return value.length < least || value.length > most ? { why: `Type ${least} to ${most} calls. This list has ${value.length}.` } : { value };
    }
  };
};
const callText = ([name, ...args]) => `${name}(${args.join(', ')})`;

let KEEP, state, makeRun, makeInput, fillIn, readout, words, midway, unpack;
function page({ keep, start: first, boxes, settle = () => {}, fills, size, run: runOf, tab, readout: read, words: named, midway: open }) {
  const names = Object.keys(boxes), slider = $('size'), pick = seed => { const r = rng(seed); return (a, b) => a + Math.floor(r() * (b - a + 1)); };
  const values = () => Object.fromEntries(names.map(name => [name, state[name]]));
  KEEP = keep;
  state = { ...first, fill: '', base: 1, speed: 1 };
  makeRun = () => runOf(state.kind, values());
  words = () => { const own = named[state.kind]; return typeof own === 'object' ? own : named; };        // a kind can have the name of a variable
  midway = open;

  const fillSize = () => { slider.style.setProperty('--p', (slider.value - slider.min) / (slider.max - slider.min) * 100 + '%'); };        // the dark part of the slider
  const problem = (why = '', box) => {
    $('listError').textContent = why; $('listError').hidden = !why;
    names.forEach(name => $(name).toggleAttribute('aria-invalid', !!why && name === box));
  };
  fillIn = () => {
    for (const kind of Object.keys(KINDS)) {
      const b = $('k-' + kind);
      b.setAttribute('aria-pressed', kind === state.kind);
      b.querySelector('small').textContent = tab(kind === state.kind ? run : runOf(kind, values(), false));
    }
    for (const name of names) $(name).value = $(name).defaultValue = boxes[name].show(state[name]);       // the default too: Safari goes back to it when the page is reopened with Back
    slider.value = $('sizeOut').value = size(state);
    fillSize();
    document.querySelectorAll('[data-fill]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fill === state.fill));
    problem();
  };
  readout = s => {
    const [heading, now, all, answer, unit = ''] = read(s, run);
    $('callName').textContent = heading;
    $('workNow').textContent = now; $('workAll').textContent = all;
    $('deepNow').textContent = answer; $('deepAll').textContent = unit;
  };

  function useTyped(from) {
    const next = {};
    for (const name of names) {                       // LeetCode's two lists have what the constructor gets as well
      const { into, given } = boxes[name], first = into && given($(name).value);
      if (first) $(into).value = first;
    }
    for (const name of names) {
      const { value, why } = boxes[name].read($(name).value);
      if (why) return problem(why, name);
      next[name] = value;
    }
    const clash = settle(next, from);
    if (clash) return problem(clash.why, clash.box);
    if (JSON.stringify(next) === JSON.stringify(values())) return fillIn();
    setPlaying(false);
    Object.assign(state, next, { fill: '' });
    build();
  }
  makeInput = (fill, n, base) => { const next = { ...values(), ...fills[fill](pick(base * 7919), n, state) }; settle(next, 'list'); return next; };
  const make = (fill, n) => { state.fill = fill; Object.assign(state, makeInput(fill, n, state.base)); setPlaying(false); };
  $('listForm').addEventListener('submit', e => { e.preventDefault(); const box = document.activeElement; useTyped(names.includes(box.id) ? box.id : names[0]); if (names.includes(box.id)) box.blur(); });
  names.forEach(name => $(name).addEventListener('change', () => useTyped(name)));
  document.querySelectorAll('[data-fill]').forEach(b => b.addEventListener('click', () => { state.base = 1 + Math.floor(Math.random() * 1e6); make(b.dataset.fill, size(state)); build(); }));
  let sizing = 0;
  slider.addEventListener('input', () => {
    $('sizeOut').value = slider.value;
    fillSize();
    cancelAnimationFrame(sizing);
    sizing = requestAnimationFrame(() => { make(state.fill || Object.keys(fills)[0], +slider.value); build({ quick: true }); });
  });
  document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.kind === state.kind) return;
    state.kind = b.dataset.kind;
    const on = playing;
    build({ code: true });
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    setPlaying(on);
  }));

  unpack = d => {
    if (!d || typeof d !== 'object') return;
    if (Object.hasOwn(KINDS, d.kind)) state.kind = d.kind;
    if (names.every(name => boxes[name].good(d[name]))) {
      const saved = Object.fromEntries(names.map(name => [name, d[name]]));
      if (!settle(saved, 'list')) Object.assign(state, saved);
    }
    if (d.fill === '' || Object.hasOwn(fills, d.fill)) state.fill = d.fill;
    if (Number.isInteger(d.base)) state.base = d.base;
    if ([.5, 1, 2, 4, 8].includes(d.speed)) state.speed = d.speed;
  };
  start();
}
