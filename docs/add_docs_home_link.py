#!/usr/bin/env python3
"""Add a link back to the documentation landing page to generated docs.

The generated Javadoc and better-docs sites place pages at different depths
(for example ``index.html`` and ``com/csce331/App.html``), so a single relative
link cannot work for every page. This script computes the correct relative
path for each page and inserts a small banner at the top of the body.
"""

import argparse
import os
from pathlib import Path

MARKER = "docs-home-banner"

BANNER = """
<div id="{marker}" style="position: sticky; top: 0; z-index: 9999;
     background: #1f2328; padding: 0.5rem 1rem;
     font: 600 0.85rem -apple-system, BlinkMacSystemFont, 'Segoe UI',
     Roboto, Helvetica, Arial, sans-serif;">
  <a href="{home}" style="color: #ffffff; text-decoration: none;">
    &larr; Documentation home
  </a>
</div>
""".strip()


def add_links(javadoc_dir: Path, site_root: Path) -> int:
    """Insert the banner into every Javadoc HTML page under ``javadoc_dir``.

    Returns the number of pages that were modified.
    """
    landing_page = site_root / "index.html"
    modified = 0

    for page in sorted(javadoc_dir.rglob("*.html")):
        html = page.read_text(encoding="utf-8", errors="ignore")
        if MARKER in html:
            continue

        home = os.path.relpath(landing_page, page.parent).replace(os.sep, "/")
        banner = BANNER.format(marker=MARKER, home=home)

        lowered = html.lower()
        body_start = lowered.find("<body")
        if body_start == -1:
            continue
        body_end = lowered.find(">", body_start)
        if body_end == -1:
            continue

        insert_at = body_end + 1
        page.write_text(
            html[:insert_at] + "\n" + banner + html[insert_at:],
            encoding="utf-8",
        )
        modified += 1

    return modified


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "javadoc_dir",
        type=Path,
        help="Directory containing the generated Javadoc HTML.",
    )
    parser.add_argument(
        "site_root",
        type=Path,
        help="Directory containing the documentation landing page.",
    )
    args = parser.parse_args()

    if not (args.site_root / "index.html").is_file():
        parser.error(f"no index.html in {args.site_root}")

    modified = add_links(args.javadoc_dir, args.site_root)
    print(f"Added documentation home links to {modified} generated pages.")


if __name__ == "__main__":
    main()
