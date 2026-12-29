"""A simulated schedule with every visible action driven by one event list."""

from common import *
from studio import Studio, tr, rx, ry, rz


@lru_cache(1)
def rig():
    return Studio(810)


def events(d, j, k):
    if j == 0:
        return [0.95]
    if j == 1:
        return [0.65, 1.52, 2.79]
    if j == 3:
        return [0.57, 1.25, 2.11]
    if j == 4:
        return [2.77]
    if j == 5:
        return [0.34, 0.77, 1.20, 1.63, 2.06, 3.38, 4.13]
    if j == 6:
        return [0.17 + 0.274 * i for i in range(12)]
    if j in (7, 8):
        return [0.25 + i * 0.355 for i in range(12)]
    if j == 10:
        return [0.56, 0.99, 1.48, 3.56, 4.14, 4.77]
    if j == 11:
        return [0.41, 0.95, 1.47, 2.33, 3.64, 4.12]
    if j == 12 and k:
        return [0.31, 1.05, 1.64, 2.98, 4.07, 4.62]
    if j == 17:
        return [0.67, 2.1, 3.87]
    return []


def cues(d):
    for j, time in enumerate(d["cuts"]):
        for t in events(d, j, 1):
            yield time + t, "tap", 0.085
        if j in (9, 13, 14, 16):
            yield time + 0.61, "click", 0.068


def state(d, j, k, v):
    times = events(d, j, k)
    prev = 1 if j == 5 else 6 if j == 12 else 0
    earned = [1] if j == 0 else [] if j >= 9 or j == 1 else d["schedule"][k]
    count = prev + sum(q <= v for q in times)
    if j == 9:
        count = 12
        earned = d["schedule"][k]
    drops = [v - q for i, q in enumerate(times) if i + 1 + prev in earned and v >= q]
    peck = max([exp(-(((v - q) / 0.125) ** 2)) for q in times] + [0])
    return count, sum(q <= count for q in earned), drops, peck


def pigeon(s, k, t, p):
    main = "616982" if k else "f6ebdf"
    light = "9fadc9" if k else "ffffff"
    slate = "363c50" if k else "b8acb5"
    neck = "244c51" if k else "eef3ff"
    for a in (-1, 1):
        z = a * 0.14
        s.line((-0.58, -0.27, z), (-0.508, -0.62, z), 0.028, "c1554a")
        for h in [-1, 0, 1]:
            s.line((-0.508, -0.62, z), (-0.25, -0.63, z + h * 0.071), 0.018, "d06d54")
        s.line((-0.508, -0.62, z), (-0.664, -0.62, z), 0.016, "ce6551")
    R = rz(-0.16 * p)
    s.root = s.root @ tr((-0.525 + 0.049 * p, -0.007 + 0.013 * sin(t * 4), 0), r=R)
    for i in range(6):
        s.ball(
            (-0.669, -0.102, (i - 2.5) * 0.04),
            (0.47, 0.051, 0.067),
            slate,
            0,
            1.2,
            R=rz(0.25),
        )
    s.ball((0, 0, 0), (0.607, 0.433, 0.386), main, 0, 1.23, R=rz(0.295))
    s.ball(
        (0.303, 0.363, 0), (0.29, 0.46, 0.277), neck, 0, 1.27, R=rz(-0.25 - 0.53 * p)
    )
    for a in (-1, 1):
        s.ball(
            (-0.151, 0.017, a * 0.282),
            (0.527, 0.289, 0.121),
            light,
            0,
            1.28,
            R=rz(0.24),
        )
        for i in range(7):
            s.ball(
                (-0.393 - i * 0.044, 0.155 - i * 0.053, a * 0.328),
                (0.292, 0.057, 0.065),
                slate if i % 2 else main,
                0,
                1.26,
                R=rz(0.22 + i * 0.026),
            )
        for i in range(2):
            s.ball(
                (-0.31 + i * 0.17, 0.027, a * 0.391),
                (0.042, 0.233, 0.017),
                slate,
                0,
                0.85,
                R=rz(0.41),
            )
        s.ball(
            (0.313, 0.43, a * 0.237),
            (0.103, 0.141, 0.044),
            "584060" if k else "fff8f5",
            0.1,
            0.5,
            R=rz(-0.47),
        )
    s.root = s.root @ tr(
        (
            0.44 + 0.078 * p + 0.023 * sin(t * 5) * (1 - p),
            0.702 + 0.02 * p + 0.016 * cos(t * 4),
            0,
        ),
        r=rz(0.045 - 0.19 * p),
    )
    s.ball((0, 0, 0), (0.286, 0.266, 0.246), main, 0, 1.2)
    for a in (-1, 1):
        s.ball((0.086, 0.04, a * 0.225), 0.068, "f89636")
        s.ball((0.091, 0.042, a * 0.261), 0.05, "100e15", 0.33)
        s.ball((0.111, 0.061, a * 0.302), 0.01, "fefdfb", -1)
        s.line(
            (0.226, -0.062 + 0.014 * a, 0),
            (0.542, -0.123 + a * 0.007, 0),
            0.074,
            "484345",
            cone=True,
        )
    s.ball((0.27, -0.01, 0), (0.094, 0.05, 0.069), "ffffec")


