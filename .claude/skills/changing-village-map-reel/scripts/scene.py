"""A paper map opens into an illustrated reservoir. Map and diagram use separate coordinates."""

from common import *
import cv2, random

C = "#4a3124"
D = "#342522"
gold = "#ffbd40"
ivory = "#ffe9b3"


def cues(d):
    for j in [1, 2, 5, 7, 9, 10, 12]:
        yield d["cuts"][j] + 0.29, "tap", 0.084


def line(d, p, c=C, w=5):
    d.line(p, c, w, joint="curve")


def poly(d, p, c, b=C, w=4):
    d.polygon(p, c)
    if b:
        line(d, p + [p[0]], b, w)


def el(d, x, y, w, h, c, b=C, n=4):
    d.ellipse((x - w, y - h, x + w, y + h), c, b, n)


def box(d, x, y, w, h, c, b=C, r=3):
    d.rounded_rectangle((x, y, x + w, y + h), r, c, b, 4)


@lru_cache(1)
def noise():
    a = np.random.default_rng(121).normal(0, 4, (1920, 1080, 1)).astype("int16")
    return np.tile(a, (1, 1, 3))


@lru_cache(1)
def atlas():
    im = Image.new("RGB", (1400, 1930), "#97c4be")
    d = ImageDraw.Draw(im)
    data = json.loads(
        (Path(__file__).resolve().parents[1] / "assets/provinces.json").read_text()
    )
    for name, polys in data.items():
        for ps in polys:
            p = [(700 + (x - 101) * 115, 963 - (y - 13) * 112) for x, y in ps]
            if len(p) > 2:
                poly(d, p, gold if name == "Kanchanaburi" else "#f2dba6", "#855f46", 2)
    return im


@lru_cache(1)
def locator():
    im = atlas().resize((176, 240), 1)
    d = ImageDraw.Draw(im)
    el(d, 51, 90, 10, 10, "#eb4d27")
    d.rectangle((0, 0, 175, 239), None, C, 5)
    return im


def house(d, x, y, f, col):
    def p(a):
        return [(x + i * f, y + j * f) for i, j in a]

    el(d, x, y, 122 * f, 32 * f, "#947239", None)
    for u in [-84, 54, 86]:
        line(d, p([(u, 0), (u, -70)]), C, max(3, int(f * 13)))
    poly(d, p([(-89, -31), (42, -20), (42, -106), (-89, -123)]), "#c78c51")
    poly(d, p([(42, -20), (96, -42), (96, -127), (42, -106)]), "#99613d")
    for i in range(6):
        line(d, p([(-84, -97 + i * 11), (43, -85 + i * 11)]), "#875130", 2)
    for u in [-62, -4]:
        poly(d, p([(u, -81), (u + 26, -79), (u + 26, -46), (u, -49)]), "#583728")
    poly(d, p([(40, -100), (77, -169), (118, -120)]), "#e5bb72")
    poly(d, p([(-115, -108), (-66, -188), (78, -171), (37, -90)]), col)
    for i in range(8):
        line(d, p([(-60 + i * 17, -183 + i * 2), (-104 + i * 17, -109 + i * 2)]), C, 2)
    line(d, p([(-68, -187), (77, -171), (119, -117)]), C, 6)


