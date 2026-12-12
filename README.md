# HEXFORGE

**H**ex **E**ffects & e**X**perience **F**ramework **O**f **R**adiant **G**lowing **E**lements: one visual system for all of Zac's tools, grown from the COBALT look.

## Use it

**Git project (linked files):**
```html
<html lang="en" data-hf-preset="cobalt">
<head>
  <link rel="stylesheet" href="hexforge-fonts.css">
  <link rel="stylesheet" href="hexforge.css">
  <script src="hexforge.js"></script>
</head>
```

**Single-file tool (pasted block):** paste `dist/hexforge-block.html` into `<head>`. It has three marked parts (FONTS, STYLES, ENGINE). Leave out FONTS if the tool can use system fonts.

Then use the COBALT kit's markup (`.wrap`, `header.top`, `.btn`, `.card`, `.tile`, `.stats`...) with `--hf-*` tokens for any custom colours. The preset button is any element with `data-hf-switch`.

## Options on `<html>`

| Attribute | Does |
|---|---|
| `data-hf-preset="cobalt"` | Starting preset |
| `data-hf-presets="cobalt,light"` | Presets this page offers (default: all) |
| `data-hf-fx="off"` | Static grid only |
| `data-hf-quality="low"` | 1x drawing, 30 fps |
| `data-hf-remember="off"` | Don't save the chosen preset |
| `data-hf-watermark` | Faint logo bottom right (`<svg data-hf-logo>` for your own) |

Page-only presets and overrides go in `<script type="application/json" id="hf-config">` before the engine. See the header of `src/hexforge.engine.js`.

## Change it

- Presets: `presets/*.json` (one file each, order in `presets/order.json`)
- Styles: `src/hexforge.core.css` · Engine: `src/hexforge.engine.js`
- Build: `python3 tools/build.py` → `dist/` and `demo/`
- Upgrade a single-file tool: `python3 tools/swap_block.py tool.html` (writes `tool.hexforge.html`, or `--in-place`)

Fonts: Inter, Barlow Semi Condensed, JetBrains Mono, SIL OFL 1.1 (`fonts/LICENSE-*`).
