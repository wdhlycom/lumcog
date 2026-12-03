#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""批量取全部 35 张正文插图（Commons 真实照片）。
复用 fetch_commons.search/_open，结果写 .image-src/inline/ 并记来源。
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_commons import search, _open

PLAN = {
    # 已有方案（沿用 batch_inline.py）
    "not-for-sale-chair": ["wooden chair with papers documents on it", "stack of papers on chair"],
    "not-for-sale-table": ["folding table street vendor empty bowl", "card table alone empty street"],
    "spectacle-extension-curtain": ["theater stage red curtain open backstage", "stage curtain behind the scenes"],
    "spectacle-extension-stages": ["two theater stages spotlights", "stage platforms lighting theater"],
    "the-break-hatch": ["conveyor belt boxes warehouse", "packages on conveyor belt factory"],
    "the-break-pyramid": ["pyramid of people silhouettes crowd", "social pyramid diagram people"],
    "the-guest-list-doors": ["long corridor many doors", "row of doors hallway"],
    "the-guest-list-passage": ["narrow passage between walls alley", "narrow corridor old building"],
    "the-window-a-generation-got-rain": ["rain falling on window glass city", "rainy street through window"],
    "the-window-a-generation-got-ruler": ["two wooden rulers measuring stick", "wooden ruler close up"],
    "weaving-meaning-constellation": ["starry night sky stars constellation", "night sky stars over field"],
    "weaving-meaning-kintsugi": ["kintsugi gold repair ceramic bowl", "broken pottery repaired gold"],
    "who-gets-to-be-seen-page": ["open old law book page text", "antique book open pages closeup"],
    "who-gets-to-be-seen-bench": ["empty park benches row", "empty bench public park"],
    "why-we-can-keep-a-dog-window": ["cat sitting on window sill looking out", "cat by window indoors"],
    "why-we-can-keep-a-dog-ramp": ["wooden ramp shop entrance small", "wheelchair ramp small shop door"],
    "birth-becomes-a-choice-ledger": ["old household account book handwriting", "open ledger book columns numbers"],
    "birth-becomes-a-choice-window": ["night window desk chair lamp interior", "quiet room single chair night"],
    "roads-in-vain-bias": ["survivor shipwreck survivors lifeboat", "crowd walking one direction road"],
    "roads-in-vain-value": ["old balance scale weighing", "brass balance scale two pans"],
    "the-bill-of-power-canal": ["narrow canal stone walls small boat", "canal between high walls"],
    "the-bill-of-power-coffin": ["bamboo slips ancient chinese writing", "chinese bamboo book slips"],
    # 补充（之前没有的）
    "a-state-without-a-soul": ["Moscow Kremlin cathedral square", "Soviet Moscow street 1980"],
    "glory-is-a-shadow-of-the-times": ["empty theater stage spotlight", "spotlight single performer stage"],
    "huang-qifan-market-logic-land": ["Chongqing skyline Yangtze river", "Shanghai Pudong skyline"],
    "huang-qifan-market-logic-network": ["city traffic network aerial night", "highway interchange aerial night"],
    "narrative-fever-collapse": ["collapsed paper bridge structure", "broken suspension bridge cables"],
    "narrative-fever-surfaces": ["stack of old papers documents desk", "layers of paper manuscripts stack"],
    "six-alienations-ledger": ["factory worker assembly line hands", "industrial worker hands machine"],
    "six-alienations-loop": ["commuter crowd subway station", "city crowd walking street busy"],
    "the-grudge-behind-the-reckoning": ["beverage bottling plant production line", "Chinese supermarket drink shelf"],
    "the-steppe-underneath": ["Russian peasant village wooden houses", "steppe grassland Russia village"],
    "thinking-is-not-doing-first-step": ["single footprint on sand path", "first step shoe ground closeup"],
    "thinking-is-not-doing-loop": ["man sitting bench looking away", "person sitting alone window thinking"],
    "wahaha-is-not-a-family-business": ["bottled water factory line", "supermarket beverage aisle shelves"],
}

OUT = ".image-src/inline"
os.makedirs(OUT, exist_ok=True)
ok = 0
for slug, qs in PLAN.items():
    if os.path.exists(f"{OUT}/{slug}.jpg"):
        print(f"SKIP {slug}", flush=True)
        ok += 1
        continue
    got = None
    for q in qs:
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
            if len(raw) < 30000:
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
        print(f"OK  {slug:42s} {got['title'][:48]}", flush=True)
    else:
        print(f"MISS {slug}", flush=True)
    time.sleep(1.2)
print("done", ok, "/", len(PLAN))
