"""Zeichnet die Angelknoten zu den bayerischen Bildfragen nach public/zeichnungen.

Aufruf: python3 scripts/drawings/knoten.py
Nötig sind numpy und Pillow. Jede Schnur ist eine räumliche Kurve, die Tiefe (z)
entscheidet an Kreuzungen, was oben liegt. Ablauf der Knoten nach netknots.com
(Rapala) und Texas Parks and Wildlife, PWD BK K0700-0639 (Spulenachse, Clinch,
Chirurg, Hakenschaft).
"""

from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).parent / "../../public/zeichnungen"
W, H, S, M = 960, 440, 2, 60  # Größe des Bildes, Überabtastung, Rand zum Abschneiden
PAPER = np.array([244, 241, 232.0])
LINE, LINE2, STEEL = (222, 226, 190), (232, 146, 60), (120, 128, 138)


class Scene:
    def __init__(self, scale, cx, cy, h=H):
        self.k, self.cx, self.cy = scale * S, (cx + M) * S, (cy + M) * S
        self.rgb = np.tile(PAPER, ((h + 2 * M) * S, (W + 2 * M) * S, 1))
        self.z = np.full(self.rgb.shape[:2], -1e9)

    def tube(self, points, radius, color, closed=False):
        """Schnur durch die Punkte, Catmull-Rom-Spline."""
        p = np.array(points, float)
        q = np.vstack([p[-1], p, p[:2]]) if closed else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
        out = []
        for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
            n = max(6, int(np.linalg.norm(c - b) * self.k / 1.5))
            # zentripetal, damit enge Stellen nicht überschwingen
            t = [0.0]
            for u, v in ((a, b), (b, c), (c, d)):
                t.append(t[-1] + max(np.linalg.norm(v - u), 1e-6) ** 0.5)
            s = np.linspace(t[1], t[2], n, endpoint=False)[:, None]
            l = lambda P, Q, i, j: ((t[j] - s) * P + (s - t[i]) * Q) / (t[j] - t[i])
            A1, A2, A3 = l(a, b, 0, 1), l(b, c, 1, 2), l(c, d, 2, 3)
            B1, B2 = l(A1, A2, 0, 2), l(A2, A3, 1, 3)
            out.append(((t[2] - s) * B1 + (s - t[1]) * B2) / (t[2] - t[1]))
        self.sweep(np.vstack(out + [p[-1:]]), radius, color)

    def sweep(self, pts, radius, color):
        r = radius * self.k
        R = int(np.ceil(r))
        gy, gx = np.mgrid[-R:R + 1, -R:R + 1]
        for x, y, z in pts:
            px, py = self.cx + x * self.k, self.cy - y * self.k
            ix, iy = int(round(px)), int(round(py))
            if not (R < ix < self.z.shape[1] - R and R < iy < self.z.shape[0] - R):
                continue
            dx, dy = gx + ix - px, gy + iy - py
            d2 = (dx * dx + dy * dy) / (r * r)
            m = d2 < 1
            nz = np.sqrt(np.clip(1 - d2, 0, 1))
            depth = z * self.k + nz * r
            win = (slice(iy - R, iy + R + 1), slice(ix - R, ix + R + 1))
            m &= depth > self.z[win]
            light = np.clip(0.35 * -dx / r * 0.5 + 0.45 * -dy / r + 0.8 * nz, 0, 1.15)
            shade = np.where(nz < 0.42, 0.22, 0.5 + 0.5 * light)[..., None]
            self.rgb[win][m] = (np.array(color) * shade)[m]
            self.z[win][m] = depth[m]

    def save(self, name):
        m = M * S
        im = Image.fromarray(self.rgb[m:-m, m:-m].clip(0, 255).astype("uint8"))
        im.resize((im.width // S, im.height // S), Image.LANCZOS).save(name, quality=86, method=6)


def helix(x0, x1, turns, ry, rz, phase, n=16, y0=0.0):
    """Windungen um die x-Achse. phase in Grad, 0 heißt oben, 90 vorn."""
    a = np.radians(phase) + np.linspace(0, 2 * np.pi * turns, int(n * abs(turns)) + 1)
    x = np.linspace(x0, x1, len(a))
    return [(i, y0 + ry * np.cos(b), rz * np.sin(b)) for i, b in zip(x, a)]


def eye_and_shank(s, x=0.0):
    """Öhr mit Hakenschenkel nach links."""
    t = np.linspace(0, 2 * np.pi, 900)
    s.sweep(np.c_[x - 0.05 + 0.75 * np.cos(t), 0.55 * np.sin(t), 0 * t], 0.19, STEEL)
    s.tube([(x - 0.8, 0, 0), (x - 2, 0, 0), (x - 6, 0, 0)], 0.24, STEEL)


def clinch(out):
    s = Scene(58, 250, 185)
    eye_and_shank(s)
    r = 0.17
    s.tube([(13, 0, 0), (9, 0, 0), (4, 0, 0), (2.6, 0.02, 0), (1.7, 0.42, 0), (0.7, 0.42, 0.35), (0.05, 0.12, 0.3), (-0.05, -0.02, 0),
            (0.05, -0.16, -0.3), (0.7, -0.46, -0.3), (1.7, -0.46, 0), (2.4, -0.42, 0.1)] + helix(2.75, 7.2, 5, 0.42, 0.42, 180)[1:]
           + [(7.75, -0.75, 0.1), (7.7, -1.6, 0), (6.4, -2.15, 0), (4, -2.2, -0.1), (2.2, -1.7, -0.5), (1.45, -0.9, -0.6), (1.2, -0.02, 0), (1.0, 0.8, 0.5), (0.8, 1.7, 0.4), (0.75, 2.3, 0.3)], r, LINE)
    s.save(out)


def blood(out):
    s = Scene(58, 480, 215)
    r = 0.17
    L, C, k = 4.9, 1.0, 4
    ph = 90
    # A kommt von links, B von rechts
    a = [(-9, 0, 0), (-6, 0, 0)] + helix(-L, -C, k, 0.27, 0.27, ph) + [(0, 0.62, 0)]
    a += helix(C, L, k, 0.27, 0.27, ph) + [(5.6, 0.7, 0), (5.3, 1.6, 0), (3.6, 1.95, 0), (1.4, 1.75, 0.5), (0.1, 1.2, 0.6), (-0.3, 0, 0), (-0.45, -1.2, -0.6), (-0.6, -2.7, -0.6)]
    b = [(9, 0, 0), (6, 0, 0)] + helix(L, C, -k, 0.27, 0.27, ph + 180) + [(0, -0.62, 0)]
    b += helix(-C, -L, -k, 0.27, 0.27, ph + 180) + [(-5.6, -0.7, 0), (-5.3, -1.6, 0), (-3.6, -1.95, 0), (-1.4, -1.75, 0.5), (-0.1, -1.2, 0.6), (0.3, 0, 0), (0.45, 1.2, -0.6), (0.6, 2.7, -0.6)]
    s.tube(a, r, LINE)
    s.tube(b, r, LINE2)
    s.save(out)


def snell(out):
    """Hakenschaftknoten: Windungen um Schenkel und Schnur, beide Enden laufen darunter durch."""
    s = Scene(58, 470, 190)
    # Plättchenhaken, Bogen links
    s.tube([(4.6, 0, 0), (3, 0, 0), (0, 0, 0), (-4, 0, 0), (-5.6, -0.15, 0), (-6.8, -1.0, 0), (-7.0, -2.1, 0), (-6.2, -3.0, 0), (-5.0, -3.1, 0), (-4.1, -2.4, 0), (-3.8, -1.6, 0), (-3.72, -1.1, 0)], 0.21, STEEL)
    s.tube([(-3.95, -1.75, 0), (-4.35, -1.75, 0), (-4.75, -1.95, 0)], 0.12, STEEL)  # Widerhaken
    s.sweep([(4.6 + i / 400, 0, 0) for i in range(180)], 0.33, STEEL)
    r = 0.16
    up, down = 0.4, -0.4
    s.tube([(10, 0.55, 0.1), (6.5, 0.5, 0.1), (4.2, up, 0.05), (0, up, 0), (-2.6, up, 0), (-3.3, 0.55, 0.1), (-3.75, 0.95, 0.4), (-3.4, 1.25, 0.6)]
           + helix(-2.6, 2.7, 6, 0.78, 0.6, 0) + [(3.3, 0.5, -0.5), (3.75, -0.35, -0.3), (3.3, -0.62, -0.05), (2.6, down, 0), (0, down, 0), (-2.6, down, 0), (-3.4, -0.6, 0.1), (-4.2, -1.1, 0.2)], r, LINE)
    s.save(out)


def ring(cx, cy, rx, ry, a0, a1, z0=0.0, z1=0.0, n=9):
    a = np.radians(np.linspace(a0, a1, n))
    return [(cx + rx * np.cos(b), cy + ry * np.sin(b), z) for b, z in zip(a, np.linspace(z0, z1, n))]


def overhand(cx, cy, k=1.0, flip=1):
    """Einfacher Knoten, von rechts nach links durchlaufen. flip=-1 spiegelt ihn."""
    pts = [(1.25, -0.05, 0.3)] + ring(0, 0, 1.05, 1.1, 12, 168, 0.45, 0.25, 8) + ring(0, 0, 1.05, 1.1, 200, 325, 0.0, -0.4, 6)
    pts += [(1.12, 0.05, -0.45), (0.82, 0.42, -0.3), (0.2, 0.5, 0.0), (-0.5, 0.45, 0.45), (-1.15, 0.6, 0.65)]
    return [(cx + flip * x * k, cy + y * k, z * k) for x, y, z in pts]


def rapala(out):
    """Überhandknoten, durchs Öhr und zurück, drei Windungen, zurück durch den Überhandknoten und durch die große Schlaufe."""
    s = Scene(60, 160, 215)
    eye_and_shank(s, 0)
    pts = [(15, 0, 0), (11, 0, 0), (8.2, 0, 0), (7.2, 0, 0.15)] + overhand(5.4, 0.05, 1.3)
    pts += [(2.4, 0.95, 0.4), (0.6, 0.5, 0.35), (-0.05, 0, 0), (0.6, -0.5, -0.35), (2.2, -0.9, -0.1), (3.5, -0.7, 0.4)]
    pts += [(4.3, -0.5, 0.5), (5.2, -0.4, 0.1), (6.2, -0.45, -0.6), (7.4, -0.5, -0.5), (8.4, -0.48, -0.2)]
    pts += helix(8.9, 11.0, 3, 0.42, 0.42, 180)
    pts += [(11.6, -0.9, 0.1), (11.2, -1.75, 0.1), (9.8, -2.2, 0), (7.6, -2.2, -0.1), (6.0, -1.9, -0.8), (5.2, -1.2, -0.7), (4.85, -0.2, 0.1), (4.5, 0.9, 1.0), (4.6, 2.2, 0.8),
            (5.8, 2.75, 0.8), (7.2, 2.2, 0.9), (7.7, 0.9, 0.9), (7.85, -0.3, 0.8), (8.2, -1.2, 0.1), (8.8, -2.2, -0.6), (9.3, -3.2, -0.6)]
    s.tube(pts, 0.155, LINE)
    s.save(out)


def surgeon(out):
    """Doppelter Überhandknoten mit beiden Schnüren."""
    s = Scene(62, 480, 235)
    base = [(-9, -0.9, 0), (-5, -0.9, 0), (-3.0, -0.9, 0), (-1.0, -0.95, 0.0), (1.2, -0.95, 0), (2.9, -0.6, 0), (3.6, 0.5, 0), (2.9, 1.6, 0), (1.2, 2.0, 0), (-1.2, 2.0, 0), (-3.0, 1.6, 0), (-3.7, 0.6, 0.2), (-3.3, -0.35, 0.65)]
    base += helix(-2.5, 2.6, 1.9, 0.95, 0.75, 80, 14, -0.95)
    base += [(3.3, -1.0, 0.8), (4.6, -1.1, 0.3), (6.5, -1.1, 0), (9, -1.1, 0)]
    b = np.array(base, float)
    t = np.gradient(b, axis=0)
    n = np.c_[-t[:, 1], t[:, 0]] / np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-6)[:, None]
    for sign, color in ((1, LINE), (-1, LINE2)):
        s.tube(b + np.c_[n * 0.16 * sign, np.zeros(len(b))], 0.15, color)
    s.save(out)


def arbor(out):
    """Schnur um die Spulenachse, Knoten um die Hauptschnur, Stopperknoten am Ende."""
    s = Scene(56, 150, 200)
    t = np.linspace(0, 2 * np.pi, 2500)
    for q in np.linspace(0, 2.25, 26):  # Spulenrand hinten
        s.sweep(np.c_[q * np.cos(t), q * np.sin(t), -0.9 + 0 * t], 0.12, (150, 156, 164))
    s.sweep(np.c_[2.3 * np.cos(t), 2.3 * np.sin(t), -0.85 + 0 * t], 0.16, STEEL)
    for z in np.linspace(-0.8, 0.35, 10):  # Achse
        s.sweep(np.c_[1.05 * np.cos(t), 1.05 * np.sin(t), z + 0 * t], 0.16, STEEL)
    for q in np.linspace(0, 0.95, 14):
        s.sweep(np.c_[q * np.cos(t), q * np.sin(t), 0.35 + 0 * t], 0.14, STEEL)
    r = 0.155
    pts = [(16, 0.65, 0), (11, 0.65, 0), (8, 0.65, 0), (5.5, 0.65, 0), (3.6, 0.8, 0), (2.0, 1.15, 0)] + ring(0, 0, 1.38, 1.38, 65, 295, 0, 0, 14)
    pts += [(2.0, -1.4, 0), (3.6, -1.5, 0), (4.7, -1.0, 0.05), (5.1, -0.2, 0.25), (5.3, 0.6, 0.45), (5.75, 1.2, 0.25), (6.4, 1.2, -0.2), (6.8, 0.6, -0.45), (6.85, -0.4, -0.35),
            (6.4, -1.35, 0), (5.5, -1.75, 0.4), (4.5, -1.6, 0.5), (3.9, -0.85, 0.2), (4.2, -0.25, -0.35), (5.1, -0.25, -0.35), (6.0, -0.6, -0.05), (7.0, -0.95, 0.35), (8.4, -1.25, 0.2)]
    pts += overhand(10.4, -1.3, 0.85, -1) + [(13.2, -0.9, 0.2)]
    s.tube(pts, r, LINE)
    s.save(out)


def loops(out):
    """Schlaufe in Schlaufe, mit angedeutetem Schlaufenknoten auf jeder Seite."""
    s = Scene(58, 480, 215)
    r = 0.17
    top = [(-4.4, 0.2, 0), (-3.2, 0.45, 0), (-1.9, 0.5, 0.2), (-1.35, 0.5, 0.36), (-0.6, 0.75, 0.05), (0, 0.95, -0.3), (0.6, 1.15, -0.1), (1.2, 1.0, 0.25), (1.45, 0.5, 0.36),
           (1.5, 0, 0), (1.45, -0.5, -0.36), (1.2, -1.0, -0.25), (0.6, -1.15, 0.1), (0, -0.95, 0.3), (-0.6, -0.75, -0.05), (-1.35, -0.5, -0.36), (-1.9, -0.5, -0.2), (-3.2, -0.45, 0), (-4.4, -0.2, 0)]
    for m, color in ((1, LINE), (-1, LINE2)):
        # Drehung um 180 Grad um die z-Achse ergibt die zweite Schlaufe
        p = [(m * x, m * y, z) for x, y, z in top]
        s.tube([(m * -10, m * 0.1, 0), (m * -6, m * 0.12, 0)] + p + [(m * -6, m * -0.2, 0), (m * -6.6, m * -0.55, 0)], r, color)
        s.tube([(m * x, m * y, z) for x, y, z in helix(-5.75, -4.55, 3, 0.5, 0.42, 270)], r, color)
    s.save(out)


ALLE = {
    "blutknoten": blood,
    "hakenschaftknoten": snell,
    "rapalaknoten": rapala,
    "schlaufenverbindung": loops,
    "spulenachsenknoten": arbor,
    "chirurgenknoten": surgeon,
    "clinchknoten": clinch,
}
if __name__ == "__main__":
    for name, draw in ALLE.items():
        draw(OUT / f"{name}.webp")
