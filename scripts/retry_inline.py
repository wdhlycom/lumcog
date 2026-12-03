#!/usr/bin/env python3
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_commons import search, _open

PLAN = {
    "not-for-sale-chair": ["wooden chair with papers documents on it", "old wooden chair empty room"],
    "not-for-sale-table": ["folding table street vendor empty bowl", "card table alone empty street"],
    "the-guest-list-doors": ["long corridor many doors", "row of doors hallway"],
    "the-window-a-generation-got-ruler": ["two wooden rulers measuring stick", "wooden ruler close up"],
    "who-gets-to-be-seen-page": ["open old law book page text", "antique book open pages closeup"],
    "why-we-can-keep-a-dog-ramp": ["wooden ramp shop entrance small", "wheelchair ramp small shop door"],
    "birth-becomes-a-choice-ledger": ["old household account book handwriting", "open ledger book columns numbers"],
    "glory-is-a-shadow-of-the-times": ["empty theater stage spotlight", "spotlight single performer stage"],
    "narrative-fever-surfaces": ["stack of old papers documents desk", "layers of paper manuscripts stack"],
    "thinking-is-not-doing-first-step": ["single footprint on sand path", "first step shoe ground closeup"],
    "thinking-is-not-doing-loop": ["man sitting bench looking away", "person sitting alone window thinking"],
}
OUT = ".image-src/inline"
os.makedirs(OUT, exist_ok=True)
ok = 0
for slug, qs in PLAN.items():
    if os.path.exists(f"{OUT}/{slug}.jpg"):
        continue
    got = None
    for attempt in range(3):
        for q in qs:
            try:
                cands = search(q, 10)
            except Exception as e:
                print(f"[warn] {slug} a{attempt}: {e}", flush=True)
                time.sleep(8)
                continue
            for c in cands[:5]:
                if c["w"] < 800:
                    continue
                try:
                    raw = _open(c["url"]).read()
                except Exception:
                    time.sleep(3)
                    continue
                if len(raw) < 25000:
                    continue
                open(f"{OUT}/{slug}.jpg", "wb").write(raw)
                got = {**c, "query": q}
                break
            if got:
                break
            time.sleep(3)
        if got:
            break
        time.sleep(6)
    if got:
        ok += 1
        with open(".image-sources.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps({"file": f"inline/{slug}.jpg", **got}, ensure_ascii=False) + "\n")
        print(f"OK  {slug:42s} {got['title'][:48]}", flush=True)
    else:
        print(f"MISS {slug}", flush=True)
    time.sleep(2.5)
print("done", ok)
