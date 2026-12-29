"""The car stays at the origin. Road and houses translate in the wheel frame."""

from common import *
from studio import Studio, rx, ry, rz, tr


@lru_cache(1)
def rig():
    return Studio(900)


red = "fa3927"
rim = "bfcede"
blue = "273954"
brass = "ffb828"
black = "212536"


def cues(d):
    for j in (0, 2, 3, 4, 5, 6, 12, 13):
        a, b = d["cuts"][j : j + 2] if j < 13 else [d["cuts"][j], d["duration"]]
        yield a + 0.30 * (b - a), "tap", 0.09
    for j in [1, 7, 8, 10]:
        yield d["cuts"][j] + 0.47, "latch", 0.085


def wheel(s, x, y, z, theta):
    sign = 1 if z > 0 else -1
    s.root = tr((x, y, z), 1, rz(theta) @ ry(0 if sign > 0 else pi))
    s.lathe(
        (0, 0, 0),
        [
            (0.33, -0.155),
            (0.45, -0.156),
            (0.495, -0.132),
            (0.522, -0.105),
            (0.524, 0.109),
            (0.50, 0.14),
            (0.46, 0.153),
            (0.34, 0.153),
            (0.33, -0.155),
        ],
        black,
        0.1,
        0.6,
        R=rx(pi / 2),
    )
    s.line((0, 0, -0.12), (0, 0, 0.092), 0.367, rim, 0.8)
    s.line((0, 0, 0.09), (0, 0, 0.10), 0.318, "35415a", 0.65)
    s.tor((0, 0, 0.15), 0.337, 0.023, "e8f1fc", 0.83)
    for k in range(8):
        a = k * pi / 4
        s.box(
            (0.198 * cos(a), 0.198 * sin(a), 0.13),
            (0.28, 0.054, 0.063),
            0.012,
            "edf4ff",
            0.68,
            R=rz(a - 0.1),
        )
    s.line((0, 0, 0.103), (0, 0, 0.18), 0.108, rim, 0.64)
    s.line((0, 0, 0.18), (0, 0, 0.198), 0.079, red, 0.55)
    s.root = np.eye(4)


def spring(s, x, y, z, h):
    s.obj(("spring",), tr((x, y, z), (1, h, 1)), brass, 0.52, 0.21)
    for a in (y, y + h):
        s.line((x, a - 0.04, z), (x, a + 0.04, z), 0.276, blue, 0.61)


def damper(s, x, y, z, h):
    s.line((x, y, z), (x, y + h, z), 0.059, "c1d7eb", 0.85)
    s.line((x, y, z), (x, y + 0.60, z), 0.124, "1399d7", 0.5)
    for a in [0, 0.57]:
        s.line((x, y + a, z), (x, y + a + 0.04, z), 0.14, rim, 0.6)


