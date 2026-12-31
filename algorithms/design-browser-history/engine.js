/* Design Browser History, with no drawing in this file. trace(kind, { home, list }) runs the real algorithm on a list of calls and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { two: {}, list: {}, keep: {} };

const twoJava = keep => `import java.util.*;

class BrowserHistory {
    private final Deque<String> back = new ArrayDeque<>();§stackBack
    private final Deque<String> forward = new ArrayDeque<>();§stackForward
    private String page;§page

    public BrowserHistory(String homepage) {§make
        page = homepage;§home
    }

    public void visit(String url) {§visit
        back.push(page);§leave
        page = url;§open
${keep ? '        // Mistake: forward still leads to the pages from before' : '        // From a new page there is no way forward\n        forward.clear();§clear'}
    }

    public String back(int steps) {§back
        while (steps-- > 0 && !back.isEmpty()) {§backLoop
            forward.push(page);§toForward
            page = back.pop();§fromBack
        }
        return page;§backRet
    }

    public String forward(int steps) {§forward
        while (steps-- > 0 && !forward.isEmpty()) {§forwardLoop
            back.push(page);§toBack
            page = forward.pop();§fromForward
        }
        return page;§forwardRet
    }
}`;
const listJava = `import java.util.*;

class BrowserHistory {
    private final List<String> pages = new ArrayList<>();§pages
    // The page that is open, and the last one that forward can get to
    private int current = 0, last = 0;§page

    public BrowserHistory(String homepage) {§make
        pages.add(homepage);§home
    }

    public void visit(String url) {§visit
        current++;§next
        if (current < pages.size()) pages.set(current, url);§set
        else pages.add(url);§open
        last = current;§clear
    }

    public String back(int steps) {§back
        current = Math.max(0, current - steps);§backLoop
        return pages.get(current);§backRet
    }

    public String forward(int steps) {§forward
        current = Math.min(last, current + steps);§forwardLoop
        return pages.get(current);§forwardRet
    }
}`;
const listing = kind => javaLines(kind === 'list' ? listJava : twoJava(kind === 'keep'));

/* ---- what each version costs ---- */
const COSTS = {
  two: {
    time: { calls: { visit: { average: '1', worst: 'n' }, 'back, forward': { worst: 'k' } }, why: 'back and forward move one page for each of the k steps. visit throws out all pages in forward, which can be n of them, but each is only thrown out once.' },
    space: { worst: 'n', why: 'Each of the n pages is in one of the two stacks.' }
  },
  list: {
    time: { calls: { 'visit, back, forward': { worst: '1' } }, why: 'back and forward only change the place in the list, however many steps they go. visit just writes over old pages, so nothing has to be thrown out.' },
    space: { worst: 'n', why: 'The list holds all n pages, and old ones stay in it until something is written over them.' }
  },
  keep: {
    time: { calls: { visit: { worst: '1' }, 'back, forward': { worst: 'k' } }, why: 'The same as Two stacks, but visit does not throw out anything. That saves time, and it is the mistake.' },
    space: { worst: 'n', why: 'Each of the n pages is in one of the two stacks.' }
  },
  note: 'List of pages is quick in every method. That is because it only moves a number, and never a page.'
};

// what the calls should return
function answersOf(home, list) {
  let pages = [home], now = 0;
  return list.map(([name, x]) => {
    if (name === 'visit') { pages = [...pages.slice(0, ++now), x]; return undefined; }
    now = name === 'back' ? Math.max(0, now - x) : Math.min(pages.length - 1, now + x);
    return pages[now];
  });
}

