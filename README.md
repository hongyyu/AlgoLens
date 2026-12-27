<img src="logo.webp" width="72" alt="">

# AlgoLens

Step through algorithms in 3D while the code runs beside them.

**[Open the live site](https://hongyyu.github.io/AlgoLens/)**

![The Sort List visualizer: a linked list of frosted acrylic blocks being partitioned on a floating sheet, with the Java line that is running highlighted on the right](docs/sort-list.webp)

## Visualizers

| Algorithm | What it shows | Status |
| --- | --- | --- |
| [Sort List](algorithms/sort-list) | Quick sort and merge sort on a linked list (LeetCode 148) | Ready |
| [Merge Intervals](algorithms/merge-intervals) | Sorting and merging overlapping intervals, and three common mistakes (LeetCode 56) | Ready |
| [Graph search](algorithms/graph-search) | Breadth-first and depth-first search | Planned |
| [Heap](algorithms/heap) | Push, pop and heapify | Planned |
| [Binary search](algorithms/binary-search) | Halving a sorted range | Planned |
| [Tree traversal](algorithms/tree-traversal) | Preorder, inorder, postorder and level order | Planned |
| [Sliding window](algorithms/sliding-window) | Two pointers over a range | Planned |
| [Dynamic programming](algorithms/dynamic-programming) | Filling a table from smaller answers | Planned |
| [Backtracking](algorithms/backtracking) | Trying choices and stepping back | Planned |

## Run it

There is no build step. Open `index.html` in a browser, or serve the folder and go to <http://localhost:8000>:

```sh
python3 -m http.server
```

three.js and the fonts load from CDNs, so the pages need a connection. The pages follow your system's light or dark theme until you press the moon or sun button, and then remember what you chose.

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

## Add a visualizer

1. Replace the placeholder `algorithms/<name>/index.html` with the visualizer. Merge Intervals is the shorter one to copy. Keep its `theme.js` script and its `theme` button, so light and dark work there too, and its icon links and logo.
2. In the home page, `index.html`, remove its entry from the Planned list and add a `<section class="live">` for it.
3. Change its status in the table above.
4. Push to `main`. GitHub Actions publishes the site with `.github/workflows/pages.yml`.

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
| `algorithms/shared/look.js` | Colours, light and materials of the scene, for the light and the dark theme. |
| `algorithms/shared/player.js` | Code panel, timeline, playback and remembering the last input. |
| `algorithms/shared/page.css` | The page around the scene. |
| `theme.js` | The light and dark button and the saved choice. |
