#!/usr/bin/env python3
"""HEXFORGE build: one source -> both delivery forms.

Reads   presets/*.json (+ presets/order.json), src/hexforge.core.css, src/hexforge.engine.js, fonts/*.woff2
Writes  dist/hexforge.css, dist/hexforge.js, dist/hexforge-fonts.css   (linked files, for git projects)
        dist/hexforge-block.html                                       (paste-in block, for single-file tools)
        demo/*.html, tuner/*.html from their src/ folders  (<!--@@HEXFORGE@@--> becomes the block)

Run:  python3 tools/build.py
"""
import base64, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION = (ROOT / "VERSION").read_text().strip()


def kebab(s):
    return re.sub(r"[A-Z]", lambda m: "-" + m.group(0).lower(), s)


def rgb_of(c):
    c = c.strip()
    if c.startswith("#"):
        h = c[1:]
        if len(h) == 3:
            h = "".join(ch * 2 for ch in h)
        n = int(h[:6], 16)
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    return [int(float(x)) for x in re.findall(r"[\d.]+", c)[:3]]


def rgba(c, a):
    return "rgba(%s,%.3f)" % (",".join(map(str, rgb_of(c))), a)


def tokens(p):
    """Same mapping as tokens() in hexforge.engine.js. Keep the two in step."""
    v = {}
    for k, c in p["colors"].items():
        v["--hf-" + kebab(k)] = c
    for k, a in p.get("soft", {}).items():
        if k in p["colors"]:
            v["--hf-" + kebab(k) + "-soft"] = rgba(p["colors"][k], a)
    for k, f in p.get("fonts", {}).items():
        v["--hf-f-" + k] = f
    v["--hf-boost"] = str(p.get("boost", 1))
    gc = p["grid"].get("color", "accent")
    v["--hf-grid-color"] = p["colors"].get(gc, gc)
    v["--hf-grid-opacity"] = str(p["grid"]["opacity"])
    v["--hf-strip"] = "%gpx" % p["grid"]["strip"]
    return v


def load_presets():
    order = json.loads((ROOT / "presets/order.json").read_text())
    presets = {}
    for f in sorted((ROOT / "presets").glob("*.json")):
        if f.name == "order.json":
            continue
        p = json.loads(f.read_text())
        if p.get("id") != f.stem:
            sys.exit("preset %s: id must match the file name" % f.name)
        presets[p["id"]] = p
    for pid in order:
        if pid not in presets:
            sys.exit("order.json names %s but presets/%s.json is missing" % (pid, pid))
    order += [pid for pid in presets if pid not in order]
    return order, presets


def token_css(order, presets):
    out = []
    for i, pid in enumerate(order):
        p = presets[pid]
        sel = ':root[data-hf-preset="%s"]' % pid
        if i == 0:
            sel = ":root," + sel
        body = "".join("  %s:%s;\n" % (k, v) for k, v in tokens(p).items())
        scheme = "only light" if p.get("scheme") == "light" else "dark"
        out.append("%s{\n%s  color-scheme:%s;\n}" % (sel, body, scheme))
    return "\n".join(out)


FONTS = [  # family, weight, file
    ("Inter", 400, "inter-latin-400-normal.woff2"),
    ("Inter", 500, "inter-latin-500-normal.woff2"),
    ("Inter", 600, "inter-latin-600-normal.woff2"),
    ("Barlow Semi Condensed", 600, "barlow-semi-condensed-latin-600-normal.woff2"),
    ("Barlow Semi Condensed", 700, "barlow-semi-condensed-latin-700-normal.woff2"),
    ("JetBrains Mono", 500, "jetbrains-mono-latin-500-normal.woff2"),
]
LATIN = ("U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,"
         "U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD")


def fonts_css():
    parts = ["/* HEXFORGE v%s  ·  embedded fonts (hexforge-fonts.css)\n"
             "   Inter, Barlow Semi Condensed, JetBrains Mono: SIL Open Font License 1.1 (see fonts/LICENSE-*).\n"
             "   Latin only. Anything else, or a font that fails to load, falls back to the system fonts\n"
             "   named in each preset's font stack (font-display:swap keeps text visible meanwhile). */" % VERSION]
    for fam, w, fn in FONTS:
        b64 = base64.b64encode((ROOT / "fonts" / fn).read_bytes()).decode()
        parts.append("@font-face{font-family:\"%s\";font-style:normal;font-weight:%d;font-display:swap;"
                     "src:url(data:font/woff2;base64,%s) format(\"woff2\");unicode-range:%s}" % (fam, w, b64, LATIN))
    return "\n".join(parts) + "\n"


def marker(name, inner):
    return ("<!-- ═══ HEXFORGE %s v%s — START ═══ -->\n%s\n<!-- ═══ HEXFORGE %s v%s — END ═══ -->"
            % (name, VERSION, inner, name, VERSION))


def main():
    order, presets = load_presets()
    css = (ROOT / "src/hexforge.core.css").read_text()
    css = css.replace("/*@@TOKENS@@*/", token_css(order, presets)).replace("@@VERSION@@", VERSION)
    js = (ROOT / "src/hexforge.engine.js").read_text()
    js = (js.replace("/*@@PRESETS@@*/{}", json.dumps({k: presets[k] for k in order}, ensure_ascii=False, separators=(",", ":")))
            .replace("/*@@ORDER@@*/[]", json.dumps(order))
            .replace("@@VERSION@@", VERSION))
    fonts = fonts_css()
    for chunk, what in ((css, "css"), (js, "js")):
        if "</style" in chunk.lower() or "</script" in chunk.lower():
            sys.exit("%s contains a closing tag that would break the paste-in block" % what)

    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    (dist / "hexforge.css").write_text(css)
    (dist / "hexforge.js").write_text(js)
    (dist / "hexforge-fonts.css").write_text(fonts)
    block = "\n".join([
        marker("FONTS", '<style id="hf-fonts">\n' + fonts + "</style>"),
        marker("STYLES", '<style id="hf-styles">\n' + css + "</style>"),
        marker("ENGINE", '<script id="hf-engine">\n' + js + "</script>"),
    ])
    (dist / "hexforge-block.html").write_text(block + "\n")

    for folder in ("demo", "tuner"):
        for src in sorted((ROOT / folder / "src").glob("*.html")):
            page = src.read_text().replace("<!--@@HEXFORGE@@-->", block)
            (ROOT / folder / src.name).write_text(page)

    kb = lambda p: "%.0f KB" % (p.stat().st_size / 1024)
    print("HEXFORGE v%s built · presets: %s" % (VERSION, ", ".join(order)))
    for f in ("hexforge.css", "hexforge.js", "hexforge-fonts.css", "hexforge-block.html"):
        print("  dist/%-22s %s" % (f, kb(dist / f)))


if __name__ == "__main__":
    main()
