#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 .image-src/inline/ 的 35 张照片统一处理成公众号正文图。
横构图 0.55 高宽比，1400 宽，q90；竖图按中心裁，避免切掉主体。
"""
import glob
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageEnhance

SRC = ".image-src/inline"
OUT = "public/images"
RATIO = 0.55
WIDTH = 1400

for f in sorted(glob.glob(f"{SRC}/*.jpg")):
    name = os.path.basename(f)
    im = Image.open(f).convert("RGB")
    w, h = im.size
    target_h = int(round(w * RATIO))
    if target_h <= h:
        y0 = (h - target_h) // 2
        im = im.crop((0, y0, w, y0 + target_h))
    out_w = min(WIDTH, im.size[0])
    out_h = int(round(out_w * im.size[1] / im.size[0]))
    im = im.resize((out_w, out_h), Image.LANCZOS)
    dst = os.path.join(OUT, name)
    im.save(dst, "JPEG", quality=90, optimize=True)
    kb = os.path.getsize(dst) // 1024
    print(f"OK {name:44s} {im.size[0]}x{im.size[1]} {kb}KB", flush=True)
