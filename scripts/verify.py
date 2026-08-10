#!/usr/bin/env python3
"""Cheap release guardrails.

These are not full gameplay tests. They prevent accidental removal of the
core data/features while this remains a compact single-file application.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "dist" / "onslaught-runner-v1.html").read_text(encoding="utf-8")

required = {
    "React runtime": "ReactDOM.createRoot",
    "Standard game": "COMMENCE ASSAULT",
    "Horde mode": "COMMENCE HORDE",
    "Relics": "Phase Alterator",
    "Horde rebuild": "REBUILD",
    "Threat escalation": "THREAT ESCALATION",
    "Objective stats": "OBJECTIVE TESTS",
    "Alpha warband": "Meganob",
    "Bosses": "Warboss",
    "Local persistence": "localStorage",
}

missing = [name for name, token in required.items() if token not in html]
if missing:
    raise SystemExit("FAILED: missing " + ", ".join(missing))

print("PASS: V1 release contains all expected core features.")