def person(d, x, y, k, t, hair=True):
    def q(a, b):
        return (x + a * k, y + b * k)

    def L(p, c=C, w=6):
        line(d, [q(a, b) for a, b in p], c, max(2, int(w * k)))

    el(d, x, y, 62 * k, 14 * k, "#976939", None)
    for e in [-1, 1]:
        L([(18 * e, -46), (20 * e + 10 * e * sin(t * 6), 0)], D, 11)
        L([(33 * e, -108), (e * 59, -67 - 27 * e * sin(t * 4))], C, 18)
        L([(33 * e, -108), (e * 59, -67 - 27 * e * sin(t * 4))], "#efb273", 9)
    box(d, *q(-43, -95), 86 * k, 70 * k, "#347769", r=round(8 * k))
    for h in (-50, -39):
        L([(-38, h), (38, h)], gold, 4)
    box(d, *q(-41, -147), 82 * k, 78 * k, ivory, r=round(k * 15))
    el(d, *q(0, -177), 70 * k, 67 * k, "#f6bf86")
    el(d, *q(-7, -211), 68 * k, 43 * k, C)
    el(d, *q(11, -172), 56 * k, 50 * k, "#f6bf86", None)
    if hair:
        el(d, *q(-37, -253), 30 * k, 26 * k, D)
    for e in (-1, 1):
        el(d, *q(e * 28, -177), 5 * k, 7 * k, D, None)
        el(d, *q(e * 42, -157), 9 * k, 5 * k, "#eb7959", None)
    L([(-11, -151), (0, -144 - sin(9 * t) * 3), (11, -151)], C, 4)


def wat(d, x, y, k, roof):
    def p(a):
        return [(x + i * k, y + j * k) for i, j in a]

    def rect(a, b, w, h, col):
        box(d, x + a * k, y + b * k, w * k, h * k, col)

    el(d, x + 29 * k, y, 271 * k, 42 * k, "#936644", None)
    poly(
        d,
        p([(-189, -192), (57, -214), (230, -260), (230, -65), (65, 0), (-189, 0)]),
        "#af6341",
    )
    poly(d, p([(64, -215), (230, -260), (230, -65), (64, 0)]), "#86472f")
    for n in range(3):
        a = n * 53
        poly(
            d,
            p(
                [
                    (85 + a, -157 - a * 0.30),
                    (109 + a, -166 - a * 0.30),
                    (109 + a, -84 - a * 0.30),
                    (85 + a, -75 - a * 0.30),
                ]
            ),
            D,
        )
    poly(d, p([(-189, -185), (-63, -306), (64, -212)]), "#c98049")
    for l in range(9):
        line(d, p([(-182, -180 + 20 * l), (58, -180 + 20 * l)]), "#8f482c", 3)
        for i in range(5):
            a = -162 + i * 47 + 13 * (l % 2)
            line(d, p([(a, -180 + 20 * l), (a, -160 + 20 * l)]), "#985336", 2)
    for a in [-179, 31]:
        rect(a, -216, 27, 216, "#edba77")
    rect(-121, -158, 113, 161, "#fbd283")
    rect(-100, -140, 71, 140, "#372d30")
    poly(d, p([(-126, -159), (-65, -224), (-2, -159)]), gold if roof else "#de9c58")
    if roof:
        for z in [0, -37]:
            poly(
                d,
                p(
                    [
                        (-246, -186 + z),
                        (-68, -375 + z),
                        (103, -205 + z),
                        (275, -263 + z),
                        (108, -419 + z),
                        (-68, -375 + z),
                    ]
                ),
                "#b73f2a",
            )
            poly(
                d,
                p([(-67, -375 + z), (108, -419 + z), (277, -264 + z), (99, -205 + z)]),
                "#db5831",
            )
            line(
                d,
                p(
                    [
                        (-249, -206 + z),
                        (-242, -183 + z),
                        (-67, -375 + z),
                        (96, -205 + z),
                        (106, -230 + z),
                    ]
                ),
                gold,
                10,
            )
            line(d, p([(-68, -379 + z), (-74, -420 + z)]), gold, 10)
    rect(-212, -3, 292, 21, "#e6b674")


def tower(d, x, y):
    box(d, x - 63, y - 247, 126, 245, "#c57a4b")
    for u in (-58, 38):
        box(d, x + u, y - 370, 19, 164, ivory)
    line(d, [(x, y - 364), (x, y - 319)], D, 10)
    el(d, x, y - 298, 24, 39, gold)
    box(d, x - 35, y - 276, 70, 13, gold)
    for k in range(3):
        a = 107 - 25 * k
        h = y - 357 - 48 * k
        poly(d, [(x - a, h), (x, h - 89), (x + a, h)], ["#af3f27", "#ec682b", gold][k])
    line(d, [(x, y - 501), (x, y - 597)], C, 10)
    el(d, x, y - 577, 10, 22, gold)


