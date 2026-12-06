# 부스 체험 장면 1 (영화관·우주선·땅따먹기·카지노 …)
import math
from scenelib import *
from props import *


def S(yf, vpy=150, cam=230):
    return max(.2, (yf - vpy) / cam)


# ------------------------------------------------------------------ 22 영화관
def s22(sc):
    rnd = sc.r
    vp = (400, 150)
    box_room(sc, back='#1E2032', side='#181A2A', floor='#121320', ceil='#101120', by0=6, by1=292, vp=vp, tiles=False, base='#0B0C14')
    # 왼쪽 벽 암막 커튼, 오른쪽 벽 문과 비상구등
    for xa, xb in ((4, 40), (44, 84)):
        sc.add(poly(sidequad(True, xa, xb, .08, .92, vp, 90, 6, 292), '#262338'))
        for k in range(4):
            xx = xa + (xb - xa) * (k + .5) / 4
            q = sidequad(True, xx - .8, xx + .8, .08, .92, vp, 90, 6, 292)
            sc.add(poly(q, '#1A1828'))
    sc.add(poly(sidequad(False, 730, 780, .3, 1, vp, 90, 6, 292), '#232537'))
    sc.add(poly(sidequad(False, 742, 768, .14, .24, vp, 90, 6, 292), '#1F8A4E'))
    sc.add(poly(sidequad(False, 746, 764, .16, .22, vp, 90, 6, 292), '#6CF2A2', 'opacity=".9"'))
    sc.glow(755, 70, 40, '#5CF29A', .35)
    # 화면 빛이 벽에 번짐
    sc.glow(400, 134, 380, '#FFB98A', .2)
    # 칠판 위로 내린 스크린
    blackboard(sc, 112, 54, 576, 172, color='#1F3027', frame='#4E4030')
    sc.add(rect(150, 24, 500, 11, '#7E8190', 5), rect(150, 32, 500, 3, '#5D606C'))
    x0, y0, x1, y1 = 172, 36, 628, 234
    sc.add(rect(x0, y0, x1 - x0, y1 - y0, '#EDEAE4'))
    ix0, iy0, ix1, iy1 = x0 + 8, y0 + 8, x1 - 8, y1 - 8
    cp = clip(sc, rect(ix0, iy0, ix1 - ix0, iy1 - iy0, '#000'))
    m = rect(ix0, iy0, ix1 - ix0, iy1 - iy0, sc.lin([(0, '#2C2F72'), (.42, '#B9568E'), (.7, '#FF9466'), (1, '#FFD69A')]))
    m += circ(478, 168, 66, '#FFE2A8', 'opacity=".28"') + circ(478, 168, 40, '#FFF0C8')
    m += rect(ix0, 170, ix1 - ix0, iy1 - 170, sc.lin([(0, '#8A4F86'), (1, '#2B2456')]))
    for i in range(7):
        w = 70 - i * 8
        m += rect(478 - w / 2 + rnd.uniform(-6, 6), 176 + i * 6.5, w, 2.4, '#FFE3B0', 1, 'opacity="%s"' % f(.8 - i * .09))
    m += path('M180 226 L180 196 Q236 172 300 186 Q352 198 376 226 Z', fill='#1A1631')
    # 언덕 위 두 사람 실루엣
    for xx, hh in ((268, 1.0), (286, .92)):
        m += circ(xx, 166 - 14 * hh, 5.2 * hh, '#1A1631') + path('M%s %s L%s %s L%s %s L%s %s Z' % (f(xx - 6 * hh), f(170 - 8 * hh), f(xx + 6 * hh), f(170 - 8 * hh), f(xx + 5 * hh), f(185), f(xx - 5 * hh), f(185)), fill='#1A1631')
    for i in range(30):
        m += circ(rnd.uniform(ix0, ix1), rnd.uniform(iy0, 110), rnd.uniform(.6, 1.4), '#FFFFFF', 'opacity="%s"' % f(rnd.uniform(.3, .8)))
    m += rect(ix0, iy0, ix1 - ix0, 18, '#05050A') + rect(ix0, iy1 - 18, ix1 - ix0, 18, '#05050A')
    m += rect(352, iy1 - 34, 96, 6, '#FFFFFF', 3, 'opacity=".9"')
    sc.add(g(m, extra='clip-path="%s"' % cp))
    # 영사기 빛줄기
    bl = sc.blur(5)
    for k, (xa, xb) in enumerate(((150, 260), (280, 420), (430, 560), (575, 660))):
        sc.add(poly([(400 + (xa - 400) * .25, -10), (400 + (xb - 400) * .25, -10), (xb, 228), (xa, 228)], '#FFF3DA', 'opacity="%s" filter="%s"' % (f(.07 + .02 * (k % 2)), bl)))
    for i in range(46):
        sc.add(circ(rnd.uniform(200, 600), rnd.uniform(0, 220), rnd.uniform(.6, 1.6), '#FFF6E0', 'opacity="%s"' % f(rnd.uniform(.15, .5))))
    # 관객 5줄 x 10석
    rows = [330, 384, 446, 520, 604]
    rim = '#FFC9A0'
    for r, yf in enumerate(rows):
        s = S(yf)
        sp = 64 * s
        yc = yf - 72 * s
        out = ''
        for i in range(10):
            x = 400 + (i - 4.5) * sp + (sp * .32 if i >= 5 else -sp * .32) + rnd.uniform(-4, 4) * s
            hs = rnd.choice(['short', 'short', 'bob', 'long', 'pony', 'side', 'buzz', 'bun'])
            top = shade(rnd.choice(TOPS), -.55)
            fig = audience_back(0, 0, s, rnd.choice(SKINS), shade(rnd.choice(HAIRS), -.1), hs, top, rim, chair=True, chair_col='#3A3142', leg_col='#22232E')
            tilt = 0
            if (r, i) in ((1, 2), (3, 6)):
                tilt = 7
            if (r, i) in ((1, 3), (3, 7)):
                tilt = -7
            out += g(fig, 'translate(%s %s) rotate(%s)' % (f(x), f(yc + rnd.uniform(-3, 3) * s), f(tilt)))
            if r == 4 and i == 3:
                out += popcorn(x + sp * .55, yc - 18 * s, s * .9) + circ(x + sp * .4, yc - 6 * s, 6 * s, '#E8B896')
            if r == 3 and i == 1:
                out += popcorn(x + sp * .5, yc - 20 * s, s * .8)
        sc.add(out)
    sc.add(rect(0, 0, 800, 600, sc.rad([(0, '#FFB27A', .14), (1, '#FFB27A', 0)], .5, .32, .62)))
    vignette(sc, .55)


