#!/usr/bin/env python3
"""Build the single-file Onslaught Runner.

No npm, bundler or network access is required.
The release artifact is dist/onslaught-runner-v1.html.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

parts = [
    (ROOT / "src" / "head.html").read_text(encoding="utf-8"),
    "<script>\n",
    (ROOT / "vendor" / "react.production.min.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "vendor" / "react-dom.production.min.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "scoring.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "end_conditions.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "objectives.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "defence_transition.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "spawning.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "spawn_wave.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "engine" / "actions.js").read_text(encoding="utf-8"),
    "</script><script>\n",
    (ROOT / "src" / "app.js").read_text(encoding="utf-8"),
    "</script>",
    (ROOT / "src" / "footer.html").read_text(encoding="utf-8"),
]

out = ROOT / "dist" / "onslaught-runner-v1.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("".join(parts), encoding="utf-8")
print(f"Built {out}")
