# 장면에 자주 쓰는 소품
import math
from scenelib import *


def pick(rnd, **kw):
    kw.setdefault('skin', rnd.choice(SKINS))
    kw.setdefault('hair', rnd.choice(HAIRS))
    kw.setdefault('hs', rnd.choice(['short', 'short', 'side', 'bob', 'long', 'pony', 'buzz']))
    kw.setdefault('top', rnd.choice(TOPS))
    kw.setdefault('outfit', rnd.choice(['hoodie', 'blazer', 'cardigan', 'tee']))
    if 'bottom' not in kw:
        kw['bottom'] = 'skirt' if kw['hs'] in ('long', 'bob', 'pony') and rnd.random() < .5 else 'pants'
    return kw


def P(rnd, x, y, s, view='front', pose='down', **kw):
    return person(x, y, s, view, pose, **pick(rnd, **kw))


def classroom(sc, wall='#F2EEE3', floor='#D8D2C4', vp=(400, 170), by1=300, by0=16, win=True, glass='#A9CBE6', side=None, tiles=True):
    box_room(sc, back=wall, side=side or shade(wall, -.08), floor=floor, ceil=shade(wall, .35), by0=by0, by1=by1, vp=vp, tile=shade(floor, -.09), tiles=tiles)
    if win:
        sidewin(sc, True, glass, vp=vp, by0=by0, by1=by1)


def sidewin(sc, left, glass, vp=(400, 170), by0=16, by1=300, bx=90, frame='#E6E0CC', n=2, y0=.18, y1=.62):
    vx, vy = vp
    ex = bx if left else 800 - bx
    out = ''
    for i in range(n):
        a, b = (i + .14) / n, (i + .86) / n
        xa, xb = (bx * a, bx * b) if left else (800 - bx * b, 800 - bx * a)

        def yy(x, t):
            yb = by0 + (by1 - by0) * t
            return vy + (yb - vy) * (x - vx) / (ex - vx)
        out += poly([(xa, yy(xa, y0)), (xb, yy(xb, y0)), (xb, yy(xb, y1)), (xa, yy(xa, y1))], frame)
        out += poly([(xa + 3, yy(xa + 3, y0) + 4), (xb - 3, yy(xb - 3, y0) + 4), (xb - 3, yy(xb - 3, y1) - 4), (xa + 3, yy(xa + 3, y1) - 4)], glass)
    sc.add(out)


def card(x, y, w, h, fill='#FFFFFF', rot=0, sym='', back=None, stroke='#D9D4C8'):
    inner = rect(-w / 2, -h / 2, w, h, back or fill, w * .12, 'stroke="%s" stroke-width="1.2"' % stroke)
    if back:
        inner += rect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 'none', w * .08, 'stroke="#FFFFFF" stroke-width="1" opacity=".6"')
    inner += sym
    return g(inner, 'translate(%s %s) rotate(%s)' % (f(x), f(y), f(rot)))


def chip_stack(x, y, n, col, w=22):
    out = ''
    for i in range(n):
        yy = y - i * 4.2
        out += ell(x, yy + 2, w / 2, w * .22, shade(col, -.35)) + ell(x, yy, w / 2, w * .22, col)
    out += ell(x, y - (n - 1) * 4.2, w / 2 - 4, w * .22 - 2.4, 'none', 'stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"')
    return out


