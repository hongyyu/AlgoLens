/* The 3D view: algorithms/shared/scene.js and look.js, and the end of player.js that puts the scene on the page.
   The browser of these tests draws with the processor, so a scene takes a second or two to appear and a small window saves time. */
import { button, expect, goTo, idea, PAGES, QUESTIONS, step, test, versions } from './site.js';

test.use({ three: true, viewport: { width: 1000, height: 640 } });
test.describe.configure({ timeout: 90_000 });

const SORT = 'algorithms/sort-list/index.html', MERGE = 'algorithms/merge-intervals/index.html', HEAP = 'algorithms/kth-largest-element-in-an-array/index.html', PAIRS = 'algorithms/largest-number/index.html', AVERAGE = 'algorithms/moving-average-from-data-stream/index.html';
const COURSES = 'algorithms/course-schedule/index.html', ISLANDS = 'algorithms/number-of-islands/index.html';
const REVERSE = 'algorithms/reverse-linked-list/index.html', CYCLE = 'algorithms/linked-list-cycle/index.html', RANGE = 'algorithms/find-first-and-last-position-of-element-in-sorted-array/index.html';
const canvas = page => page.locator('#stage canvas');
const ready = page => expect(page.locator('#views')).toBeVisible({ timeout: 30_000 });
const show = async (page, url) => {
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);     // the numbers on the blocks are drawn again when their font arrives
  await ready(page);
  await idea(page);                                    // on the first step nothing has a colour yet
};
const camera = page => page.evaluate(() => scene.camera());
// lets every movement finish, and the camera take its last hair's breadth
const settle = page => page.evaluate(() => { for (let i = 0; i < 60 && scene.update(.25); i++); scene.update(.25); });

/* look() is there for the tests: it lets every movement finish, like settle(), and gives the pixels of a small copy of the picture.
   look(false) only lets a quarter of a second pass.
   It draws and reads in one go, because a canvas forgets its picture once the browser has shown it. */
test.beforeEach(({ page }) => page.addInitScript(() => {
  window.look = (wait = true) => {
    for (let i = 0; wait && i < 60 && scene.update(.25); i++);
    scene.update(.25);
    const copy = Object.assign(document.createElement('canvas'), { width: 400, height: 300 }).getContext('2d');
    copy.drawImage(document.querySelector('#stage canvas'), 0, 0, 400, 300);
    return copy.getImageData(0, 0, 400, 300).data;
  };
}));

// how many pixels have the strong blue, pink and amber of the blocks, and how light the corner is
const picture = page => page.evaluate(() => {
  const pixels = look(), hues = { less: [31, 92, 246], equal: [223, 15, 92], greater: [255, 171, 31] }, seen = { less: 0, equal: 0, greater: 0, corner: pixels[0] };
  for (let i = 0; i < pixels.length; i += 4) for (const name in hues) if (Math.hypot(...hues[name].map((c, k) => c - pixels[i + k])) < 70) seen[name]++;
  return seen;
});
const PLAIN = { less: 0, equal: 0, greater: 0 }, SOME = 60;            // a block covers a few hundred of these pixels

for (const [number, { folder }] of Object.entries(PAGES)) test(`${QUESTIONS[number][0]}: at every step of every version, every block stands where layout.js puts it, and is as large as it says`, async ({ page }) => {
  await show(page, `${folder}/index.html`);
  await expect(page.locator('#no3d')).toBeHidden();
  expect(await page.evaluate(() => scene.detail)).toBe(0);             // the simplest look, because the processor has to draw it
  const wrong = await page.evaluate(() => {
    for (const draw of ['drawElements', 'drawElementsInstanced']) WebGL2RenderingContext.prototype[draw] = () => {};       // all but the pixels, which take most of the time
    const { updateMatrix } = THREE.Object3D.prototype, drawn = new Set;
    THREE.Object3D.prototype.updateMatrix = function () { drawn.add(this); updateMatrix.call(this); };                     // everything three.js is about to draw
    return [...document.querySelectorAll('#tabs button')].flatMap(tab => {
      tab.click();
      return run.steps.flatMap((s, i) => {
        drawn.clear();
        go(i, 0);
        scene.update(.05);
        const groups = [...drawn].filter(object => object.isGroup), near = (a, b) => Math.abs(a - b) < 1e-4;
        const fits = ({ children }, { w, h }) => { const { geometry } = children.find(part => part.castShadow); geometry.computeBoundingBox(); const { min, max } = geometry.boundingBox; return near(max.x - min.x, w) && near(max.y - min.y, h); };
        const lost = layout.blocks(run).map(({ w, h }, id) => ({ w, h, ...layout.place(run, s, id) })).filter(place => !groups.some(group => group.position.distanceTo(place) < 1e-6 && (place.gone || fits(group, place))));
        return lost.length ? [`${lost.length} blocks at step ${i} of ${tab.querySelector('b').textContent}`] : [];
      });
    });
  });
  expect(wrong).toEqual([]);                           // and an error in the console would fail the test too
});

