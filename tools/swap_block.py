#!/usr/bin/env python3
"""Upgrade a single-file tool to the current HEXFORGE build.

Replaces everything between each  <!-- ═══ HEXFORGE <PART> vX — START ═══ -->  and its END marker
with the same part from dist/hexforge-block.html. Parts the page doesn't have are left out
(so a page that skipped FONTS keeps skipping them). Writes a new file next to the old one
unless --in-place is given.

Run:  python3 tools/swap_block.py path/to/tool.html [--in-place]
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PART = re.compile(r"<!-- ═══ HEXFORGE (\w+) v([\w.\-]+) — START ═══ -->.*?<!-- ═══ HEXFORGE \1 v[\w.\-]+ — END ═══ -->", re.S)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    page_path = Path(args[0])
    new_parts = {m.group(1): m.group(0) for m in PART.finditer((ROOT / "dist/hexforge-block.html").read_text())}
    page = page_path.read_text()
    found = []

    def swap(m):
        name, old = m.group(1), m.group(2)
        if name not in new_parts:
            return m.group(0)
        found.append("%s v%s" % (name, old))
        return new_parts[name]

    out = PART.sub(swap, page)
    if not found:
        sys.exit("No HEXFORGE markers found in %s" % page_path)
    target = page_path if "--in-place" in sys.argv else page_path.with_name(page_path.stem + ".hexforge" + page_path.suffix)
    target.write_text(out)
    print("Swapped %s -> %s" % (", ".join(found), target))


if __name__ == "__main__":
    main()