def chamber(s, k, t, state, origin, off):
    n, r, drops, p = state
    mat = tr((origin, 0, 0))
    s.root = mat
    s.box((0, 0.39, -0.838), (3.62, 3.18, 0.1), 0.033, "162433", 0.33)
    s.box((0, -0.717, 0.0), (3.6, 0.15, 1.6), 0.02, "313644", 0.66)
    for i in range(-8, 9):
        s.line((i * 0.192, -0.649, -0.63), (i * 0.192, -0.649, 0.63), 0.011, "090a13")
    for a in (-1, 1):
        s.box((1.739 * a, 0.551, 0), (0.052, 2.68, 1.57), 0.016, "415468", 0.83)
        s.box((1.744 * a, 0.549, 0.79), (0.071, 2.68, 0.051), 0.018, "8491a0", 0.81)
    s.box((0, 1.63, -0.6), (2.415, 0.029, 0.118), 0.012, "bffffa", -1)
    s.box((1.164, 0.499, -0.282), (0.75, 2.1, 0.933), 0.063, "2d394a", 0.48)
    s.box((1.167, -0.439, 0.006), (0.8, 0.363, 0.55), 0.032, "0d1319")
    s.box((0.775, -0.526, 0.142), (0.62, 0.141, 0.672), 0.053, "967960", 0.46)
    for y in [-0.261, 1.3]:
        s.line((0.785, y, 0), (0.752, y, 0), 0.046, "bfc7ce", 0.73)
    s.line((0.799, 0.402, 0), (0.687, 0.402, 0), 0.28, "c2c9cc", 0.73)
    s.line(
        (0.69, 0.402, 0),
        (0.514 + 0.074 * p, 0.402, 0),
        0.227,
        "ef2522" if p < 0.64 else "ff9c66",
        -0.1,
    )
    s.tor((0.689, 0.402, 0), 0.268, 0.017, "6d7475", 0.61, R=ry(pi / 2))
    s.ball((0.96, 0.95, 0.19), 0.068, "ee4925" if off else "74ffbd", -1)
    if off:
        s.box((0.778, -0.274, 0.19), (0.137, 0.327, 0.32), 0.02, "a54336", 0.39)
    for i, q in enumerate(drops):
        h = min(1, q / 0.39)
        s.ball(
            (0.742 - 0.159 * h + 0.069 * (i % 4), -0.05 - 0.368 * h * h, 0.16),
            0.043,
            "ffbe56",
            -1,
        )
    pigeon(s, k, t, p)
    s.root = np.eye(4)