# ------------------------------------------------------------------ 1 우주선 방탈출
def s01(sc):
    rnd = sc.r
    vp = (400, 150)
    box_room(sc, back='#283049', side='#1D2338', floor='#171B2C', ceil='#141828', by0=10, by1=290, vp=vp, tiles=False, base='#0E111C')
    # 바닥 격자
    out = ''
    for i in range(-10, 11):
        xb = 400 + i * 52
        out += line(xb, 290, 400 + (xb - 400) * (600 - 150) / (290 - 150), 600, '#232A40', 2)
    for k in range(1, 6):
        y = 150 + 140 * (1 + k * .5)
        out += line(0, y, 800, y, '#232A40', 2)
    sc.add(out)
    # 벽 패널, 파이프
    for x in range(160, 700, 90):
        sc.add(line(x, 12, x, 288, '#20263B', 2))
    sc.add(rect(90, 236, 620, 10, '#3A4360'), rect(90, 236, 620, 3, '#55607F'))
    sc.add(path('M0 40 L90 62', stroke='#3C4562', sw=12), path('M0 62 L90 78', stroke='#333B56', sw=8))
    sc.add(path('M800 40 L710 62', stroke='#3C4562', sw=12))
    # 둥근 창 너머 블랙홀
    cx, cy = 286, 132
    sc.add(circ(cx, cy, 80, '#4E5672'), circ(cx, cy, 72, '#2B3148'))
    for k in range(12):
        a = k * math.pi / 6
        sc.add(circ(cx + 76 * math.cos(a), cy + 76 * math.sin(a), 2.6, '#8B93AE'))
    cp = clip(sc, circ(cx, cy, 66, '#000'))
    m = circ(cx, cy, 66, '#03040B')
    for i in range(40):
        m += circ(rnd.uniform(cx - 66, cx + 66), rnd.uniform(cy - 66, cy + 66), rnd.uniform(.5, 1.3), '#FFFFFF', 'opacity="%s"' % f(rnd.uniform(.3, .9)))
    disk = sc.lin([(0, '#FF7A2E', 0), (.3, '#FFB65C'), (.5, '#FFF2C8'), (.7, '#FFB65C'), (1, '#FF7A2E', 0)], 0, 0, 1, 0)
    m += circ(cx, cy, 40, sc.rad([(0, '#FFB65C', 0), (.55, '#FFB65C', 0), (.75, '#FF9A3C', .5), (1, '#FF9A3C', 0)]))
    m += ell(cx, cy + 2, 62, 11, disk, 'transform="rotate(-10 %s %s)"' % (cx, cy))
    m += circ(cx, cy, 21, '#000000') + circ(cx, cy, 22.5, 'none', 'stroke="#FFE2A6" stroke-width="2.2"')
    m += path('M%s %s A26 26 0 0 1 %s %s' % (f(cx - 24), f(cy - 4), f(cx + 24), f(cy - 4)), stroke='#FFD27A', sw=5, extra='opacity=".85"')
    m += ell(cx, cy + 3, 34, 5, disk, 'transform="rotate(-10 %s %s)"' % (cx, cy))
    m += path('M%s %s L%s %s' % (f(cx - 50), f(cy - 50), f(cx - 20), f(cy - 64)), stroke='#FFFFFF', sw=6, extra='opacity=".08"')
    sc.add(g(m, extra='clip-path="%s"' % cp))
    # 해치 문 (경고 줄무늬, 긁힌 자국, 끈적이)
    hz = pattern(sc, 18, 18, rect(0, 0, 9, 18, '#F2C230') + rect(9, 0, 9, 18, '#1B1B1F'), 'rotate(45)')
    dx0, dx1, dy0, dy1 = 470, 624, 52, 290
    sc.add(rect(dx0 - 12, dy0 - 12, dx1 - dx0 + 24, dy1 - dy0 + 12, hz))
    sc.add(rect(dx0, dy0, dx1 - dx0, dy1 - dy0, '#3B435C'), rect(dx0 + 10, dy0 + 10, dx1 - dx0 - 20, dy1 - dy0 - 20, '#465071', 6))
    hx, hy = (dx0 + dx1) / 2, 168
    sc.add(circ(hx, hy, 34, 'none', 'stroke="#2A3046" stroke-width="7"'), circ(hx, hy, 8, '#2A3046'))
    for k in range(4):
        a = k * math.pi / 2 + .4
        sc.add(line(hx, hy, hx + 34 * math.cos(a), hy + 34 * math.sin(a), '#2A3046', 5))
    for k in range(3):
        sc.add(path('M%s %s Q%s %s %s %s' % (f(500 + k * 12), f(96), f(512 + k * 12), f(130), f(506 + k * 12), f(170)), stroke='#1E2234', sw=4))
        sc.add(path('M%s %s Q%s %s %s %s' % (f(501 + k * 12), f(97), f(513 + k * 12), f(130), f(507 + k * 12), f(168)), stroke='#7C86A6', sw=1.2))
    goo = '#59F08A'
    sc.add(path('M%s %s Q%s %s %s %s Q%s %s %s %s' % (f(dx0 + 4), f(dy0 + 6), f(dx0 + 40), f(dy0 + 20), f(dx0 + 80), f(dy0 + 4), f(dx0 + 116), f(dy0 + 16), f(dx1 - 6), f(dy0 + 4)), stroke=goo, sw=8, extra='opacity=".85"'))
    for gx, gl in ((dx0 + 22, 40), (dx0 + 64, 70), (dx0 + 104, 30)):
        sc.add(path('M%s %s L%s %s' % (f(gx), f(dy0 + 8), f(gx), f(dy0 + 8 + gl)), stroke=goo, sw=5, extra='opacity=".8"'), circ(gx, dy0 + 10 + gl, 4.4, goo))
    # 키패드와 카운트다운
    kx, ky = dx1 - 30, 150
    sc.add(rect(kx - 16, ky - 22, 32, 46, '#1A2133', 4))
    for i in range(3):
        for j in range(4):
            sc.add(rect(kx - 11 + i * 8, ky - 16 + j * 9, 6, 6, '#6CF5A6' if (i + j) % 3 else '#2E6B4C', 1))
    sc.glow(kx, ky, 34, '#6CF5A6', .3)
    sc.add(rect(dx0 + 22, 14, 110, 32, '#13070A', 5, 'stroke="#5E1C22" stroke-width="2"'))
    sc.glow(dx0 + 77, 30, 70, '#FF2D3D', .35)
    sc.add(digi(dx0 + 77, 39, '19:58', 25, '#FF3B4B'))
    # 바닥 점액 웅덩이
    sc.add(ell(190, 330, 70, 14, goo, 'opacity=".55"'), ell(184, 328, 42, 7, '#B6FFD0', 'opacity=".5"'))
    sc.glow(190, 330, 90, goo, .22)
    # 경광등
    sc.add(ell(680, 20, 18, 10, '#FF3B4B'), rect(664, 20, 32, 8, '#3A3F55'))
    sc.add(poly([(680, 20), (790, 250), (610, 262)], sc.lin([(0, '#FF3B4B', .3), (1, '#FF3B4B', 0)])))
    sc.add(poly([(680, 20), (400, 96), (430, 176)], sc.lin([(0, '#FF3B4B', .24), (1, '#FF3B4B', 0)], 1, 0, 0, 0)))
    sc.glow(680, 20, 70, '#FF5060', .55)
    # 환기구 속 괴생명체
    sc.add(rect(106, 24, 92, 44, '#3A4260', 5), rect(112, 29, 80, 34, '#05060C', 3))
    sc.glow(152, 46, 40, '#D7FF5A', .25)
    sc.add(ell(138, 44, 7, 5, '#E4FF6A'), ell(166, 44, 7, 5, '#E4FF6A'), ell(138, 44, 1.6, 4.4, '#141A08'), ell(166, 44, 1.6, 4.4, '#141A08'))
    sc.add(tentacle(120, 60, 92, 16, '#3E8A5E', 11, 1), tentacle(176, 62, 128, -18, '#357A52', 12, -1), tentacle(150, 64, 64, 12, '#47996A', 8, 1))
    for k in range(5):
        sc.add(line(116 + k * 18, 30, 116 + k * 18, 62, '#3A4260', 2.4))
    # 팀원들
    sk = SKINS
    sc.add(P(rnd, 560, 374, S(374), 'back', ((-30, -90), (44, -232)), outfit='hoodie', top='#3B4766', hs='pony', rim='#FF7A85', skin=sk[1]))
    sc.add(P(rnd, 360, 402, S(402), 'front', ((-78, -150), (30, -92)), outfit='blazer', top='#2A3456', face='o', eyes='open', hs='bob', skin=sk[0]))
    # 손전등 빛
    beam(sc, 262, 232, 500, 128, 48, '#FFF1C2', .42)
    beam(sc, 600, 246, 160, 70, 52, '#FFF1C2', .34)
    sc.add(P(rnd, 196, 616, S(616), 'back', ((-30, -88), (34, -196)), outfit='hoodie', top='#2E3A5C', hs='short', rim='#FF7A85', skin=sk[2],
             hold=torch(34, -196, 52, 1)))
    sc.add(P(rnd, 664, 600, S(600), 'back', ((-34, -186), (30, -88)), outfit='jacket', top='#4B3E5C', hs='long', rim='#FF7A85', skin=sk[3],
             hold=torch(-34, -186, -60, 1)))
    tint(sc, '#FF2A3A', .07)
    vignette(sc, .6)


