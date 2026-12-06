# 부스 체험 장면 그림용 도구 (800x600 SVG, 평면 일러스트)
import math, random

W, H = 800, 600
SKINS = ['#F6D7BE', '#F1CBAA', '#EBBE98', '#F3D1B4', '#EDC4A2', '#F5D2B8']
HAIRS = ['#1E1A1D', '#2B211E', '#3A2A22', '#231B1A', '#43302A', '#2A2226']
TOPS = ['#2B3A67', '#3B4C7A', '#6E7687', '#8C3B4A', '#C79A3B', '#3F6B5A', '#E9E4DA', '#5B4B8A', '#D8763C', '#2F4E86', '#A8B3C7', '#7A4E3A']


def f(v):
    s = '%.1f' % v
    return s[:-2] if s.endswith('.0') else s


class Scene:
    def __init__(self, seed=0):
        self.defs = []
        self.body = []
        self.n = 0
        self.r = random.Random(seed)

    def _id(self, p):
        self.n += 1
        return '%s%d' % (p, self.n)

    def lin(self, stops, x1=0, y1=0, x2=0, y2=1):
        i = self._id('l')
        self.defs.append('<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s">%s</linearGradient>' % (i, x1, y1, x2, y2, _stops(stops)))
        return 'url(#%s)' % i

    def rad(self, stops, cx=.5, cy=.5, r=.5):
        i = self._id('r')
        self.defs.append('<radialGradient id="%s" cx="%s" cy="%s" r="%s">%s</radialGradient>' % (i, cx, cy, r, _stops(stops)))
        return 'url(#%s)' % i

    def blur(self, sd):
        i = self._id('b')
        self.defs.append('<filter id="%s" x="-50%%" y="-50%%" width="200%%" height="200%%"><feGaussianBlur stdDeviation="%s"/></filter>' % (i, sd))
        return 'url(#%s)' % i

    def add(self, *parts):
        for p in parts:
            if p:
                self.body.append(p)

    def glow(self, cx, cy, r, color, op=.6):
        self.add(circ(cx, cy, r, self.rad([(0, color, op), (1, color, 0)])))

    def svg(self):
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">'
                '<defs>%s</defs>%s</svg>' % (''.join(self.defs), ''.join(self.body)))


def _stops(stops):
    out = ''
    for s in stops:
        o, c = s[0], s[1]
        a = s[2] if len(s) > 2 else None
        out += '<stop offset="%s" stop-color="%s"%s/>' % (o, c, (' stop-opacity="%s"' % a) if a is not None else '')
    return out


def _x(extra):
    return (' ' + extra) if extra else ''


def rect(x, y, w, h, fill, rx=0, extra=''):
    return '<rect x="%s" y="%s" width="%s" height="%s"%s fill="%s"%s/>' % (f(x), f(y), f(w), f(h), (' rx="%s"' % f(rx)) if rx else '', fill, _x(extra))


def circ(cx, cy, r, fill, extra=''):
    return '<circle cx="%s" cy="%s" r="%s" fill="%s"%s/>' % (f(cx), f(cy), f(r), fill, _x(extra))


def ell(cx, cy, rx, ry, fill, extra=''):
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"%s/>' % (f(cx), f(cy), f(rx), f(ry), fill, _x(extra))


def path(d, fill='none', stroke=None, sw=None, extra=''):
    st = (' stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"' % (stroke, f(sw))) if stroke else ''
    return '<path d="%s" fill="%s"%s%s/>' % (d, fill, st, _x(extra))


def poly(pts, fill, extra=''):
    return '<polygon points="%s" fill="%s"%s/>' % (' '.join('%s,%s' % (f(a), f(b)) for a, b in pts), fill, _x(extra))


def line(x1, y1, x2, y2, stroke, sw=2, extra=''):
    return '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s" stroke-linecap="round"%s/>' % (f(x1), f(y1), f(x2), f(y2), stroke, f(sw), _x(extra))


def text(x, y, s, size, fill, weight=800, anchor='middle', family='Arial,Helvetica,sans-serif', extra=''):
    return '<text x="%s" y="%s" font-family="%s" font-size="%s" font-weight="%s" fill="%s" text-anchor="%s"%s>%s</text>' % (f(x), f(y), family, f(size), weight, fill, anchor, _x(extra), s)


def g(content, tf=None, extra=''):
    return '<g%s%s>%s</g>' % ((' transform="%s"' % tf) if tf else '', _x(extra), content)


def shade(hexc, k):
    """k<0 어둡게, k>0 밝게"""
    hexc = hexc.lstrip('#')
    r, gg, b = int(hexc[0:2], 16), int(hexc[2:4], 16), int(hexc[4:6], 16)
    if k < 0:
        r, gg, b = [int(v * (1 + k)) for v in (r, gg, b)]
    else:
        r, gg, b = [int(v + (255 - v) * k) for v in (r, gg, b)]
    return '#%02X%02X%02X' % (max(0, min(255, r)), max(0, min(255, gg)), max(0, min(255, b)))


