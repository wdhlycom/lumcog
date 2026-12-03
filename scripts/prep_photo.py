#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把下载的原图统一处理成站内配图：裁边去白框、按内容选比例、轻调色、1400 宽 q90。

用法：
  python prep_photo.py --src .image-src/x.jpg --out public/images/y.jpg --ratio 0.62
  python prep_photo.py --src ... --out ... --ratio 0.62 --trim 16,0,0,20 --punch 1.0
"""
import argparse, os
from PIL import Image, ImageEnhance


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--ratio", type=float, default=0.62, help="高/宽")
    ap.add_argument("--trim", default="0,0,0,0", help="左,上,右,下 裁掉的像素")
    ap.add_argument("--anchor", default="top", choices=["top", "center", "bottom"])
    ap.add_argument("--punch", type=float, default=1.0, help="对比度倍率，1.0 不动")
    ap.add_argument("--sat", type=float, default=1.0, help="饱和度倍率")
    ap.add_argument("--width", type=int, default=1400)
    a = ap.parse_args()

    im = Image.open(a.src).convert("RGB")
    w, h = im.size
    l, t, r, b = [int(x) for x in a.trim.split(",")]
    if any((l, t, r, b)):
        im = im.crop((l, t, w - r, h - b))
        w, h = im.size

    target_h = int(round(w * a.ratio))
    if target_h <= h:
        if a.anchor == "top":
            y0 = 0
        elif a.anchor == "bottom":
            y0 = h - target_h
        else:
            y0 = (h - target_h) // 2
        im = im.crop((0, y0, w, y0 + target_h))

    out_w = min(a.width, im.size[0])
    out_h = int(round(out_w * im.size[1] / im.size[0]))
    im = im.resize((out_w, out_h), Image.LANCZOS)

    if a.punch != 1.0:
        im = ImageEnhance.Contrast(im).enhance(a.punch)
    if a.sat != 1.0:
        im = ImageEnhance.Color(im).enhance(a.sat)

    d = os.path.dirname(a.out)
    if d:
        os.makedirs(d, exist_ok=True)
    im.save(a.out, "JPEG", quality=90, optimize=True)
    kb = os.path.getsize(a.out) // 1024
    print(f"OK {a.out} {im.size[0]}x{im.size[1]} ratio={im.size[1]/im.size[0]:.2f} {kb}KB")


if __name__ == "__main__":
    main()