# ------------------------------------------------------------------ 2 수학 땅따먹기
def s02(sc):
    rnd = sc.r
    vp = (400, 150)
    box_room(sc, back='#EFEADB', side='#E1D9C3', floor='#CDB896', ceil='#F7F5EF', by0=8, by1=292, vp=vp, tile='#B9A27E')
    sidewin(sc, True, '#B9D6EE', vp=vp, by0=8, by1=292)
    blackboard(sc, 130, 40, 540, 190, color='#2D4A3C', frame='#B08D5E')
    gx, gy, c = 315, 50, 34
    grid = ['RR.BB', 'RRBB.', 'R.B.B', 'RR.BB', '.RR.B']
    nums = {(0, 2): '12', (1, 4): 'π', (2, 1): '√2', (2, 3): '3!', (4, 0): '∞', (4, 3): 'e', (3, 2): '7²'}
    out = ''
    for j, rowv in enumerate(grid):
        for i, ch in enumerate(rowv):
            x, y = gx + i * c, gy + j * c
            if ch == 'R':
                out += rect(x + 2, y + 2, c - 4, c - 4, '#FF7272', 3, 'opacity=".82"')
            elif ch == 'B':
                out += rect(x + 2, y + 2, c - 4, c - 4, '#6FA7FF', 3, 'opacity=".82"')
            if (j, i) in nums:
                out += chalk(x + c / 2, y + c / 2 + 6, nums[(j, i)], 15)
    for k in range(6):
        out += line(gx + k * c, gy, gx + k * c, gy + 5 * c, '#F4F1E6', 2, 'opacity=".9"') + line(gx, gy + k * c, gx + 5 * c, gy + k * c, '#F4F1E6', 2, 'opacity=".9"')
    sc.add(out)
    sc.add(chalk(212, 82, 'RED', 26, '#FF8E8E'), chalk(212, 118, '11', 30, '#FFFFFF'))
    sc.add(chalk(568, 82, 'BLUE', 26, '#8EBBFF'), chalk(568, 118, '10', 30, '#FFFFFF'))
    # 칠판 앞 진행자와 칸을 칠하는 학생
    T = lambda yf: (yf - 110) / 300
    sc.add(P(rnd, 562, 340, T(340), 'front', 'pointl', outfit='cardigan', top='#3F6B5A', face='grin', hs='side', skin=SKINS[0], hair=HAIRS[1]))
    sc.add(P(rnd, 282, 336, T(336), 'back', ((-30, -88), (60, -186)), outfit='tee', top='#E5484D', hs='pony', bib='#E5484D'))
    sc.add(circ(282 + 60 * T(336), 336 - 190 * T(336), 3, '#FFFFFF'))

    def board(col):
        return rect(-58, -276, 116, 62, '#FFFFFF', 6) + rect(-54, -272, 108, 54, col, 4)

    sc.add(P(rnd, 108, 560, T(560), 'back', 'up', outfit='hoodie', bib='#E5484D', top='#2B3A67', hs='short', behind=board('#E5484D')))
    sc.add(P(rnd, 692, 566, T(566), 'back', 'up', outfit='hoodie', bib='#3E7BFA', top='#3B4C7A', hs='bob', behind=board('#3E7BFA')))
    sc.add(P(rnd, 236, 646, T(646), 'back', 'cheer', outfit='blazer', bib='#E5484D', top='#2B3A67', hs='long'))
    sc.add(P(rnd, 566, 656, T(656), 'back', 'cheerl', outfit='tee', bib='#3E7BFA', top='#6E7687', hs='buzz'))
    sc.add(P(rnd, 404, 716, T(716), 'back', 'down', outfit='hoodie', top='#5B4B8A', hs='side'))


