"""Mirror the kitten when a cue crosses the target. No camera required."""

from common import *

ink = "#24172f"
colors = dict(L="#ffdb40", R="#63caff", T="#ff91ad", B="#8ae87f", X="#fffbef")
names = dict(L="ซ้าย", R="ขวา", B="ยกคิ้ว", T="แลบลิ้น", X="หลับตา")
titles = [
    "ทำหน้าให้ทัน",
    "ขยิบตา",
    "เพิ่มอีกท่า",
    "ขยับคิ้วด้วย",
    "เพิ่มอีกท่า",
    "ระวังท่าค้าง",
    "รอบสุดท้าย",
    "เร็วขึ้นอีก",
    "ครบทุกท่าไหม",
    "ใครเห็นบ้าง",
]
notes = [
    "ทำตามเมื่อถึงวง",
    "ทำเหมือนส่องกระจก",
    "ลองยกคิ้ว",
    "สลับตากับคิ้ว",
    "ลองแลบลิ้น",
    "มีหางให้ทำค้างไว้",
    "คราวนี้รวมทุกท่า",
    "ตา คิ้ว ลิ้น",
    "ลองหันไปดู",
    "ตอนแลบลิ้นเมื่อกี้",
]


@lru_cache(48)
def mascot(action, f, look):
    s = Image.new("RGBA", (800, 810))
    d = ImageDraw.Draw(s)

    def ellipse(x, y, a, b, c, edge=ink, l=11):
        d.ellipse((x - a, y - b, x + a, y + b), c, edge, l)

    def line(p, w=10, c=ink):
        d.line(p, c, w, joint="curve")

    q = f / 8
    for k in [-1, 1]:
        x = 400 + k * 226
        d.rounded_rectangle((x - 83, 102, x + 83, 350), 79, "#fa793d", ink, 13)
        ellipse(x, 213, 49, 79, "#fea18a", None)
    ellipse(400, 405, 337, 285, "#f57932")
    ellipse(400, 383, 324, 255, "#ff9651", None)
    for x in range(3):
        a = 400 + (x - 1) * 60
        d.rounded_rectangle((a - 16, 130, a + 16, 218 - 24 * (x % 2)), 16, "#d65a2a")
    ellipse(400, 541, 197, 116, "#ffe0a2", None)
    for k in (-1, 1):
        x = 400 + k * 134
        ls = action == ("L" if k == -1 else "R") or action == "X"
        h = 1.0 - q if ls else 1.0
        y = 393
        if h > 0.16:
            ellipse(x, y, 76, 86 * h, "#fffcf1")
            ellipse(x + 12 * look, y - 2, 42, 55 * h, ink, None)
            ellipse(x - 14 + 12 * look, y - 24 * h, 13, 15 * h, "white", None)
        else:
            line([(x - 65, y + 10), (x, y - 13), (x + 66, y + 10)], 20)
            line([(x + 44 * k, y + 4), (x + 72 * k, y - 19)], 11)
        yy = 255 - (56 * q if action == "B" else 0)
        d.arc((x - 55, yy, x + 55, yy + 62), 193, 346, ink, 16)
        ellipse(x + k * 75, 502, 53, 25, "#fa615b", None)
        for j in (-1, 1):
            line([(400 + k * 259, 516 + 18 * j), (400 + k * 369, 516 + 48 * j)], 11)
    ellipse(400, 461, 24, 15, ink)
    if action in ("T", "X") and f > 0:
        ellipse(400, 549, 81, 22 + 33 * q, "#63203d")
        d.rounded_rectangle((339, 534, 461, 567 + 175 * q), 54, "#ff759b", ink, 11)
        line([(400, 539), (400, 550 + 105 * q)], 7, "#c83968")
    elif action == "B" and f > 2:
        ellipse(400, 565, 24 + 16 * q, 43, "#792137")
    else:
        for x in (358, 442):
            d.arc((x - 42, 471, x + 42, 566), 0, 180, ink, 12)
    return s


@lru_cache(5)
def rings(p):
    y, x = np.mgrid[:960, :540]
    a = np.hypot(x - 270, y - 569)
    b = np.array(
        [(255, 205, 67), (57, 220, 189), (126, 157, 255), (50, 31, 77), (255, 199, 74)][
            p
        ]
    )
    return Image.fromarray(
        np.minimum(
            255,
            b
            + (np.cos(a / 15) * 0.5 + 0.5)[:, :, None] * 17
            + np.maximum(0, 1 - a / 470)[:, :, None] * 14,
        ).astype("uint8")
    ).resize((1080, 1920), 2)


