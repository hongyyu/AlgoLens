/* Playback, the timeline, the code panel and what is remembered: algorithms/shared/player.js.
   All of it is the same code on every visualizer, so three pages stand for the others: the two with a layout of their own, and one
   that uses board.js, inputs.js and frame.js. What a page brings itself, its words, code, values and settings, is tested on every one. */
import { button, expect, goTo, PAGES, QUESTIONS, step, test, versions } from './site.js';

const SHARED = ['algorithms/sort-list', 'algorithms/merge-intervals', 'algorithms/remove-element'];
// what stands in the boxes to type in, by the id of each box
const typed = page => page.locator('#listForm input[type=text]').evaluateAll(boxes => Object.fromEntries(boxes.map(({ id, value }) => [id, value])));

for (const [number, { folder }] of Object.entries(PAGES)) test.describe(QUESTIONS[number][0], () => {
  test.beforeEach(({ page }) => page.goto(`${folder}/index.html`));

  test.describe('with less motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });         // then the code panel jumps to a line instead of gliding there

    test('every step of every version shows its words, its line and its values', async ({ page }) => {
      for (const version of await versions(page).all()) {
        await version.click();
        const wrong = await page.evaluate(() => {
          const panel = document.getElementById('lines'), words = document.createElement('p'), marks = kind => [...panel.querySelectorAll(kind)].map(li => li.dataset.k).sort().join();
          return run.steps.flatMap((s, i) => {
            go(i);
            words.innerHTML = s.say;
            const [now, ...near] = s.lines, line = panel.querySelector('.now').getBoundingClientRect(), view = panel.getBoundingClientRect();
            const checks = {
              words: document.getElementById('say').textContent === words.textContent,
              fit: document.querySelector('#say span').offsetHeight <= document.getElementById('say').clientHeight + 2,
              line: marks('.now') === now && marks('.near') === near.sort().join(),
              values: [...panel.querySelectorAll('u')].map(u => u.textContent).sort().join() === Object.values(s.vars).sort().join(),
              'in view': line.top >= view.top && line.bottom <= view.bottom
            };
            return Object.keys(checks).filter(name => !checks[name]).map(name => `${name} of step ${i}`);
          });
        });
        expect(wrong, await version.innerText()).toEqual([]);
      }
    });
  });

  test('it opens on the first step, and so does every version', async ({ page }) => {
    await expect(step(page)).toHaveValue('0');
    const [first, ...others] = await versions(page).all();
    for (const version of [...others, first]) {
      await page.keyboard.press('End');                // wherever the last one was left
      await version.click();
      await expect(step(page), await version.innerText()).toHaveValue('0');
    }
    await page.keyboard.press('End');
    await page.reload();
    await expect(step(page)).toHaveValue('0');
  });

  test('Copy code copies the Java exactly as it is shown', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    for (const version of await versions(page).all()) {
      await version.click();
      await page.locator('#copy').click();
      const shown = await page.locator('#lines code').evaluateAll(lines => lines.map(line => { line = line.cloneNode(true); line.querySelector('u')?.remove(); return line.textContent.trimEnd(); }));
      expect(shown.join('\n')).toMatch(/^(public )?class \w+( extends .+)? \{$/m);
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()), await version.innerText()).toBe(shown.join('\n'));
    }
    await expect(button(page, 'Copied')).toBeVisible();
    await expect(button(page, 'Copy code')).toBeVisible();             // ready for the next time
  });

  test('the list, the version and the speed are still there on the next visit', async ({ page }) => {
    await versions(page).last().click();
    const fill = page.locator('[data-fill]').first(), any = await fill.count() > 0;               // not every page has a button that fills in the input
    if (any) await fill.click();
    await page.getByLabel('Speed').selectOption('4');
    const now = await typed(page);
    await page.reload();
    await expect.poll(() => typed(page)).toEqual(now);
    await expect(versions(page).last()).toHaveAttribute('aria-pressed', 'true');
    if (any) await expect(fill).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('Speed')).toHaveValue('4');
  });

  test('anything else in storage is ignored', async ({ page }) => {
    const usual = await typed(page), other = { kind: 'toString', values: [1], list: [[2, 1], [3]], fill: 'x', base: '1', seed: null, speed: 3 };
    for (const saved of ['', '{', 'null', '7', '[]', JSON.stringify(other), JSON.stringify(Object.fromEntries(Object.keys(usual).map(id => [id, {}])))]) {
      await page.evaluate(saved => localStorage.setItem(KEEP, saved), saved);
      await page.reload();
      await expect.poll(() => typed(page), saved).toEqual(usual);
      await expect(versions(page).first(), saved).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByLabel('Speed'), saved).toHaveValue('1');
    }
  });

  test('it has the name of its question, and the name of the site leads home', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(QUESTIONS[number][0]);
    await page.getByRole('link', { name: 'Kiwiledge' }).click();
    await expect(page).toHaveURL(/\/index\.html$/);
    await expect(page.getByRole('link', { name: 'Choose an algorithm type' })).toBeVisible();
  });
});

