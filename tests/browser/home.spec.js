/* The main page: the way into the algorithm types, and the cube that solves itself. home.js draws it, and solver.js is tested in tests/unit. */
import { button, expect, test } from './site.js';

const HOME = 'index.html';
const wayIn = page => page.getByRole('link', { name: 'Choose an algorithm type' });
const picture = page => page.locator('#room img');

test('the button leads to the algorithm types', async ({ page }) => {
  await page.goto(HOME);
  await expect(page).toHaveTitle('Kiwiledge');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kiwiledge');
  await wayIn(page).click();
  await expect(page).toHaveURL(/\/types\.html$/);
  await expect(page.getByRole('navigation', { name: 'Algorithm types' })).toBeVisible();
});

test('the address a type had before it moved leads to where it is now', async ({ page }) => {
  await page.goto('index.html#linked-list');
  await expect(page).toHaveURL(/\/types\.html#linked-list$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Linked list');
  await page.goto(HOME);
  await page.evaluate(() => { location.hash = 'trie'; });              // typed while the main page is open
  await expect(page).toHaveURL(/\/types\.html#trie$/);
});

test('without three.js there is a picture, light or dark like the page, and the way in works', async ({ page }) => {
  await page.goto(HOME);
  await expect(picture(page)).toHaveAttribute('src', /\/cover\.webp$|^algorithms\/sort-list\/cover\.webp$/);
  await expect(picture(page)).toHaveJSProperty('complete', true);
  await button(page, 'Switch to dark').click();
  await expect(picture(page)).toHaveAttribute('src', /cover-dark\.webp$/);
  await expect(page.locator('#pause')).toBeHidden();
  await wayIn(page).click();
  await expect(page).toHaveURL(/\/types\.html$/);
});

/* The browser of these tests draws with the processor. There the cube stands still at first, and a small window saves time. */
test.describe('the cube', () => {
  test.use({ three: true, viewport: { width: 900, height: 560 } });
  test.describe.configure({ timeout: 90_000 });

  const show = async page => { await page.goto(HOME); await expect(page.locator('#stage')).toHaveClass('on', { timeout: 30_000 }); };
  // this browser, but it says that it has a real graphics chip
  const pretend = page => page.addInitScript(() => {
    const NAME = 0x9246, { getParameter } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.getParameter = function (what) { return what === NAME ? 'A real graphics chip' : getParameter.call(this, what); };
  });

  /* For the tests: look() draws the cube and gives the pixels of a small copy of it. pass(seconds) lets that much time go by at once, without
     the pixels, which take most of the time. astray() counts the coloured sides that are not on the side of the cube with their colour. */
  test.beforeEach(({ page }) => page.addInitScript(() => {
    const pieces = [];
    let ids;
    document.addEventListener('load', e => {               // before the page hears it
      if (e.target.id !== 'three') return;
      const { setMatrixAt } = THREE.InstancedMesh.prototype;
      THREE.InstancedMesh.prototype.setMatrixAt = function (i, matrix) { pieces[i] = [...matrix.elements]; ids = this.geometry.attributes; return setMatrixAt.call(this, i, matrix); };
    }, true);
    window.astray = () => pieces.flatMap((m, i) => [[ids.aPlus, 1], [ids.aMinus, -1]].flatMap(([{ array }, way]) => [0, 1, 2].filter(axis => {
      const colour = array[i * 3 + axis], faces = [0, 1, 2].map(k => Math.round(m[axis * 4 + k] * way)), side = faces.findIndex(Boolean);
      return colour && colour !== side * 2 + (faces[side] > 0 ? 2 : 1);
    }))).length;
    window.look = () => {
      cube.draw(pose);
      const copy = Object.assign(document.createElement('canvas'), { width: 300, height: 200 }).getContext('2d');
      copy.drawImage(document.querySelector('#stage canvas'), 0, 0, 300, 200);
      return [...copy.getImageData(0, 0, 300, 200).data];
    };
    window.pass = async (seconds, until = () => false) => {
      const GL = WebGL2RenderingContext.prototype, { drawElements, drawElementsInstanced } = GL;
      GL.drawElements = GL.drawElementsInstanced = () => {};
      for (let t = 0; t < seconds && !until(); t += .05) {
        cancelAnimationFrame(raf);
        frame(last + 50);
        for (let i = 0; i < 4; i++) await null;        // the next movement begins
      }
      Object.assign(GL, { drawElements, drawElementsInstanced });
    };
  }));

  test('it is mixed up at first, solves itself, and does it again', async ({ page }) => {
    await show(page);
    expect(await page.evaluate(() => { cube.draw(pose); return astray(); })).toBeGreaterThan(20);
    await button(page, 'Play the cube').click();
    for (const round of ['first', 'second']) {
      const left = await page.evaluate(async () => { await pass(60, () => pose.twirl > 1); return { astray: astray(), celebrates: pose.twirl > 1 }; });
      expect(left, `the ${round} time`).toEqual({ astray: 0, celebrates: true });
      await page.evaluate(() => pass(6));              // past the pause, and into mixing it up again
      expect(await page.evaluate(() => astray())).toBeGreaterThan(5);
    }
  });

  test('it moves at once on a graphics chip, but not for people who want less motion', async ({ page }) => {
    await pretend(page);
    await show(page);
    await expect(button(page, 'Pause the cube')).toBeVisible();
    await expect.poll(() => page.evaluate(() => pose.yaw)).toBeGreaterThan(-.6);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await show(page);
    await expect(button(page, 'Play the cube')).toBeVisible();
    expect(await page.evaluate(() => [playing, pose.yaw, pose.spread])).toEqual([false, -.62, 1]);
    await button(page, 'Play the cube').click();
    await expect.poll(() => page.evaluate(() => pose.yaw)).toBeGreaterThan(-.6);
  });

  test('Pause stops it, and a drag still turns it, also from beside the words', async ({ page }) => {
    await show(page);
    await button(page, 'Play the cube').click();
    await page.evaluate(() => pass(3));
    await button(page, 'Pause the cube').click();
    const now = () => page.evaluate(() => ({ yaw: pose.yaw, tilt: pose.tilt, angle: pose.angle })), before = await now();
    await page.waitForTimeout(300);
    expect(await now()).toEqual(before);
    for (const [x, y] of [[650, 250], [300, 60]]) {
      const { yaw, tilt } = await now();
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 100, y + 20);
      await page.mouse.up();
      const after = await now();
      expect(after.yaw).toBeCloseTo(yaw + .8);
      expect(after.tilt).toBeCloseTo(tilt + .1);
    }
    await page.mouse.move(700, 300);                   // let go
    expect((await now()).yaw).toBeCloseTo(before.yaw + 1.6);
  });

  test('let go of while it moves, it spins on, but not when it was held still first', async ({ page }) => {
    await show(page);
    await page.evaluate(() => { cube.draw = () => {}; });              // drawing here is so slow that every hand would seem to rest
    const fling = async wait => {
      await page.mouse.move(600, 250);
      await page.mouse.down();
      for (let x = 620; x <= 760; x += 20) await page.mouse.move(x, 250);
      await page.waitForTimeout(wait);
      await page.mouse.up();
      return page.evaluate(() => speed);
    };
    expect(await fling(0)).toBeGreaterThan(1);
    expect(await fling(200)).toBe(0);
  });

  test('with nobody there for three minutes it rests, solved, until the mouse moves', async ({ page }) => {
    await show(page);
    await button(page, 'Play the cube').click();
    const state = () => page.evaluate(() => ({ playing, resting }));
    await page.evaluate(async () => { await pass(200, () => quiet > 180); await pass(60, () => resting); });
    expect(await state()).toEqual({ playing: false, resting: true });
    expect(await page.evaluate(() => astray())).toBe(0);
    await page.mouse.move(100, 100);
    await page.mouse.move(120, 110);
    await expect.poll(state).toEqual({ playing: true, resting: false });
    await button(page, 'Pause the cube').click();      // one that was paused stays paused
    await page.mouse.move(300, 200);
    expect(await state()).toEqual({ playing: false, resting: false });
  });

  test('it goes dark and light with the page, and is the same again afterwards', async ({ page }) => {
    await show(page);
    const day = await page.evaluate(() => look());
    await button(page, 'Switch to dark').click();
    const night = await page.evaluate(() => look());
    expect(day[0]).toBeGreaterThan(200);
    expect(night[0]).toBeLessThan(60);
    await button(page, 'Switch to light').click();
    expect(await page.evaluate(() => look())).toEqual(day);
  });

  test('the colours on the ground are those of the cube as it stands now', async ({ page }) => {
    await show(page);
    const changed = await page.evaluate(() => {
      look();
      const settled = look();
      Object.assign(pose, { spread: 2 });
      look();
      Object.assign(pose, { spread: 1 });
      return look().filter((v, i) => v !== settled[i]).length;           // drawn once, it has to be right already
    });
    expect(changed).toBe(0);
  });

  test('a graphics chip that forgets everything draws the same cube again', async ({ page }) => {
    await show(page);
    const before = await page.evaluate(() => look());
    await page.evaluate(async () => {
      const canvas = document.querySelector('#stage canvas'), memory = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
      const heard = name => new Promise(done => canvas.addEventListener(name, () => setTimeout(done), { once: true }));
      const lost = heard('webglcontextlost');
      memory.loseContext();
      await lost;
      const back = heard('webglcontextrestored');
      memory.restoreContext();
      await back;
    });
    expect(await page.evaluate(() => look())).toEqual(before);
  });

  test('it fills the window at any size, and gets fewer pixels when the chip cannot keep up', async ({ page }) => {
    await pretend(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await show(page);
    const width = () => page.evaluate(() => document.querySelector('#stage canvas').width);
    for (const [w, h] of [[390, 700], [900, 560]]) {
      await page.setViewportSize({ width: w, height: h });
      await expect.poll(width).toBe(w);
    }
    await page.evaluate(() => { const { draw } = cube; cube.draw = () => {}; for (let i = 0; i < 21; i++) frame(last + 50); cube.draw = draw; });      // 21 frames in a row at 20 a second
    expect(await width()).toBe(675);
  });

  test('without WebGL there is a picture instead', async ({ page, problems }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(HOME);
    await expect(picture(page)).toBeVisible();
    await expect(page.locator('#pause')).toBeHidden();
    expect(problems.splice(0)).toEqual(['THREE.WebGLRenderer: Error creating WebGL context.']);
  });
});
