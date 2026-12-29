import math, numpy as np, sys, json
from math import sin, cos, pi, exp, sqrt
from PIL import Image, ImageDraw, ImageFilter
from functools import lru_cache
from pathlib import Path
from ink import txt, clip, ease as E, pop, dxy, W

words = {}


def configure(d):
    import ink

    words.clear()
    words.update(d.get("overlay", {}))
    ink.use_noto = d.get("font", "noto") == "noto"
    ink.font.cache_clear()
    ink.txt.cache_clear()


def put(im, s, x, y, size=70, col=W, w=925, b=5, bold=True, hi="#ffca32", k=1):
    if not s or k <= 0.03:
        return
    a = txt(words.get(s, s), size, w, b, col, bold, hi)
    if k != 1:
        a = a.resize(
            (max(1, round(a.width * k)), max(1, round(a.height * k))),
            Image.Resampling.BILINEAR,
        )
    im.paste(a, dxy(x - a.width / 2, y - a.height / 2), a)


def label(
    im, s, x, y, fg="#201a24", bg="#fff6df", size=49, wide=720, edge="#241927", r=22
):
    a = txt(words.get(s, s), size, wide, 0, fg, False)
    d = ImageDraw.Draw(im)
    w = a.width / 2 + 14
    h = a.height / 2 + 4
    d.rounded_rectangle([x - w, y - h, x + w, y + h + 5], r, edge)
    d.rounded_rectangle([x - w, y - h, x + w, y + h], r, bg, edge, 4)
    im.paste(a, dxy(x - a.width / 2, y - a.height / 2), a)


def arrow(im, a, b, c="#ffd42b", w=14):
    x, y = b
    ang = math.atan2(y - a[1], x - a[0])
    d = ImageDraw.Draw(im)
    for u, l in [(w + 8, "#271929"), (w, c)]:
        p = (x - cos(ang) * w * 1.9, y - sin(ang) * w * 1.9)
        d.line([a, p], l, u)
        d.polygon(
            [b]
            + [
                (x - cos(ang + s * 0.48) * u * 2.8, y - sin(ang + s * 0.48) * u * 2.8)
                for s in (-1, 1)
            ],
            l,
        )


def shade(im, col, alpha):
    if alpha > 0:
        return Image.blend(im, Image.new("RGB", im.size, col), clip(alpha))
    return im


def captions(im, d, j, h, t):
    i = d["id"]
    s = d["scenes"][j][h]
    acc = ["", "", "#ffec7d", "#8a4712", "#65eacc", "#ffcd24", "#ff764f"][i]
    if i == 3:
        label(im, s, 510, 1460, size=54, wide=820, r=7)
    elif i in (5, 6):
        parts = s.split(" ", 1)
        q = " ".join(parts)
        q = ("*" + q + "*") if h and j % 3 != 1 else q
        put(
            im,
            q,
            525,
            1395 if i == 5 else 1440,
            79,
            W,
            915,
            9,
            True,
            acc,
            k=1 - 0.055 * (1 - E(t / 0.16)),
        )
    elif i == 4:
        words = s.split(" ")
        words[-1] = "*" + words[-1] + "*"
        put(
            im,
            " ".join(words),
            530,
            287,
            74,
            W,
            924,
            4,
            True,
            ["#71efe6", "#ffb449", "#f79683"][j % 3],
        )
    else:
        put(im, s, 518, 1475, 62, W, 915, 4, False)


def stamp(im, watermark):
    if watermark:
        put(im, watermark, 529, 1665, 37, "#eae9e6", 580, 2, False)
    return im
