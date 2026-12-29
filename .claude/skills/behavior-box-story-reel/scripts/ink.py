from pathlib import Path
import json, math, os, sys, time, subprocess
import uharfbuzz as hb, freetype as ft
from PIL import Image, ImageFilter, ImageDraw, ImageChops
from functools import lru_cache
from math import sin, cos, pi
from scipy.ndimage import map_coordinates

ROOT = Path(__file__).resolve().parents[1]
assets = ROOT / "assets"


def clip(x):
    return max(0.0, min(1.0, x))


def ease(x):
    u = clip(x)
    return u * u * (3 - 2 * u)


def gate(t, a, b, s=0.42):
    return ease((t - a) / s) * ease((b - t) / s)


@lru_cache(96)
def font(size, bold):
    path = (
        assets / "noto-thai.ttf"
        if globals().get("use_noto", False)
        else assets / ("Prompt-ExtraBold.ttf" if bold else "IBMPlexSansThai-Bold.ttf")
    )
    f = ft.Face(str(path))
    f.set_pixel_sizes(0, size)
    h = hb.Font(hb.Face(path.read_bytes()))
    h.scale = (size * 64, size * 64)
    return f, h


import re

C = "#f52448"
W = "#faf9f7"
G = "#a5a4aa"
B = "#101013"
R = "#401120"


def E(x):
    x = clip(x)
    return x * x * (3 - 2 * x)


def pop(t):
    u = clip(t / 0.26) - 1
    return 1 + 2.25 * u**3 + 1.25 * u * u


def dxy(x, y):
    return (int(round(x)), int(round(y)))


@lru_cache(450)
def txt(msg, size=90, width=950, stroke=0, color=W, bold=True, accent="#ffc838"):
    tokens = [(s, i % 2) for i, s in enumerate(msg.split("*")) if s]

    def calc(px):
        f, h = font(px, bold)
        seq = []
        for s, j in tokens:
            buf = hb.Buffer()
            buf.add_str(s)
            buf.guess_segment_properties()
            hb.shape(h, buf)
            seq.extend(
                (g.codepoint, p, j)
                for g, p in zip(buf.glyph_infos, buf.glyph_positions)
            )
        return seq, sum(a.x_advance for _, a, _ in seq) / 64

    seq, w = calc(size)
    if w > width:
        size = int(size * width / w)
        seq, w = calc(size)
    a = Image.new("L", (round(w) + size * 2, 3 * size))
    c = Image.new("L", a.size)
    x = size
    f, _ = font(size, bold)
    for code, gp, j in seq:
        assert code != 0, (msg, code)
        f.load_glyph(code, ft.FT_LOAD_RENDER)
        g = f.glyph
        r = g.bitmap
        if r.width:
            xy = (
                round(x + gp.x_offset / 64) + g.bitmap_left,
                2 * size - g.bitmap_top - round(gp.y_offset / 64),
            )
            spr = Image.frombytes("L", (r.width, r.rows), bytes(r.buffer))
            a.paste(255, xy, spr)
            if j:
                c.paste(255, xy, spr)
        x += gp.x_advance / 64
    r = a.getbbox()
    m = stroke + 16
    box = (r[0] - m, r[1] - m, r[2] + m, r[3] + m)
    a = a.crop(box)
    c = c.crop(box)
    layer = Image.new("RGBA", a.size)
    b = a.filter(ImageFilter.MaxFilter(stroke * 2 + 1)) if stroke else a
    if size > 64 and color in [W, "white"]:
        layer.paste((0, 0, 0, 174), (0, 5), b.filter(ImageFilter.GaussianBlur(6)))
    if stroke:
        layer.paste((8, 7, 11, 255), (0, 0), b)
    layer.paste(color, (0, 0), a)
    layer.paste(accent, (0, 0), c)
    return layer
