#!/usr/bin/env python3
"""第二轮重试：更长间隔、更宽松关键词、多次尝试。"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_commons import search, _open

PLAN = {
    "birth-becomes-a-choice-ledger": ["ledger book handwriting", "open accounting book", "account book"],
    "glory-is-a-shadow-of-the-times": ["theatre stage empty", "stage spotlight dark", "empty stage"],
    "narrative-fever-surfaces": ["pile of paper documents", "stack of papers desk", "old papers"],
    "not-for-sale-chair": ["wooden chair", "old chair empty", "chair room"],
    "not-for-sale-table": ["folding table", "small table empty", "table street"],
    "the-window-a-generation-got-ruler": ["wooden ruler", "measuring stick wood", "ruler tool"],
    "thinking-is-not-doing-first-step": ["footprint sand", "shoe step ground", "footprints path"],
    "thinking-is-not-doing-loop": ["man sitting bench", "person alone thinking", "bench park person"],
    "who-gets-to-be-seen-page": ["open book pages", "old book page", "book text closeup"],
    "why-we-can-keep-a-dog-ramp": ["wheelchair ramp", "wooden ramp entrance", "ramp door"],
}
OUT = ".image-src/inline"
ok = 0
for slug, qs in PLAN.items():
    if os.path.exists(f"{OUT}/{slug}.jpg"):
        continue
    got = None
    for q in qs:
        for attempt in range(2):
            try:
                cands = search(q, 8)
            except Exception as e:
                print(f"[warn] {slug}/{q} a{attempt}: {str(e)[:60]}", flush=True)
                time.sleep(10)
                continue
            for c in cands[:6]:
                if c["w"] < 700:
                    continue
                try:
                    raw = _open(c["url"]).read()
                except Exception:
                    time.sleep(4)
                    continue
                if len(raw) < 20000:
                    continue
                open(f"{OUT}/{slug}.jpg", "wb").write(raw)
                got = {**c, "query": q}
                break
            if got:
                break
            time.sleep(4)
        if got:
            break
        time.sleep(3)
    if got:
        ok += 1
        with open(".image-sources.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps({"file": f"inline/{slug}.jpg", **got}, ensure_ascii=False) + "\n")
        print(f"OK  {slug:42s} {got['title'][:48]}", flush=True)
    else:
        print(f"MISS {slug}", flush=True)
    time.sleep(3)
print("done", ok)
