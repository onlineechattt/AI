"""Profile study. Geometry is in bird-length units, not measured anatomy."""

from common import *
from studio import Studio, tr, rx, ry, rz


@lru_cache(1)
def rig():
    return Studio(900)


def strikes(d, j):
    return [
        d["cuts"][j] + p
        for p in {
            3: [2.01, 2.37, 2.73],
            4: [0.7, 1.46],
            5: [2.56],
            6: [2.9],
            7: [1.0, 2.0, 3.0],
            9: [0.58],
        }.get(j, [])
    ]


def cues(d):
    for j in range(len(d["cuts"])):
        for v in strikes(d, j):
            yield v, "wood", 0.115
    yield d["cuts"][12] + 0.45, "flurry", 0.064


def bird(s, j, t, p, extend):
    coal = "181b27"
    white = "fff4d0"
    red = "e72628"
    bone = "f7dda0"
    # Tail and two opposed toe pairs
    for sign in [-1, 1]:
        z = sign * 0.212
        s.line((-0.44, -0.58, z), (0.12, -0.82, z), 0.075, "926247")
        s.line((0.12, -0.82, z), (0.6, -0.57, z), 0.066, "a08166")
        for b in [-1, 1]:
            for k in range(2):
                a = (0.56, -0.57, z)
                c = (0.55, -0.57 + b * (0.25 + 0.12 * k), z + sign * (k - 0.5) * 0.16)
                s.line(a, c, 0.044, "806350")
                s.line(c, (0.792, c[1] + b * 0.074, c[2]), 0.048, coal, cone=True)
        for k in range(3):
            end = (0.69, -1.96 - 0.073 * k, z * (1 - k * 0.2))
            s.line((-0.92 + 0.07 * k, -0.48, z * 0.6), end, 0.149, coal, cone=True)
            s.line((-0.94 + 0.07 * k, -0.49, z * 0.6), end, 0.038, "42404a")
    s.ball((-0.52, -0.16, 0), (0.622, 1.03, 0.518), white, 0, 1.21, R=rz(0.18))
    s.ball((-0.66, -0.89, 0), (0.43, 0.34, 0.412), red, 0, 1.22)
    for side in (-1, 1):
        s.ball(
            (-0.79, -0.12, 0.322 * side), (0.454, 1.01, 0.268), coal, 0, 1.2, R=rz(0.11)
        )
        for k in range(7):
            x = -1.13 + k * 0.111
            s.ball(
                (x, -0.58 + 0.081 * k, 0.45 * side),
                (0.105, 0.622, 0.104),
                "303343" if k % 2 else coal,
                0,
                1.2,
                R=rz(0.25),
            )
            for m in range(3):
                s.ball(
                    (x - 0.04 + 0.05 * m, -0.83 + 0.082 * k + 0.176 * m, side * 0.548),
                    (0.052, 0.049, 0.025),
                    white,
                    0,
                    0.85,
                )
        s.ball(
            (-0.75, 0.29, side * 0.535),
            (0.23, 0.329, 0.071),
            white,
            0,
            1.23,
            R=rz(-0.42),
        )
    s.ball(
        (-0.63 + 0.13 * p, 0.724, 0),
        (0.424, 0.72, 0.426),
        coal,
        0,
        1.21,
        R=rz(0.15 - 0.31 * p),
    )
    # The whole skull and beak are transformed together.
    s.root = tr((-0.69 + 0.342 * p, 1.26 + 0.07 * (1 - p), 0), r=rz(0.134 * (1 - p)))
    inside = j in [5, 6, 7, 8, 10, 11]
    if not inside:
        s.ball((0, 0, 0), (0.541, 0.495, 0.44), coal, 0, 1.24)
        s.ball((-0.111, 0.294, 0), (0.422, 0.233, 0.344), red, 0, 1.2, R=rz(0.14))
        for k in range(7):
            s.line(
                (-0.08, 0.365, 0.074 * (k - 3)),
                (-0.71 + 0.032 * k, 0.269 + 0.05 * sin(k), 0.06 * (k - 3)),
                0.14,
                red,
                0,
                1.4,
                cone=True,
            )
        for a in (-1, 1):
            s.ball(
                (0, -0.125, a * 0.37), (0.408, 0.21, 0.092), white, 0, 0.77, R=rz(0.27)
            )
            s.ball(
                (0.132, 0.017, a * 0.394),
                (0.356, 0.097, 0.086),
                coal,
                0,
                0.88,
                R=rz(0.14),
            )
            s.ball((0.198, 0.063, a * 0.461), (0.109, 0.106, 0.044), "dca147")
            s.ball((0.213, 0.066, a * 0.498), 0.074, "0f1119", 0.23)
            s.ball((0.225, 0.096, a * 0.562), 0.015, "ffffff", -1)
    else:
        s.ball((-0.052, 0.05, 0), (0.476, 0.403, 0.333), bone, 0.05, 0.61)
        s.ball((0.257, 0.038, 0.249), (0.171, 0.171, 0.109), "44372b")
        s.ball((0.15, -0.186, 0), (0.38, 0.128, 0.198), bone)
        s.ball((-0.156, 0.137, 0.295), (0.306, 0.251, 0.126), "cd6150")
        for a in range(13):
            r = 0.174 * sqrt(a / 12)
            k = 2.4 * a
            s.ball(
                (-0.164 + r * cos(k), 0.15 + r * sin(k), 0.377),
                (0.118, 0.085, 0.068),
                "fa9681",
                0,
                0.61,
                R=rz(k),
            )
    for sign in [-1, 1]:
        s.line(
            (0.317, sign * 0.053, 0),
            (1.05, 0.01 * sign, 0),
            0.102,
            bone if inside else ("70604b" if sign > 0 else "393333"),
            0,
            0.64,
            cone=True,
        )
    if j in [10, 11, 12, 13]:
        root = [
            (-0.06 + 0.53 * cos(a), 0.014 + 0.466 * sin(a), 0.37)
            for a in np.linspace(0.95 + extend * 1.48, 4.61, 32)
        ]
        root += [(0.28, -0.29, 0.26), (0.51, -0.05, 0.115), (0.8, 0, 0.048)]
        if inside:
            for a, b in zip(root, root[1:]):
                s.line(a, b, 0.028, "f8b82d", -0.1)
        tip = 0.925 + 0.893 * extend
        s.line((0.55, -0.03, 0.04), (tip, 0, 0.04), 0.026, "ff7767")
        for k in (0.03, 0.085, 0.14):
            s.line(
                (tip - k, 0, 0.04),
                (tip - k - 0.062, 0.053, 0.04),
                0.019,
                "ffc497",
                cone=True,
            )
    s.root = np.eye(4)