@lru_cache(6)
def village(old, new, dam):
    im = Image.new("RGB", (1480, 2420), "#e6bc6b")
    d = ImageDraw.Draw(im)
    r = random.Random(6)
    for j, col in enumerate(["#abc692", "#88aa72", "#618259"]):
        for x in range(-20, 1680, 234):
            el(d, x, r.randint(210, 336) + j * 100, 265, 252, col, "#526046")
    for y in range(150, 2420, 79):
        for _ in range(6):
            x = r.randrange(1500)
            el(d, x, y, 46, 11, "#dfb259", None)
    for a in range(3):
        line(
            d,
            [
                (1221, 2370),
                (890, 1790),
                (290, 1440),
                (65, 1060),
                (348, 850),
                (1311, 510),
            ],
            ["#ac7743", "#fed797", "#d19956"][a],
            [146, 135, 3][a],
        )
    poly(
        d,
        [
            (0, 1302),
            (305, 1550),
            (752, 1630),
            (1480, 1432),
            (1480, 1570),
            (756, 1811),
            (101, 1616),
            (0, 1510),
        ],
        "#4cabb7",
    )
    if dam:
        poly(d, [(274, 1307), (415, 1261), (300, 1830), (143, 1800)], "#8a8880")
        line(d, [(412, 1268), (301, 1828)], C, 21)
        for k in range(7):
            box(d, 390 - 17 * k, 1308 + k * 75, 21, 41, ivory)
    for _ in range(167):
        x = r.randrange(1480)
        y = r.randint(419, 2300)
        if 249 < x < 1242 and 435 < y < 1980 or 1326 < y < 1740:
            continue
        el(d, x + 17, y + 3, 55, 22, "#ae854b", None)
        line(d, [(x, y), (x, y - 90)], C, 13)
        el(d, x, y - 108, 56, 64, r.choice(["#507444", "#5f8648", "#60713a"]))
        el(d, x - 13, y - 131, 36, 34, "#779653", None)
    for i, (x, y) in enumerate(
        [(331, 604), (580, 539), (806, 606), (1192, 599), (445, 791), (1020, 735)]
    ):
        if new:
            house(d, x, y, 0.94, ["#cf482b", "#d19c39", "#386a81"][i % 3])
        elif old:
            el(d, x, y, 68, 44, "#708946")
    if new:
        wat(d, 786, 787, 0.75, True)
    if old:
        for i, (x, y) in enumerate(
            [(343, 1039), (559, 971), (1005, 1033), (1235, 1174), (380, 1366)]
        ):
            house(d, x, y, 0.96, ["#b14d37", "#ca8537", "#946738"][i % 3])
    wat(d, 747, 1441, 0.99, old)
    tower(d, 1060, 1374)
    return im


def boat(d, x, y, t):
    el(d, x, y + 15, 160, 18, "#d3ecda", None)
    person(d, x, y, 0.42, t, False)
    poly(
        d,
        [
            (x - 151, y - 42),
            (x + 91, y - 19),
            (x + 166, y - 67),
            (x + 132, y - 6),
            (x + 83, y + 21),
            (x - 101, y + 8),
        ],
        "#b35531",
    )
    line(d, [(x + 22, y - 59), (x - 67 + 36 * sin(t * 4), y + 42)], D, 9)


def crop(im, x, y, k):
    return Image.fromarray(
        cv2.warpAffine(
            np.asarray(im),
            np.array([[k, 0, 540 - x * k], [0, k, 960 - y * k]]),
            (1080, 1920),
            flags=cv2.INTER_LINEAR,
            borderMode=cv2.BORDER_REPLICATE,
        )
    )