# ---------------------------------------------------------------- 방
def box_room(sc, back='#F2EEE3', side='#E4DDCB', floor='#D8D2C4', ceil='#ECE9E1', bx0=90, bx1=710, by0=24, by1=318, vp=(400, 196), tiles=True, tile='#C9C2B2', base='#2A2A2F'):
    vx, vy = vp

    def at_y(xb, yb, y):
        return vx + (xb - vx) * (y - vy) / (yb - vy)

    def at_x(xb, yb, x):
        return vy + (yb - vy) * (x - vx) / (xb - vx)
    yl_floor = at_x(bx0, by1, 0)
    yl_ceil = at_x(bx0, by0, 0)
    yr_floor = at_x(bx1, by1, 800)
    yr_ceil = at_x(bx1, by0, 800)
    sc.add(rect(0, 0, 800, 600, floor))
    sc.add(poly([(0, min(yl_ceil, 0) - 2), (800, min(yr_ceil, 0) - 2), (bx1, by0), (bx0, by0)], ceil))
    sc.add(poly([(0, yl_ceil), (bx0, by0), (bx0, by1), (0, yl_floor)], side))
    sc.add(poly([(800, yr_ceil), (bx1, by0), (bx1, by1), (800, yr_floor)], shade(side, -.04)))
    sc.add(rect(bx0, by0, bx1 - bx0, by1 - by0, back))
    if tiles:
        out = ''
        for xb in range(bx0 - 600, bx1 + 601, 62):
            x_end = at_y(xb, by1, 600)
            out += line(xb, by1, x_end, 600, tile, 1.2)
        k = 1
        while True:
            y = vy + (by1 - vy) * (1 + k * .42)
            if y > 600:
                break
            out += line(0, y, 800, y, tile, 1.2)
            k += 1
        sc.add(g(out, extra='opacity=".7"'))
    # 걸레받이
    sc.add(rect(bx0, by1 - 8, bx1 - bx0, 8, base))
    sc.add(poly([(0, yl_floor - 11), (bx0, by1 - 8), (bx0, by1), (0, yl_floor)], base))
    sc.add(poly([(800, yr_floor - 11), (bx1, by1 - 8), (bx1, by1), (800, yr_floor)], base))
    return {'yl_floor': yl_floor, 'yr_floor': yr_floor, 'yl_ceil': yl_ceil, 'yr_ceil': yr_ceil}


def side_windows(sc, left=True, n=2, glass='#9FC2DF', frame='#E6E0CC', bx=90, by0=24, by1=318, vp=(400, 196), y0=70, y1=230):
    """옆벽 창문 (원근)"""
    vx, vy = vp
    out = ''
    xs = [bx * t for t in [(i + .15) / n for i in range(n)]] if left else []
    for i in range(n):
        xa = bx * (i + .12) / n if left else 800 - (800 - (800 - bx)) * 0
        xb = bx * (i + .88) / n
        if not left:
            xa, xb = 800 - xb, 800 - xa

        def yy(x, yb):
            ex = bx if left else 800 - bx
            return vy + (yb - vy) * (x - vx) / (ex - vx)
        pts = [(xa, yy(xa, y0)), (xb, yy(xb, y0)), (xb, yy(xb, y1)), (xa, yy(xa, y1))]
        out += poly(pts, frame) + poly([(pts[0][0] + 3, pts[0][1] + 5), (pts[1][0] - 3, pts[1][1] + 5), (pts[2][0] - 3, pts[2][1] - 5), (pts[3][0] + 3, pts[3][1] - 5)], glass)
    sc.add(out)


def blackboard(sc, x, y, w, h, color='#2E4A3D', frame='#B99A6B'):
    sc.add(rect(x - 6, y - 6, w + 12, h + 12, frame, 3), rect(x, y, w, h, color))
    sc.add(rect(x - 8, y + h + 4, w + 16, 6, shade(frame, -.15), 2))
    sc.add(path('M%s %s L%s %s' % (f(x + 14), f(y + 12), f(x + w * .4), f(y + 8)), stroke='#FFFFFF', sw=1.4, extra='opacity=".18"'))


def bunting(sc, x0, y0, x1, y1, sag=18, colors=('#FF7EB6', '#FFD25E', '#7C9BFF', '#7CE0B5'), n=10, size=16):
    out = path('M%s %s Q%s %s %s %s' % (f(x0), f(y0), f((x0 + x1) / 2), f((y0 + y1) / 2 + sag * 2), f(x1), f(y1)), stroke='#FFFFFF', sw=1.4, extra='opacity=".8"')
    for i in range(n):
        t = (i + .5) / n
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1
        out += poly([(x - size / 2, y), (x + size / 2, y), (x, y + size * 1.2)], colors[i % len(colors)])
    sc.add(out)


