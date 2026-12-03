#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""批量从 Commons 取封面候选图（只下载，不裁切）。"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_commons import search, _open

PLAN = [
    ("a-state-without-a-soul", ["Moscow Kremlin cathedral square", "Soviet Moscow street 1980"]),
    ("birth-becomes-a-choice", ["children playing kindergarten", "family walking park autumn"]),
    ("glory-is-a-shadow-of-the-times", ["empty theater stage spotlight", "spotlight single performer stage"]),
    ("huang-qifan-market-logic", ["Chongqing skyline Yangtze river", "Shanghai Pudong skyline"]),
    ("narrative-fever", ["old library bookshelf reading room", "ancient manuscript library"]),
    ("not-for-sale", ["empty chair interior room", "auction house paintings wall"]),
    ("roads-in-vain", ["empty gravel road desert", "fork road countryside"]),
    ("six-alienations", ["crowd commuters subway station", "city crowd walking street busy"]),
    ("spectacle-extension", ["tourists photographing landmark phones", "crowd taking photos sightseeing"]),
    ("the-bill-of-power", ["Great Wall China watchtower", "Terracotta Army Xian"]),
    ("the-break", ["abandoned factory hall machinery", "industrial robot arm factory"]),
    ("the-grudge-behind-the-reckoning", ["beverage bottling plant production line", "Chinese supermarket drink shelf"]),
    ("the-guest-list", ["child hand holding adult hand", "children playing street old town"]),
    ("the-window-a-generation-got", ["China 1980s street people", "Beijing street 1980 bicycle"]),
    ("thinking-is-not-doing", ["person sitting alone window thinking", "man sitting bench looking away"]),
    ("wahaha-is-not-a-family-business", ["bottled water factory line", "supermarket beverage aisle shelves"]),
    ("weaving-meaning", ["hands weaving loom textile", "handloom weaving threads closeup"]),
    ("who-gets-to-be-seen", ["wheelchair user street city", "vintage street crowd 1900 city"]),
    ("why-we-can-keep-a-dog", ["dog leash walking city street", "dog sitting window city"]),
]

OUT = ".image-src/cover"
os.makedirs(OUT, exist_ok=True)

report = []
for slug, queries in PLAN:
    got = None
    for q in queries:
        try:
            cands = search(q, 12)
        except Exception as e:
            print(f"[warn] {slug} query fail: {e}", flush=True)
            continue
        for c in cands[:4]:
            if c["w"] < 900:
                continue
            try:
                raw = _open(c["url"]).read()
            except Exception:
                continue
            if len(raw) < 40000:
                continue
            p = f"{OUT}/{slug}.jpg"
            with open(p, "wb") as f:
                f.write(raw)
            got = {**c, "query": q, "saved": p, "bytes": len(raw)}
            break
        if got:
            break
    if got:
        with open(".image-sources.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps({"file": f"cover/{slug}.jpg", **got}, ensure_ascii=False) + "\n")
        report.append({"slug": slug, "ok": True, "src": got["title"][:60],
                       "lic": got["license"], "q": got["query"], "ratio": got["ratio"]})
        print(f"OK  {slug:38s} {got['title'][:50]}", flush=True)
    else:
        report.append({"slug": slug, "ok": False})
        print(f"MISS {slug}", flush=True)

with open(".image-src/cover-report.json", "w", encoding="utf-8") as f:
    json.dump(report, f, ensure_ascii=False, indent=1)
print("done", sum(1 for r in report if r["ok"]), "/", len(report))
