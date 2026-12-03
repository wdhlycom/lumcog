#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""批量取内文图（照片型）。"""
import json, os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_commons import search, _open

PLAN = [
    ("not-for-sale-chair", ["wooden chair with papers documents on it", "stack of papers on chair"]),
    ("not-for-sale-table", ["folding table street vendor empty bowl", "card table alone empty street"]),
    ("spectacle-extension-curtain", ["theater stage red curtain open backstage", "stage curtain behind the scenes"]),
    ("the-break-hatch", ["conveyor belt boxes warehouse", "packages on conveyor belt factory"]),
    ("the-guest-list-doors", ["long corridor many doors", "row of doors hallway"]),
    ("the-window-a-generation-got-ruler", ["two wooden rulers measuring stick", "wooden ruler close up"]),
    ("weaving-meaning-constellation", ["starry night sky stars constellation", "night sky stars over field"]),
    ("weaving-meaning-kintsugi", ["kintsugi gold repair ceramic bowl", "broken pottery repaired gold"]),
    ("who-gets-to-be-seen-page", ["open old law book page text", "antique book open pages closeup"]),
    ("who-gets-to-be-seen-bench", ["empty park benches row", "empty bench public park"]),
    ("why-we-can-keep-a-dog-window", ["cat sitting on window sill looking out", "cat by window indoors"]),
    ("why-we-can-keep-a-dog-ramp", ["wooden ramp shop entrance small", "wheelchair ramp small shop door"]),
    ("absurd-life-facing-death-actor", ["empty theater stage spotlight", "theatre stage empty seats light"]),
    ("absurd-life-facing-death-stone", ["large boulder on hillside", "big rock on hill landscape"]),
    ("birth-becomes-a-choice-ledger", ["old household account book handwriting", "open ledger book columns numbers"]),
    ("birth-becomes-a-choice-window", ["night window desk chair lamp interior", "quiet room single chair night"]),
    ("roads-in-vain-value", ["old balance scale weighing", "brass balance scale two pans"]),
    ("the-bill-of-power-canal", ["narrow canal stone walls small boat", "canal between high walls"]),
    ("the-bill-of-power-coffin", ["bamboo slips ancient chinese writing", "chinese bamboo book slips"]),
]

OUT = ".image-src/inline"
os.makedirs(OUT, exist_ok=True)
ok = 0
for slug, qs in PLAN:
    got = None
    for q in qs:
        try:
            cands = search(q, 12)
        except Exception as e:
            print(f"[warn] {slug}: {e}", flush=True)
            time.sleep(5)
            continue
        for c in cands[:5]:
            if c["w"] < 900:
                continue
            try:
                raw = _open(c["url"]).read()
            except Exception:
                continue
            if len(raw) < 35000:
                continue
            open(f"{OUT}/{slug}.jpg", "wb").write(raw)
            got = {**c, "query": q}
            break
        if got:
            break
        time.sleep(1.5)
    if got:
        ok += 1
        with open(".image-sources.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps({"file": f"inline/{slug}.jpg", **got}, ensure_ascii=False) + "\n")
        print(f"OK  {slug:40s} {got['title'][:50]}", flush=True)
    else:
        print(f"MISS {slug}", flush=True)
    time.sleep(1.2)
print("done", ok, "/", len(PLAN))
