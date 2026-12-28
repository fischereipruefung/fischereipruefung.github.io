"""Zeichnet die Insektenlarven zu den bayerischen Bildfragen als SVG nach public/zeichnungen. Aufruf: python3 scripts/drawings/larven.py

Merkmale: Eintagsfliege drei Schwanzfäden und Kiemenblättchen am Hinterleib, Steinfliege zwei
Schwanzfäden, lange Fühler, keine Kiemen am Hinterleib, Kleinlibelle drei Kiemenblätter am Ende,
Großlibelle gedrungen mit kurzer Dornenspitze, Köcherfliege raupenähnlich mit Nachschiebern.
Quelle: Bestimmungsschlüssel der Bayerischen Akademie für Naturschutz (Gewässer entdecken, Anlage 1).
"""
import math
import random

from geraet import OUT, circle, ellipse, path, svg

Y = 270


def both(body):
    """Obere Hälfte zeichnen, untere spiegeln."""
    return body + f'<g transform="translate(0 {2 * Y}) scale(1 -1)">{body}</g>'


def leg(x, pts, fill, w=(20, 13, 7), claws=1):
    """Bein aus Schenkel, Schiene, Fuß und Krallen. pts sind Gelenke relativ zum Ansatz."""
    p = [(x, Y - 26)] + [(x + a, Y - b) for a, b in pts]
    out = ""
    for (a, b), (c, d), k in zip(p, p[1:], w):
        out += path(f"M{a} {b} L{c} {d}", sw=k + 5) + path(f"M{a} {b} L{c} {d}", sw=k, stroke=fill)
    (a, b), (c, d) = p[-2:]
    t = math.atan2(d - b, c - a)
    for turn in ((0.5,) if claws == 1 else (0.55, -0.55)):
        out += path(f"M{c} {d} q{10 * math.cos(t):.1f} {10 * math.sin(t):.1f} {17 * math.cos(t + turn):.1f} {17 * math.sin(t + turn):.1f}", sw=3.5)
    return out


def abdomen(x0, x1, widths, fill, light):
    """Segmente von vorn (x0) nach hinten (x1), Halbbreiten je Grenze."""
    n = len(widths) - 1
    step = (x1 - x0) / n
    out = ""
    for i in range(n):
        a, b, wa, wb = x0 + i * step, x0 + (i + 1) * step, widths[i], widths[i + 1]
        out += path(f"M{a:.0f} {Y - wa} Q{(a + b) / 2:.0f} {Y - max(wa, wb) - 5} {b:.0f} {Y - wb} L{b:.0f} {Y + wb} Q{(a + b) / 2:.0f} {Y + max(wa, wb) + 5} {a:.0f} {Y + wa} Z", fill, 3)
        out += ellipse((a + b) / 2, Y, abs(step) * 0.22, min(wa, wb) * 0.5, light, 0)
    return out


def fringe(d_pts, length, every=9):
    """Härchen an einem Schwanzfaden, Punkte des Fadens als Liste."""
    return "".join(path(f"M{x:.0f} {y:.0f} l-{length} {s * length * 0.8:.0f}", sw=1.3, stroke="#6b5a3c") for x, y in d_pts[::every] for s in (1, -1))


