#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 Wikimedia Commons 按关键词找图并下载（宽松匹配，够大够宽优先）。

用法：
  python fetch_commons.py --query "Sisyphus boulder" --out public/images/x.jpg
  python fetch_commons.py --query "..." --out ... --dry     # 只看候选不下载
  python fetch_commons.py --query "..." --out ... --pick 2  # 选第 2 个候选

来源与许可会写到 .image-sources.jsonl 供引用。
"""
import argparse, json, os, re, sys, urllib.parse, urllib.request

PROXY = os.environ.get("LUMCOG_PROXY", "http://127.0.0.1:7892")
API = "https://commons.wikimedia.org/w/api.php"
UA = "lumcog-image-fetch/1.0 (personal blog; contact: wdhlycom)"

def _open(url, timeout=40):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    handler = urllib.request.ProxyHandler({"http": PROXY, "https": PROXY})
    return urllib.request.build_opener(handler).open(req, timeout=timeout)

def search(query, limit=12):
    params = {
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": query, "gsrnamespace": "6", "gsrlimit": str(limit),
        "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": "1600",
    }
    url = API + "?" + urllib.parse.urlencode(params)
    data = json.loads(_open(url).read().decode("utf-8"))
    pages = (data.get("query") or {}).get("pages") or {}
    out = []
    for p in pages.values():
        info = (p.get("imageinfo") or [{}])[0]
        w, h = info.get("width", 0), info.get("height", 0)
        if not w or not h:
            continue
        meta = info.get("extmetadata") or {}
        def m(k):
            return re.sub(r"<[^>]+>", "", (meta.get(k) or {}).get("value", "") or "").strip()
        out.append({
            "title": p.get("title", ""),
            "w": w, "h": h,
            "ratio": round(h / w, 3),
            "url": info.get("thumburl") or info.get("url"),
            "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(p.get("title", "")),
            "artist": m("Artist")[:120],
            "license": m("LicenseShortName")[:60],
        })
    # 筛掉明显不能用的：扫描书页、文档、图标、地图
    BAD_EXT = (".svg", ".pdf", ".djvu", ".tif", ".tiff", ".ogg", ".webm", ".gif")
    BAD_WORD = ("(ia ", "icon", "logo", " map", "map of", "flag", "diagram", "seal",
                "coat of arms", "cover", "title page", "bookplate", "chart",
                "poster", "stamp", "banknote", "sheet music", "manuscript")
    out = [c for c in out
           if not c["title"].lower().endswith(BAD_EXT)
           and not any(w in c["title"].lower() for w in BAD_WORD)]

    # 排序：横图优先（ratio 接近 0.5~0.75），分辨率够大
    def score(c):
        s = 0
        if c["w"] < 900:
            s -= 50
        if 0.35 <= c["ratio"] <= 0.85:
            s += 30
        s += min(c["w"], 3000) / 200
        return s
    out.sort(key=score, reverse=True)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--query", required=True)
    ap.add_argument("--out", default="")
    ap.add_argument("--pick", type=int, default=0)
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--limit", type=int, default=12)
    args = ap.parse_args()

    cands = search(args.query, args.limit)
    if not cands:
        print(json.dumps({"ok": False, "reason": "no result", "query": args.query}, ensure_ascii=False))
        return 1

    if args.dry or not args.out:
        print(json.dumps({"ok": True, "query": args.query, "candidates": cands[:6]}, ensure_ascii=False, indent=1))
        return 0

    c = cands[min(args.pick, len(cands) - 1)]
    raw = _open(c["url"]).read()
    if len(raw) < 20000:
        print(json.dumps({"ok": False, "reason": "file too small", "cand": c}, ensure_ascii=False))
        return 1
    with open(args.out, "wb") as f:
        f.write(raw)

    rec = {"file": os.path.basename(args.out), "query": args.query, **c}
    with open(".image-sources.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    print(json.dumps({"ok": True, "saved": args.out, "bytes": len(raw),
                      "source": c["title"], "artist": c["artist"],
                      "license": c["license"], "page": c["page"]}, ensure_ascii=False))
    return 0

if __name__ == "__main__":
    sys.exit(main())
