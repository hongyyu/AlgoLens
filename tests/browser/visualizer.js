/* The tests of a page that uses algorithms/shared/inputs.js. Its own spec only says what is true on that page:
     opens      the input it opens with, and what it shows at the step on its picture: { boxes: { id: text }, say, line, heading, meter }
     tabs       { version: what its tab says }, in order
     mistakes   { version: what it says at the first step that goes wrong }
     ends       { version: what it says at the last step }
     typed      [[{ id: text }, { id: how it is shown then }]]
     refused    [[id, text, why]]
     fills      { button: (values, n) => true if these are of the kind that the button promises }, or {} if the page has no such button
     size         (values) => how many items they have, if that is not simply all numbers or calls in the boxes
     least, most  the fewest and the most items the slider gives
     longest    values that make the longest sentences */
import { button, expect, idea, step, test, versions } from './site.js';

export const tab = (page, name) => versions(page).filter({ has: page.getByText(name, { exact: true }) });
export const type = async (page, texts) => {
  const boxes = Object.entries(texts).map(([id, text]) => ({ box: page.locator(`#${id}`), text })), last = boxes.at(-1);
  for (const { box, text } of boxes) { await box.fill(text); if (box !== last.box) await box.blur(); }           // a box is read when it is left, and that can change what stands in the next one
  await last.box.press('Enter');
};
const many = values => Object.values(values).filter(Array.isArray).flat().length;
const shows = async (page, boxes) => { for (const [id, text] of Object.entries(boxes)) await expect(page.locator(`#${id}`)).toHaveValue(text); };