def draw(d, j, u, t, v):
    s = rig()
    s.sky("193f32", "c2d588")
    for k in range(23):
        x = (k * 3.123) % 11 - 5.5
        s.line(
            (x, -5, -4 - 0.1 * k),
            (x + 0.69, 6, -4 - 0.1 * k),
            0.29,
            "627248" if k % 2 else "647d4e",
            0,
            2.2,
            0.35,
        )
        s.ball(
            (x, (k * 4.48) % 8 - 3.0, -3), (0.24, 0.26, 0.23), "f1ffc2", -1, 0.5, 0.16
        )
    times = strikes(d, j)
    delta = min([abs(t - q) for q in times] + [9.0])
    p = exp(-((delta / (0.615 if j in (5, 6) else 0.111)) ** 2))
    if j in (9, 10, 11, 12, 13):
        p = 0.47
    reach = E((u - 0.04) / 0.43) - E((u - 0.56) / 0.39) if j == 12 else 0.03
    # The cut face reveals the tunnel, with an opaque outer bark in wide shots.
    s.line((1.65, -5, 0), (1.65, 6, 0), 0.949, "a46439", 0, 2.1)
    if j in (0, 9, 10, 11, 12, 13):
        s.box((1.427, 1.328, 0.926), (1.39, 0.63, 0.054), 0.026, "a77346", 0, 1.5)
        s.box((1.382, 1.33, 0.965), (1.40, 0.394, 0.058), 0.026, "322119")
        # Exposed channel and tongue share the same projection.
        if j == 12:
            s.line(
                (0.565, 1.304, 1.02),
                (0.576 + 0.756 * reach, 1.304, 1.02),
                0.028,
                "ff7759",
                -1,
            )
        drag = E((u - 0.56) / 0.39) if j == 12 else 1 if j == 13 else 0
        for i in range(7):
            x = 1.605 - i * 0.045 - 1.08 * drag
            y = 1.28 + 0.048 * sin(i * 0.88 + t * 5)
            s.ball(
                (x, y, 1.056 - 0.961 * E((drag - 0.87) / 0.13)),
                (0.066, 0.081, 0.065),
                "ce7130" if i == 6 else "fbe7af",
                0.01,
                0.42,
            )
    if j in (3, 4, 5, 6, 7, 9):
        for h in range(21):
            a = delta if any(0 < t - q < 0.36 for q in times) else 1
            if a < 0.36:
                s.box(
                    (
                        0.68 - a * (1.35 + sin(h)),
                        1.27 + a * 2.3 * cos(4 * h) - 5 * a * a,
                        0.24 + a * sin(3 * h),
                    ),
                    (0.036, 0.084, 0.012),
                    0.005,
                    "e7b471",
                    R=rz(a * 16 + h),
                )
    bird(s, j, t, p, reach)
    x, y, w = [
        (-0.04, 0.48, 3.53),
        (0.05, -0.54, 2.19),
        (-0.17, -1.04, 2.61),
        (-0.14, 0.46, 3.52),
        (-0.16, 1.2, 2.53),
        (-0.26, 1.26, 2.26),
        (-0.11, 1.26, 2.21),
        (-0.36, 1.11, 2.61),
        (-0.64, 1.34, 1.62),
        (0.34, 1.15, 3.14),
        (-0.31, 1.2, 2.67),
        (-0.58, 1.31, 1.91),
        (0.38, 1.29, 3.2),
        (-0.14, 0.34, 3.6),
    ][j]
    s.camera(
        (x, y, 0),
        w * (1.035 - 0.07 * u),
        0.03 if j in (0, 9, 10, 11, 12, 13) else 0.14 * sin(t * 0.93),
        0.031 * cos(t),
    )
    im = s.render().resize((1080, 1920), 2)
    if j in [1, 2, 8, 11]:
        a, b = s.project(
            {
                1: (0.55, -0.56, 0.27),
                2: (0.63, -1.98, 0),
                8: (-0.87, 1.61, 0.38),
                11: (-1.12, 1.56, 0.37),
            }[j]
        )
        arrow(
            im, (a - 110 if j in (1, 2) else a + 79, b - 175 + sin(4 * t) * 20), (a, b)
        )
    if j in [5, 6, 7, 8, 10, 11, 12]:
        label(im, d["labels"][j], 528, 307, bg="#ffdd62", size=55)
        put(im, "ภาพจำลอง", 535, 1552, 39, "#fff9df", 600, 3, False)
    return im
