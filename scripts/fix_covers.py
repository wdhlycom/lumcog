#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""补抓上一轮失败或不贴的封面。"""
import json, os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_commons import search, _open

PLAN = [
    ("glory-is-a-shadow-of-the-times", ["empty theater red curtain stage", "sunset silhouette person hill top"]),
    ("spectacle-extension", ["people taking photos smartphone tourist landmark", "crowd holding phones photographing"]),
    ("the-break", ["abandoned factory interior hall decay", "empty industrial hall pillars"]),
    ("thinking-is-not-doing", ["man sitting alone park bench", "person looking out window rain"]),
    ("wahaha-is-not-a-family-business", ["water bottling plant plastic bottles", "mineral water bottles production line"]),
    ("weaving-meaning", ["weaving loom threads hands", "textile handloom colorful threads"]),
    ("who-gets-to-be-seen", ["pedestrians crowd city street walking", "busy sidewalk people city"]),
    ("why-we-can-keep-a-dog", ["dog walking leash park path", "dog on leash city sidewalk"]),
]

OUT = ".image-src/cover"
report = []
for slug, queries in PLAN:
    got = None
    for q in queries:
        try:
            cands = search(q, 12)
        except Exception as e:
            print(f"[warn] {slug}: {e}", flush=True)
            time.sleep(4)
            continue
        for c in cands[:5]:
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
        time.sleep(2)
    if got:
        with open(".image-sources.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps({"file": f"cover/{slug}.jpg", **got}, ensure_ascii=False) + "\n")
        report.append({"slug": slug, "ok": True, "src": got["title"][:60], "lic": got["license"]})
        print(f"OK  {slug:38s} {got['title'][:55]}", flush=True)
    else:
        report.append({"slug": slug, "ok": False})
        print(f"MISS {slug}", flush=True)
    time.sleep(1.5)

print("done", sum(1 for r in report if r["ok"]), "/", len(report))