def fairy_lights(sc, x0, y0, x1, y1, sag=14, n=14, colors=('#FFE3A6', '#FFB3D1', '#B8F0FF')):
    out = path('M%s %s Q%s %s %s %s' % (f(x0), f(y0), f((x0 + x1) / 2), f((y0 + y1) / 2 + sag * 2), f(x1), f(y1)), stroke='#3A3550', sw=1.2)
    for i in range(n):
        t = (i + .5) / n
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1
        c = colors[i % len(colors)]
        out += circ(x, y + 3, 6, c, 'opacity=".28"') + circ(x, y + 3, 2.6, c)
    sc.add(out)


# ---------------------------------------------------------------- 가구
def desk(x, y, w, top='#D9B98A', front='#B98F5E', h=58, legs=True, leg='#6F7480'):
    """앞에서 본 학교 책상: (x,y)=상판 왼쪽 위"""
    out = ''
    if legs:
        out += rect(x + 8, y + 10, 5, h + 30, leg) + rect(x + w - 13, y + 10, 5, h + 30, leg)
    out += poly([(x + 6, y - 9), (x + w - 6, y - 9), (x + w, y), (x, y)], shade(top, .18))
    out += rect(x, y, w, 9, top) + rect(x + 5, y + 9, w - 10, h * .55, front)
    return out


def table_cloth(x, y, w, h, cloth, top=None, hem=None, scallop=False):
    """천 덮은 탁자: (x,y)=윗면 왼쪽 위, h=바닥까지"""
    top = top or shade(cloth, .12)
    out = poly([(x + 10, y - 14), (x + w - 10, y - 14), (x + w, y), (x, y)], top)
    out += path('M%s %s L%s %s L%s %s Q%s %s %s %s Z' % (f(x), f(y), f(x + w), f(y), f(x + w + 6), f(y + h), f(x + w / 2), f(y + h + 8), f(x - 6), f(y + h)), fill=cloth)
    for i in range(1, 6):
        xx = x + w * i / 6
        out += line(xx, y + 4, xx + (xx - x - w / 2) * .03, y + h - 4, shade(cloth, -.12), 1.4, 'opacity=".6"')
    if hem:
        out += path('M%s %s Q%s %s %s %s' % (f(x - 6), f(y + h), f(x + w / 2), f(y + h + 8), f(x + w + 6), f(y + h)), stroke=hem, sw=4)
    if scallop:
        n = int(w / 18)
        for i in range(n + 1):
            out += circ(x - 4 + i * (w + 8) / n, y + h + 2, 6, hem or '#FFFFFF')
    return out


def round_table(cx, cy, rx, ry, cloth, h=110, top=None, pattern=''):
    top = top or shade(cloth, .1)
    out = path('M%s %s L%s %s Q%s %s %s %s L%s %s Z' % (f(cx - rx), f(cy), f(cx - rx - 8), f(cy + h), f(cx), f(cy + h + ry * .9), f(cx + rx + 8), f(cy + h), f(cx + rx), f(cy)), fill=cloth)
    out += ell(cx, cy, rx, ry, top) + pattern
    return out