def filament(x0, y0, x1, y1, bend, n=80):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + bend
    return [((1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1) for t in (i / n for i in range(n + 1))]


def thread(pts, w0, w1):
    out = ""
    for i in range(0, len(pts) - 4, 4):
        w = w0 + (w1 - w0) * i / len(pts)
        (a, b), (c, d) = pts[i], pts[i + 4]
        out += path(f"M{a:.1f} {b:.1f} L{c:.1f} {d:.1f}", sw=round(w, 1), stroke="#4a3d28")
    return out


def eintagsfliege():
    body, light = "#b99c63", "#d6c08d"
    b = ""
    for y1, bend in ((Y - 120, -20), (Y, 0), (Y + 120, 20)):  # drei Schwanzfäden
        pts = filament(330, Y + (y1 - Y) * 0.06, 50, y1, bend)
        b += fringe(pts, 11, 3) + thread(pts, 6, 2)
    b += both(leg(640, [(34, 64), (84, 104), (112, 96)], body) + leg(606, [(6, 78), (-6, 140), (6, 164)], body) + leg(566, [(-34, 74), (-82, 128), (-104, 142)], body))
    # Kiemenblättchen an den Seiten der Hinterleibssegmente
    b += both("".join(ellipse(538 - i * 24, Y - 56 + i * 3.4, 27 - i * 1.2, 13, "#e3dcc0", 2.5, 62) + path(f"M{545 - i * 24} {Y - 42 + i * 3} l-13 -27", sw=1.6) for i in range(7)))
    b += abdomen(560, 326, [40, 40, 39, 37, 34, 31, 28, 24, 20, 16, 11], body, light)
    b += path(f"M660 {Y - 46} Q672 {Y} 660 {Y + 46} L566 {Y + 48} Q556 {Y} 566 {Y - 48} Z", body, 3.5)
    b += both(path(f"M640 {Y - 8} L638 {Y - 46} C600 {Y - 58} 560 {Y - 50} 528 {Y - 26} C560 {Y - 14} 600 {Y - 6} 640 {Y - 8} Z", "#8a6f3e", 3))
    b += path(f"M694 {Y - 44} Q704 {Y} 694 {Y + 44} L656 {Y + 48} Q664 {Y} 656 {Y - 48} Z", body, 3.5)
    b += both(path(f"M752 {Y - 24} Q790 {Y - 52} 838 {Y - 66}", sw=3.5))
    b += path(f"M696 {Y - 46} C742 {Y - 54} 774 {Y - 30} 774 {Y} C774 {Y + 30} 742 {Y + 54} 696 {Y + 46} Q706 {Y} 696 {Y - 46} Z", body, 3.5)
    return svg(b + both(ellipse(724, Y - 30, 17, 13, "#1d1b16", 3, 20)))


def steinfliege():
    body, light = "#a8813f", "#cfae6c"
    b = both(thread(filament(318, Y - 8, 70, Y - 96, -26), 8, 2.5))  # zwei Schwanzfäden
    b += both(leg(668, [(40, 66), (92, 112), (122, 106)], body, (24, 15, 8), 2) + leg(606, [(2, 80), (-14, 144), (0, 172)], body, (24, 15, 8), 2) + leg(550, [(-40, 74), (-98, 122), (-126, 140)], body, (24, 15, 8), 2))
    b += both(thread(filament(764, Y - 26, 930, Y - 118, -26), 5, 2))  # lange Fühler
    b += abdomen(520, 312, [36, 37, 37, 36, 35, 33, 31, 28, 24, 18], body, light)
    b += path(f"M500 {Y - 34} H640 V{Y + 34} H500 Z", light, 0)
    b += both(path(f"M516 {Y - 4} L574 {Y - 6} L576 {Y - 50} C552 {Y - 62} 516 {Y - 66} 486 {Y - 54} C500 {Y - 36} 508 {Y - 18} 516 {Y - 4} Z", "#7d5c28", 3))
    b += both(path(f"M576 {Y - 4} L634 {Y - 6} L636 {Y - 50} C612 {Y - 62} 576 {Y - 68} 544 {Y - 56} C560 {Y - 38} 568 {Y - 18} 576 {Y - 4} Z", "#8d6a30", 3))
    b += path(f"M638 {Y - 50} Q668 {Y - 60} 700 {Y - 48} Q708 {Y} 700 {Y + 48} Q668 {Y + 60} 638 {Y + 50} Q630 {Y} 638 {Y - 50} Z", body, 3.5) + path(f"M652 {Y - 28} Q668 {Y - 10} 652 {Y + 4} M686 {Y - 30} Q672 {Y - 8} 688 {Y + 8}", sw=2.5)
    b += path(f"M706 {Y - 44} C748 {Y - 50} 778 {Y - 28} 780 {Y} C778 {Y + 28} 748 {Y + 50} 706 {Y + 44} Q712 {Y} 706 {Y - 44} Z", body, 3.5)
    return svg(b + both(ellipse(724, Y - 32, 10, 8, "#1d1b16", 3)))


def libellenkopf(x, w, fill, eye):
    return path(f"M{x} {Y - w * 0.55:.0f} Q{x + 30} {Y - w} {x + 50} {Y - w * 0.7:.0f} Q{x + 74} {Y} {x + 50} {Y + w * 0.7:.0f} Q{x + 30} {Y + w} {x} {Y + w * 0.55:.0f} Z", fill, 3.5) + both(
        ellipse(x + 26, Y - w * 0.78, eye, eye * 0.8, "#2a2a1c", 3, -14) + path(f"M{x + 54} {Y - 14} l34 -24", sw=4)
    )


def kleinlibelle():
    body, light = "#8d9a55", "#b9c486"
    b = ""
    for y1 in (Y - 78, Y, Y + 78):  # drei Kiemenblätter
        t = math.degrees(math.atan2(Y - y1, 190))
        leaf = path("M0 0 C-50 -34 -140 -34 -206 0 C-140 34 -50 34 0 0 Z", "#cfd8a4", 3) + path("M0 0 H-196", sw=2.5) + "".join(path(f"M{-x} 0 l-24 {s * 16}", sw=1.5) for x in range(24, 170, 18) for s in (1, -1))
        b += f'<g transform="translate(300 {Y + (y1 - Y) * 0.1:.0f}) rotate({t:.0f})">{leaf}</g>'
    b += both(leg(664, [(44, 84), (108, 124), (142, 112)], body, (13, 9, 5), 2) + leg(632, [(4, 104), (-10, 180), (4, 206)], body, (13, 9, 5), 2) + leg(600, [(-52, 98), (-130, 160), (-160, 178)], body, (13, 9, 5), 2))
    b += abdomen(590, 292, [24, 22, 21, 20, 20, 19, 19, 18, 17, 16, 13], body, light)
    b += path(f"M580 {Y - 20} H640 V{Y + 20} H580 Z", light, 0)
    b += both(path(f"M640 {Y - 4} L638 {Y - 32} C590 {Y - 42} 520 {Y - 38} 462 {Y - 22} C510 {Y - 8} 580 {Y - 2} 640 {Y - 4} Z", "#66733a", 3))
    b += path(f"M636 {Y - 32} Q664 {Y - 38} 692 {Y - 26} V{Y + 26} Q664 {Y + 38} 636 {Y + 32} Z", body, 3.5) + rect_neck(692)
    return svg(b + libellenkopf(706, 58, body, 19))


def rect_neck(x):
    return path(f"M{x} {Y - 16} H{x + 18} V{Y + 16} H{x} Z", "#8d9a55", 3)


def grosslibelle():
    body, light = "#8f7a4a", "#bba878"
    b = path(f"M262 {Y - 24} L178 {Y - 12} L206 {Y} L178 {Y + 12} L262 {Y + 24} Z", "#6f5c33", 3.5) + path(f"M262 {Y - 6} L160 {Y} L262 {Y + 6} Z", "#6f5c33", 3)  # kurze Dornenspitze
    b += both(leg(640, [(50, 78), (116, 116), (150, 104)], body, (22, 14, 8), 2) + leg(600, [(2, 104), (-10, 176), (6, 202)], body, (22, 14, 8), 2) + leg(562, [(-56, 108), (-136, 158), (-166, 178)], body, (22, 14, 8), 2))
    b += abdomen(560, 256, [54, 66, 78, 86, 90, 90, 84, 72, 54, 26], body, light)
    b += both("".join(path(f"M{x} {Y - w} l-20 -12 l6 22 Z", "#6f5c33", 2.5) for x, w in ((330, 78), (296, 62))))
    b += path(f"M548 {Y - 40} H624 V{Y + 40} H548 Z", light, 0)
    b += both(path(f"M624 {Y - 6} L620 {Y - 50} C570 {Y - 74} 500 {Y - 72} 432 {Y - 46} C490 {Y - 20} 560 {Y - 6} 624 {Y - 6} Z", "#6b5a32", 3))
    b += path(f"M618 {Y - 52} Q656 {Y - 58} 690 {Y - 40} V{Y + 40} Q656 {Y + 58} 618 {Y + 52} Z", body, 3.5)
    return svg(b + libellenkopf(690, 70, body, 27))


def raupe(cx, cy, r, a0, a1, n, w):
    """Segmente auf einem Bogen, Winkel in Grad."""
    out = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        k = w[0] + (w[1] - w[0]) * i / n if len(w) == 2 else w[i]
        out.append(((cx + (r - k) * math.cos(a), cy - (r - k) * math.sin(a)), (cx + (r + k) * math.cos(a), cy - (r + k) * math.sin(a)), a))
    return out


def seitenbein(x, y, k=1.0, fill="#8a5a2c"):
    out = ""
    p = [(0, 0), (16, 44), (52, 74), (84, 72)]
    for (a, b), (c, d), w in zip(p, p[1:], (15, 10, 6)):
        line = f"M{x + a * k:.0f} {y + b * k:.0f} L{x + c * k:.0f} {y + d * k:.0f}"
        out += path(line, sw=w * k + 5) + path(line, sw=w * k, stroke=fill)
    return out + path(f"M{x + 84 * k:.0f} {y + 72 * k:.0f} q14 0 18 12", sw=3.5)


def kopf_brust(x, y, k=1.0):
    """Kopf und drei verhornte Brustringe von der Seite, Kopf rechts."""
    out = "".join(seitenbein(x + dx * k, y + 34 * k, k) for dx in (14, 58, 100))
    for i, (dx, w) in enumerate(((0, 50), (46, 46), (90, 42))):
        out += path(f"M{x + dx * k:.0f} {y - w * k:.0f} q{24 * k:.0f} -9 {46 * k:.0f} 3 v{(w * 2 - 6) * k:.0f} q-{24 * k:.0f} 9 -{46 * k:.0f} 3 Z", ("#9a6a35", "#8a5a2c", "#774a22")[i], 3.5)
    hx, hy = x + 176 * k, y + 2 * k
    out += ellipse(hx, hy, round(46 * k), round(38 * k), "#5f3818", 3.5, 14) + circle(hx + 14 * k, hy - 10 * k, 9 * k, "#f0d9a8", 2) + circle(hx + 16 * k, hy - 10 * k, 5 * k, "#16120c", 0)
    return out + path(f"M{hx + 40 * k:.0f} {hy + 14 * k:.0f} q14 8 8 20 M{hx + 34 * k:.0f} {hy + 24 * k:.0f} q8 10 -2 18", sw=4) + path(f"M{hx + 30 * k:.0f} {hy - 28 * k:.0f} l14 -14", sw=3)


def koecherfliege_ohne():
    b = ""
    seg = raupe(420, 420, 178, 78, 176, 9, [50, 52, 53, 53, 52, 50, 46, 41, 35, 28])
    # Kiemenbüschel an der Unterseite
    for (p, _, a), (q, _, _) in list(zip(seg, seg[1:]))[:7]:
        mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
        for t in (-0.7, -0.35, 0, 0.35, 0.7):
            b += path(f"M{mx:.0f} {my:.0f} q{-16 * math.cos(a + t):.0f} {16 * math.sin(a + t):.0f} {-34 * math.cos(a + t):.0f} {34 * math.sin(a + t):.0f}", sw=3, stroke="#a9b590")
    # Nachschieber mit Klaue und Borstenbüschel
    end = seg[-1]
    ex, ey = (end[0][0] + end[1][0]) / 2, (end[0][1] + end[1][1]) / 2
    for dx in (-24, 14):
        b += "".join(path(f"M{ex + dx:.0f} {ey + 44:.0f} l{-30 + i * 9} {34 + (i % 3) * 7}", sw=1.8, stroke="#5b4a2e") for i in range(4))
        d = f"M{ex + dx * 0.6:.0f} {ey - 4:.0f} L{ex + dx:.0f} {ey + 50:.0f}"
        b += path(d, sw=23) + path(d, sw=17, stroke="#b7a878") + path(f"M{ex + dx:.0f} {ey + 56:.0f} q4 30 28 26", sw=6)
    for i, ((a, c, _), (d, e, _)) in enumerate(zip(seg, seg[1:])):
        m = ((c[0] + e[0]) / 2, (c[1] + e[1]) / 2)
        o = (m[0] + (m[0] - 420) * 0.05, m[1] + (m[1] - 420) * 0.05)
        b += path(f"M{a[0]:.0f} {a[1]:.0f} L{c[0]:.0f} {c[1]:.0f} Q{o[0]:.0f} {o[1]:.0f} {e[0]:.0f} {e[1]:.0f} L{d[0]:.0f} {d[1]:.0f} Z", "#c9bb8a" if i % 2 else "#bfb07c", 3)
    return svg(f'<g transform="translate(40 0)">{b}{kopf_brust(452, 246, 0.98)}</g>')


def koecherfliege_mit():
    rnd = random.Random(12)
    b = kopf_brust(560, 262, 0.92)
    # Köcher aus Steinchen, nach hinten schmaler
    outline = "M600 176 C480 168 260 196 110 240 C98 262 98 292 110 314 C260 352 480 364 600 352 C616 300 616 230 600 176 Z"
    stones = ""
    for _ in range(420):
        x = rnd.uniform(96, 610)
        half = 38 + (x - 100) / 500 * 52
        y = rnd.uniform(266 - half, 266 + half + 6)
        r = rnd.uniform(13, 26) * (0.75 + x / 1400)
        pts = [(x + r * rnd.uniform(0.75, 1.1) * math.cos(a), y + r * 0.8 * rnd.uniform(0.75, 1.1) * math.sin(a)) for a in (i * math.pi / 3.5 for i in range(7))]
        stones += path("M" + " L".join(f"{p:.0f} {q:.0f}" for p, q in pts) + " Z", rnd.choice(["#b8ab94", "#98907f", "#cbbf9f", "#857a68", "#a7855c", "#d8d0bb", "#6f6a60"]), 2)
    b += f'<clipPath id="k"><path d="{outline}"/></clipPath><g clip-path="url(#k)"><path d="{outline}" fill="#857a68" stroke="none"/>{stones}</g>' + path(outline, sw=5)
    return svg(b)


ALLE = [eintagsfliege, kleinlibelle, steinfliege, koecherfliege_ohne, koecherfliege_mit, grosslibelle]
if __name__ == "__main__":
    for f in ALLE:
        (OUT / f"{f.__name__}.svg").write_text(f(), encoding="utf-8")