def street(s, dist):
    s.box((0, -0.135, 0), (54, 0.25, 9), 0.03, "717c91", 0.02, 0.73)
    for k in range(-5, 6):
        x = 3.2 * k - dist % 3.2
        s.box((x, 0, 2.05), (1.57, 0.012, 0.12), 0.002, "fafaff")
    for side in (-1,):
        z = side * 6.6
        s.box((0, -0.16, z), (48, 0.52, 4.6), 0.03, "c8d7e6")
        for i in range(-3, 4):
            x = 4.3 * i - dist % 4.3
            co = "d7e5f5" if (i - int(dist // 4.3)) % 2 else "f0f1f6"
            s.box((x, 1.3, z), (3.25, 2.5, 2.8), 0.016, co)
            for l in (-1, 1):
                s.box(
                    (x + 1.04 * l, 1.46, z - side * 1.41),
                    (0.57, 1.1, 0.04),
                    0.02,
                    "a0b8cc",
                )
                s.box(
                    (x + l * 0.85, 2.94, z),
                    (2.16, 0.1, 3.23),
                    0.02,
                    "b7c6d7",
                    R=rz(-l * 0.49),
                )
            s.box((x, 0.83, z - side * 1.41), (0.69, 1.49, 0.06), 0.02, "bccbdc")
            s.box((x + 1.0, 3.0, z), (0.31, 1.54, 0.35), 0.01, co)
            s.ball((x + 1.83, 0.28, z - side * 1.81), (0.66, 0.56, 0.58), "97b4ba")


def cylinder(s, j, t, u):
    s.sky("7596b9", "d0e5ff")
    h = 0.37 * cos(t * 3.6)
    s.camera((0, 0.14, 0), 2.48 + 0.18 * cos(t * 1.2), 0.21 * sin(t * 0.8), 0.067)
    for k in (-1, 1):
        s.line((k * 0.53, -1.15, 0), (k * 0.53, 1.16, 0), 0.082, "127fbc", 0.52)
        s.line((0, 1.05 * k, 0), (0, 1.21 * k, 0), 0.634, "194367", 0.42)
        s.line((0, 1.14 * k, 0), (0, 1.23 * k, 0), 0.63, "bdcacc", 0.66)
    s.line((0, -1.05, 0), (0, 1.05, 0), 0.49, "17a9c9", 0.22, 0.27, 0.46)
    s.line((0, h, 0), (0, 2.45 + h, 0), 0.133, rim, 0.85)
    direction = -1 if sin(t * 3.6) < 0 else 1
    for x in (-0.32, 0.32):
        for k in range(10):
            y = ((k * 0.21 + -0.323 * cos(t * 3.6)) % 2.1) - 1.05
            s.ball((x, y, 0.184), 0.043, "a8fcff", -0.5)
    for x in (-0.45, 0, 0.45):
        s.box(
            (x, h, 0.083), (0.137 if x else 0.491, 0.183, 0.61), 0.018, "ffab2a", 0.39
        )
    im = s.render().resize((1080, 1920), 2)
    for x in (-0.32, 0.32):
        a = s.project((x, h - direction * 0.27, 0.52))
        b = s.project((x, h + direction * 0.27, 0.52))
        arrow(im, a, b, "#bbffff", 10)
    return im


def draw(d, j, u, t, v):
    s = rig()
    if j in [8, 9, 10]:
        im = cylinder(s, j, t, u)
    else:
        s.sky("f5faff", "8cc8ff")
        x = 1.55 - (u - 0.3) * 8.2
        zoom = j in (4, 5, 7, 11)
        weak = j in (0, 3, 4, 5, 6)
        fixed = j == 2
        zt = (u - 0.3) * 4.6
        amp = d.get("amplitude", 0.27)
        rise = amp * exp(-(((u - 0.30) / 0.066) ** 2))
        lift = (
            rise
            if fixed
            else amp
            * exp(-max(zt, 0) * (0.31 if weak else 2.65))
            * sin(max(zt, 0) * 6.6)
            * 1.21
        )
        if j in [1, 7, 11]:
            lift = 0.035 * sin(t * 4.7)
            rise = 0.03 * cos(t * 4.7)
        if j in (4, 5, 11):
            rise = 0.26 * (0.5 + 0.5 * sin(4 * t))
            lift = 0.097 * sin(4 * t - 1.17)
        by = 1.59 + lift + (0.215 * exp(-(((u - 0.68) / 0.065) ** 2)) if fixed else 0)
        wy = 0.53 + rise
        if zoom:
            s.camera(
                (1.47, 1.12, 0.78),
                2.27 + 0.19 * cos(t),
                (
                    0.08 + 0.22 * sin(t * 0.82)
                    if j >= 7
                    else 0.62 + 0.32 * sin(t * 0.82)
                ),
                0.16 + 0.12 * u,
            )
        else:
            yaw = {
                0: 0.38,
                1: -0.84,
                2: 0.17,
                3: 0.68,
                6: -0.24,
                12: 0.46,
                13: 0.83,
            }.get(j, 0.48)
            s.camera(
                (0, 1.4, 0),
                6.72 + 0.49 * sin(t * 0.69),
                yaw - 0.22 * u,
                0.22 + 0.22 * cos(0.61 * t),
            )
        street(s, 0 if j in (1, 7) else u * 8.2 if not zoom else t * 1.28)
        if not zoom and j != 1:
            for a in (-1, 1):
                s.box(
                    (x + 0.31 * a, 0.068, 0),
                    (0.77, 0.165, 3.09),
                    0.067,
                    "ffb330",
                    R=rz(-0.30 * a),
                )
        for sign in (-1, 1):
            z = sign * 0.79
            s.box((0, by, z), (4.82, 0.18, 0.18), 0.034, red, 0.36)
            for xx in [-1.55, 1.55]:
                yy = (
                    wy
                    if xx > 0
                    else 0.53
                    + (
                        0.21 * exp(-(((u - 0.68) / 0.065) ** 2))
                        if not zoom and j != 1
                        else 0
                    )
                )
                if sign > 0:
                    s.line((xx, yy, -1.19), (xx, yy, 1.19), 0.103, blue, 0.65)
                ht = by - 0.18 - yy
                if fixed:
                    s.line((xx, yy, z), (xx, by, z), 0.101, blue, 0.3)
                else:
                    spring(s, xx, yy + 0.09, z, ht)
                    if j >= 7:
                        s.box(
                            (xx - 0.23, yy, z), (0.68, 0.119, 0.185), 0.034, blue, 0.48
                        )
                        damper(s, xx - 0.48, yy + 0.046, z, max(0.64, ht + 0.12))
                if not (zoom and sign > 0 and xx > 0):
                    wheel(
                        s,
                        xx,
                        yy,
                        sign * (1.12 + 1.9 * (1 - E((u - 0.06) / 0.65)) * (j == 1)),
                        0 if j == 1 else -u * 15.6 if not zoom else -t * 2.43,
                    )
                else:
                    s.line((xx, yy, 1.13), (xx, yy, 1.3), 0.17, rim, 0.58)
        for xx in [-2.24, -1, 0.46, 2.24]:
            s.box((xx, by, 0), (0.17, 0.15, 1.6), 0.021, blue, 0.58)
        drop = 1 - E((u - 0.08) / 0.75) if j == 1 else 0
        s.root = tr((-0.82, by + drop * 2, 0))
        s.box((0, 0.26, 0), (1, 0.33, 1.22), 0.129, "1d2739")
        s.box((-0.4, 0.83, 0), (0.32, 1.32, 1.18), 0.14, "28384c", R=rz(0.145))
        for side in (-0.51, 0.51):
            s.box((-0.4, 0.83, side), (0.36, 1.4, 0.22), 0.097, red, R=rz(0.145))
            s.box((0, 0.33, side), (0.99, 0.32, 0.204), 0.09, red)
        s.root = tr((1.42, by + 0.39 + drop * 1.6, 0))
        s.box((0, 0, 0), (1, 0.66, 1.13), 0.067, "7f99af", 0.55)
        s.box((0, 0.37, 0), (1.08, 0.18, 1.2), 0.07, red, 0.46)
        for i in range(4):
            a = i * 0.235 - 0.37
            s.line((a, 0.19, 0.47), (a, -0.03, 0.79), 0.094, rim, 0.58)
            s.line((a, -0.03, 0.79), (a, -0.35, 0.79), 0.094, rim, 0.58)
        im = s.render().resize((1080, 1920), 2)
        if j in [4, 5, 7, 11]:
            pt = s.project(((1.07 if j >= 7 else 1.55), wy + 0.37, 0.88))
            arrow(im, (pt[0] - 182, pt[1] - 291), pt)
    tag = d["labels"][j]
    if tag:
        label(im, tag, 532, 321, "#15293d", "#fffaf3", 58, 821)
    if j in [0, 6, 12]:
        g = ImageDraw.Draw(im)
        g.rounded_rectangle([215, 393, 849, 535], 20, "#162b46")
        g.line([245, 464, 819, 464], "#536477", 3)
        g.line(
            [
                (
                    245 + k,
                    464
                    - 49 * exp(-k * (0.0017 if j != 12 else 0.009)) * sin(k * 0.046),
                )
                for k in range(2 + round(u * 570))
            ],
            "#ffcb40",
            7,
        )
    return im
