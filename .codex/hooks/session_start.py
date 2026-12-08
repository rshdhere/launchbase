"""Provide the project's coding guide when a Codex session starts."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
guide = (root / ".agents/rules/coding.md").read_text()
print(json.dumps({"hookSpecificOutput": {
    "hookEventName": "SessionStart", "additionalContext": guide,
}}))