function trace(kind, { home, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, NOW = LESS, BAD = EQUAL, row = kind === 'list', wants = answersOf(home, list), series = makeSeries(tape, 1, list, wants);
  let size = 0, room = 0, here = 0;                   // room: how many places the list of pages needs
  if (row) for (const [name, x] of list) { here = name === 'visit' ? here + 1 : name === 'back' ? Math.max(0, here - x) : Math.min(size, here + x); if (name === 'visit') size = here; room = Math.max(room, here); }
  const answers = Math.max(series.count, 4), board = { sheets: [row ? { name: 'pages', cols: Math.max(room + 1, 4), index: true } : { cols: 5, print: [[0, 'back'], [2, 'page'], [4, 'forward']] }, series.sheet(answers)] }, all = tape.open(IN, 0);
  const num = id => tape.blocks[id].marks[0], quote = ids => `[${ids.map(num).join(', ')}]`, hide = id => { at[id].gone = true; };

  if (row) {
    const pages = [tape.add(home, { sheet: 0, lane: NOW })];
    let now = 0, last = 0;
    const tags = () => [{ name: 'current', id: pages[now], side: 'up', lane: NOW }, ...last === now ? [] : [{ name: 'last', id: pages[last], side: 'up', lane: IN }]];
    const step = (lines, say, more) => snap(lines, say, { ...series.now, open: num(pages[now]), size: now, tags: tags(), ...more });
    const paint = () => pages.forEach((id, i) => { at[id].lane = i === now ? NOW : i <= last ? IN : DONE; }), note = () => { vars.pages = quote(pages); vars.page = `current = ${now}, last = ${last}`; };
    note();
    step(['home', 'pages', 'page', 'make'], `The browser opens on ${w(NOW, home)}, the first page of the list.`);
    for (const call of list) {
      const [name, x] = call, from = now;
      series.begin(name === 'visit' ? NEW : name === 'back' ? NOW : IN, callText(call));
      if (name === 'visit') {
        now++;
        const old = pages[now], id = tape.add(x, { sheet: 0, col: now }), cut = last - from;
        if (old !== undefined) hide(old);
        pages[now] = id; last = now;
        paint();
        at[id].lane = NEW;
        vars.visit = `url = ${x}`;
        note();
        step([old === undefined ? 'open' : 'set', 'next', 'clear', 'visit'], `${w(NEW, x)} ${old === undefined ? `opens at place ${now}` : `is written over ${num(old)}`}.${cut ? ' It is the last one now, so there is no way forward.' : ''}`, { ids: [id, pages[from]] });
        delete vars.visit;
      } else {
        now = name === 'back' ? Math.max(0, now - x) : Math.min(last, now + x);
        const went = Math.abs(now - from), { id } = series.give(num(pages[now]), pages[now]);
        paint();
        note();
        step([`${name}Loop`, `${name}Ret`, name], went === x ? `current goes ${name} by ${x}, to ${w(NOW, num(pages[now]))}.` : went ? `current can only go ${name} by ${went}, to ${w(NOW, num(pages[now]))}.` : `There is no page to go ${name} to, so it stays on ${w(NOW, num(pages[now]))}.`, { on: 1, ids: [id, pages[from], pages[now]] });
      }
      series.end();
    }
    paint();
    step(['pages'], 'Done. However far a call goes, it only has to change one number.', { on: 1 });
  } else {
    const back = makePile(tape, 0, 0), forward = makePile(tape, 0, 4), keep = kind === 'keep', PAGE = { sheet: 0, col: 2, level: 0 };
    let page = tape.add(home, PAGE);
    const step = (lines, say, more) => snap(lines, say, { ...series.now, open: num(page), size: back.ids.length, ...more });
    const paint = () => { [...back.ids, ...forward.ids].forEach(id => { at[id].lane = IN; }); at[page].lane = NOW; };
    const note = () => { vars.stackBack = quote([...back.ids].reverse()); vars.stackForward = quote([...forward.ids].reverse()); vars.page = num(page); };
    // the page that is open goes on one stack, and the top of the other one opens
    const turn = (to, from) => { to.push(page); page = from.pop(); Object.assign(at[page], PAGE); };
    paint();
    step(['home', 'page', 'make'], `The browser opens on ${w(NOW, home)}. Both stacks are empty.`);
    note();
    for (const call of list) {
      const [name, x] = call, was = page;
      series.begin(name === 'visit' ? NEW : name === 'back' ? NOW : IN, callText(call));
      if (name === 'visit') {
        const cut = [...forward.ids];
        back.push(page);
        page = tape.add(x, PAGE);
        if (!keep) while (forward.ids.length) hide(forward.pop());
        paint();
        at[page].lane = NEW;
        if (keep) cut.forEach(id => { at[id].lane = BAD; });
        vars.visit = `url = ${x}`;
        note();
        step(['open', 'leave', ...keep ? [] : ['clear'], 'visit'], `${w(NEW, x)} opens, and ${num(was)} goes on back.${cut.length ? keep ? ` But forward still has ${cut.length === 1 ? w(BAD, num(cut[0])) : `${w(BAD, `${cut.length} pages`)} from before`}.` : ' Nothing comes after it, so forward is cleared.' : ''}`, { ids: [page, was, ...cut], bad: keep && cut.length > 0 });
        delete vars.visit;
      } else {
        const [to, from] = name === 'back' ? [forward, back] : [back, forward];
        for (let i = 0; i < x && from.ids.length; i++) {
          const left = page;
          turn(to, from);
          paint();
          vars[name] = `steps = ${x - i - 1}`;
          note();
          step([name === 'back' ? 'fromBack' : 'fromForward', name === 'back' ? 'toForward' : 'toBack', `${name}Loop`, name], `${num(left)} goes on ${name === 'back' ? 'forward' : 'back'}, and ${w(NOW, num(page))} comes from the top of ${name}.`, { ids: [left, page] });
        }
        delete vars[name];
        const { id, right } = series.give(num(page), page);
        paint();
        if (!right) at[page].lane = BAD;
        step([`${name}Ret`, name], !right ? `${name} returns ${w(BAD, num(page))}, but it should be ${series.want()}.` : was === page ? `${name} is an empty stack, so the browser stays on ${w(NOW, num(page))}.` : `${name} returns the page that is open now, ${w(NOW, num(page))}.`, { on: 1, ids: [id, page], bad: !right });
      }
      series.end();
    }
    const wrong = series.wrong();
    paint();
    step(['page'], wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because forward still led to pages from before.`
      : keep ? 'Right by luck: nobody went to a page that should have been gone.' : 'Done. The open page always stood between the pages before it and those after it.', { on: 1, bad: wrong > 0 });
  }
  tape.close(all);
  return { kind, home, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, right: !series.wrong() };
}
