"""铅笔稿统一裁切：去黑边 -> 提取铅笔线到纯白底 -> 按画面收紧画框 -> 输出 1400 宽。

用法：
    python scripts/reframe_sketch.py 图1.jpg 图2.jpg ...
    python scripts/reframe_sketch.py --dir .image-src/sketch        # 目录下全部 jpg/png
    python scripts/reframe_sketch.py --ratio 0.62 a.jpg             # 强制统一比例（补白，不裁画）

要点（踩过的坑）：
1. ImageGen 出的图右下角常带水印，裁切前先擦掉。
2. 裁切框一旦越过原图边界，PIL 会拿黑色填充 —— 所以所有坐标必须夹在原图内。
3. 白/黑交界会留一行暗线，必须先切掉几像素，否则包围框会被撑满整张图。
4. 纸面有渐晕（边缘发灰），先估背景再做差，笔触才会落在纯白底上、没有方块接缝。
5. 画框比例默认跟随画面，只把极端值夹到 0.44~0.78；夹比例时补白，绝不裁画。
"""
import argparse
import glob
import os

import numpy as np
from PIL import Image, ImageFilter

OUT_W = 1400
RATIO_MIN, RATIO_MAX = 0.44, 0.78


def strip_black(img):
    """去掉 PIL 越界裁切留下的黑边（右侧、底部）。"""
    arr = np.asarray(img.convert("L")).astype(np.int16)
    h, w = arr.shape
    col = (arr < 25).mean(axis=0)
    row = (arr < 25).mean(axis=1)
    right = 0
    while right < w and col[w - 1 - right] > 0.5:
        right += 1
    bottom = 0
    while bottom < h and row[h - 1 - bottom] > 0.5:
        bottom += 1
    # 多切 5px：白/黑交界会留一条暗线，不切会把包围框撑满
    return img.crop((0, 0, max(w - right - 5, 10), max(h - bottom - 5, 10)))


def flatten(img):
    """估计纸的背景色并做差，把渐晕抹平成纯白，只留铅笔线。"""
    gray = img.convert("L")
    w, h = gray.size
    small = gray.resize((max(w // 8, 8), max(h // 8, 8)), Image.BILINEAR)
    bg = small.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3))
    bg = bg.resize((w, h), Image.BILINEAR)
    a = np.asarray(gray).astype(np.float32)
    b = np.asarray(bg).astype(np.float32)
    ink = np.clip(b - a, 0, None)
    hi = max(np.percentile(ink, 99.5), 8)
    out = np.clip(252 - ink * min(230.0 / hi, 6.0), 10, 252)
    out[out > 245] = 252          # 纸的细微噪点抹平，补白处才没有方块接缝
    return out


def ink_bbox(arr, lo=0.003, hi=0.997):
    """按墨量分位数求包围框，零星噪点不会把框撑大。"""
    weight = np.clip(np.clip(212 - arr, 0, None) - 10, 0, None)
    cx, cy = weight.sum(axis=0), weight.sum(axis=1)
    ax = np.cumsum(cx) / cx.sum()
    ay = np.cumsum(cy) / cy.sum()
    return (int(np.searchsorted(ax, lo)), int(np.searchsorted(ay, lo)),
            int(np.searchsorted(ax, hi)), int(np.searchsorted(ay, hi)))


def reframe(path, out_dir=None, ratio=None, pad=0.07):
    img = strip_black(Image.open(path).convert("RGB"))
    flat = flatten(img)
    # 轻微中值 + 高位抹白：抹掉纸的颗粒感，补白处才看不出方块
    flat = np.asarray(Image.fromarray(flat.astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).astype(np.float32)
    flat[flat > 232] = 252
    pil = Image.fromarray(flat.astype(np.uint8))
    W, H = pil.size

    x0, y0, x1, y1 = ink_bbox(flat)
    cw, ch = x1 - x0, y1 - y0
    m = int(round(max(cw, ch) * pad))
    sub = pil.crop((max(0, x0 - m), max(0, y0 - m), min(W, x1 + m), min(H, y1 + m)))

    sw, sh = sub.size
    target = ratio if ratio else min(max(sh / sw, RATIO_MIN), RATIO_MAX)
    if sh / sw > target:                      # 太竖：左右补白
        w2 = int(round(sh / target))
        canvas = Image.new("L", (w2, sh), 252)
        canvas.paste(sub, ((w2 - sw) // 2, 0))
        sub = canvas
    elif sh / sw < target:                    # 太扁：上下补白
        h2 = int(round(sw * target))
        canvas = Image.new("L", (sw, h2), 252)
        canvas.paste(sub, (0, (h2 - sh) // 2))
        sub = canvas

    oh = int(round(OUT_W * sub.size[1] / sub.size[0]))
    sub = sub.resize((OUT_W, oh), Image.LANCZOS).convert("RGB")

    dst = os.path.join(out_dir or os.path.dirname(path), os.path.basename(path))
    sub.save(dst, "JPEG", quality=90, optimize=True)
    return dst, sub.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="*")
    ap.add_argument("--dir")
    ap.add_argument("--out")
    ap.add_argument("--ratio", type=float, help="固定画框比例（补白，不裁画）")
    args = ap.parse_args()

    files = list(args.files)
    if args.dir:
        files += sorted(glob.glob(os.path.join(args.dir, "*.jpg")) + glob.glob(os.path.join(args.dir, "*.png")))
    if not files:
        ap.error("没有指定图片")

    for f in files:
        dst, size = reframe(f, args.out, args.ratio)
        print(f"{os.path.basename(dst):45s} {size[0]}x{size[1]} {os.path.getsize(dst) // 1024}KB")


if __name__ == "__main__":
    main()