def phone(im, j, t, v):
    k = E(v / 0.7) if j == 13 else (0.5 + 0.5 * cos(v * 1.5)) if j in (14, 16) else 1
    a = Image.new("RGBA", (744, 1330))
    g = ImageDraw.Draw(a)
    for pad, col in [(4, "#56657c"), (12, "#05070d"), (31, "#131f2b")]:
        g.rounded_rectangle((pad, pad, 744 - pad, 1330 - pad), 112 - pad, col)
    g.rounded_rectangle((268, 54, 476, 98), 20, "#05070b")
    g.ellipse((82, 146, 167, 231), "#5b9bae")
    g.ellipse((107, 161, 142, 196), "#fae0ba")
    g.ellipse((93, 197, 155, 228), "#fae0ba")
    put(a, "แชตส่วนตัว", 335, 190, 49, W, 410, 0, False)
    g.line((43, 277, 699, 277), "#324459", 4)
    for n, (x, w, msg) in enumerate(
        [(74, 309, "เลิกงานยัง"), (305, 352, "อีกนิดเดียว"), (219, 437, "เย็นนี้เจอกันไหม")]
    ):
        y = 349 + 146 * n
        g.rounded_rectangle(
            (x, y, x + w, y + 104), 43, "#37505e" if not n else "#166c63"
        )
        put(a, msg, x + w / 2, y + 52, 44, W, w - 30, 0, False)
    if j == 13 and v > 2.55:
        g.rounded_rectangle((78, 857, 487, 956), 43, "#39505f")
        put(a, "ได้เลย รอที่เดิมนะ", 281, 905, 41, W, 398, 0, False)
    elif j != 13:
        put(a, "ไม่มีข้อความใหม่", 372, 919, 42, "#8496a6", 616, 0, False)
    g.rounded_rectangle((81, 1120, 642, 1216), 48, "#1e303f")
    put(a, "พิมพ์ข้อความ", 259, 1169, 38, "#91a5b1", 500, 0, False)
    g.rounded_rectangle((236, 1261, 508, 1273), 6, "#dadada")
    a = a.rotate(6 - 7 * k, 2, expand=True)
    im.paste(a, ((1080 - a.width) // 2, round(145 + (1 - k) * 320)), a)
    g = ImageDraw.Draw(im)
    x = 909 - 183 * k
    y = 1393 - 229 * k
    g.line([(1250, 1955), (x, y)], "#ad7257", 164)
    g.ellipse((x - 82, y - 82, x + 82, y + 82), "#ad7257")
    g.ellipse((x - 49, y - 55, x + 44, y + 46), "#e2aa89")


def draw(d, j, u, t, v):
    s = rig()
    s.sky("04050c", "162536")
    if j in (13, 14, 15, 16):
        im = Image.new("RGB", (1080, 1920), "#0a101a")
        phone(im, j, t, v)
        if j == 15:
            label(im, d["labels"][j], 541, 242, bg="#ffc865")
        return im
    pair = j in (2, 6, 9, 12)
    ks = [0, 1] if pair else [int(j not in (3, 7, 10))]
    s.camera(
        (0, 0.341, 0)
        if pair
        else ((0.387, 0.43, 0) if j in (0, 1, 17) else (0, 0.375, 0)),
        7.84 - 0.27 * u
        if pair
        else (2.72 + 0.16 * sin(t) if j in (0, 1, 17) else 4.27 - 0.42 * u),
        -0.08 + 0.15 * u if not pair else 0,
        0.093,
    )
    states = []
    for k in ks:
        st = state(d, j, k, v)
        states.append(st)
        chamber(
            s,
            k,
            t,
            st,
            (-1.831 if k == 0 else 1.831) if pair else 0,
            j in (1, 9, 10, 11, 12, 17),
        )
    im = s.render().resize((1080, 1920), 2)
    for i, (n, r, drops, p) in enumerate(states):
        x = 289 + i * 503 if pair else 533
        name = ["คงที่", "แปรผัน"][ks[i]] if pair else d["labels"][j]
        y = 598 if pair else 308
        put(im, name, x, y, 60, "#fff5e1", 431 if pair else 835, 3)
        if j != 2:
            put(
                im,
                (
                    f"{n} pecks   {r} fed"
                    if d.get("language") == "en"
                    else f"จิก {n:02d}   ได้ {r}"
                ),
                x,
                y + 88,
                59 if pair else 72,
                "#ffb74e",
                423,
                3,
            )
            if j in [6, 7, 8]:
                for a in range(12):
                    h = x - 196 + a * 35
                    ImageDraw.Draw(im).ellipse(
                        (h, 1229, h + 24, 1253),
                        "#fcca5d"
                        if a + 1 in d["schedule"][ks[i]] and a < n
                        else "#eeeade"
                        if a < n
                        else "#384357",
                    )
    if j in (9, 10, 11, 12):
        put(im, "ปิดช่องอาหารแล้ว", 538, 1308, 49, "#ff7856", 705, 2)
    put(im, "ตัวอย่างจำลอง", 528, 189, 39, "#9fb4c9", 750, 2, False)
    return im
