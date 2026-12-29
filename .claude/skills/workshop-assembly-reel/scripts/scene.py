"""Floating caliper seen from the front and along the disc edge."""

from common import *
from studio import Studio, tr, rx, ry, rz


@lru_cache(1)
def rig():
    return Studio(900)


def cues(d):
    for j in [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 13]:
        yield (
            d["cuts"][j] + 0.38,
            "click" if j in [7, 8, 10, 11, 13] else "latch",
            0.092,
        )


def garage(s, j):
    s.sky("29202a", "15162b")
    for r in range(6):
        for i in range(-4, 5):
            x = i * 1.3
            y = r * 0.74 - 1.7
            s.box(
                (x, y, -4),
                (1.26, 0.70, 0.28),
                0.04,
                ("253544", "263e42", "413333")[j // 3 % 3],
            )
            s.box((x, y, -3.84), (0.48, 0.066, 0.082), 0.018, "72645e", 0.38)
    s.box((0, -1.97, -1), (16, 0.19, 14), 0.08, "3e3030", 0.35)


def part(s, j, u, t):
    e = E(u / 0.72)
    off = 1.06 if j == 0 else (1 - e) * 1.10 if j == 1 else 0
    side = 6 <= j <= 11 or j == 13
    if j == 0:
        off = 1 - 0.83 * e
    if j == 1:
        off = 0.18 + e
    press = (
        0
        if j <= 6
        else E(u / 0.8) * 0.4
        if j == 7
        else 0.4 + 0.6 * e
        if j == 8
        else 1
        if j <= 10
        else E((u - 0.07) / 0.63)
        if j == 11
        else 1
        if j == 12
        else 1 - E((u - 0.24) / 0.55)
        if j == 13
        else E(u / 0.7)
    )
    clamp = (
        0
        if j < 9
        else E(u / 0.93)
        if j == 9
        else E((u - 0.26) / 0.53)
        if j == 11
        else 1
        if j < 13
        else 1 - E((u - 0.28) / 0.56)
        if j == 13
        else E((u - 0.14) / 0.7)
    )
    x = -0.3 * clamp
    tilt = [
        0.56,
        -0.71,
        -0.38,
        0.92,
        0.33,
        0.86,
        1.35,
        1.55,
        1.34,
        1.57,
        1.91,
        1.5,
        0.32,
        1.45,
        0.6,
    ][j]
    if side:
        s.camera((0, 0.97, 0.0), 3.28 + 0.22 * sin(t), tilt + 0.19 * (u - 0.5), 0.09)
    else:
        s.camera(
            (0, 0.11, 0),
            5.25 + 0.52 * sin(t * 0.88) + off,
            tilt + 0.48 * (u - 0.5),
            0.16,
        )
    if j in (7, 8, 9, 10, 11):
        s.root = tr((0, -0.02, 0))
    red = "fa4020"
    metal = "9da9b3"
    steel = "d5dbe2"
    dark = "384557"
    gold = "f2ae3c"
    # Rotor and hat. Positive Z faces the wheel.
    speed = (
        -2.25 * t
        if j < 8
        else 0.3
        if j < 12
        else (
            -2.1 * vtime(u)
            if j == 12
            else -6 * max(0, u - 0.42) ** 2
            if j == 13
            else -2.9 * u
        )
    )
    s.root = tr(r=rz(speed))
    s.lathe(
        (0, 0, 0),
        [
            (0.51, -0.1),
            (1.46, -0.1),
            (1.49, -0.08),
            (1.49, 0.08),
            (1.46, 0.10),
            (0.51, 0.10),
            (0.51, -0.10),
        ],
        "da7750" if j == 12 else metal,
        0.75,
        0.39,
        R=rx(pi / 2),
    )
    for radius in (0.78, 0.795, 0.9, 1.0, 1.28, 1.4, 1.45):
        s.tor((0, 0, 0.102), radius, 0.003, "dd9672" if j == 12 else "adb5c4", 0.62)
    s.line((0, 0, -0.18), (0, 0, 0.3), 0.684, dark, 0.72)
    s.line((0, 0, 0.31), (0, 0, 0.42), 0.293, steel, 0.89)
    s.line((0, 0, 0.42), (0, 0, 0.48), 0.22, metal, 0.81)
    for k in range(5):
        a = 2 * pi * k / 5
        xx, yy = 0.50 * cos(a), 0.5 * sin(a)
        s.line((xx, yy, 0.28), (xx, yy, 0.44), 0.083, steel, 0.78)
        s.line((xx, yy, 0.435), (xx, yy, 0.45), 0.052, "374151", 0.52)
        for u1 in (0, 0.55):
            for r in [0.94, 1.12, 1.31]:
                angle = a + u1 + 0.48 * (r - 1)
                s.line(
                    (r * cos(angle), r * sin(angle), 0.097),
                    (r * cos(angle), r * sin(angle), 0.108),
                    0.043,
                    "19202a",
                    0.15,
                )
    s.root = np.eye(4)
    if j == 2:
        return
    a = -0.1 - (1 - press) * 0.30 - off - 0.96 * (1 - e) * (j == 3)
    b = 0.1 + (1 - clamp) * 0.30 + off + 0.96 * (1 - E((u - 0.32) / 0.56)) * (j == 3)
    for direction, z in [(-1, a), (1, b)]:
        s.box(
            (0, 1.135, z + direction * 0.077),
            (1.13, 0.468, 0.155),
            0.066,
            gold,
            0.16,
            0.52,
        )
        s.box((0, 1.135, z + direction * 0.196), (1.32, 0.56, 0.099), 0.054, dark, 0.62)
        for sign in [-1, 1]:
            s.box(
                (sign * 0.69, 1.135, z + direction * 0.198),
                (0.15, 0.17, 0.103),
                0.02,
                metal,
                0.59,
            )
    if j == 3:
        return
    y = off * 0.94 + 1.78 * (1 - e) * (j == 4)
    at = -0.646 - 0.30 * clamp - 0.05 * (1 - press)
    s.root = tr((0, y, x))
    for sg in [-1] if side else [-1, 1]:
        # Each pin stays fixed to the carrier.
        z = sg * 0.79
        s.line(
            (z, 1.23, -1.12 - x - (1 - e) * (j == 5)),
            (z, 1.23, 0.43 - x - (1 - e) * (j == 5)),
            0.076,
            steel,
            0.9,
        )
        s.line((z, 1.23, -0.34), (z, 1.23, 0.19), 0.127, red, 0.31)
        s.line((z, 1.23, -0.62), (z, 1.23, -0.41), 0.13, dark, 0.37)
    s.box((0, 1.64, 0), (1.42, 0.228, 1.71), 0.092, red, 0.4)
    s.box((0, 1.32, 0.762), (1.45, 0.802, 0.231), 0.104, red, 0.36)
    for sign in [-1, 1]:
        s.box((sign * 0.48, 1.34, -0.84), (0.36, 0.80, 0.40), 0.079, red, 0.36)
        s.box(
            (sign * 0.483, 1.21, 0.89),
            (0.073, 0.38, 0.029),
            0.012,
            "76231b",
            0.39,
            R=rz(-0.24),
        )
    s.line((0, 1.13, -1.15), (0, 1.13, -0.70), 0.358, red, 0.45)
    s.line((0, 1.13, -0.723), (0, 1.13, -0.69), 0.315, dark, 0.15)
    s.line((0, 1.13, -0.70), (0, 1.13, a - 0.244 - x + off), 0.245, "e4f3f8", 0.86)
    s.line((0, 1.13, -1.33), (0, 1.13, -1.13), 0.104, metal, 0.68)
    s.tor((0, 1.13, 0.881), 0.15, 0.016, steel, 0.75)
    s.line((-0.09, 1.13, 0.89), (0.09, 1.13, 0.89), 0.025, "f6c66b", 0.4)
    s.root = np.eye(4)


def vtime(u):
    return (1 - (1 - u) ** 3) * 1.26


def draw(d, j, u, t, v):
    s = rig()
    garage(s, j)
    part(s, j, u, t)
    im = s.render().resize((1080, 1920), 2)
    # Highlight the direction of travel in screen space.
    if j in (7, 8, 9, 10, 11, 13):
        for direction in [-1] if j in (7, 8) else [1] if j in (9, 10) else [-1, 1]:
            x = 540 - 365 * direction
            dx = (120 + 45 * sin(4 * t)) * direction * (-1 if j == 13 else 1)
            if j == 13:
                x = 540 - direction * 180
            arrow(
                im,
                (x, 1185),
                (x + dx, 1185),
                "#6dffdb" if direction < 0 else "#ffc143",
                16,
            )
    if j == 5:
        x, y = s.project((0.79, 1.23, 0.39))
        arrow(im, (x + 105, y - 165), (x, y))
    if j == 12:
        a = ImageDraw.Draw(im)
        for h in range(10):
            x = 225 + h * 68
            z = (1.2 * t + h * 0.7) % 1
            a.line(
                [(x, 739 - z * 160), (x + 15, 685 - z * 160), (x, 647 - z * 160)],
                "#ffb663",
                6,
            )
    for k in range(26):
        x = (k * 271 + 12 * sin(t + k)) % 1080
        y = (k * 779 - 26 * t) % 1920
        ImageDraw.Draw(im).ellipse((x, y, x + 3, y + 3), "#af8e67")
    label(
        im,
        d["labels"][j],
        535,
        1502,
        bg=("#ffba54", "#77edda", "#ff9b82")[j % 3],
        size=58,
    )
    if j in (6, 7, 8, 9, 10, 11, 13):
        put(im, "ขยายช่องว่างเพื่อให้เห็นกลไก", 535, 1585, 34, "#efdfd7", 792, 2, False)
    return im