test('blocks take the colour of the part they are in', async ({ page }) => {
  await show(page, SORT);
  const { less, equal, greater } = await picture(page);                  // one block is less, two are equal, three are greater
  expect(less).toBeGreaterThan(SOME);
  expect(equal).toBeGreaterThan(less);
  expect(greater).toBeGreaterThan(equal);
  await page.keyboard.press('Home');
  expect(await picture(page)).toMatchObject(PLAIN);
  await page.keyboard.press('End');
  expect(await picture(page)).toMatchObject(PLAIN);
});

test('the current interval is amber, the last block blue, and what a mistake loses pink', async ({ page }) => {
  await show(page, MERGE);
  const { less, equal, greater } = await picture(page);
  expect(Math.min(less, greater)).toBeGreaterThan(SOME);
  expect(equal).toBe(0);
  await versions(page).filter({ hasText: 'No sort' }).click();
  await idea(page);
  await button(page, 'Next step').click();
  await expect(page.locator('#say')).toHaveText(/is lost/);
  expect((await picture(page)).equal).toBeGreaterThan(SOME);
});

/* What the picture is made of. Each part is taken away in turn, in the page, and then the picture has to miss it. */
const PARTS = {
  [SORT]: {
    'the next pointers': () => run.steps.forEach(s => s.next.fill(-1)),
    'the outline of the running call': () => { const { focus } = layout; layout.focus = (...all) => ({ ...focus(...all), on: -1 }); },
    'the sheet filled in by a call that runs': () => { const { sheets } = layout; layout.sheets = run => sheets(run).map(sheet => ({ ...sheet, start: Infinity })); },
    'the trays of a split': () => { const { sheets } = layout; layout.sheets = run => sheets(run).map(sheet => ({ ...sheet, zones: [] })); },
    'the numbers on the blocks': () => { const { blocks } = layout; layout.blocks = run => blocks(run).map(block => ({ ...block, marks: [' '] })); }
  },
  [MERGE]: {
    'the pane at the end of the last block': () => { layout.line = () => null; },
    'the ruler': () => { layout.ruler = () => null; },
    'the places intervals came from and the blocks they cover': () => { layout.trays = () => ({}); }
  }
};
for (const [url, parts] of Object.entries(PARTS)) test(`${url.split('/')[1]}: every part of the scene is in the picture`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });                // nothing to wait for
  await show(page, url);
  await page.evaluate(() => {
    const whole = look(), kept = { ...layout }, at = step;
    window.changed = () => {
      scene.setTrace(run, true);
      scene.show(at, 0);
      const now = look();
      return now.filter((_, i) => i % 4 === 0 && Math.hypot(now[i] - whole[i], now[i + 1] - whole[i + 1], now[i + 2] - whole[i + 2]) > 12).length;
    };
    window.putBack = () => { Object.assign(layout, kept); run = makeRun(); };
  });
  for (const [name, takeAway] of Object.entries(parts)) {
    await page.evaluate(takeAway);
    expect(await page.evaluate(() => changed()), name).toBeGreaterThan(SOME);
    await page.evaluate(() => putBack());
  }
  expect(await page.evaluate(() => changed())).toBe(0);
});

/* How many pixels of a small copy change when something is done to the scene. */
const differ = (page, before, after) => page.evaluate(([before, after]) => {
  const run = code => { new Function(code)(); return look(); }, a = run(before), b = run(after);
  return a.filter((_, i) => i % 4 === 0 && Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]) > 12).length;
}, [before, after]);

