<img src="logo.webp" width="72" alt="">

# Kiwiledge

Step through algorithms in 3D while the code runs beside them.

**[Open the live site](https://hongyyu.github.io/AlgoLens/)**

![The Sort List visualizer: a linked list of frosted acrylic blocks being partitioned on a floating sheet, with the Java line that is running highlighted on the right](docs/sort-list.webp)

## Find a question

The button on the main page opens a list of 14 algorithm types, with the most common in interviews first. Choose one to see its questions. A question with a 3D page opens it, and the rest open on LeetCode. Every type has its own link, such as `types.html#linked-list`. Links from before, such as `index.html#linked-list`, still work.

The types and their questions follow [TimothyL's list on Zhihu](https://zhuanlan.zhihu.com/p/349940945).

## The cube

The main page has a cube that mixes itself up and solves itself. It does not play the turns backwards: `solver.js` gets the mixed cube and looks for a way back, in four stages. Each stage gets one property of all the pieces right and then stops using the turns that would undo it. The way through a stage is found by breadth-first search from both ends, the mixed cube and the solved one, until they meet. That takes about 32 turns, and never more than 39 in 4,000 tries.

Drag to turn the cube. The button in the corner pauses it. It stays still at first if your system asks for less motion, or if the computer has no graphics chip.

## 3D pages

| Question | What it shows | Listed under |
| --- | --- | --- |
| [Sort List](algorithms/sort-list) | Quick sort and merge sort on a linked list (LeetCode 148) | Sorting, Linked list |
| [Merge Intervals](algorithms/merge-intervals) | Sorting and merging overlapping intervals, and three common mistakes (LeetCode 56) | Sorting, Sweep line |

## Run it

There is no build step. Open `index.html` in a browser, or serve the folder and go to <http://localhost:8000>:

```sh
python3 -m http.server
```

three.js and the fonts load from CDNs, so the pages need a connection. The pages follow your system's light or dark theme until you press the moon or sun button, and then remember what you chose.

## Run the tests

The site needs nothing installed, but its tests need [Node](https://nodejs.org) 22 or later. Set them up once:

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

The Java is compiled and run, so those tests are skipped if you have no JDK. GitHub runs all of them on every pull request and every push to `main`, with `.github/workflows/test.yml`.

## Sort List

Each block is a list node and each arc is its real `next` pointer. Every recursive call is a sheet one step lower than the call that made it, so the steps down are the call stack. A sheet is only a faint outline until its call runs, then it fills in, so the filled area is the work done.

Compare five versions on the same list:

- **Quick sort:** random pivot with a three-way split, first node as the pivot, and a two-way split
- **Merge sort:** top-down and bottom-up

To see quick sort go wrong, pick **Sorted** with **First-node pivot**, or **Repeats** with **Two-way split**.

| Control | Action |
| --- | --- |
| Space | Play or pause |
| Left and right arrows | Step back or forward |
| Down arrow | Step over the next recursive call |
| Home and End | Jump to the start or the result |
| Drag, scroll or pinch | Turn and zoom the scene |
| Timeline | Drag to scrub; each bar is one call |
| Moon or sun button | Switch between light and dark |

You can type your own list of 2 to 32 whole numbers.

## Merge Intervals

![The Merge Intervals visualizer: bars on a number line, a clear blue pane at the end of the current block, and an amber bar that starts just before it](docs/merge-intervals.webp)

Each bar is an interval on a number line, and each row is one entry of `intervals`. The sheet in front is `merged`. The clear pane is `last[1]`, the end of the current block, so `cur[0] > last[1]` is something you can see: does the amber bar start past the pane?

Compare the solution with three common mistakes. Each one opens at the first step that goes wrong, and pink marks what it loses:

- **No sort:** intervals that come late are lost
- **No Math.max:** a short interval inside a long one makes the block shrink
- **>= for >:** intervals that only touch are split

The controls are the same as in Sort List, except that the down arrow skips to the next interval. You can type your own list of 1 to 12 intervals from 0 to 10000, in LeetCode's format. The number line is to scale unless that would hide a small gap.

## Change the list

The page of algorithm types is drawn from `catalog.js`, which has three parts:

| Part | What it has |
| --- | --- |
| `TYPES` | Every type, the line that describes it, and the numbers of its questions. A question can be in more than one type. |
| `QUESTIONS` | Every question by its LeetCode number: name, level, and whether it needs LeetCode Premium. Its link is made from the name, so write it exactly as LeetCode does. |
| `PAGES` | The questions with a 3D page here. |

To add a question, put its number in a type and its name in `QUESTIONS`.

## Add a visualizer

1. Copy `algorithms/merge-intervals`, the shorter of the two, to `algorithms/<name>` and turn it into the new visualizer. Keep its `theme.js` script and its `theme` button, so light and dark work there too, and its icon links and logo.
2. Put two pictures of it in its folder, `cover.webp` for the light theme and `cover-dark.webp` for the dark one.
3. Add it to `PAGES` in `catalog.js`. It then opens from every type that has its question.
4. Add it to the table above.
5. Give it tests of its own, `tests/unit/<name>.test.js` and `tests/browser/<name>.spec.js`. The ones of Merge Intervals show how. Playback, the 3D view and the way there from the algorithm types are tested on every page in `PAGES` already.
6. Push to `main`. GitHub Actions publishes the site with `.github/workflows/pages.yml`.

A visualizer has three files of its own:

| File | Job |
| --- | --- |
| `engine.js` | Runs the algorithm and records a snapshot after every step. No drawing. |
| `layout.js` | Says where the blocks and sheets of a snapshot stand in 3D. |
| `app.js` | The input, the tabs and the numbers beside the playback keys. |

Everything else is shared, so every page looks and works the same. A change here shows on all of them:

| File | Job |
| --- | --- |
| `algorithms/shared/scene.js` | Draws a snapshot with three.js and animates between them. |
| `algorithms/shared/look.js` | Colours, light and materials of the scene, for the light and the dark theme. The cube on the main page uses its light and colours too. |
| `algorithms/shared/player.js` | Code panel, timeline, playback and remembering the last input. |
| `algorithms/shared/page.css` | The page around the scene. |
| `theme.js` | The light and dark button and the saved choice. |

## The other two pages

| Page | Files |
| --- | --- |
| Main page, `index.html` | `solver.js` finds the way back for the cube, with no drawing. `home.js` draws the cube and moves it, and `home.css` is how the page looks. |
| Algorithm types, `types.html` | `catalog.js` is the list and `types.js` draws it. |

`site.css` has the colours, the buttons and the sheets of both.