# ------------------------------------------------------------------ 7 천년 카지노
def s07(sc):
    rnd = sc.r
    vpy, cam = 120, 300
    T = lambda yf: max(.2, (yf - vpy) / cam)
    vp = (400, vpy)
    box_room(sc, back='#5A2030', side='#4A1A28', floor='#3A1C24', ceil='#2A1219', by0=4, by1=262, vp=vp, tiles=False, base='#21090F')
    dm = pattern(sc, 40, 40, rect(0, 0, 40, 40, '#3F1E27') + poly([(20, 2), (38, 20), (20, 38), (2, 20)], '#46222C') + circ(20, 20, 2, '#7A4A38'))
    sc.add(poly([(0, 300), (90, 262), (710, 262), (800, 300), (800, 600), (0, 600)], dm))
    sc.add(rect(90, 196, 620, 4, '#C9A24B'), rect(90, 206, 620, 2, '#C9A24B'))
    # 간판
    sc.add(rect(250, 22, 300, 72, '#22080F', 8, 'stroke="#D9B45A" stroke-width="3"'))
    for i in range(16):
        sc.add(circ(258 + i * 18.9, 22, 3.6, '#FFE18C'), circ(258 + i * 18.9, 94, 3.6, '#FFE18C'))
    sc.glow(400, 58, 180, '#FFCE6B', .25)
    sc.add(text(400, 72, 'CASINO', 40, '#FFD36B', 900, extra='letter-spacing="4"'))
    sc.add(text(272, 66, '♠', 22, '#FFD36B'), text(528, 66, '♥', 22, '#FF6B7A'))
    # 경마 판
    sc.add(rect(560, 118, 130, 70, '#1E5B3B', 4, 'stroke="#C9A24B" stroke-width="3"'))
    for k in range(4):
        sc.add(line(566, 132 + k * 15, 684, 132 + k * 15, '#FFFFFF', 1, 'opacity=".4"'))
        hxp = 580 + [70, 40, 92, 55][k]
        sc.add(circ(hxp, 126 + k * 15, 5, ['#FF6B6B', '#FFD36B', '#6FA7FF', '#F4F1E6'][k]))
    sc.add(line(672, 120, 672, 186, '#FFFFFF', 2, 'stroke-dasharray="3 3"'))
    # 왼쪽 뒤: 룰렛
    rx_, ry_ = 170, 262
    sc.add(rect(rx_ - 50, ry_ - 2, 100, 46, '#3A1A12', 4), ell(rx_, ry_, 58, 18, '#5A3420'))
    seg = ''
    for k in range(18):
        a0, a1 = k * math.pi * 2 / 18, (k + 1) * math.pi * 2 / 18
        colk = '#1F7A4D' if k == 0 else ('#C62D3C' if k % 2 else '#141418')
        seg += poly([(rx_, ry_), (rx_ + 50 * math.cos(a0), ry_ + 15 * math.sin(a0)), (rx_ + 50 * math.cos(a1), ry_ + 15 * math.sin(a1))], colk)
    sc.add(seg, ell(rx_, ry_, 20, 6, '#C9A24B'), circ(rx_ + 34, ry_ - 6, 3.4, '#FFFFFF'))
    sc.add(motion(rx_, ry_ - 2, 56, 200, 330, '#FFE18C', 1, 2, .7))
    sc.add(P(rnd, 96, 330, T(330), 'side', ((0, 0), (56, -112)), outfit='tee', top='#C79A3B', hs='bob', face='grin'))
    sc.add(P(rnd, 246, 322, T(322), 'front', 'clap', outfit='hoodie', top='#3F6B5A', hs='short', face='grin', eyes='happy'))
    # 오른쪽 뒤: 종이 슬롯머신
    mx, my = 660, 300
    sc.add(rect(mx - 46, my - 138, 92, 138, '#D7A35E', 6), rect(mx - 46, my - 138, 92, 18, '#C98F4A', 6))
    sc.add(rect(mx - 36, my - 108, 72, 40, '#FFFFFF', 4))
    for k, sym in enumerate(('★', '★', '★')):
        sc.add(text(mx - 24 + k * 24, my - 80, sym, 20, '#E5484D'))
    sc.add(line(mx + 46, my - 96, mx + 66, my - 130, '#9AA0AE', 4), circ(mx + 66, my - 132, 7, '#E5484D'))
    for i in range(5):
        sc.add(circ(mx - 36 + i * 18, my - 129, 3.2, '#FFE18C'))
    sc.add(rect(mx - 30, my - 56, 60, 14, '#8A5A2E', 3))
    sc.add(P(rnd, 724, 346, T(346), 'side', ((0, 0), (-10, -186)), outfit='hoodie', top='#2F4E86', hs='pony', flip=True, face='grin'))
    # 블랙잭 테이블과 딜러
    sc.add(P(rnd, 400, 322, T(322), 'front', ((-18, -112), (44, -120)), outfit='vest', hs='side', face='smile', skin=SKINS[1], hair=HAIRS[0],
             hold=card(44, -124, 16, 22, '#FFFFFF', -14, text(0, 4, 'A', 11, '#141418'))))
    ty = 278
    sc.add(path('M156 %s L644 %s A244 112 0 0 1 156 %s Z' % (ty, ty, ty), fill='#5A3420'))
    sc.add(path('M156 %s L644 %s L644 %s A244 120 0 0 1 156 %s Z' % (ty + 6, ty + 6, ty + 14, ty + 14), fill='#3A2014'))
    sc.add(path('M170 %s L630 %s A230 100 0 0 1 170 %s Z' % (ty, ty, ty), fill='#1E7A4C'))
    sc.add(path('M226 %s A174 62 0 0 0 574 %s' % (ty + 6, ty + 6), stroke='#E9CF8A', sw=2, extra='opacity=".7"'))
    spots = [(250, 316), (322, 346), (400, 358), (478, 346), (550, 316)]
    for (bx, by) in spots:
        sc.add(ell(bx, by, 20, 8, 'none', 'stroke="#E9CF8A" stroke-width="2" opacity=".7"'))
    sc.add(card(372, ty + 18, 20, 28, '#FFFFFF', -4, text(0, 5, 'K', 12, '#C62D3C')), card(396, ty + 18, 20, 28, '#FFFFFF', 3, back='#B3203A'))
    hands = [('Q', '♦', '#C62D3C'), ('A', '♠', '#141418'), ('J', '♣', '#141418'), ('10', '♥', '#C62D3C'), ('K', '♠', '#141418')]
    for (bx, by), (rk, su, cl) in zip(spots, hands):
        sc.add(card(bx - 9, by - 22, 20, 28, '#FFFFFF', -6, text(0, -1, rk, 11, cl) + text(0, 10, su, 10, cl)),
               card(bx + 9, by - 20, 20, 28, '#FFFFFF', 7, text(0, -1, 'A' if rk != 'A' else 'K', 11, cl) + text(0, 10, su, 10, cl)))
        sc.add(chip_stack(bx, by + 4, rnd.randint(2, 5), rnd.choice(['#E5484D', '#3E7BFA', '#F2B630', '#1F1F24'])))
    sc.add(chip_stack(560, 300, 6, '#F2B630'), chip_stack(584, 298, 4, '#E5484D'), chip_stack(536, 296, 5, '#3E7BFA'))
    # 램프 불빛
    sc.add(poly([(340, 0), (460, 0), (640, 300), (160, 300)], sc.lin([(0, '#FFE6A8', .22), (1, '#FFE6A8', 0)])))
    # 앞쪽 손님들
    s1 = 1.62
    sc.add(audience_back(236, 512, s1, SKINS[2], HAIRS[1], 'short', '#2B3A67', '#FFD98A', chair=False))
    sc.add(arm_to(236 + 24 * s1, 512 - 30 * s1, 300, 360, '#2B3A67', SKINS[2], 13 * s1 * .8, 12, -1))
    s2 = 1.7
    sc.add(audience_back(586, 520, s2, SKINS[4], HAIRS[3], 'long', '#8C3B4A', '#FFD98A', chair=False))
    sc.add(chip_stack(512, 352, 5, '#F2B630', 24), chip_stack(536, 356, 4, '#E5484D', 24))
    sc.add(arm_to(586 - 22 * s2, 520 - 32 * s2, 540, 364, '#8C3B4A', SKINS[4], 12 * s2 * .8, 10, 1))
    vignette(sc, .45)


SCENES = {22: s22, 1: s01, 2: s02, 7: s07}