test('the lines of a tree are in the picture, and are gone with it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await show(page, HEAP);
  await versions(page).filter({ hasText: 'Min-heap' }).click();
  await idea(page);
  expect(await page.evaluate(() => run.steps[step].edges.length)).toBeGreaterThan(1);
  await page.evaluate(() => { window.lines = layout.edges; });
  expect(await differ(page, '', 'layout.edges = () => []; scene.show(step, 0);')).toBeGreaterThan(SOME);
  expect(await differ(page, 'layout.edges = window.lines; scene.show(step, 0);', 'scene.setTrace(run, true); scene.show(step, 0);')).toBe(0);
  await versions(page).filter({ hasText: 'Quickselect' }).click();       // an array has none
  await idea(page);
  expect(await differ(page, '', 'layout.edges = () => []; scene.show(step, 0);')).toBe(0);
});

test('a line with a colour of its own has it, and an arrow has a head as well', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await show(page, COURSES);
  await page.evaluate(() => { window.lines = layout.edges; });
  const only = change => `layout.edges = (run, s) => window.lines(run, s).map(([a, b, lane, head]) => ${change}); scene.show(step, 0);`;
  expect(await page.evaluate(() => run.steps[step].edges.some(([,, lane, head]) => lane === GREATER && head))).toBe(true);
  expect(await differ(page, '', only('[a, b, lane, false]')), 'without their heads').toBeGreaterThan(20);
  expect(await differ(page, only('[a, b, lane, head]'), only('[a, b, IN, head]')), 'without their colour').toBeGreaterThan(20);
  expect(await differ(page, only('[a, b, lane, head]'), 'layout.edges = window.lines; scene.setTrace(run, true); scene.show(step, 0);'), 'the same lines again').toBe(0);
  // new ones grow from one block to the other, and plain ones without a colour are there at once
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const grows = lines => differ(page, `layout.edges = () => []; scene.show(step, 0); look(); layout.edges = ${lines}; scene.show(step, 1); const whole = look; window.look = () => { window.look = whole; return look(false); };`, '');
  expect(await grows('window.lines'), 'while they grow').toBeGreaterThan(SOME);
  expect(await grows('(run, s) => window.lines(run, s).map(([a, b]) => [a, b])'), 'plain ones').toBe(0);
});

test('a block too low for a number on its front has it on top, and a tall one in front', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await show(page, ISLANDS);
  const shown = await page.evaluate(() => {
    const { updateMatrix } = THREE.Object3D.prototype, groups = new Set;
    THREE.Object3D.prototype.updateMatrix = function () { if (this.isGroup) groups.add(this); updateMatrix.call(this); };
    look();
    // of the two numbers of every block, the one that lies flat is on top
    return run.steps[step].at.flatMap(({ gone, h }, id) => {
      const group = gone ? null : [...groups].find(({ position }) => position.distanceTo(layout.place(run, run.steps[step], id)) < 1e-6), [face, lid] = group ? group.children.slice(-2) : [];
      return group ? [[(h ?? run.blocks[id].h) < .3, face.visible && face.material.opacity > .9, lid.visible && lid.material.opacity > .9]] : [];
    });
  });
  expect(shown.some(([low]) => low) && shown.some(([low]) => !low)).toBe(true);
  expect(shown.filter(([low, front, top]) => front === low || top !== low)).toEqual([]);
});

test('two nodes that point at each other have an arc each, and one that points at itself has a loop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const link = (id, to) => `run.steps[step].next[${id}] = ${to}; scene.show(step, 0);`;
  const seen = async (id, to) => expect(await differ(page, link(id, to), link(id, -1)), `the link of ${id}`).toBeGreaterThan(SOME);
  await show(page, REVERSE);
  await versions(page).filter({ hasText: 'Old link left in' }).click();
  await page.keyboard.press('End');
  expect(await page.evaluate(() => run.steps[step].next)).toEqual([1, 0, 1, 2, 3]);
  await seen(0, 1);
  await page.evaluate(link(0, 1));
  await seen(1, 0);
  await show(page, CYCLE);
  await page.locator('#pos').fill('7');                // the last node
  await page.locator('#pos').press('Enter');
  expect(await page.evaluate(() => run.steps[step].next.at(-1))).toBe(7);
  await seen(7, 7);
});

