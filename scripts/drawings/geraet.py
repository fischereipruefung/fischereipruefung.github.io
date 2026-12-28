"""Zeichnet das Angelgerät zu den bayerischen Bildfragen als SVG nach public/zeichnungen.

Aufruf: python3 scripts/drawings/geraet.py
Die Zeichnungen sind eigene Arbeiten und folgen nicht den geschützten Bildern im Katalog.
Sie dürfen die Antwort nicht verraten, also keine Umgebung, Beschriftung oder Pfeile.
"""
import math
import random
from pathlib import Path

OUT = Path(__file__).parent / "../../public/zeichnungen"
INK = "#2b3138"
DEFS = """<defs>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e8ec"/><stop offset=".45" stop-color="#9aa4ae"/><stop offset="1" stop-color="#5d6771"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a737d"/><stop offset=".5" stop-color="#3f474f"/><stop offset="1" stop-color="#262c32"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dd9a"/><stop offset=".5" stop-color="#c99a3a"/><stop offset="1" stop-color="#8a6420"/></linearGradient>
<linearGradient id="cork" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c592"/><stop offset="1" stop-color="#b28249"/></linearGradient>
</defs>"""


def svg(body, w=960, h=540):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{DEFS}'
        f'<rect width="{w}" height="{h}" fill="#f4f1e8"/><g fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>\n'
    )