for (const folder of SHARED) test.describe(`${folder}, for all pages`, () => {
  let last;                                            // the number of the last step

  test.beforeEach(async ({ page }) => {
    await page.goto(`${folder}/index.html`);
    last = Number(await step(page).getAttribute('max'));
  });

  test('the buttons step back and forward, and stop at both ends', async ({ page }) => {
    await goTo(page, 3);
    await button(page, 'Back to the start').click();
    await expect(step(page)).toHaveValue('0');
    await expect(step(page)).toHaveAttribute('aria-valuetext', `Step 1 of ${last + 1}`);
    await expect(button(page, 'Back to the start')).toBeDisabled();
    await expect(button(page, 'Previous step')).toBeDisabled();
    await button(page, 'Next step').click();
    await button(page, 'Next step').click();
    await expect(step(page)).toHaveValue('2');
    await button(page, 'Previous step').click();
    await expect(step(page)).toHaveValue('1');
    await page.keyboard.press('End');
    await expect(step(page)).toHaveAttribute('aria-valuetext', `Step ${last + 1} of ${last + 1}`);
    await expect(button(page, 'Next step')).toBeDisabled();
    await expect(page.locator('#over')).toBeDisabled();
  });

  test('the arrow keys, Home and End do the same', async ({ page }) => {
    for (const [key, at] of [['Home', 0], ['ArrowLeft', 0], ['ArrowRight', 1], ['ArrowRight', 2], ['ArrowLeft', 1], ['End', last], ['ArrowRight', last], ['ArrowDown', last]]) {
      await page.keyboard.press(key);
      await expect(step(page), key).toHaveValue(`${at}`);
    }
  });

  test('keys are left alone while typing, and when they are a shortcut of the browser', async ({ page }) => {
    await page.keyboard.press('Home');
    await page.locator('#list').focus();
    for (const key of ['ArrowRight', 'Space', 'End']) await page.keyboard.press(key);
    await page.locator('#list').blur();
    for (const key of ['Control+ArrowRight', 'Alt+ArrowRight', 'Meta+ArrowRight']) await page.keyboard.press(key);
    await expect(step(page)).toHaveValue('0');
    await expect(button(page, 'Play')).toBeVisible();
  });

  test('space plays and pauses, unless a button was reached with the keyboard', async ({ page }) => {
    await page.keyboard.press('Space');
    await expect(button(page, 'Pause')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(button(page, 'Play')).toBeVisible();
    await page.keyboard.press('Home');
    await button(page, 'Next step').focus();
    await page.keyboard.press('Space');                // presses the button
    await expect(step(page)).toHaveValue('1');
    await expect(button(page, 'Play')).toBeVisible();
    await button(page, 'Next step').click();           // but a click with the mouse does not hold on to the key
    await page.keyboard.press('Space');
    await expect(button(page, 'Pause')).toBeVisible();
  });

  test.describe('played by a clock that only the test moves', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.install({ time: 0 });
      await page.reload();
      await page.clock.pauseAt(60_000);
    });

    test('playing runs to the end, stops there, and starts over', async ({ page }) => {
      const words = page.locator('#say');
      await goTo(page, last - 2);
      await button(page, 'Play').click();
      await expect(words).toHaveAttribute('aria-live', 'off');         // or a screen reader could never keep up
      await page.clock.runFor(1200);
      await expect(step(page)).toHaveValue(`${last}`);
      await expect(words).toHaveAttribute('aria-live', 'polite');
      await button(page, 'Play again').click();
      await expect(step(page)).toHaveValue('0');
      await page.clock.runFor(200);
      await expect(step(page)).toHaveValue('1');
      await button(page, 'Previous step').click();                     // stepping by hand takes over
      await page.clock.runFor(5000);
      await expect(step(page)).toHaveValue('0');
      await expect(button(page, 'Play')).toBeVisible();
    });

    test('the speed is how many steps go by', async ({ page }) => {
      for (const [speed, steps] of [['0.5', 1], ['1', 2], ['2', 3], ['4', 5], ['8', 9]]) {
        await page.getByLabel('Speed').selectOption(speed);
        await goTo(page, 0);
        await button(page, 'Play').click();
        await page.clock.runFor(1150);                 // the first step comes at once, and at 1× the next one .95 seconds later
        await expect(step(page), `at ${speed}×`).toHaveValue(`${Math.min(steps, last)}`);       // a short run is over sooner
      }
    });
  });

  test('dragging along the timeline goes to the step under the pointer', async ({ page }) => {
    const { x, y, width, height } = await page.locator('#flame').boundingBox(), to = at => page.mouse.move(x + (at + .5) / (last + 1) * width, y + height / 2);
    await to(3);
    await page.mouse.down();
    await expect(step(page)).toHaveValue('3');
    await to(last - 1);
    await expect(step(page)).toHaveValue(`${last - 1}`);
    await page.mouse.move(x - 40, y);                  // past its end, still holding on
    await expect(step(page)).toHaveValue('0');
    await page.mouse.up();
    await to(5);
    await expect(step(page)).toHaveValue('0');
  });

  test('the timeline is also a slider for the keyboard', async ({ page }) => {
    await page.keyboard.press('Home');
    await page.getByRole('slider', { name: 'Step' }).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(step(page)).toHaveAttribute('aria-valuetext', `Step 3 of ${last + 1}`);
  });

  test('the timeline has a bar for every call, and its needle is on the step', async ({ page }) => {
    await goTo(page, 2);
    const { x, width } = await page.locator('#flame').boundingBox(), needle = await page.locator('#needle').boundingBox(), ahead = await page.locator('#ahead').boundingBox();
    expect(Math.abs(needle.x + needle.width / 2 - x - 2.5 / (last + 1) * width)).toBeLessThan(2);
    expect(Math.abs(ahead.x - x - 3 / (last + 1) * width)).toBeLessThan(2);
    const calls = await page.evaluate(() => run.calls.map(call => [call.start, call.end, call.depth]));
    const bars = await page.locator('#bars i').evaluateAll(bars => bars.map(bar => [bar.offsetLeft, bar.offsetLeft + bar.offsetWidth, bar.offsetTop]));
    expect(bars).toHaveLength(calls.length);
    bars.forEach(([left, right], i) => {
      expect(Math.abs(left - calls[i][0] / (last + 1) * width)).toBeLessThan(2);
      expect(Math.abs(right - calls[i][1] / (last + 1) * width)).toBeLessThan(2);
    });
    expect(new Set(bars.map(([, , top]) => top)).size).toBe(new Set(calls.map(([, , depth]) => depth)).size);
  });

  test('Copy code says so when the browser does not allow it', async ({ page }) => {
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed')); });
    await button(page, 'Copy code').click();
    await expect(button(page, 'Copy blocked')).toBeVisible();
  });

  test('it works with storage turned off', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('off', 'SecurityError'); } }));
    await page.reload();
    await versions(page).last().click();
    await expect(versions(page).last()).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('End');
    await expect(button(page, 'Play again')).toBeVisible();
  });

  test('without three.js it says there is no 3D view, and the rest works', async ({ page }) => {
    await expect(page.locator('#no3d')).toHaveText('three.js did not load, so there is no 3D view. The code and steps still work.');
    await expect(page.locator('#views')).toBeHidden();
  });
});