test('a step looks the same whichever step was shown before it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });           // after dark, places on a sheet have an outline that shines
  for (const url of [PAIRS, MERGE, REVERSE]) {
    await show(page, url);
    const fresh = 'scene.setTrace(run, true); scene.show(step, 0);';
    for (const [from, to] of await page.evaluate(() => [[step, step + 1], [step + 1, step], [run.steps.length - 1, 1]])) {
      expect(await differ(page, `go(${from}, 0); look(); go(${to}, 0);`, fresh), `${url}, from step ${from} to ${to}`).toBe(0);
    }
  }
});

test('the names stand by the blocks they belong to, clear of the playback pane', async ({ page }) => {
  const tags = async () => Object.fromEntries(await page.locator('.tag').evaluateAll(tags => tags.filter(tag => tag.style.opacity !== '0').map(tag => {
    const { x, y, bottom } = tag.getBoundingClientRect();
    return [tag.textContent, { x, y, bottom }];
  })));
  await show(page, SORT);
  await settle(page);
  const { head, less, equal, greater, ...others } = await tags(), pane = await page.locator('#dock').boundingBox(), stage = await page.locator('#stage').boundingBox();
  expect(others).toEqual({});
  expect(less.x).toBeLessThan(equal.x);                // the parts lie in order, and head is at the back
  expect(equal.x).toBeLessThan(greater.x);
  expect(head.y).toBeLessThan(Math.min(less.y, equal.y, greater.y));
  for (const tag of [head, less, equal, greater]) expect(tag.y > stage.y && tag.bottom < pane.y).toBe(true);
  await page.keyboard.press('End');
  await settle(page);
  expect(Object.keys(await tags())).toEqual(['newHead', 'newTail']);
});

test('the name of a sheet covers no block of the sheet below it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });               // on a phone a name is as wide as three blocks
  await show(page, AVERAGE);
  await settle(page);
  const covered = await page.evaluate(() => {
    look();
    const stage = document.querySelector('#stage canvas'), at = stage.getBoundingClientRect(), k = stage.width / at.width;
    return Object.fromEntries([...document.querySelectorAll('.tag')].filter(tag => tag.style.opacity !== '0').map(tag => {
      const { x, y, width, height } = tag.getBoundingClientRect(), under = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
      under.drawImage(stage, (x - at.x) * k, (y - at.y) * k, width * k, height * k, 0, 0, width, height);
      const pixels = under.getImageData(0, 0, width, height).data;
      let blue = 0;
      for (let i = 0; i < pixels.length; i += 4) if (Math.hypot(pixels[i] - 31, pixels[i + 1] - 92, pixels[i + 2] - 246) < 70) blue++;
      return [tag.textContent, blue];
    }));
  });
  expect(covered).toEqual({ stream: 0, window: 0, returns: 0 });
});

test('on a phone, no name lies under the view buttons, from the side or from above', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await show(page, RANGE);
  const hidden = () => page.evaluate(() => run.steps.flatMap((s, i) => {                // low, mid and high, which stand one above the other when they meet
    go(i, 0);
    scene.update(.25);
    const { left, right, top, bottom } = document.getElementById('views').getBoundingClientRect();
    return [...document.querySelectorAll('.tag')].filter(tag => { const at = tag.getBoundingClientRect(); return tag.style.opacity !== '0' && at.right > left && at.left < right && at.bottom > top && at.top < bottom; }).map(tag => `${tag.textContent} at step ${i}`);
  }));
  expect(await hidden()).toEqual([]);
  await button(page, 'From above').click();
  expect(await hidden()).toEqual([]);
});