def school_chair_back(x, y, s=1, wood='#C99B63', metal='#5E6470'):
    """뒤에서 본 의자 등받이 (x,y)=등받이 위 가운데"""
    return g(rect(-17, 0, 4, 44, metal) + rect(13, 0, 4, 44, metal) + rect(-22, 0, 44, 16, wood, 3) + rect(-22, 13, 44, 3, shade(wood, -.2)), 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


# ---------------------------------------------------------------- 사람
POSES = {
    'down': ((-32, -86), (32, -86)),
    'up': ((-44, -228), (44, -228)),
    'cheer': ((-34, -118), (44, -226)),
    'cheerl': ((-44, -226), (34, -118)),
    'point': ((-32, -86), (80, -160)),
    'pointl': ((-80, -160), (32, -86)),
    'hold': ((-14, -114), (14, -114)),
    'mic': ((-30, -90), (8, -160)),
    'throw': ((-26, -120), (54, -198)),
    'wave': ((-32, -86), (48, -208)),
    'write': ((-18, -104), (12, -100)),
    'chin': ((-14, -112), (8, -150)),
    'clap': ((-6, -134), (6, -134)),
    'table': ((-24, -98), (24, -98)),
    'reach': ((-22, -132), (22, -132)),
    'hips': ((-36, -100), (36, -100)),
    'face': ((-13, -158), (13, -158)),
    'v': ((-32, -86), (40, -198)),
    'bag': ((-10, -120), (10, -120)),
    'cards': ((-10, -122), (10, -122)),
    'tray': ((-30, -86), (40, -128)),
}


def _arm(sx, sy, hx, hy, side, col, skin, bend=9, w=13, cuff=None):
    mx, my = (sx + hx) / 2, (sy + hy) / 2
    ex, ey = mx + side * bend, my + bend * .5
    out = path('M%s %s Q%s %s %s %s' % (f(sx), f(sy), f(ex), f(ey), f(hx), f(hy)), stroke=col, sw=w)
    if cuff:
        dx, dy = hx - ex, hy - ey
        L = math.hypot(dx, dy) or 1
        out += circ(hx - dx / L * 5, hy - dy / L * 5, w / 2 + .3, cuff)
    out += circ(hx, hy, 6.3, skin)
    return out


def head_front(cx, cy, r, skin, hair, hs, face='smile', eyes='open', blush=True, glasses=False):
    out = ''
    if hs == 'long':
        out += path('M%s %s Q%s %s %s %s L%s %s Q%s %s %s %s Z' % (f(cx - r - 3), f(cy - r * .2), f(cx - r - 6), f(cy + r * 1.6), f(cx - r - 7), f(cy + r * 2.2), f(cx + r + 7), f(cy + r * 2.2), f(cx + r + 6), f(cy + r * 1.6), f(cx + r + 3), f(cy - r * .2)), fill=hair)
    if hs == 'bob':
        out += rect(cx - r - 4, cy - r * .4, 2 * r + 8, r * 1.35, hair, r * .5)
    if hs == 'pony':
        out += ell(cx + r * .95, cy + r * .5, r * .32, r * .7, hair, 'transform="rotate(-18 %s %s)"' % (f(cx + r * .95), f(cy + r * .5)))
    out += ell(cx - r * .98, cy + r * .12, r * .18, r * .25, shade(skin, -.06)) + ell(cx + r * .98, cy + r * .12, r * .18, r * .25, shade(skin, -.06))
    out += circ(cx, cy, r, skin)
    # 머리카락 윗부분
    if hs == 'buzz':
        out += path('M%s %s A%s %s 0 0 1 %s %s Q%s %s %s %s Z' % (f(cx - r * .98), f(cy - r * .1), f(r), f(r), f(cx + r * .98), f(cy - r * .1), f(cx), f(cy - r * .55), f(cx - r * .98), f(cy - r * .1)), fill=hair)
    elif hs == 'side':
        out += path('M%s %s C%s %s %s %s %s %s L%s %s Q%s %s %s %s Q%s %s %s %s Z' % (
            f(cx - r - 1), f(cy + r * .3), f(cx - r - 3), f(cy - r * 1.3), f(cx + r + 3), f(cy - r * 1.3), f(cx + r + 1), f(cy + r * .3),
            f(cx + r * .82), f(cy - r * .05), f(cx + r * .2), f(cy - r * .2), f(cx - r * .35), f(cy - r * .62), f(cx - r * .7), f(cy - r * .1), f(cx - r - 1), f(cy + r * .3)), fill=hair)
    else:
        side_len = {'bob': .75, 'long': .9, 'pony': .35, 'bun': .35, 'short': .25}.get(hs, .25)
        out += path('M%s %s C%s %s %s %s %s %s L%s %s Q%s %s %s %s Q%s %s %s %s Z' % (
            f(cx - r - 1.5), f(cy + r * side_len), f(cx - r - 3), f(cy - r * 1.32), f(cx + r + 3), f(cy - r * 1.32), f(cx + r + 1.5), f(cy + r * side_len),
            f(cx + r * .8), f(cy - r * .12), f(cx + r * .1), f(cy - r * .5), f(cx), f(cy - r * .3), f(cx - r * .1), f(cy - r * .5), f(cx - r * .8), f(cy - r * .12)), fill=hair)
        if hs == 'bun':
            out += circ(cx, cy - r * 1.08, r * .38, hair)
    # 얼굴
    ex, ey, er = r * .37, cy + r * .1, r * .1
    if eyes == 'closed':
        out += path('M%s %s Q%s %s %s %s' % (f(cx - ex - er * 1.6), f(ey), f(cx - ex), f(ey + er * 1.4), f(cx - ex + er * 1.6), f(ey)), stroke='#2A2024', sw=r * .08)
        out += path('M%s %s Q%s %s %s %s' % (f(cx + ex - er * 1.6), f(ey), f(cx + ex), f(ey + er * 1.4), f(cx + ex + er * 1.6), f(ey)), stroke='#2A2024', sw=r * .08)
    elif eyes == 'happy':
        out += path('M%s %s Q%s %s %s %s' % (f(cx - ex - er * 1.6), f(ey + er * .6), f(cx - ex), f(ey - er * 1.4), f(cx - ex + er * 1.6), f(ey + er * .6)), stroke='#2A2024', sw=r * .08)
        out += path('M%s %s Q%s %s %s %s' % (f(cx + ex - er * 1.6), f(ey + er * .6), f(cx + ex), f(ey - er * 1.4), f(cx + ex + er * 1.6), f(ey + er * .6)), stroke='#2A2024', sw=r * .08)
    else:
        out += circ(cx - ex, ey, er * 1.15, '#2A2024') + circ(cx + ex, ey, er * 1.15, '#2A2024')
        out += circ(cx - ex + er * .4, ey - er * .4, er * .35, '#FFFFFF') + circ(cx + ex + er * .4, ey - er * .4, er * .35, '#FFFFFF')
    if glasses:
        out += circ(cx - ex, ey, r * .26, 'none', 'stroke="#2A2024" stroke-width="%s"' % f(r * .06)) + circ(cx + ex, ey, r * .26, 'none', 'stroke="#2A2024" stroke-width="%s"' % f(r * .06))
        out += line(cx - ex + r * .26, ey, cx + ex - r * .26, ey, '#2A2024', r * .06)
    my = cy + r * .5
    if face == 'grin':
        out += path('M%s %s Q%s %s %s %s Z' % (f(cx - r * .3), f(my - r * .04), f(cx), f(my + r * .42), f(cx + r * .3), f(my - r * .04)), fill='#7A2E3A') + path('M%s %s L%s %s' % (f(cx - r * .22), f(my + r * .02), f(cx + r * .22), f(my + r * .02)), stroke='#FFFFFF', sw=r * .08)
    elif face == 'o':
        out += ell(cx, my + r * .06, r * .1, r * .13, '#7A2E3A')
    elif face == 'sing':
        out += ell(cx, my + r * .05, r * .15, r * .2, '#7A2E3A')
    elif face == 'flat':
        out += line(cx - r * .16, my + r * .04, cx + r * .16, my + r * .04, '#7A3E44', r * .07)
    else:
        out += path('M%s %s Q%s %s %s %s' % (f(cx - r * .22), f(my - r * .02), f(cx), f(my + r * .2), f(cx + r * .22), f(my - r * .02)), stroke='#7A3E44', sw=r * .08)
    if blush:
        out += ell(cx - r * .6, cy + r * .42, r * .17, r * .1, '#FF8FA3', 'opacity=".45"') + ell(cx + r * .6, cy + r * .42, r * .17, r * .1, '#FF8FA3', 'opacity=".45"')
    return out


def head_back(cx, cy, r, skin, hair, hs, rim=None):
    out = ''
    out += ell(cx - r * .98, cy + r * .15, r * .17, r * .24, skin) + ell(cx + r * .98, cy + r * .15, r * .17, r * .24, skin)
    if hs == 'long':
        out += path('M%s %s Q%s %s %s %s L%s %s Q%s %s %s %s Z' % (f(cx - r - 2), f(cy), f(cx - r - 5), f(cy + r * 1.7), f(cx - r - 4), f(cy + r * 2.3), f(cx + r + 4), f(cy + r * 2.3), f(cx + r + 5), f(cy + r * 1.7), f(cx + r + 2), f(cy)), fill=hair)
    if hs == 'bob':
        out += rect(cx - r - 3, cy - r * .3, 2 * r + 6, r * 1.3, hair, r * .45)
    out += circ(cx, cy, r, hair)
    if hs == 'pony':
        out += ell(cx, cy + r * 1.05, r * .3, r * .62, hair) + circ(cx, cy + r * .5, r * .2, '#E45B7A')
    if hs == 'bun':
        out += circ(cx, cy - r * .55, r * .42, hair)
    if rim:
        out += path('M%s %s A%s %s 0 0 1 %s %s' % (f(cx - r * .8), f(cy - r * .55), f(r), f(r), f(cx + r * .8), f(cy - r * .55)), stroke=rim, sw=r * .14, extra='opacity=".75"')
    return out


def head_side(cx, cy, r, skin, hair, hs, face='smile', eyes='open', blush=True):
    """오른쪽을 보는 옆얼굴"""
    out = ''
    if hs == 'long':
        out += path('M%s %s Q%s %s %s %s L%s %s Q%s %s %s %s Z' % (f(cx - r * .9), f(cy - r * .3), f(cx - r * 1.25), f(cy + r * 1.5), f(cx - r * 1.1), f(cy + r * 2.1), f(cx + r * .1), f(cy + r * 2.1), f(cx + r * .2), f(cy + r * 1.2), f(cx + r * .2), f(cy)), fill=hair)
    if hs == 'pony':
        out += ell(cx - r * 1.15, cy + r * .35, r * .3, r * .72, hair, 'transform="rotate(20 %s %s)"' % (f(cx - r * 1.15), f(cy + r * .35)))
    out += circ(cx, cy, r, skin)
    out += path('M%s %s Q%s %s %s %s' % (f(cx + r * .92), f(cy + r * .05), f(cx + r * 1.14), f(cy + r * .28), f(cx + r * .9), f(cy + r * .36)), fill=skin)
    sl = {'bob': .85, 'long': .9}.get(hs, .4)
    if hs == 'buzz':
        out += path('M%s %s A%s %s 0 0 1 %s %s Q%s %s %s %s Z' % (f(cx - r * .98), f(cy + r * .2), f(r), f(r), f(cx + r * .7), f(cy - r * .7), f(cx), f(cy - r * .5), f(cx - r * .98), f(cy + r * .2)), fill=hair)
    else:
        out += path('M%s %s C%s %s %s %s %s %s Q%s %s %s %s L%s %s Q%s %s %s %s Z' % (
            f(cx - r * 1.04), f(cy + r * sl), f(cx - r * 1.25), f(cy - r * 1.1), f(cx + r * .6), f(cy - r * 1.55), f(cx + r * 1.02), f(cy - r * .2),
            f(cx + r * .6), f(cy - r * .4), f(cx + r * .2), f(cy - r * .35), f(cx - r * .2), f(cy + r * .1), f(cx - r * .5), f(cy + r * sl * .8), f(cx - r * 1.04), f(cy + r * sl)), fill=hair)
        if hs == 'bun':
            out += circ(cx - r * .5, cy - r * .95, r * .36, hair)
    out += ell(cx - r * .18, cy + r * .12, r * .16, r * .22, shade(skin, -.08))
    if eyes == 'closed':
        out += path('M%s %s Q%s %s %s %s' % (f(cx + r * .38), f(cy + r * .02), f(cx + r * .52), f(cy + r * .14), f(cx + r * .66), f(cy + r * .02)), stroke='#2A2024', sw=r * .08)
    else:
        out += circ(cx + r * .55, cy + r * .03, r * .11, '#2A2024')
    if face == 'grin' or face == 'sing' or face == 'o':
        out += ell(cx + r * .7, cy + r * .55, r * .1, r * .1, '#7A2E3A')
    else:
        out += path('M%s %s Q%s %s %s %s' % (f(cx + r * .55), f(cy + r * .5), f(cx + r * .7), f(cy + r * .6), f(cx + r * .82), f(cy + r * .5)), stroke='#7A3E44', sw=r * .07)
    if blush:
        out += ell(cx + r * .42, cy + r * .42, r * .16, r * .1, '#FF8FA3', 'opacity=".45"')
    return out


def _outfit_front(outfit, top, skin):
    o = ''
    if outfit == 'blazer':
        o += poly([(-10, -146), (0, -116), (10, -146)], '#F4F4F2') + poly([(-3, -141), (3, -141), (4, -122), (0, -116), (-4, -122)], '#8E2E3C')
        o += path('M-10 -146 L0 -112 L10 -146', stroke=shade(top, -.25), sw=1.6) + circ(0, -100, 1.8, '#D9C27A') + circ(0, -90, 1.8, '#D9C27A')
    elif outfit == 'hoodie':
        o += path('M-17 -147 Q0 -134 17 -147', stroke=shade(top, -.22), sw=5) + line(-5, -138, -6, -122, '#F2F2F2', 1.6) + line(5, -138, 6, -122, '#F2F2F2', 1.6)
        o += path('M-15 -98 L15 -98 L12 -84 L-12 -84 Z', fill=shade(top, -.12))
    elif outfit == 'cardigan':
        o += poly([(-8, -146), (0, -132), (8, -146)], '#F4F4F2') + line(0, -132, 0, -80, shade(top, -.3), 1.4) + ''.join(circ(-2.6, yy, 1.8, '#EDE7D8') for yy in (-122, -108, -94))
    elif outfit == 'tee':
        o += path('M-9 -146 Q0 -138 9 -146', stroke=shade(top, -.25), sw=2)
    elif outfit == 'labcoat':
        o += poly([(-9, -146), (0, -118), (9, -146)], '#7B8DB0') + path('M-9 -146 L-3 -100 M9 -146 L3 -100', stroke='#C9D0DA', sw=1.6) + rect(10, -112, 10, 9, '#E3E8EE', 1.5) + line(12, -112, 12, -104, '#3D6FD9', 1.4)
    elif outfit == 'apron':
        o += path('M-14 -146 L-14 -126 M14 -146 L14 -126', stroke='#FFFFFF', sw=3) + rect(-17, -128, 34, 48, '#FFFFFF', 4) + line(-17, -104, 17, -104, '#F2C4D0', 3)
    elif outfit == 'maid':
        o += path('M-14 -146 L-14 -126 M14 -146 L14 -126', stroke='#FFFFFF', sw=3) + rect(-17, -128, 34, 44, '#FFFFFF', 4) + ''.join(circ(-15 + i * 6, -83, 3.4, '#FFFFFF') for i in range(6))
        o += poly([(-7, -148), (0, -142), (7, -148), (7, -138), (0, -142), (-7, -138)], '#E8577A')
    elif outfit == 'vest':
        o += poly([(-26, -146), (-6, -146), (0, -112), (0, -80), (-22, -80), (-26, -100)], '#1C1D24') + poly([(26, -146), (6, -146), (0, -112), (0, -80), (22, -80), (26, -100)], '#1C1D24')
        o += poly([(-8, -147), (0, -143), (8, -147), (8, -139), (0, -143), (-8, -139)], '#B3203A')
    elif outfit == 'pinny':
        o += rect(-21, -140, 42, 58, 'rgba(255,255,255,.0)') + path('M-21 -144 L-12 -144 Q0 -134 12 -144 L21 -144 L21 -82 L-21 -82 Z', fill=shade(top, .0), extra='opacity=".0"')
    elif outfit == 'jacket':
        o += line(0, -146, 0, -80, shade(top, -.3), 1.6) + ''.join(line(-24, yy, 24, yy, shade(top, -.12), 1.2) for yy in (-130, -114, -98))
    return o


def person(x, y, s=1.0, view='front', pose='down', skin=None, hair=None, hs='short', outfit='hoodie', top='#2B3A67', bottom='pants', bcol='#2E3242',
           face='smile', eyes='open', blush=True, legs=True, flip=False, rim=None, bib=None, glasses=False, sleeve=None, hold='', behind='', cuff=None):
    skin = skin or SKINS[0]
    hair = hair or HAIRS[0]
    sleeve = sleeve or (top if outfit not in ('vest',) else '#F2F2F0')
    body = ''
    if outfit == 'labcoat':
        tcol = '#F4F6F8'
        sleeve = '#EEF1F4'
    elif outfit == 'vest':
        tcol = '#F2F2F0'
    else:
        tcol = top
    hands = POSES[pose] if isinstance(pose, str) else pose
    # 다리
    if legs:
        body += ell(0, -2, 30, 6, '#000000', 'opacity=".13"')
        if bottom == 'skirt':
            body += rect(-16, -50, 12, 44, '#2B2B33', 4) + rect(4, -50, 12, 44, '#2B2B33', 4)
            body += path('M-24 -84 L-31 -44 L31 -44 L24 -84 Z', fill=bcol) + line(-12, -80, -15, -46, shade(bcol, -.25), 1.2) + line(12, -80, 15, -46, shade(bcol, -.25), 1.2)
        else:
            body += rect(-21, -84, 18, 80, bcol, 6) + rect(3, -84, 18, 80, bcol, 6)
        body += ell(-12, -5, 13, 6.5, '#1E1E24') + ell(12, -5, 13, 6.5, '#1E1E24')
    torso = 'M-26 -146 Q-31 -144 -31 -136 L-27 -84 Q-27 -78 -22 -78 L22 -78 Q27 -78 27 -84 L31 -136 Q31 -144 26 -146 Z'
    if view == 'side':
        torso = 'M-16 -146 Q-21 -144 -21 -136 L-19 -84 Q-19 -78 -14 -78 L14 -78 Q19 -78 19 -84 L21 -136 Q21 -144 16 -146 Z'
    body += behind
    if view == 'front':
        lh, rh = hands
        if outfit == 'cloak':
            body += path('M-30 -150 Q-40 -110 -38 -76 L38 -76 Q40 -110 30 -150 Z', fill=top)
        else:
            body += path(torso, fill=tcol) + _outfit_front(outfit, top, skin)
        if bib:
            body += path('M-22 -142 L-11 -142 Q0 -132 11 -142 L22 -142 L23 -84 L-23 -84 Z', fill=bib) + line(-23, -96, 23, -96, '#FFFFFF', 2.4, 'opacity=".7"')
        body += rect(-6, -156, 12, 12, shade(skin, -.06))
        if outfit == 'cloak':
            body += path('M-27 -168 Q-30 -205 0 -206 Q30 -205 27 -168 L27 -150 L-27 -150 Z', fill=shade(top, -.25))
        body += head_front(0, -174, 23, skin, hair, hs, face, eyes, blush, glasses)
        if outfit == 'cloak':
            body += path('M-25 -160 Q-27 -200 0 -201 Q27 -200 25 -160 Q22 -190 0 -191 Q-22 -190 -25 -160 Z', fill=top)
        body += _arm(-25, -140, lh[0], lh[1], -1, sleeve, skin, cuff=cuff) + _arm(25, -140, rh[0], rh[1], 1, sleeve, skin, cuff=cuff)
    elif view == 'back':
        lh, rh = hands
        body += path(torso, fill=tcol)
        if outfit == 'hoodie':
            body += path('M-18 -148 Q-20 -126 0 -122 Q20 -126 18 -148 Z', fill=shade(top, -.15))
        if bib:
            body += path('M-22 -142 L22 -142 L23 -84 L-23 -84 Z', fill=bib)
        body += rect(-6, -156, 12, 12, shade(skin, -.1))
        body += _arm(-25, -140, lh[0], lh[1], -1, sleeve, skin, cuff=cuff) + _arm(25, -140, rh[0], rh[1], 1, sleeve, skin, cuff=cuff)
        body += head_back(0, -174, 23, skin, hair, hs, rim)
    else:  # side, 오른쪽을 봄
        hx, hy = hands[1]
        body += path(torso, fill=tcol)
        if outfit == 'labcoat':
            body += line(10, -146, 14, -80, '#C9D0DA', 1.6)
        if outfit == 'apron' or outfit == 'maid':
            body += rect(4, -126, 18, 46, '#FFFFFF', 4)
        if outfit == 'vest':
            body += poly([(-16, -146), (8, -146), (18, -100), (18, -80), (-16, -80)], '#1C1D24')
        if bib:
            body += rect(-17, -140, 36, 56, bib, 6)
        body += rect(-5, -156, 12, 12, shade(skin, -.06))
        body += head_side(2, -174, 23, skin, hair, hs, face, eyes, blush)
        body += _arm(4, -140, hx, hy, 1, sleeve, skin, cuff=cuff)
    body += hold
    tf = 'translate(%s %s) scale(%s%s)' % (f(x), f(y), ('-' if flip else ''), f(s)) + ((' scale(1 1)') if False else '')
    if flip:
        tf = 'translate(%s %s) scale(%s %s)' % (f(x), f(y), f(-s), f(s))
    return g(body, tf)


def kneel_side(x, y, s=1.0, skin=None, hair=None, hs='short', top='#2B3A67', bcol='#2E3242', face='grin', eyes='open', hand=(46, -110), flip=False, lean=8):
    """무릎 꿇고 앉아 오른쪽을 보는 사람 (y=무릎이 닿는 바닥)"""
    skin = skin or SKINS[0]
    hair = hair or HAIRS[0]
    b = ''
    b += path('M-34 -4 L8 -4 Q14 -4 14 -12 L14 -30 Q14 -40 4 -40 L-26 -40 Q-36 -40 -36 -30 Z', fill=bcol)
    b += ell(-38, -6, 9, 6, '#1E1E24')
    body = path('M-18 -110 Q-23 -108 -23 -100 L-21 -44 Q-21 -38 -16 -38 L12 -38 Q17 -38 17 -44 L19 -100 Q19 -108 14 -110 Z', fill=top)
    body += rect(-5, -120, 12, 12, shade(skin, -.06))
    body += head_side(2, -136, 21, skin, hair, hs, face, eyes)
    body += _arm(4, -104, hand[0], hand[1], 1, top, skin)
    b += g(body, 'rotate(%s 0 -40)' % f(lean))
    tf = 'translate(%s %s) scale(%s %s)' % (f(x), f(y), f(-s if flip else s), f(s))
    return g(b, tf)


def audience_back(x, y, s, skin, hair, hs, top, rim=None, chair=True, extra='', chair_col='#8C6A44', leg_col='#4A4E5A'):
    """뒤에서 본 앉은 사람 (y=의자 등받이 위)"""
    b = path('M-27 -40 Q-32 -38 -32 -30 L-29 30 L29 30 L32 -30 Q32 -38 27 -40 Z', fill=top)
    b += rect(-6, -50, 12, 12, shade(skin, -.1))
    b += head_back(0, -68, 23, skin, hair, hs, rim)
    b += extra
    if chair:
        b += rect(-17, 6, 4, 30, leg_col) + rect(13, 6, 4, 30, leg_col) + rect(-24, 4, 48, 16, chair_col, 3)
    return g(b, 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def crowd_heads(sc, y, x0, x1, n, s, rnd, rim=None, tops=None, cheer=0.0):
    out = ''
    for i in range(n):
        x = x0 + (x1 - x0) * (i + .5) / n + rnd.uniform(-6, 6) * s
        hs = rnd.choice(['short', 'short', 'bob', 'long', 'pony', 'side', 'buzz'])
        top = rnd.choice(tops or TOPS)
        out += audience_back(x, y + rnd.uniform(-4, 4) * s, s, rnd.choice(SKINS), rnd.choice(HAIRS), hs, top, rim, chair=False)
    sc.add(out)
