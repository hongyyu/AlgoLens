/* The page of algorithm types: a sheet for every type in catalog.js, and the questions of the type that is open.
   The part of the address after the # says which type that is, so each one has its own link and Back works.
   The page loads this file in its <head> and calls drawTypes() where the types go, so they are there from the first frame. */

const slug = name => name.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/[ -]+/g, '-');        // "Sort List" is sort-list, here and in LeetCode's links
const known = n => QUESTIONS[n] || console.error(`catalog.js: ${n} is in a type but not in QUESTIONS`);
const groupsOf = ({ questions }) => Object.entries(Array.isArray(questions) ? { '': questions } : questions).map(([title, numbers]) => [title, numbers.filter(known)]);
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
const types = Object.values(TYPES).flat();
types.forEach((type, i) => { Object.assign(type, { id: slug(type.name), depth: i / (types.length - 1), numbers: groupsOf(type).flatMap(([, numbers]) => numbers) }); });
const openType = () => types.find(type => type.id === location.hash.slice(1));

const BADGE = '<i>3D</i>', LOCK = '<svg viewBox="0 0 24 24" role="img" aria-label="LeetCode Premium"><title>LeetCode Premium</title><path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10zM9 10h6V7.5a3 3 0 0 0-6 0z"/></svg>';

function sheet({ id, name, about, depth, numbers }, i) {
  const pages = numbers.filter(n => PAGES[n]).length;
  return `<li style="--i:${i}"><a class="sheet" href="#${id}" style="--depth:${depth}"><b>${name}</b><span>${about}</span><small>${pages ? `<i>${pages} in 3D</i> ` : ''}${numbers.length}<em> questions</em></small></a></li>`;
}

function row(n) {
  const [name, level, premium] = QUESTIONS[n], page = PAGES[n];
  return `<li><a href="${page ? `${page.folder}/index.html` : `https://leetcode.com/problems/${slug(name)}/`}"><small>${n}</small><b>${name}</b>${page ? BADGE : premium ? LOCK : ''}<span class="${slug(level)}">${level}</span></a></li>`;
}

const cover = ({ folder, picture }) => `<picture><source data-dark srcset="${folder}/cover-dark.webp" media="(prefers-color-scheme: dark)"><img src="${folder}/cover.webp" width="1650" height="1089" loading="lazy" alt="${picture}"></picture>`;

function card(n) {
  const { folder, about } = PAGES[n];
  return `<li class="sheet">${cover(PAGES[n])}
    <h2><a href="${folder}/index.html">${QUESTIONS[n][0]}</a></h2><p>${about}</p></li>`;
}

function mini(n) {
  const [name, level] = QUESTIONS[n];
  return `<li><a href="${PAGES[n].folder}/index.html">${cover(PAGES[n])}<b>${name}</b><small>${n}</small><span class="${slug(level)}">${level}</span></a></li>`;
}

// a type with more questions than this has small cards in its groups instead of large ones above them, or its list would be far down
const FEW = 8;

function page(type) {
  const { id, name, about, depth, numbers } = type, pages = numbers.filter(n => PAGES[n]), few = numbers.length <= FEW;
  const list = (tag, line, numbers) => numbers.length ? `<ul class="${tag}">${numbers.map(line).join('')}</ul>` : '';
  return `<article id="type-${id}" style="--depth:${depth}" hidden>
    <h1 tabindex="-1">${name}</h1>
    <p class="lead">${about}</p>
    <p class="key">${pages.length === numbers.length ? 'Every question opens here, in 3D.' : `Questions open on LeetCode.${!pages.length ? '' : few ? ` ${BADGE} opens here.` : ' The ones with a picture open here, in 3D.'}`}${numbers.some(n => QUESTIONS[n][2] && !PAGES[n]) ? ` ${LOCK} needs LeetCode Premium.` : ''}</p>
    ${few ? list('cards', card, pages) : ''}
    ${groupsOf(type).map(([title, group]) => `<section class="sheet">${title ? `<h2>${title}</h2>` : ''}${few ? list('rows', row, group) : list('minis', mini, group.filter(n => PAGES[n])) + list('rows', row, group.filter(n => !PAGES[n]))}</section>`).join('')}
  </article>`;
}

function drawTypes() {
  document.querySelector('main').innerHTML = `<nav aria-label="Algorithm types">${Object.entries(TYPES).map(([title, list]) => `<h2>${title}</h2><ul>${list.map(sheet).join('')}</ul>`).join('')}</nav>${types.map(page).join('')}`;
  show();
}

let last, down = 0, swiped = false;                    // the type that was opened last, how far down its sheet was, and whether a swipe on a phone already moved the page
function keep(type) {
  last?.classList.remove('last');
  last = document.querySelector(`nav a[href="#${type.id}"]`);
  last.classList.add('last');
}

function show() {
  const open = openType();
  if (open) keep(open);
  root.classList.toggle('open', !!open);
  document.title = `${open ? open.name : 'Algorithm types'}, Kiwiledge`;
  document.querySelectorAll('article').forEach(a => { a.hidden = a.id !== `type-${open?.id}`; });
  document.querySelectorAll('nav a').forEach(a => { a.ariaCurrent = open && a === last ? 'page' : null; });
}

document.addEventListener('click', e => { if (!openType() && e.target.closest('nav a')) down = scrollY; });
addEventListener('popstate', e => { swiped = !!e.hasUAVisualTransition; });
addEventListener('hashchange', () => {
  const open = openType(), turn = () => {
    show();
    scrollTo(0, open ? 0 : down);
    (open ? document.querySelector(`#type-${open.id} h1`) : last)?.focus({ preventScroll: true });
  };
  if (open && !root.classList.contains('open')) keep(open);                 // before the change, so it is this sheet that glides
  if (document.startViewTransition && !calm.matches && !swiped) document.startViewTransition(turn).ready.catch(() => { /* the next one started already */ }); else turn();
});
root.classList.toggle('open', !!openType());           // now, before there is a body to draw, so the wrong half never flashes