test('dragging turns the view, and Reset view turns it back', async ({ page }) => {
  await show(page, SORT);
  await settle(page);
  const before = await camera(page), { x, y } = await canvas(page).boundingBox(), reset = button(page, 'Reset view');
  await expect(reset).toBeHidden();
  await page.mouse.move(x + 60, y + 100);
  await page.mouse.down();
  await page.mouse.move(x + 160, y + 130);
  await page.mouse.up();
  const { az, el } = await camera(page);
  expect(az).toBeCloseTo(before.az - .6);
  expect(el).toBeCloseTo(before.el + .18);
  await page.mouse.move(x + 300, y + 200);             // let go
  expect((await camera(page)).az).toBe(az);
  await reset.click();
  await settle(page);
  expect(await camera(page)).toEqual(before);
  await expect(reset).toBeHidden();
});

test('the wheel zooms in on the pointer, and dragging with shift or the right button moves the scene', async ({ page }) => {
  await show(page, SORT);
  await settle(page);
  const before = await camera(page), { x, y } = await canvas(page).boundingBox();
  const drag = async ([x0, y0], [x1, y1], how) => { await page.mouse.move(x + x0, y + y0); await page.mouse.down(how); await page.mouse.move(x + x1, y + y1); await page.mouse.up(how); };
  await page.mouse.move(x + 200, y + 150);
  await page.mouse.wheel(0, -300);
  await expect.poll(async () => (await camera(page)).z).toBeGreaterThan(before.z * 1.3);
  await expect(button(page, 'Reset view')).toBeVisible();
  for (const right of [false, true]) {
    const near = await camera(page);
    if (!right) await page.keyboard.down('Shift');
    await drag([200, 100], [260, 140], { button: right ? 'right' : 'left' });
    if (!right) await page.keyboard.up('Shift');
    const moved = await camera(page);
    expect([moved.az, moved.el, moved.z]).toEqual([near.az, near.el, near.z]);
    expect((near.a - moved.a) * near.z).toBeCloseTo(60);
    expect((moved.b - near.b) * near.z).toBeCloseTo(40);
  }
  const near = await camera(page);                     // turned this close, it goes round what is in the middle, so turning back is the same view again
  await drag([100, 100], [180, 120]);
  expect((await camera(page)).a).not.toBeCloseTo(near.a);
  await drag([180, 120], [100, 100]);
  for (const k of ['a', 'b', 'z', 'az', 'el']) expect((await camera(page))[k], k).toBeCloseTo(near[k]);
  await page.mouse.move(x + 200, y + 150);
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, -1000);
  await expect.poll(async () => (await camera(page)).z).toBe(260);     // as close as it goes
});

test('where the page itself scrolls, the wheel is left to it, but a pinch on a trackpad still zooms', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await show(page, SORT);
  await settle(page);
  const { z } = await camera(page), down = () => page.evaluate(() => scrollY);
  await canvas(page).hover();
  await page.mouse.wheel(0, 100);
  await expect.poll(down).toBe(100);
  expect((await camera(page)).z).toBe(z);
  await page.keyboard.down('Control');                 // the way browsers report that pinch
  await page.mouse.wheel(0, -30);
  await page.keyboard.up('Control');
  await expect.poll(async () => (await camera(page)).z).toBeGreaterThan(z * 1.2);
  expect(await down()).toBe(100);
});

test('From above looks straight down, and From the side goes back', async ({ page }) => {
  await show(page, MERGE);
  await settle(page);
  const before = await camera(page);
  await button(page, 'From above').click();
  await settle(page);
  expect(await camera(page)).toMatchObject({ az: 0, el: 1.53, top: true });
  await expect(button(page, 'From the side')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'From the side').click();
  await settle(page);
  expect(await camera(page)).toEqual(before);
  await expect(button(page, 'From above')).toHaveAttribute('aria-pressed', 'false');
});

test.describe('with fingers', () => {
  test.use({ hasTouch: true });

  test('one finger turns the view and two zoom it', async ({ page, context }) => {
    await show(page, SORT);
    await settle(page);
    const before = await camera(page), { x, y } = await canvas(page).boundingBox(), screen = await context.newCDPSession(page);
    const touch = (type, ...points) => screen.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([dx, dy], id) => ({ x: x + dx, y: y + dy, id })) });
    await touch('touchStart', [100, 100]);
    await touch('touchMove', [160, 100]);
    await touch('touchEnd');
    await expect.poll(async () => (await camera(page)).az).toBeCloseTo(before.az - .36);
    await settle(page);
    const { z } = await camera(page);
    await touch('touchStart', [200, 120], [300, 120]);
    await touch('touchMove', [150, 120], [350, 120]);
    await touch('touchEnd');
    await expect.poll(async () => (await camera(page)).z).toBeCloseTo(z * 2);       // twice as far apart, twice as close
  });
});

