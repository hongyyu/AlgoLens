<img src="logo.webp" width="72" alt="">

# Kiwiledge

Step through algorithms in 3D while the code runs beside them.

**[Open the live site](https://hongyyu.github.io/AlgoLens/)**

![A visualizer: a linked list of frosted acrylic blocks being partitioned on a floating sheet, with the Java line that is running highlighted on the right](docs/sort-list.webp)

**Use the site:** [What is here](#what-is-here) · [Controls](#controls)

**Work on it:** [Run it](#run-it) · [Run the tests](#run-the-tests) · [Add to it](#add-to-it) · [How it is built](#how-it-is-built)

## What is here

- **3D visualizers.** Play an algorithm step by step on your own input, forwards or backwards, with the matching line of Java highlighted.
- **[A list of questions](https://hongyyu.github.io/AlgoLens/types.html).** 248 LeetCode questions in 14 algorithm types, with the most common in interviews first. A question with a visualizer opens it, and the rest open on LeetCode.
- **A cube that solves itself.** It is on the main page. Drag to turn it, or pause it with the button in the corner.

## Controls

Every visualizer uses the same controls:

| Control | Action |
| --- | --- |
| Space | Play or pause |
| Left and right arrows | Step back or forward |
| Down arrow | Skip ahead, such as over a recursive call |
| Home and End | Jump to the start or the result |
| Drag, scroll or pinch | Turn and zoom the scene |
| Timeline | Drag to scrub |
| Moon or sun button | Switch between light and dark |

The pages follow your system's light or dark theme until you press the moon or sun button, and then remember what you chose.

## Run it

There is no build step and nothing to install. Open `index.html` in a browser, or serve the folder and go to <http://localhost:8000>:

```sh
python3 -m http.server
```

three.js and the fonts load from CDNs, so the pages need a connection.

## Run the tests

The tests need [Node](https://nodejs.org) 22 or later. Set them up once:

```sh
npm ci
npx playwright install chromium
```

Then run them all, which takes about half a minute:

```sh
npm test
```

| Command | What it tests |
| --- | --- |
| `npm run test:unit` | The algorithms, the Java shown beside them, where things stand in 3D, the list of questions, and the way the cube is solved. No browser, a few seconds. |
| `npm run test:browser` | The pages in a real browser: the cube, the algorithm types, themes, playback, typed lists, the 3D view and screen sizes. |
| `npx playwright test --ui` | The same, in a window where you can watch every step. |

The Java is compiled and run, so those tests are skipped if you have no JDK.

GitHub Actions runs all the tests on every pull request and every push to `main`. Each push to `main` also publishes the site.

## Add to it

### Add a question

The list of questions is in `catalog.js`, which has three parts:

| Part | What it has |
| --- | --- |
| `TYPES` | Every type, the line that describes it, and the numbers of its questions. A question can be in more than one type. |
| `QUESTIONS` | Every question by its LeetCode number: name, level, and whether it needs LeetCode Premium. Its link is made from the name, so write it exactly as LeetCode does. |
| `PAGES` | The questions with a visualizer here. |

Put the question's number in a type and its name in `QUESTIONS`.

### Add a visualizer

1. Copy `algorithms/merge-intervals`, the shorter of the two, to `algorithms/<name>` and turn it into the new visualizer. Keep its `theme.js` script, `theme` button, icon links and logo.
2. Put two pictures of it in its folder, `cover.webp` for the light theme and `cover-dark.webp` for the dark one.
3. Add it to `PAGES` in `catalog.js`. It then opens from every type that has its question.
4. Give it tests of its own, `tests/unit/<name>.test.js` and `tests/browser/<name>.spec.js`, like those of `merge-intervals`. Playback, the 3D view and the way there from the algorithm types are already tested on every page in `PAGES`.

## How it is built

### Pages

| Page | Files |
| --- | --- |
| Main page, `index.html` | `solver.js` solves the cube, with no drawing. `home.js` draws and moves it, and `home.css` is how the page looks. |
| Algorithm types, `types.html` | `catalog.js` is the list and `types.js` draws it. Every type has its own link, such as `types.html#linked-list`. |
| Visualizers, `algorithms/<name>/` | `engine.js` runs the algorithm and records a snapshot after every step, with no drawing. `layout.js` says where the blocks and sheets of a snapshot stand in 3D. `app.js` has the input, the tabs and the numbers beside the playback keys. |

### Shared files

A change here shows on every page that uses the file:

| File | Job |
| --- | --- |
| `algorithms/shared/scene.js` | Draws a snapshot with three.js and animates between them. |
| `algorithms/shared/look.js` | Colours, light and materials of the scene, for both themes. The cube uses its light and colours too. |
| `algorithms/shared/player.js` | Code panel, timeline, playback and remembering the last input. |
| `algorithms/shared/page.css` | The page around a visualizer's scene. |
| `site.css` | The colours, buttons and sheets of the main page and the algorithm types. |
| `theme.js` | The light and dark button and the saved choice. |

### The cube

The cube does not play its mixing turns backwards. `solver.js` gets the mixed cube and looks for a way back in four stages. Each stage gets one property of all the pieces right and then stops using the turns that would undo it. The way through a stage is found by breadth-first search from both ends, the mixed cube and the solved one, until they meet. That takes about 32 turns, and never more than 39 in 4,000 tries.

The cube stays still at first if your system asks for less motion, or if the computer has no graphics chip.
