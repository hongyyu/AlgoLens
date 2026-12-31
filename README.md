<img src="images/logo.webp" width="72" alt="">

# Kiwiledge

Step through algorithms in 3D while the code runs beside them.

**[Open the live site](https://hongyyu.github.io/Kiwiledge/)**

![A visualizer: a linked list of frosted acrylic blocks being partitioned on a floating sheet, with the Java line that is running highlighted on the right, and the time and space complexity of the code below it](docs/sort-list.webp)

**Use the site:** [What is here](#what-is-here) · [Controls](#controls)

**Work on it:** [Run it](#run-it) · [Run the tests](#run-the-tests) · [Add to it](#add-to-it) · [How it is built](#how-it-is-built)

## What is here

- **3D visualizers.** Play an algorithm step by step on your own input, forwards or backwards, with the matching line of Java highlighted.
- **Time and space complexity.** Under the code stands what each version costs, and why. The Sorting, Linked list, Queue, Stack and Hash map questions have it so far.
- **[A list of questions](https://hongyyu.github.io/Kiwiledge/types.html).** 248 LeetCode questions in 14 algorithm types, with the most common in interviews first. Each question is a card with a link to LeetCode, and a card with a picture opens the visualizer.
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

Then run them all, which takes a while, because every page opens in a real browser:

```sh
npm test
```

| Command | What it tests |
| --- | --- |
| `npm run test:unit` | The algorithms, the Java shown beside them and how much time and space it takes, where things stand in 3D, the list of questions, and the way the cube is solved. No browser, a few minutes. |
| `npm run test:browser` | The pages in a real browser: the cube, the algorithm types, themes, playback, typed lists, the 3D view and screen sizes. |
| `npx playwright test --ui` | The same, in a window where you can watch every step. |

The Java is compiled and run, so those tests are skipped if you have no JDK.

GitHub Actions runs all the tests on every pull request and every push to `main`. The browser tests are shared out to several machines there, which work at the same time. If they get slow, give them one more in `.github/workflows/test.yml`.

Each push to `main` also publishes the site, and a reload in the browser then shows what is new.

## Add to it

### Add a question

The list of questions is in `types/catalog.js`, which has three parts:

| Part | What it has |
| --- | --- |
| `TYPES` | Every type, the line that describes it, and the numbers of its questions. A question can be in more than one type. |
| `QUESTIONS` | Every question by its LeetCode number: name, level, and whether it needs LeetCode Premium. Its link is made from the name, so write it exactly as LeetCode does. |
| `PAGES` | The questions with a visualizer here. |

Put the question's number in a type and its name in `QUESTIONS`.

### Add a visualizer

1. Copy the folder of a visualizer like yours to `algorithms/<name>`, and turn it into the new one. Keep the `shared/theme.js` script, `theme` button, icon links and logo.

   | For | Start from |
   | --- | --- |
   | An array or a table, with blocks in rows of cells | `algorithms/remove-element` |
   | A hash map | `algorithms/two-sum` |
   | A heap, drawn as a tree | `algorithms/k-closest-points-to-origin` |
   | Two pointers that come from both ends | `algorithms/two-sum-ii-input-array-is-sorted` |
   | A sliding window | `algorithms/longest-substring-without-repeating-characters` |
   | A binary search along a row | `algorithms/find-peak-element` |
   | A binary search for a number that stands nowhere yet | `algorithms/cutting-ribbons` |
   | A stack, with blocks in a pile | `algorithms/valid-parentheses` |
   | A linked list | `algorithms/reverse-linked-list` |
   | A binary tree | `algorithms/binary-tree-level-order-traversal` |
   | A binary search tree, with its nodes in order | `algorithms/search-in-a-binary-search-tree` |
   | A recursion, with its open calls side by side | `algorithms/maximum-depth-of-binary-tree` |
   | A grid that is searched cell by cell | `algorithms/number-of-islands` |
   | A graph | `algorithms/clone-graph`, or `algorithms/course-schedule` if it has arrows |
   | A class that gets a series of calls | `algorithms/implement-stack-using-queues` |
   | Another kind of picture, such as a number line | `algorithms/merge-intervals`, which has a `layout.js` of its own |

2. Say in `COSTS`, in its `engine.js`, how much time and space each version takes, and why. The page shows that under the code. `worst` is what an input can cost at most, and `average` is only there if most inputs cost less. See `algorithms/sort-list`, or `algorithms/implement-stack-using-queues` for a class, whose methods have a cost each.
3. Add it to `PAGES` in `types/catalog.js`. It then opens from every type that has its question.
4. Run `npm run covers -- <name>`. It takes two pictures of the page at the step that `midway` in its `app.js` picks, `cover.webp` for the light theme and `cover-dark.webp` for the dark one.
5. Give it tests of its own, `tests/unit/<name>.test.js` and `tests/browser/<name>.spec.js`, like those of `find-peak-element`. They only say what is true on that page, because `tests/unit/page.js` and `tests/browser/visualizer.js` have what every page of this kind has to do. Playback, the 3D view and the way there from the algorithm types are already tested on every page in `PAGES`. The unit test also calls `costTests` of `tests/unit/costs.js`, which runs the Java on larger and larger inputs and counts its steps and what it has to keep, to see if both grow the way `COSTS` says.

Most types do not have `COSTS` yet. Once all pages of a type or of a group in it do, add it to `COSTED` in `tests/unit/catalog.test.js`.

## How it is built

### Folders

| Folder | What it has |
| --- | --- |
| `home/` | The cube on the main page, and how that page looks. |
| `types/` | The list of questions, and what draws it on the page of algorithm types. |
| `algorithms/` | A folder for every visualizer, and `algorithms/shared/` with the code they share. |
| `shared/` | What pages of every kind use. |
| `images/` | The logo and the icons. |
| `docs/` | The pictures in this README. |
| `tests/` | The tests, and the script that takes the pictures of the visualizers. |

`index.html` and `types.html` are not in a folder, because where they are is their address on the web. The tools look for `package.json` and `playwright.config.js` there too.

### Pages

| Page | Files |
| --- | --- |
| Main page, `index.html` | `home/solver.js` solves the cube, with no drawing. `home/home.js` draws and moves it, and `home/home.css` is how the page looks. |
| Algorithm types, `types.html` | `types/catalog.js` is the list and `types/types.js` draws it. All types share one template: the same card for every question, with a picture if it has a visualizer. Every type has its own link, such as `types.html#linked-list`. |
| Visualizers, `algorithms/<name>/` | `engine.js` runs the algorithm and records a snapshot after every step, with no drawing. It also has the Java, and what that costs. `app.js` has the input, the tabs and the numbers beside the playback keys. `layout.js` says where the blocks and sheets of a snapshot stand in 3D, on pages that do not use the shared `board.js`. |

### Shared files

A change here shows on every page that uses the file:

| File | Job |
| --- | --- |
| `algorithms/shared/scene.js` | Draws a snapshot with three.js and animates between them. |
| `algorithms/shared/look.js` | Colours, light and materials of the scene, for both themes. The cube uses its light and colours too. |
| `algorithms/shared/player.js` | Code panel, the card with time and space complexity, timeline, playback and remembering the last input. |
| `algorithms/shared/board.js` | For blocks in rows of cells, in piles, in a queue, or as the keys and values of a hash map: records the steps, and says where everything stands in 3D. |
| `algorithms/shared/heap.js` | For heaps on that board: a binary heap that keeps its items in the order of Java's `PriorityQueue`, drawn as a tree. |
| `algorithms/shared/pointers.js` | For two pointers on that board: they come from both ends, move apart, or are the two ends of a window. |
| `algorithms/shared/search.js` | For binary searches on that board: low, mid and high, along a row of blocks or for a number that stands nowhere yet. |
| `algorithms/shared/list.js` | For linked lists on that board: real nodes with a `next` pointer, and lists that go round in a ring. |
| `algorithms/shared/tree.js` | For binary trees on that board: real nodes from a list like LeetCode's, where they stand, and the ways through a binary search tree. |
| `algorithms/shared/recursion.js` | For recursion on that board: the calls that are still open, side by side, with what each of them knows so far. |
| `algorithms/shared/graph.js` | For graphs on that board: finds places for the nodes, so that few lines cross and none runs under another node. |
| `algorithms/shared/grid.js` | For grids on that board: a block for every cell, and the cells beside each one. |
| `algorithms/shared/calls.js` | For classes on that board: a series of calls, and a sheet with what each of them returned. |
| `algorithms/shared/expression.js` | For the calculators: reads an expression, says what is wrong with it, and works it out. |
| `algorithms/shared/inputs.js` | The boxes to type in, the buttons that fill them, the slider and the tabs, for pages that use `board.js`. |
| `algorithms/shared/frame.js` | The 3D stage, the playback pane and the code panel, for the same pages. |
| `algorithms/shared/page.css` | The page around a visualizer's scene. |
| `shared/site.css` | The colours, buttons and sheets of the main page and the algorithm types. |
| `shared/theme.js` | The light and dark button and the saved choice. |

### The cube

The cube does not play its mixing turns backwards. `home/solver.js` gets the mixed cube and looks for a way back in four stages. Each stage gets one property of all the pieces right and then stops using the turns that would undo it. The way through a stage is found by breadth-first search from both ends, the mixed cube and the solved one, until they meet. That takes about 32 turns, and never more than 39 in 4,000 tries.

The cube stays still at first if your system asks for less motion, or if the computer has no graphics chip.