test('a new list gets new blocks', async ({ page }) => {
  await show(page, SORT);
  const { less, equal, greater } = await picture(page);
  await page.locator('#list').fill('50 -60 70 80 90 10');              // none of the numbers there were before
  await page.locator('#list').press('Enter');
  await versions(page).filter({ hasText: 'First-node pivot' }).click();
  await goTo(page, await page.evaluate(() => run.steps.findIndex(s => s.lines[0] === 'c1')));      // -60 and 10, then 50, then 70, 80 and 90
  const next = await picture(page);
  expect(next).not.toMatchObject({ less, equal, greater });
  expect(Math.min(next.less, next.greater)).toBeGreaterThan(next.equal);
  expect(next.equal).toBeGreaterThan(SOME);
});

test('a list too long to read whole is followed from call to call', async ({ page }) => {
  await show(page, SORT);
  await page.locator('#list').fill(Array.from({ length: 32 }, (_, i) => i).join());
  await page.locator('#list').press('Enter');
  await versions(page).filter({ hasText: 'First-node pivot' }).click();          // on a sorted list it goes 32 calls deep
  await settle(page);
  const whole = await camera(page);
  await goTo(page, await page.evaluate(() => run.calls[20].start + 3));
  await settle(page);
  const near = await camera(page);
  expect(near.z).toBeGreaterThan(whole.z * 1.5);
  await page.keyboard.press('End');
  await settle(page);
  expect((await camera(page)).z).toBeLessThan(near.z / 1.5);           // the result is shown whole again
});

test('blocks travel to their next place, or are there at once for people who want less motion', async ({ page }) => {
  await show(page, SORT);
  await settle(page);
  const moves = () => page.evaluate(() => { go(step + 1); return scene.update(.01); });         // is anything still on its way after a hundredth of a second?
  expect(await moves()).toBe(true);
  await settle(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await moves()).toBe(false);
});

test('the scene goes dark and light with the page', async ({ page }) => {
  await show(page, SORT);
  const day = await picture(page);
  await button(page, 'Switch to dark').click();
  const night = await picture(page);
  expect(day.corner).toBeGreaterThan(200);
  expect(night.corner).toBeLessThan(60);
  expect(Math.min(night.less, night.equal, night.greater)).toBeGreaterThan(SOME);
  await button(page, 'Switch to light').click();
  expect(await picture(page)).toEqual(day);
});

