# Reviewing a new canvas from its files

For a Design PNG, call `Artifact {action: "call", url, name: "snapshot", args: {board: "Main.dc.html"}}`. Use the artboard path under `project/`. An owner or editor must have the design open. The local daemon returns a file path in `image`. Hosted MCP requires editor access or higher and returns an image block. Locally, add `inspect: ".card"` to `args` to measure the first visible CSS match and its descendants inside that board. Alongside the PNG, `element` lists boxes, colors, fonts, spacing and CSS tokens, one line per element. A selector can have up to 500 characters. If nothing matches, `element` says `Nothing visible matches.` Locally, pass `{board: "Main.dc.html", before: 3}` to get both PNG paths, current `image` and `before.image` from version 3. Use a version number from `history`. This reads saved dimensions, source and imported boards without restoring the design. Other assets use current files. `inspect` measures the current board only.

`check` flags low contrast, targets under 44px and colors outside installed palettes in simple inline styles. Inspect styled and dynamic content separately.

Use this fallback at step 7 after a clean `open-handoff check` if the session has no visual review procedure
or lacks the tools it needs. Work from the files. In your report, make clear that you reviewed the source.

1. Take each artboard's source from the top and lay it out in your head the way a browser would.
2. For every block of text, work out from its box width and `font-size` how many lines it breaks into. Lines times
   line height, plus padding and `gap`, gives its height.
3. Total each column or stack and hold it against the box around it, then against the frame's `w` and `h` in the
   index. Do the same along each row for widths.
4. Follow every `{{hole}}` back to `renderVals()`, and every `<sc-for>` to the list it walks.
5. With those numbers, go block by block looking for faults.

Faults are: text clipped, running past its box or the frame, or overlapping other text; blocks on top of each other;
a `{{hole}}` that shows as literal text; a space left blank that should hold something. The sums are estimates, so a
block that only just fits is not a fault on that alone.

Fix only real faults, all in one pass, then run `check` again. Leave the wording alone, and change a type size
only when nothing else makes the text fit. Found nothing? Change nothing. There is no second read-through.

Only now write your last message: the folder and its link, one line about what you made and what you assumed, and
one about what this pass fixed, or that there was nothing to fix.