@lru_cache(12)
def disc(k):
    im = Image.new("RGBA", (206, 206))
    d = ImageDraw.Draw(im)
    d.ellipse((5, 5, 201, 201), colors[k], ink, 9)
    for i, x in enumerate((65, 141)):
        if k == ("L", "R")[i] or k == "X":
            d.arc((x - 24, 68, x + 24, 116), 193, 345, ink, 10)
        else:
            d.ellipse((x - 21, 58, x + 21, 112), "white", ink, 6)
            d.ellipse((x - 10, 71, x + 10, 97), ink)
        if k == "B":
            d.arc((x - 24, 26, x + 24, 62), 185, 354, ink, 7)
    if k in ("T", "X"):
        d.rounded_rectangle((66, 125, 140, 151), 13, ink)
        d.rounded_rectangle((82, 134, 124, 182), 19, "#ff568a", ink, 6)
    elif k == "B":
        d.ellipse((84, 126, 122, 166), ink)
    else:
        d.arc((62, 93, 144, 159), 5, 175, ink, 9)
    return im


def draw(d, j, u, t, v):
    p = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4][j]
    im = rings(p).copy()
    a = ImageDraw.Draw(im)
    fg = ink if p != 3 else "#fff9e9"
    event = None
    hold = False
    q = 0
    if j < 8:
        for l in range(4):
            x = 220 + l * 164
            a.rounded_rectangle(
                [x, 208, x + 144, 228], 10, "#f44457" if l <= p else "#231831"
            )
        a.rounded_rectangle([58, 507, 1300, 757], 124, ink)
        a.ellipse((82, 519, 306, 743), "#503653", "white", 12)
        for onset, k, dur in d["events"]:
            dt = t - onset
            speed = 890 if onset >= 14 else 600
            if dt >= dur or dt < -1.82:
                continue
            x = 194 + speed * max(-dt, 0)
            if dur > 0.6:
                w = round((dur - max(dt, 0)) * speed)
                a.rounded_rectangle((x, 584, x + w + 39, 678), 42, colors[k])
                if 258 < w < 855:
                    put(im, "ค้าง", x + w - 74, 629, 47, ink, 126, 0)
            if dt >= 0:
                event = k
                hold = dur > 0.6
                q = min(E((dt + 0.064) / 0.115), E((dur - dt) / 0.097))
            icon = disc(k)
            im.paste(icon, dxy(x - 103, 528), icon)
            put(im, names[k], x, 805, 42, fg, 194, 0)
        if event:
            r = 123 + q * 13
            a.ellipse([194 - r, 631 - r, 194 + r, 631 + r], None, colors[event], 8)
        if v < 1.25 and j in (0, 2, 4):
            event = ["T", "B", "T"][j // 2]
            q = E((1.25 - v) / 0.23)
    put(
        im,
        d.get("titles", titles)[j],
        540,
        330,
        113,
        fg,
        924,
        0,
        k=0.96 + 0.04 * E(v / 0.18),
    )
    put(im, d.get("notes", notes)[j], 540, 440, 52, fg, 914, 0, False)
    look = 0 if j < 8 else (-2 if t < 38.44 or t > 40 else 2)
    y = 1152 + 8 * sin(t * 4 * pi) if j < 8 else 1030
    a.ellipse((282, y + 277, 798, y + 316), "#281b39" if p == 3 else "#b88257")
    z = round(707 + q * 37 + 5 * sin(t * 4 * pi))
    f = mascot(event, round(q * 8), look).resize((z, z), 2)
    im.paste(f, dxy(540 - z / 2, y - z / 2), f)
    if event:
        for n in range(8):
            b = n * pi / 4
            r = 380 + q * 12
            x, y0 = 540 + r * cos(b), y + r * sin(b) * 0.79
            a.line([x, y0, x + q * 51 * cos(b), y0 + q * 51 * sin(b)], fg, 10)
    if j < 8:
        s = (
            "ค้างไว้"
            if hold
            else {"R": "ขยิบขวา", "L": "ขยิบซ้าย", "T": "แลบลิ้น", "B": "ยกคิ้ว"}.get(
                event, "เตรียมตัว"
            )
        )
        if j < 1:
            s = "พร้อมไหม"
        if event or j % 2 == 0:
            label(im, s, 540, 1545, colors.get(event, "white"), ink, 66, 780, ink, 47)
    return im