test('the picture always fills its card', async ({ page }) => {
  await show(page, SORT);
  const fits = () => page.evaluate(() => {
    const { width, height } = document.querySelector('#stage canvas'), { clientWidth, clientHeight } = document.getElementById('stage');
    return Math.abs(width - clientWidth * .6) < 1 && Math.abs(height - clientHeight * .6) < 1;       // at this detail it draws six pixels for every ten
  });
  for (const [width, height] of [[1600, 900], [900, 700], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(fits, `${width} × ${height}`).toBe(true);
  }
});

test('a graphics chip that forgets everything gets the scene again, seen the same way', async ({ page }) => {
  await show(page, SORT);
  await button(page, 'From above').click();
  await settle(page);
  const before = await picture(page), old = await canvas(page).elementHandle();
  await page.evaluate(async canvas => {
    const memory = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    memory.loseContext();
    await new Promise(lost => canvas.addEventListener('webglcontextlost', () => setTimeout(lost), { once: true }));
    memory.restoreContext();
  }, old);
  await expect.poll(() => old.evaluate(canvas => canvas.isConnected), { timeout: 30_000 }).toBe(false);
  await expect(canvas(page)).toHaveCount(1);
  expect(await camera(page)).toMatchObject({ top: true });
  expect(await picture(page)).toEqual(before);
});

test('the code and the steps work before the 3D view is there, and it joins at the step that is shown', async ({ page }) => {
  let arrive;
  const wait = new Promise(done => { arrive = done; });
  await page.route('**/three.min.js', async route => { await wait; await route.fallback(); });
  await page.goto(MERGE, { waitUntil: 'commit' });
  await expect(page.locator('#no3d')).toHaveText('Loading the 3D view');
  await expect(step(page)).toHaveValue('0');
  await goTo(page, 10);
  arrive();
  await ready(page);
  const { less, greater } = await picture(page);
  expect(Math.min(less, greater)).toBeGreaterThan(SOME);               // on the first step no bar has a colour yet
});

/* Makes the scene again, and holds the new one back just before it would take over. Then join(page) lets it go on. */
const makeSlowly = page => page.evaluate(() => {
  const make = makeScene;
  makeScene = (...all) => {
    const made = make(...all), { ready } = made;
    made.ready = async () => { await ready(); await new Promise(join => { window.join = join; }); };
    return made;
  };
  mount();
  makeScene = make;
});
const join = async page => { await page.waitForFunction(() => window.join); await page.evaluate(() => window.join()); };

test('a list, a step and a theme chosen while the scene is being made are the ones it shows', async ({ page }) => {
  await show(page, MERGE);
  await makeSlowly(page);
  await page.locator('#list').fill('[1,2],[1,3],[8,9]');
  await page.locator('#list').press('Enter');
  await goTo(page, 4);
  await button(page, 'Switch to dark').click();
  await join(page);
  await expect(canvas(page)).toHaveCount(1);
  const shown = await picture(page);
  expect(shown.corner).toBeLessThan(60);
  expect(Math.min(shown.less, shown.greater)).toBeGreaterThan(SOME);
  await page.evaluate(() => mount());                  // with nothing changing meanwhile
  expect(await picture(page)).toEqual(shown);
});

test('when the scene is made twice at once, the newer one stays, whichever is ready first', async ({ page }) => {
  await show(page, SORT);
  await makeSlowly(page);
  await page.evaluate(() => mount());
  const newer = await page.evaluateHandle(() => scene);
  await join(page);
  await expect(canvas(page)).toHaveCount(1);
  expect(await newer.evaluate(newer => newer === scene)).toBe(true);
});

test('without WebGL it says so, and the code and the steps still work', async ({ page, problems }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto(SORT);
  await expect(page.locator('#no3d')).toHaveText('This browser has WebGL turned off, so there is no 3D view. The code and steps still work.');
  await page.keyboard.press('End');
  await expect(button(page, 'Play again')).toBeVisible();
  expect(problems.splice(0)).toEqual(['THREE.WebGLRenderer: Error creating WebGL context.']);
});

/* How much detail the scene has goes by the graphics chip. This one draws like the others here, but says it is a real one. */
const pretend = page => page.addInitScript(() => {
  const NAME = 0x9246, { getParameter } = WebGL2RenderingContext.prototype;
  WebGL2RenderingContext.prototype.getParameter = function (what) { return what === NAME ? 'A real graphics chip' : getParameter.call(this, what); };
});

test('blocks are really see-through on a good chip, and get simpler when it cannot keep up', async ({ page }) => {
  await pretend(page);
  await show(page, SORT);
  const detail = () => page.evaluate(() => scene.detail), { less, equal, greater } = await picture(page);
  expect(await detail()).toBe(2);
  expect(Math.min(less, equal, greater)).toBeGreaterThan(SOME);
  for (const simpler of [1, 0]) {
    await page.evaluate(() => {                        // 21 frames in a row at 20 a second, without drawing them
      const { update } = scene;
      scene.update = () => false;
      for (let i = 0; i < 21; i++) frame(last + 50);
      scene.update = update;
    });
    await expect.poll(detail, { timeout: 30_000 }).toBe(simpler);
    await expect(canvas(page)).toHaveCount(1);
  }
  expect((await picture(page)).greater).toBeGreaterThan(SOME);
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('blocks are painted to look see-through, which costs less', async ({ page }) => {
    await pretend(page);
    await show(page, SORT);
    expect(await page.evaluate(() => scene.detail)).toBe(1);
    const { less, equal, greater } = await picture(page);
    expect(Math.min(less, equal, greater)).toBeGreaterThan(SOME);
  });
});