def path(d, fill="none", sw=3, stroke=INK, more=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {more}/>'


def circle(x, y, r, fill="none", sw=3, stroke=INK):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def ellipse(x, y, a, b, fill="none", sw=3, turn=0, stroke=INK):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{a}" ry="{b}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" transform="rotate({turn} {x:.1f} {y:.1f})"/>'


def rect(x, y, w, h, r=0, fill="none", sw=3, more=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke-width="{sw}" {more}/>'


def group(body, x=0, y=0, turn=0, k=1, ky=None):
    return f'<g transform="translate({x} {y}) rotate({turn}) scale({k} {ky or k})">{body}</g>'


def wire(d, sw=7, color="#8b949d"):
    """Draht oder Schnur mit dunklem Rand."""
    return path(d, sw=sw + 4) + path(d, sw=sw, stroke=color)


def hook(k=1.0, x=0, y=0, turn=0, mirror=1):
    """Einzelhaken, Öhr bei (0|0), Schenkel nach unten, Spitze rechts."""
    body = wire("M0 8 V120 C0 190 84 190 84 120 V92", 7)
    body += path("M84 78 L76 104 L92 104 Z M80 106 L64 118", "#8b949d", 2.5) + circle(0, 0, 9, "#f4f1e8", 9) + circle(0, 0, 9, "none", 5, "#8b949d")
    return f'<g transform="translate({x} {y}) rotate({turn}) scale({k * mirror} {k})">{body}</g>'


def treble(x, y, turn=0, k=1.0):
    """Drilling, Öhr bei (0|0), nach unten."""
    side = wire("M0 60 C4 112 62 118 62 66", 6) + path("M62 48 L55 70 L69 70 Z", "#8b949d", 2.5) + path("M57 74 L46 82", sw=4)
    middle = wire("M0 60 V96 C0 112 14 112 16 96 V84", 6) + path("M16 70 L10 88 L22 88 Z", "#8b949d", 2.5)
    body = middle + side + f'<g transform="scale(-1 1)">{side}</g>' + wire("M0 10 V64", 8) + circle(0, 0, 9, "none", 9) + circle(0, 0, 9, "none", 5, "#8b949d")
    return group(body, x, y, turn, k)


def swivel(x, y, turn=0, k=1.0):
    body = circle(-34, 0, 11, "none", 8) + circle(-34, 0, 11, "none", 4, "#8b949d") + circle(34, 0, 11, "none", 8) + circle(34, 0, 11, "none", 4, "#8b949d")
    return group(body + rect(-22, -11, 44, 22, 9, "url(#steel)"), x, y, turn, k)


def polar(r, a, x=0, y=0):
    return x + r * math.cos(math.radians(a)), y + r * math.sin(math.radians(a))


def fliegenrolle():
    b = path("M390 74 H570 L556 96 H404 Z", "url(#dark)") + rect(450, 94, 60, 34, 4, "url(#dark)")
    b += circle(480, 300, 190, "url(#dark)", 4) + circle(480, 300, 172, "#7b5a3a", 3) + circle(480, 300, 160, "#8c6744", 2)
    for r, n, q in ((132, 18, 14), (92, 12, 13)):
        for i in range(n):
            b += circle(*polar(r, i * 360 / n + (r == 92) * 15, 480, 300), q, "#2f2a26", 2)
    b += circle(480, 300, 58, "#7b5a3a", 3) + circle(480, 300, 30, "url(#steel)", 3) + path("M468 300 H492", sw=5)
    b += circle(556, 384, 27, "#1f1b18", 4) + circle(551, 379, 15, "#54483d", 2)
    return svg(b + wire("M350 440 C300 480 190 470 60 500", 9, "#f0a13c"))


def stationaerrolle():
    b = path("M330 52 H700 L684 74 H352 Z", "url(#dark)")  # Rollenfuß
    b += path("M520 74 H572 L596 214 H540 Z", "url(#dark)")
    # Gehäuse
    b += path("M500 214 H664 C742 214 764 262 756 318 C748 388 690 420 610 414 C552 410 506 392 500 372 Z", "url(#steel)", 4)
    b += circle(640, 314, 46, "url(#dark)", 3) + circle(640, 314, 16, "url(#steel)", 3)
    # Rotor
    b += path("M470 196 C512 196 520 214 520 236 V360 C520 382 512 400 470 400 Z", "url(#dark)", 4)
    b += path("M470 196 H372 C356 196 350 206 350 216 L352 222 H470 Z", "url(#dark)") + path("M470 400 H372 C356 400 350 390 350 380 L352 374 H470 Z", "url(#dark)")
    # Spule mit Schnur
    b += rect(286, 226, 26, 144, 8, "url(#steel)", 4) + path("M312 246 H452 V350 H312 Z", "#d9d6a4", 3)
    for x in range(322, 452, 9):
        b += path(f"M{x} 247 L{x + 5} 349", sw=1.4, stroke="#a29d63")
    b += rect(450, 230, 18, 136, 5, "url(#steel)", 3) + rect(256, 262, 32, 72, 8, "url(#dark)", 3)
    # Schnurfangbügel
    b += wire("M366 208 C290 176 196 206 190 298 C186 372 280 412 366 390", 11, "#c3cad0")
    b += circle(366, 208, 15, "url(#steel)") + circle(366, 390, 15, "url(#steel)") + ellipse(338, 199, 16, 11, "url(#gold)", 3, 18)
    # Schnur über das Schnurlaufröllchen
    b += path("M330 246 C334 226 336 214 337 200 L40 150", sw=3, stroke="#8d8848")
    # Kurbel
    b += path("M628 316 L700 452 L724 440 L654 304 Z", "url(#steel)", 4) + rect(676, 440, 96, 40, 18, "#1f2429", 4)
    return svg(b)


def multirolle():
    # Aufsicht: Seitenplatten, Spule mit Schnur, Schnurführung vorn, Sternbremse und Doppelkurbel
    b = rect(330, 130, 300, 300, 16, "url(#dark)", 4) + rect(352, 214, 256, 160, 10, "#d9d6a4", 3)
    for y in range(222, 374, 8):
        b += path(f"M354 {y} L606 {y + 4}", sw=1.4, stroke="#a29d63")
    b += rect(340, 206, 18, 176, 6, "url(#steel)") + rect(602, 206, 18, 176, 6, "url(#steel)")
    b += rect(346, 150, 268, 20, 8, "url(#steel)", 3)  # Führungswelle
    for x in range(356, 606, 14):
        b += path(f"M{x} 151 L{x + 9} 169", sw=2)
    b += rect(452, 138, 44, 46, 8, "url(#gold)") + circle(474, 158, 9, "#1f2429") + path("M474 214 L474 160 L474 20", sw=3.5, stroke="#8d8848")
    b += rect(366, 392, 228, 34, 12, "#1f2429", 3)  # Daumentaste
    b += path("M330 118 C266 112 226 150 222 210 V350 C226 412 266 448 330 442 Z", "url(#steel)", 4) + circle(276, 280, 30, "url(#dark)")
    b += path("M630 118 C692 112 730 150 734 210 V350 C730 412 692 448 630 442 Z", "url(#steel)", 4)
    # Sternbremse und Kurbel
    b += rect(734, 262, 30, 36, 4, "url(#dark)")
    b += path("M764 196 L782 206 V354 L764 364 Z", "url(#gold)", 3) + "".join(path(f"M764 {y} H782", sw=3) for y in (222, 250, 280, 310, 338))
    b += rect(782, 268, 26, 24, 4, "url(#dark)") + rect(806, 120, 22, 320, 10, "url(#steel)", 4)
    b += rect(828, 104, 74, 52, 18, "#1f2429", 4) + rect(828, 404, 74, 52, 18, "#1f2429", 4)
    return svg(b)


def fischkoerper(fill):
    return path("M120 270 C170 200 300 182 430 196 C560 208 640 238 700 252 C740 240 770 200 820 178 C836 214 822 250 802 270 C826 296 836 334 814 366 C766 342 738 304 700 290 C620 316 540 344 420 350 C290 356 168 336 120 270 Z", fill, 4)


def gummifisch():
    d = '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fae3c"/><stop offset=".45" stop-color="#c6dc86"/><stop offset="1" stop-color="#eef1d3"/></linearGradient>'
    b = d + fischkoerper("url(#g)") + path("M160 268 C300 262 520 262 700 270", sw=2, stroke="#7d9a48")
    b += "".join(path(f"M{x} {214 + abs(x - 420) / 14:.0f} C{x + 14} 250 {x + 14} 296 {x} {334 - abs(x - 420) / 14:.0f}", sw=1.6, stroke="#8aa552") for x in range(260, 690, 34))
    rnd = random.Random(4)
    b += "".join(circle(rnd.uniform(240, 640), rnd.uniform(236, 318), 2.4, "#4d6b22", 0) for _ in range(70))
    b += circle(186, 252, 17, "#f4d44c", 3) + circle(186, 252, 8, "#16191c", 0) + path("M122 272 C140 280 156 282 172 280", sw=3)
    return svg(b)


def futterkorb():
    # Drahtkorb, oben und unten offen, mit Bleistreifen und Wirbel
    x0, x1, y0, y1 = 360, 600, 170, 430
    green = "#4f6b46"
    b = path(f"M{x0} {y0} A120 34 0 0 1 {x1} {y0}", sw=6, stroke=green)
    b += "".join(path(f"M{480 + 120 * math.cos(math.radians(a)):.0f} {y0 - 34 * math.sin(math.radians(a)):.0f} v260", sw=3, stroke="#8fa386") for a in range(20, 180, 20))
    b += path(f"M{x0} {y1} A120 34 0 0 1 {x1} {y1}", sw=6, stroke="#8fa386")
    for a in range(0, 181, 18):
        x = 480 + 120 * math.cos(math.radians(a))
        b += path(f"M{x:.0f} {y0 + 34 * math.sin(math.radians(a)):.0f} v260", sw=5, stroke=green)
    for i in range(8):
        y = y0 + i * 260 / 7
        b += path(f"M{x0} {y:.0f} A120 34 0 0 0 {x1} {y:.0f}", sw=6 if i in (0, 7) else 5, stroke=green)
    b += path("M440 196 L520 196 L520 468 L440 468 Z", "url(#steel)", 4) + '<text x="480" y="345" font-family="sans-serif" font-size="34" font-weight="700" text-anchor="middle" fill="#2b3138" stroke="none">30 g</text>'
    b += wire("M480 196 V120", 6) + swivel(480, 82, 90, 1.0) + path("M480 38 V0", sw=3)
    return svg(b)


def bissanzeiger():
    b = path("M388 40 C376 40 372 50 374 62 L396 156 C402 180 420 190 442 190 H518 C540 190 558 180 564 156 L586 62 C588 50 584 40 572 40 C560 40 554 46 550 58 C536 108 512 128 480 128 C448 128 424 108 410 58 C406 46 400 40 388 40 Z", "url(#dark)", 4)
    b += path("M412 186 H548 C566 186 574 200 572 216 L560 404 C558 420 548 428 534 428 H426 C412 428 402 420 400 404 L388 216 C386 200 394 186 412 186 Z", "url(#dark)", 4)
    b += circle(480, 156, 17, "url(#steel)") + circle(480, 156, 5, "#1f2429")
    b += circle(446, 224, 10, "#e2483d", 2.5) + circle(514, 224, 10, "#5fc36a", 2.5)
    b += "".join(circle(480 + dx * 18, 280 + dy * 18, 4.6, "#12161a", 0) for dx in range(-2, 3) for dy in range(-2, 3) if abs(dx) + abs(dy) < 4)
    b += "".join(circle(x, 356, 15, "url(#steel)", 3) + path(f"M{x} 356 V345", sw=3) for x in (432, 480, 528))
    b += '<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="#e8ebee" stroke="none"><text x="432" y="392">VOL</text><text x="480" y="392">TON</text><text x="528" y="392">SENS</text></g>'
    b += rect(458, 428, 44, 22, 3, "url(#steel)") + rect(466, 450, 28, 78, 3, "url(#steel)") + "".join(path(f"M466 {y} L494 {y + 6}", sw=2) for y in range(456, 522, 9))
    # Schnur über das Laufrad
    return svg(b + path("M300 139 H452 M508 139 H660", sw=3, stroke="#8d8848"))


def haarmontage():
    b = wire("M930 150 C820 150 700 150 612 168", 5, "#6d7a4e")
    h = wire("M600 176 L300 236 C150 268 130 420 262 424 C344 426 372 372 360 318", 15)
    h += path("M356 282 L346 330 L374 324 Z M352 330 L326 344", "#8b949d", 3) + circle(612, 172, 15, "none", 14) + circle(612, 172, 15, "none", 8, "#8b949d")
    b += h
    # Wicklung am Schenkel, das Haar tritt am Ende aus
    for i in range(9):
        x, y = 560 - i * 17, 184 + i * 3.4
        b += wire(f"M{x + 8:.0f} {y - 17:.0f} L{x - 5:.0f} {y + 19:.0f}", 6, "#8c9a66")
    b += wire("M424 216 C380 250 300 300 238 330 C200 350 170 372 138 400", 5, "#8c9a66")
    b += wire("M138 400 C108 414 92 440 104 456 C122 470 146 442 138 400", 5, "#8c9a66")
    return svg(b)


def trockenfliege():
    rnd = random.Random(7)
    b = wire("M700 262 L330 270 C250 276 236 392 330 400 C392 404 412 364 404 330", 11, "#6d757d") + path("M400 300 L394 338 L416 334 Z M396 338 L378 350", "#6d757d", 2.5)
    b += circle(716, 262, 13, "none", 12) + circle(716, 262, 13, "none", 6, "#8b949d")
    b += "".join(path(f"M350 262 Q250 {240 + i * 6} {150 + abs(i - 3) * 6} {206 + i * 17}", sw=2.4, stroke="#8a5a2c") for i in range(7))  # Schwanzfasern
    b += path("M340 252 C430 236 540 232 606 236 L606 290 C540 294 430 288 340 282 Z", "#b98a4e", 3)
    b += "".join(path(f"M{x} {250 - (x - 350) / 18:.0f} L{x + 12} {284 + (x - 350) / 40:.0f}", sw=3, stroke="#6b4722") for x in range(362, 600, 22))
    # aufrechte Flügel
    b += path("M596 236 C540 170 520 92 548 44 C600 80 626 160 622 236 Z", "#d9dcd8", 3) + path("M612 236 C610 160 632 84 684 52 C700 110 676 186 634 238 Z", "#e8eae5", 3)
    b += "".join(path(f"M{606 + i * 2} 230 Q{580 + i * 5} 150 {556 + i * 6} {70 + i * 9}", sw=1.2, stroke="#8f9690") for i in range(7))
    # Hechelkranz
    for i in range(110):
        a = rnd.uniform(0, 360)
        r = rnd.uniform(86, 122)
        x = rnd.uniform(612, 650)
        b += path(f"M{x:.0f} 262 L{x + r * 0.45 * math.cos(math.radians(a)):.0f} {262 + r * math.sin(math.radians(a)):.0f}", sw=1.8, stroke=rnd.choice(["#7a4317", "#a3622a", "#5c3210"]))
    b += path("M652 246 C676 240 692 250 698 262 C692 274 676 284 652 278 Z", "#2a2320", 3)
    return svg(b)


def welsmontage():
    b = wire("M20 120 C90 116 120 118 160 120", 5, "#6d7a4e") + swivel(200, 120, 0, 1.1)
    b += wire("M240 120 H300 M600 120 C690 120 742 150 760 196", 8, "#c8a45c")
    # Unterwasserpose
    b += path("M290 120 C330 66 430 58 500 72 C556 84 592 104 612 120 C592 136 556 156 500 168 C430 182 330 174 290 120 Z", "#33402f", 4)
    b += path("M420 62 C414 100 414 140 420 178 M452 63 C446 100 446 140 452 176", sw=5, stroke="#e2643a") + path("M330 100 C380 80 440 78 500 86", sw=5, stroke="#6f8268")
    b += hook(1.5, 764, 204, 8)
    b += wire("M764 204 C700 260 560 250 500 300 C470 324 470 340 470 352", 8, "#c8a45c") + treble(470, 362, 0, 1.15)
    return svg(b)


def lipgrip():
    loop = "M172 272 C90 300 20 250 40 180 C56 120 140 120 176 180 C196 216 190 250 172 272"
    b = path(loop, sw=16, stroke="#4c8330") + path(loop, sw=9, stroke="#86c95c")
    b += rect(150, 236, 270, 74, 34, "url(#dark)", 4) + "".join(path(f"M{x} 238 V308", sw=5, stroke="#1a1e22") for x in range(190, 400, 26))
    b += circle(172, 272, 13, "#f4f1e8", 4)
    b += rect(416, 250, 210, 46, 6, "url(#steel)", 4) + '<g stroke-width="2">' + "".join(path(f"M{x} 252 V{272 if i % 2 else 266}", sw=2) for i, x in enumerate(range(436, 520, 12))) + "</g>"
    b += path("M520 236 H574 C584 236 590 244 590 254 V292 C590 304 584 310 574 310 H520 C510 310 504 304 504 292 V254 C504 244 510 236 520 236 Z", "url(#dark)", 4)
    b += "".join(path(f"M{x} 244 V302", sw=3, stroke="#8b949d") for x in (524, 538, 552, 566))
    # Greifbacken
    b += path("M626 254 H664 C690 254 700 236 716 206 C742 160 806 158 838 198 C852 216 858 238 856 258 L828 258 C828 226 804 200 776 208 C756 214 748 236 738 258 C730 272 706 273 626 273 Z", "url(#steel)", 4)
    b += path("M626 292 H664 C690 292 700 310 716 340 C742 386 806 388 838 348 C852 330 858 308 856 288 L828 288 C828 320 804 346 776 338 C756 332 748 310 738 288 C730 274 706 273 626 273 Z", "url(#steel)", 4)
    b += circle(664, 273, 10, "url(#dark)")
    return svg(b)


def spinner():
    b = wire("M150 270 H700", 5) + circle(134, 270, 15, "none", 10) + circle(134, 270, 15, "none", 5, "#8b949d")
    b += path("M20 270 H119", sw=3, stroke="#8d8848")
    b += path("M210 256 C250 150 390 96 470 140 C530 176 500 246 420 262 C340 276 262 272 210 256 Z", "url(#steel)", 4) + path("M250 238 C300 174 390 136 450 158", sw=3, stroke="#ffffff")
    b += "".join(ellipse(x, y, 17, 11, "#d8392f", 2.5, -24) for x, y in ((330, 196), (392, 172), (380, 222), (446, 192)))
    b += path("M206 270 C196 256 200 244 214 244 C226 246 226 262 216 274", sw=7) + path("M206 270 C196 256 200 244 214 244 C226 246 226 262 216 274", sw=3, stroke="#c3cad0")
    b += circle(246, 270, 11, "url(#gold)") + path("M262 256 H470 C500 256 520 262 536 270 C520 278 500 284 470 284 H262 Z", "url(#gold)", 4) + "".join(path(f"M{x} 257 V283", sw=2) for x in range(290, 470, 26))
    b += circle(560, 270, 13, "#d8392f") + circle(588, 270, 11, "url(#gold)") + circle(716, 270, 15, "none", 10) + circle(716, 270, 15, "none", 5, "#8b949d")
    b += path("M600 270 H700", sw=8) + treble(730, 270, -90, 1.15)
    b += "".join(path(f"M770 270 Q830 {270 + i * 8} {900 + abs(i) * -4} {270 + i * 17}", sw=4, stroke="#c9302a") for i in range(-3, 4))
    return svg(b)


def netz(outline, x0, x1, y0, y1, clip):
    lines = "".join(path(f"M{x} {y0} L{x + (y1 - y0) // 2} {y1} M{x} {y0} L{x - (y1 - y0) // 2} {y1}", sw=2, stroke="#5c665c") for x in range(x0 - 300, x1 + 300, 26))
    return f'<clipPath id="{clip}"><path d="{outline}"/></clipPath><g clip-path="url(#{clip})">{lines}</g>' + path(outline, sw=4, stroke="#3e473e")


def spundwandkescher():
    # Korb an Leinen und Seil. Keine Umgebung zeichnen, sie würde die Antwort verraten
    b = wire("M480 -10 V96", 9, "#e08a2c") + circle(480, 108, 13, "none", 10) + circle(480, 108, 13, "none", 5, "#8b949d")
    outline = "M270 268 C280 380 330 480 400 498 C450 508 510 508 560 498 C630 480 680 380 690 268 Z"
    b += "".join(path(f"M480 120 L{x} {y}", sw=4, stroke="#b9762a") for x, y in ((272, 262), (410, 232), (560, 304), (688, 262)))
    b += ellipse(480, 268, 210, 38, "#e9e6dc", 0) + netz(outline, 270, 690, 268, 510, "n1")
    b += ellipse(480, 268, 210, 38, "none", 13) + ellipse(480, 268, 210, 38, "none", 7, 0, "#3f474f")
    return svg(b)


def watkescher():
    outline = "M150 250 C150 160 250 120 360 130 C470 138 560 190 600 250 C600 330 520 500 380 506 C240 510 150 380 150 250 Z"
    b = f'<g transform="translate(0 -40)">' + netz("M156 262 C170 420 250 520 372 524 C500 524 590 400 598 262 Z", 150, 600, 200, 530, "n2")
    b += path("M600 250 C560 190 470 138 360 130 C250 120 150 160 150 250 C150 340 250 372 360 366 C470 360 560 312 600 250 Z", "none", 20) + path("M600 250 C560 190 470 138 360 130 C250 120 150 160 150 250 C150 340 250 372 360 366 C470 360 560 312 600 250 Z", "none", 12, "#a86f38")
    b += path("M592 230 C640 226 690 222 740 222 C780 222 800 232 800 250 C800 268 780 278 740 278 C690 278 640 274 592 270 Z", "url(#cork)", 4)
    b += circle(782, 250, 7, "#2b3138", 0) + "</g>"
    # Gummizug mit Karabiner zum Einhängen am Rücken
    coil = "M788 210 C820 210 822 240 826 262 " + " ".join(f"c26 -10 26 16 0 14 c-10 0 -10 8 0 10" for _ in range(8))
    b += wire(coil, 5, "#d06a2a") + rect(806, 456, 40, 62, 18, "none", 9) + rect(806, 456, 40, 62, 18, "none", 4, 'style="stroke:#c3cad0"')
    return svg(b)


def blinker():
    b = path("M20 262 H150", sw=3, stroke="#8d8848") + circle(168, 262, 17, "none", 9) + circle(168, 262, 17, "none", 4, "#8b949d")
    b += path("M178 262 C214 196 330 176 450 186 C590 196 690 224 716 262 C690 304 590 340 450 344 C330 346 214 328 178 262 Z", "url(#steel)", 4)
    b += path("M450 186 C590 196 690 224 716 262 C690 304 590 340 450 344 C420 300 420 230 450 186 Z", "#cf3f2f", 3)
    b += "".join(path(f"M{x} {200 + abs(y)} q12 10 24 0", sw=2.2, stroke="#6c767f") for x in range(236, 420, 30) for y in (12, 40, 68, 96, 116))
    b += path("M230 226 C300 200 400 194 520 206", sw=5, stroke="#ffffff") + circle(196, 262, 7, "#f4f1e8", 3) + circle(698, 262, 7, "#f4f1e8", 3)
    b += circle(726, 262, 17, "none", 9) + circle(726, 262, 17, "none", 4, "#8b949d") + treble(748, 262, -90, 1.2)
    return svg(b)


def wobbler():
    d = '<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#41563f"/><stop offset=".35" stop-color="#9fb58a"/><stop offset=".6" stop-color="#e9ecdf"/><stop offset="1" stop-color="#f7f6ee"/></linearGradient>'
    b = d + path("M20 236 H148", sw=3, stroke="#8d8848") + circle(162, 238, 12, "none", 9) + circle(162, 238, 12, "none", 4, "#8b949d")
    b += path("M206 268 C160 300 104 340 84 372 C120 384 190 344 246 296 Z", "#cfe4ea", 3, more='opacity=".9"')  # Tauchschaufel
    b += treble(350, 322, 0, 0.95) + treble(560, 316, 0, 0.95)
    b += path("M172 238 C220 190 330 172 460 180 C600 190 720 214 800 240 C720 276 600 306 460 312 C330 318 214 300 172 238 Z", "url(#w)", 4)
    b += path("M286 192 C274 230 278 270 292 304", sw=3, stroke="#5d6b57") + "".join(path(f"M{x} 200 q-10 26 0 50", sw=5, stroke="#33432f") for x in range(330, 700, 42))
    b += circle(236, 228, 19, "#f4d44c", 3) + circle(236, 228, 9, "#16191c", 0) + circle(814, 241, 12, "none", 9) + circle(814, 241, 12, "none", 4, "#8b949d")
    return svg(b + treble(830, 246, -58, 0.9))


def spinnmontage():
    # Stahlvorfach, Jigkopf mit Gummifisch und Zusatzdrilling
    b = path("M10 150 H70", sw=3, stroke="#8d8848") + swivel(112, 150) + wire("M150 150 H300", 4, "#6c767f")
    b += "".join(path(f"M{x} 143 L{x + 8} 157", sw=2.5) for x in list(range(152, 180, 7)) + list(range(270, 298, 7)))
    b += wire("M300 150 C318 128 352 132 352 158 C352 178 330 182 318 166", 5, "#c3cad0")
    fish = fischkoerper("#e7a13d") + path("M160 262 C300 236 520 244 700 262", sw=7, stroke="#7c4a14") + "".join(path(f"M{x} 222 q14 50 0 106", sw=2, stroke="#a86a1c") for x in range(280, 690, 40))
    b += group(fish, 262, 116, 0, 0.72)
    b += path("M356 178 C318 214 316 282 352 314 C392 340 432 322 440 300 C424 260 416 226 412 214 Z", "url(#steel)", 4) + circle(374, 276, 15, "#f4d44c", 3) + circle(374, 276, 7, "#16191c", 0)
    b += circle(362, 172, 10, "none", 8) + circle(362, 172, 10, "none", 4, "#8b949d")
    b += wire("M560 258 C620 170 560 122 512 150", 9) + path("M500 132 L506 168 L526 154 Z", "#8b949d", 2.5)
    b += wire("M366 184 C420 420 560 420 640 384", 4, "#6c767f") + treble(652, 380, -24, 0.95)
    return svg(b)


ALLE = [fliegenrolle, stationaerrolle, multirolle, gummifisch, futterkorb, spinnmontage, bissanzeiger, haarmontage, trockenfliege, welsmontage, lipgrip, spinner, spundwandkescher, watkescher, blinker, wobbler]
if __name__ == "__main__":
    for f in ALLE:
        (OUT / f"{f.__name__}.svg").write_text(f(), encoding="utf-8")