def draw(d, j, u, t, v):
    if j in [0, 1, 13]:
        k = (
            0.91 + 0.23 * u
            if j == 0
            else 1.14 + 2.32 * E(u)
            if j == 1
            else 3.46 - 2.5 * E(u)
        )
        x, y = 700 - 269 * E((k - 0.91) / 2.3), 963 - 237 * E((k - 0.91) / 2.3)
        im = crop(atlas(), x, y, k)
        g = ImageDraw.Draw(im)
        a, b = 540 + (408 - x) * k, 960 + (722 - y) * k
        el(g, a, b, 24 + 8 * sin(t * 4), 24 + 8 * sin(t * 4), "#ef4d24", ivory, 6)
        label(im, "สังขละบุรี" if j == 1 else "กาญจนบุรี", a, b - 107, size=51)
        put(im, "Natural Earth", 260, 1614, 31, C, 350, 0, False)
    else:
        dry = j in [3, 4, 5, 6]
        im = village(dry, j >= 6 or j == 2, j in (5, 6, 7)).copy()
        g = ImageDraw.Draw(im)
        if j in (3, 4, 5, 6, 7):
            for k in range(4):
                a = E(u * 0.72 + 0.09 * k) if j == 6 else 0
                person(g, 385 + k * 99 + 172 * a, 1481 + k * 18 - 625 * a, 0.45, t + k)
        level = {
            2: 1199,
            8: 1590 - 635 * E(u),
            9: 955 + 18 * sin(t),
            10: 958 + 527 * E(u),
            11: 1485,
            12: 1485 - 252 * E(u),
        }.get(j)
        if level is not None:
            h = int(level)
            tint = Image.new("RGB", (1480, 2420 - h), "#2788a0")
            wet = Image.blend(im.crop((0, h, 1480, 2420)), tint, 0.78)
            im.paste(wet, (0, h))
            for n in range(110):
                x = (n * 137 + 26 * t) % 1500
                y = h + (n * 51) % (2370 - h)
                g.arc((x - 26, y - 13, x + 26, y + 9), 4, 168, "#a4dfd8", 3)
            line(
                g,
                [(x, h + 4 * sin(0.057 * x + t * 2)) for x in range(0, 1481, 5)],
                "#b9eddd",
                7,
            )
            if j == 11:
                boat(g, 556, 1541, t)
                person(g, 650 + 161 * u, 1439, 0.53, t)
            else:
                boat(g, 319 + (366 + 355 * sin(t * 0.18)), max(h + 119, 1310), t)
        cx, cy, scale = {
            2: (780, 1227, 1.41),
            3: (675, 1170, 1.06),
            4: (603, 1158, 1.32),
            5: (492, 1322, 1.28),
            6: (612, 1194 - 348 * u, 1.16),
            7: (752, 870, 1.34),
            8: (777, 1233, 1.18),
            9: (927, 1100, 1.46),
            10: (759, 1250, 1.34),
            11: (702, 1375, 1.69),
            12: (759, 1256, 1.19),
        }[j]
        im = crop(im, cx + 65 * (u - 0.5), cy, scale * (1 + 0.042 * u))
        im.paste(locator(), (803, 160))
        label(im, d["labels"][j], 374, 283, bg=gold, size=58, wide=616, r=6)
        put(im, "ภาพจำลอง • ไม่ตามมาตราส่วน", 519, 1582, 34, ivory, 748, 2, False)
        g = ImageDraw.Draw(im)
        for k in range(3):
            x = (t * 74 + k * 162) % 1090
            y = 420 + 44 * sin(k * 7 + t)
            line(
                g,
                [
                    (x - 21, y - 9 * sin(t * 6)),
                    (x, y + 6),
                    (x + 21, y - 9 * sin(t * 6)),
                ],
                C,
                5,
            )
    person(ImageDraw.Draw(im), 913, 1360, 0.94, t)
    return Image.fromarray(cv2.add(np.asarray(im), noise(), dtype=cv2.CV_8U))