export function visualizer(folder, { opens, tabs, mistakes = {}, ends, typed, refused, fills, size = many, least = 1, most, longest }) {
  test.beforeEach(({ page }) => page.goto(`algorithms/${folder}/index.html`));

  test('it opens with its own input, and its picture is of a step that shows the idea', async ({ page }) => {
    await shows(page, opens.boxes);
    await expect(versions(page).first()).toHaveAttribute('aria-pressed', 'true');
    await idea(page);
    await expect(page.locator('#say')).toHaveText(opens.say);
    await expect(page.locator('#lines .now')).toContainText(opens.line);
    await expect(page.locator('#callName')).toHaveText(opens.heading);
    await expect(page.locator('.meter dd')).toHaveText(opens.meter);
    await expect(page.locator('#sizeOut')).toHaveText(await page.locator('#size').inputValue());
    const ids = await page.locator('[id]').evaluateAll(all => all.map(({ id }) => id));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), 'one id for two things').toEqual([]);
  });

  test('every tab says what its version makes of this input', async ({ page }) => {
    await expect(versions(page).locator('b')).toHaveText(Object.keys(tabs));
    await expect(versions(page).locator('small')).toHaveText(Object.values(tabs));
  });

  if (Object.keys(mistakes).length) test('the step that shows a mistake is the first one that goes wrong', async ({ page }) => {
    for (const [name, say] of Object.entries(mistakes)) {
      await tab(page, name).click();
      await expect(tab(page, name)).toHaveAttribute('aria-pressed', 'true');
      await idea(page);
      await expect(page.locator('#say')).toHaveText(say);
      await expect(page.locator('#say .equal').first()).toBeVisible();                 // the word that says what is wrong is pink
      await expect(page.locator('#lines em.equal')).toHaveText(/^\/\/ Mistake: /);      // and so is the comment that explains it
      expect(await page.evaluate(() => run.steps.findIndex(s => s.bad) === step)).toBe(true);
    }
  });

  test('every version ends with its answer', async ({ page }) => {
    for (const [name, say] of Object.entries(ends)) {
      await tab(page, name).click();
      await page.keyboard.press('End');
      await expect(page.locator('#say'), name).toHaveText(say);
    }
  });

  test('typed input is used, however it is written', async ({ page }) => {
    for (const [texts, shown] of typed) {
      await type(page, texts);
      await shows(page, shown);
      await expect(step(page)).toHaveValue('0');
      await expect(page.getByRole('alert')).toBeHidden();
      await expect(page.locator('.fills [aria-pressed=true]')).toHaveCount(0);           // it is not of any kind that a button makes
    }
    await page.reload();
    await shows(page, typed.at(-1)[1]);                                                  // and it is remembered
  });

  test('input that cannot be used says why, and the old one stays', async ({ page }) => {
    const heading = page.locator('#callName'), before = await heading.textContent();
    for (const [id, text, why] of refused) {
      await type(page, { [id]: text });
      await expect(page.getByRole('alert')).toHaveText(why);
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-invalid');
      await expect(page.locator('#listForm [aria-invalid]')).toHaveCount(1);
      await expect(heading).toHaveText(before);
      await page.locator(`#${id}`).fill(opens.boxes[id]);                                // putting it right takes the words away
      await page.locator(`#${id}`).press('Enter');
      await expect(page.getByRole('alert')).toBeHidden();
      await expect(page.locator('#listForm [aria-invalid]')).toHaveCount(0);
    }
  });

  test('every button fills in the kind of input it names', async ({ page }) => {
    await expect(page.locator('[data-fill]')).toHaveText(Object.keys(fills));
    for (const [name, promised] of Object.entries(fills)) {
      await button(page, name).click();
      await expect(page.locator('.fills [aria-pressed=true]')).toHaveText(name);
      await expect(step(page)).toHaveValue('0');
      // what a kind promises holds for any draw and any length, and all of it could be typed in as well
      const made = await page.evaluate(([fill, ...lengths]) => lengths.flatMap(n => Array.from({ length: 100 }, (_, base) => {
        const values = makeInput(fill, n, base + 1), now = { ...state };
        for (const id in values) state[id] = null;
        unpack(values);                                                                  // takes nothing that the boxes would refuse
        const usable = Object.keys(values).every(id => JSON.stringify(state[id]) === JSON.stringify(values[id]));
        Object.assign(state, now);
        return { n, values, usable };
      })), [await page.locator('.fills [aria-pressed=true]').getAttribute('data-fill'), least, least + 1, Math.ceil(most / 2), most]);
      expect(made.filter(({ n, values, usable }) => !usable || size(values) !== n || !promised(values, n)).slice(0, 3), name).toEqual([]);
    }
  });

  test('the words fit in their place at every step, with the longest input too', async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height, more] of [[1280, 800, .2], [1000, 700, .2], [390, 844, .2], [320, 568, 1]]) {      // on the smallest phones there is room for one more line
      await page.setViewportSize({ width, height });
      const wrong = await page.evaluate(([longest, more]) => [{}, longest].flatMap(values => Object.keys(KINDS).flatMap(kind => {
        Object.assign(state, values, { kind });
        const say = document.getElementById('say'), words = say.firstElementChild, line = parseFloat(getComputedStyle(say).lineHeight);
        return [...new Set(makeRun().steps.map(s => s.say))].filter(text => {
          words.innerHTML = text;
          return words.offsetHeight - say.clientHeight > line * more || words.scrollWidth > say.clientWidth;
        });
      })), [longest, more]);
      expect(wrong, `at ${width} × ${height}`).toEqual([]);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
    }
  });

  test('the slider changes how many there are, and keeps the kind of input', async ({ page }) => {
    const slider = page.locator('#size'), buttons = page.locator('[data-fill]'), any = Object.keys(fills).length > 0;
    await slider.fill(`${Math.max(3, least)}`);
    if (any) {
      await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');             // typed input has no kind to keep
      await buttons.last().click();
    }
    for (const n of [most, least, Math.min(5, most)]) {
      await slider.fill(`${n}`);
      await expect(page.locator('#sizeOut')).toHaveText(`${n}`);
      await expect.poll(async () => size(await page.evaluate(() => state))).toBe(n);
    }
    if (any) await expect(buttons.last()).toHaveAttribute('aria-pressed', 'true');
  });
}