def flask(x, y, s, liquid, glow=False):
    b = path('M-8 -60 L-8 -34 L-30 0 Q-32 6 -26 6 L26 6 Q32 6 30 0 L8 -34 L8 -60 Z', fill='#E9F3F8', extra='opacity=".88"')
    b += path('M-17 -18 L17 -18 L30 0 Q32 6 26 6 L-26 6 Q-32 6 -30 0 Z', fill=liquid)
    b += rect(-10, -64, 20, 6, '#C9D6DF', 2) + path('M-4 -52 L-4 -36', stroke='#FFFFFF', sw=2, extra='opacity=".7"')
    if glow:
        b = circ(0, -8, 40, liquid, 'opacity=".25"') + b
    return g(b, 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def cup(x, y, s, col='#FFFFFF', liquid='#B97A4A', saucer=True):
    b = ''
    if saucer:
        b += ell(0, 2, 22, 5, shade(col, -.1))
    b += path('M-15 -22 L15 -22 L12 0 Q0 4 -12 0 Z', fill=col) + ell(0, -22, 15, 4, liquid) + path('M15 -17 Q25 -15 22 -8 Q20 -4 13 -6', stroke=col, sw=3)
    return g(b, 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def paper(x, y, w, h, rot=0, lines=4, fill='#FFFFFF', ink='#9AA3B8'):
    b = rect(-w / 2, -h / 2, w, h, fill, 2, 'stroke="#D6D2C6" stroke-width="1"')
    for i in range(lines):
        yy = -h / 2 + h * (i + 1) / (lines + 1)
        b += line(-w / 2 + 5, yy, w / 2 - 5 - (i % 2) * w * .2, yy, ink, 1.6)
    return g(b, 'translate(%s %s) rotate(%s)' % (f(x), f(y), f(rot)))


def cone(sc, pts, color, op=.35):
    """손전등·영사기 빛"""
    sc.add(poly(pts, sc.lin([(0, color, op), (1, color, 0)], pts[0][0] / 800, pts[0][1] / 600, (pts[1][0] + pts[2][0]) / 1600, (pts[1][1] + pts[2][1]) / 1200)))


def motion(x, y, r, a0, a1, col='#FFFFFF', n=2, sw=2.4, op=.8):
    out = ''
    for i in range(n):
        rr = r + i * 7
        x0, y0 = x + rr * math.cos(math.radians(a0)), y + rr * math.sin(math.radians(a0))
        x1, y1 = x + rr * math.cos(math.radians(a1)), y + rr * math.sin(math.radians(a1))
        out += path('M%s %s A%s %s 0 0 %d %s %s' % (f(x0), f(y0), f(rr), f(rr), 1 if a1 > a0 else 0, f(x1), f(y1)), stroke=col, sw=sw, extra='opacity="%s"' % op)
    return out


def bear(x, y, s, col='#C8946A'):
    b = circ(-13, -30, 7, col) + circ(13, -30, 7, col) + circ(0, -18, 16, col) + ell(0, 8, 15, 14, col)
    b += ell(0, -12, 7, 5, shade(col, .35)) + circ(-5, -21, 1.8, '#2A2024') + circ(5, -21, 1.8, '#2A2024') + circ(0, -14, 1.8, '#2A2024')
    return g(b, 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def bunny(x, y, s, col='#F4F1F6'):
    b = ell(-6, -40, 4.5, 13, col) + ell(6, -40, 4.5, 13, col) + ell(-6, -40, 2, 9, '#F7B7C8') + ell(6, -40, 2, 9, '#F7B7C8')
    b += circ(0, -18, 14, col) + ell(0, 7, 13, 13, col) + circ(-5, -20, 1.7, '#2A2024') + circ(5, -20, 1.7, '#2A2024') + circ(0, -14, 1.6, '#F28BA8')
    return g(b, 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def heart(x, y, s, col='#FF5D8F', extra=''):
    return path('M%s %s C%s %s %s %s %s %s C%s %s %s %s %s %s Z' % (
        f(x), f(y + 9 * s), f(x - 14 * s), f(y - 1 * s), f(x - 7 * s), f(y - 12 * s), f(x), f(y - 5 * s),
        f(x + 7 * s), f(y - 12 * s), f(x + 14 * s), f(y - 1 * s), f(x), f(y + 9 * s)), fill=col, extra=extra)


def star(x, y, r, col, extra=''):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * .45
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    return poly(pts, col, extra)


def sparkle(x, y, r, col='#FFFFFF', extra=''):
    return path('M%s %s Q%s %s %s %s Q%s %s %s %s Q%s %s %s %s Q%s %s %s %s Z' % (
        f(x), f(y - r), f(x + r * .18), f(y - r * .18), f(x + r), f(y), f(x + r * .18), f(y + r * .18), f(x), f(y + r),
        f(x - r * .18), f(y + r * .18), f(x - r), f(y), f(x - r * .18), f(y - r * .18), f(x), f(y - r)), fill=col, extra=extra)


def note(x, y, s, col):
    return g(ell(0, 0, 7, 5, col, 'transform="rotate(-20)"') + rect(5, -26, 2.6, 26, col) + path('M6 -26 Q16 -20 14 -10', stroke=col, sw=2.6), 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def wood_floor(sc, y0, col='#B98C5E', vp=(400, 170)):
    sc.add(rect(0, y0, 800, 600 - y0, col))
    out = ''
    for i in range(-14, 15):
        xb = 400 + i * 46
        out += line(xb, y0, vp[0] + (xb - vp[0]) * (600 - vp[1]) / (y0 - vp[1]), 600, shade(col, -.14), 1.4)
    sc.add(g(out, extra='opacity=".7"'))


# ---------------------------------------------------------------- 원근 도우미
VPY = 150   # 지평선
CAM = 230   # 카메라 높이 (사람 키 200 기준)


def ps(yf, vpy=VPY, cam=CAM):
    """바닥 y에 선 사람의 크기"""
    return max(.2, (yf - vpy) / cam)


def at_h(yf, h, vpy=VPY, cam=CAM):
    """바닥 y 지점에서 높이 h(사람 단위)인 곳의 화면 y"""
    s = ps(yf, vpy, cam)
    return yf - h * s


def table_top(cx, yf_front, w_units, d_units, h_units, col, front=None, vpy=VPY, cam=CAM, edge=None):
    """앞모서리 바닥 y가 yf_front인 탁자 (원근, 위에서 내려다봄). 반환: (svg, 윗면 앞 y, 윗면 뒤 y, 앞 크기, 뒤 크기)"""
    s1 = ps(yf_front, vpy, cam)
    # 뒤쪽 모서리 바닥점: 깊이 d만큼 멀어짐 → 크기 비율
    s0 = s1 / (1 + d_units * s1 / 520)
    yb = vpy + cam * s0
    yt1 = yf_front - h_units * s1
    yt0 = yb - h_units * s0
    w1, w0 = w_units * s1 / 2, w_units * s0 / 2
    front = front or shade(col, -.22)
    out = poly([(cx - w0, yt0), (cx + w0, yt0), (cx + w1, yt1), (cx - w1, yt1)], col)
    out += poly([(cx - w1, yt1), (cx + w1, yt1), (cx + w1, yt1 + 7 * s1), (cx - w1, yt1 + 7 * s1)], front)
    if edge:
        out += line(cx - w1, yt1, cx + w1, yt1, edge, 2 * s1)
    return out, yt1, yt0, s1, s0


def lerp(a, b, t):
    return a + (b - a) * t


def seat_y(yt, s):
    """탁자 윗면 y 뒤에 앉은 사람의 원점 y (머리가 탁자 위로 나옴)"""
    return yt + 112 * s


def spot(sc, cx, cy, rx, ry, col, op=.5):
    sc.add(ell(cx, cy, rx, ry, sc.rad([(0, col, op), (1, col, 0)])))


def vignette(sc, op=.45, col='#000000'):
    sc.add(rect(0, 0, 800, 600, sc.rad([(0, col, 0), (.62, col, 0), (1, col, op)], .5, .45, .75)))


def tint(sc, col, op):
    sc.add(rect(0, 0, 800, 600, col, extra='opacity="%s"' % op))


KFONT = "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',Arial,sans-serif"


def ktext(x, y, s, size, fill, weight=800, anchor='middle', extra=''):
    return text(x, y, s, size, fill, weight, anchor, KFONT, extra)


def digi(x, y, s, size, fill, anchor='middle', extra=''):
    return text(x, y, s, size, fill, 700, anchor, "'Courier New',monospace", extra)


def beam(sc, x0, y0, x1, y1, w1, col='#FFF4C2', op=.55, w0=3):
    """손전등 빛: (x0,y0)에서 (x1,y1) 쪽으로 퍼짐"""
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    pts = [(x0 + nx * w0, y0 + ny * w0), (x1 + nx * w1, y1 + ny * w1), (x1 - nx * w1, y1 - ny * w1), (x0 - nx * w0, y0 - ny * w0)]
    sc.add(poly(pts, sc.lin([(0, col, op), (1, col, op * .25)], 0 if dx > 0 else 1, 0 if dy > 0 else 1, 1 if dx > 0 else 0, 1 if dy > 0 else 0)))
    sc.add(ell(x1, y1, w1 * 1.05, w1 * .8, sc.rad([(0, col, op * 1.2), (1, col, 0)])))


def torch(x, y, ang, s=1):
    """손전등 몸통 (손 위치, 각도)"""
    return g(rect(-4, -18, 8, 22, '#2D3140', 2) + rect(-6, -24, 12, 8, '#4A5066', 2) + rect(-5, -25, 10, 2, '#FFF6C9'), 'translate(%s %s) rotate(%s) scale(%s)' % (f(x), f(y), f(ang), f(s)))


def sidequad(left, xa, xb, t0, t1, vp=(400, 150), bx=90, by0=16, by1=300):
    """옆벽 위의 사각형 (t: 벽 높이 비율 0=천장 1=바닥)"""
    vx, vy = vp
    ex = bx if left else 800 - bx

    def yy(x, t):
        yb = by0 + (by1 - by0) * t
        return vy + (yb - vy) * (x - vx) / (ex - vx)
    return [(xa, yy(xa, t0)), (xb, yy(xb, t0)), (xb, yy(xb, t1)), (xa, yy(xa, t1))]


def clip(sc, shape):
    i = sc._id('c')
    sc.defs.append('<clipPath id="%s">%s</clipPath>' % (i, shape))
    return 'url(#%s)' % i


def pattern(sc, w, h, content, tf=None):
    i = sc._id('p')
    sc.defs.append('<pattern id="%s" width="%s" height="%s" patternUnits="userSpaceOnUse"%s>%s</pattern>' % (i, w, h, (' patternTransform="%s"' % tf) if tf else '', content))
    return 'url(#%s)' % i


CHALK = "'Segoe Print','Comic Sans MS','Chalkboard SE',cursive"


def chalk(x, y, s, size, fill='#F4F1E6', anchor='middle', extra=''):
    return text(x, y, s, size, fill, 700, anchor, CHALK, extra)


def popcorn(x, y, s=1):
    b = path('M-15 -24 L15 -24 L11 10 L-11 10 Z', fill='#FFFFFF')
    for i in range(3):
        xa = -12 + i * 9
        b += path('M%s -24 L%s -24 L%s 10 L%s 10 Z' % (f(xa), f(xa + 4.5), f(xa * .75 + 3.4), f(xa * .75)), fill='#E5484D')
    for (px, py, r) in [(-10, -27, 6), (-2, -30, 7), (7, -28, 6), (12, -24, 4.5), (-14, -23, 4.5), (2, -36, 5)]:
        b += circ(px, py, r, '#FFF1C4') + circ(px - 1.5, py - 1.5, r * .45, '#FFFFFF')
    return g(b, 'translate(%s %s) scale(%s)' % (f(x), f(y), f(s)))


def arm_to(x0, y0, x1, y1, col, skin, w=13, bend=10, side=1):
    """어깨(x0,y0)에서 손(x1,y1)까지 팔 (화면 좌표, w=두께)"""
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy) or 1
    ex, ey = mx - dy / L * bend * side, my + dx / L * bend * side
    return path('M%s %s Q%s %s %s %s' % (f(x0), f(y0), f(ex), f(ey), f(x1), f(y1)), stroke=col, sw=w) + circ(x1, y1, w * .5, skin)


def tabletop(xl, xr, yfar, ynear, inset, col, fh=0, fcol=None, edge=None):
    """사다리꼴 탁자 윗면 (앞변 xl..xr, 뒷변은 inset만큼 좁음) + 앞면"""
    out = poly([(xl + inset, yfar), (xr - inset, yfar), (xr, ynear), (xl, ynear)], col)
    if fh:
        out += rect(xl, ynear, xr - xl, fh, fcol or shade(col, -.25))
    if edge:
        out += line(xl, ynear, xr, ynear, edge, 2.4)
    return out


def sit(yt, s):
    """탁자 윗면 y 뒤에 앉은 사람의 원점 y"""
    return yt + 116 * s


def tentacle(x, y, L, curl, col, w=10, sway=1):
    d = 'M%s %s C%s %s %s %s %s %s' % (f(x), f(y), f(x + 18 * sway), f(y + L * .35), f(x - 22 * sway), f(y + L * .7), f(x + curl * sway), f(y + L))
    return path(d, stroke=col, sw=w) + path(d, stroke=shade(col, .35), sw=w * .3, extra='opacity=".5" transform="translate(-2 0)"')
