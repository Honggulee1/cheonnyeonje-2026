# 부스 체험 장면 3
import math
from scenelib import *
from props import *


def cam(vpy, c):
    return lambda yf: max(.2, (yf - vpy) / c)


def planks(sc, x0, y0, x1, y1, col, w=26, line_col=None):
    out = rect(x0, y0, x1 - x0, y1 - y0, col)
    lc = line_col or shade(col, -.15)
    x = x0 + w
    while x < x1:
        out += line(x, y0, x, y1, lc, 1.6)
        x += w
    sc.add(out)


def lamp(sc, x, y, col='#FFC86B', r=16, cord=0):
    if cord:
        sc.add(line(x, 0, x, y - r * .6, '#3A2A20', 2))
    sc.add(path('M%s %s Q%s %s %s %s L%s %s Z' % (f(x - r), f(y), f(x), f(y - r * 1.4), f(x + r), f(y), f(x - r), f(y)), fill='#3A2A20'))
    sc.add(ell(x, y, r * .6, r * .25, col))
    sc.glow(x, y + 6, r * 6, col, .3)


def kneeler(rnd, x, yfl, s, flip=False, hand=(62, -128), **kw):
    """무릎 꿇고 앉아 (flip이면 왼쪽을) 보는 사람. yfl=무릎 닿는 바닥"""
    bcol = kw.get('bcol', '#2E3242')
    legs = (path('M0 -80 L18 -44', stroke=bcol, sw=24) + path('M18 -44 L-40 -44', stroke=bcol, sw=19) +
            ell(-50, -42, 11, 7, '#1E1E24'))
    oy = yfl + 33 * s
    sh = ell(x + (-8 if not flip else 8) * s, yfl, 46 * s, 7 * s, '#000000', 'opacity=".14"')
    return sh + P(rnd, x, oy, s, 'side', ((0, 0), hand), legs=False, flip=flip, behind=legs, **kw)


# ------------------------------------------------------------------ 13 차임 (레트로 다방)
def s13(sc):
    rnd = sc.r
    T = cam(110, 280)
    vp = (400, 110)
    box_room(sc, back='#6E4428', side='#5E3920', floor='#4A2E1C', ceil='#3A2414', by0=6, by1=232, vp=vp, tiles=False, base='#2A180C')
    planks(sc, 90, 6, 710, 232, '#6E4428', 31)
    sc.add(rect(90, 140, 620, 92, '#5A3620'), rect(90, 136, 620, 6, '#8A5A34'))
    for x in range(110, 700, 62):
        sc.add(rect(x, 152, 44, 66, '#634026', 3, 'stroke="#4A2E1A" stroke-width="2"'))
    wood = pattern(sc, 60, 30, rect(0, 0, 60, 30, '#4A2E1C') + line(0, 29, 60, 29, '#3A2214', 2) + line(30, 0, 30, 30, '#3A2214', 1.4))
    sc.add(poly([(0, 271), (90, 232), (710, 232), (800, 271), (800, 600), (0, 600)], wood))
    # 벽: 시계, 그림, 찻잔 선반
    sc.add(circ(160, 62, 28, '#E9D8B4', 'stroke="#3A2414" stroke-width="5"'), line(160, 62, 160, 46, '#3A2414', 3), line(160, 62, 173, 68, '#3A2414', 3))
    sc.add(rect(232, 24, 140, 88, '#C9A24B', 3), rect(240, 32, 124, 72, sc.lin([(0, '#F2C38A'), (1, '#8FB2A0')])), path('M240 92 Q282 62 318 84 Q344 70 364 88 L364 104 L240 104 Z', fill='#5E7F5A'))
    sc.add(rect(500, 84, 190, 8, '#3A2414'))
    for k in range(5):
        sc.add(cup(520 + k * 36, 82, .6, ['#F4EFE6', '#E9C9A0', '#F2D7D9', '#F4EFE6', '#CFE0D2'][k], '#8A4E2A'))
    sc.add(g(ell(0, 0, 20, 15, '#C96B4A') + path('M16 -6 Q30 -11 30 -24', stroke='#C96B4A', sw=5) + rect(-7, -20, 14, 7, '#A65036', 3) + circ(0, -22, 4, '#A65036'), 'translate(640 60)'))
    lamp(sc, 290, 34, cord=1)
    lamp(sc, 560, 30, cord=1)
    # 탁자 뒤: 찻잎을 읽는 주인, 야바위 컵을 섞는 부원
    sc.add(P(rnd, 470, sit(262, .9), .9, 'front', ((-16, -118), (18, -122)), legs=False, outfit='vest', top='#6E4428', hs='side', face='o', eyes='open', glasses=True, skin=SKINS[0], hair=HAIRS[0],
             hold=cup(0, -112, .8, '#F4EFE6', '#4A2E1C')))
    sc.add(P(rnd, 262, sit(262, .88), .88, 'front', ((-34, -96), (30, -98)), legs=False, outfit='cardigan', top='#C96B4A', hs='bob', face='grin', eyes='happy', skin=SKINS[2], hair=HAIRS[1]))
    sc.add(tabletop(140, 660, 262, 328, 24, '#8A5A34', fh=70, fcol='#6E4428'))
    sc.add(ell(420, 292, 118, 21, '#F4EFE6', 'opacity=".9"'))
    for k in range(14):
        a = k * math.pi / 7
        sc.add(circ(420 + 118 * math.cos(a), 292 + 21 * math.sin(a), 5, '#F4EFE6', 'opacity=".9"'))
    sc.add(g(ell(0, 0, 30, 24, '#E9EEF2') + path('M28 -6 Q48 -10 48 -30', stroke='#E9EEF2', sw=6) + path('M-28 -8 Q-44 0 -38 14', stroke='#E9EEF2', sw=5) + ell(0, -22, 16, 6, '#C9D2DA') + circ(0, -30, 5, '#C9D2DA') + path('M-16 2 Q0 10 16 2', stroke='#7CA0C8', sw=3), 'translate(392 282)'))
    sc.add(cup(470, 304, .9, '#F4EFE6', '#B97A4A'))
    for k in range(3):
        sc.add(path('M%s 270 Q%s 256 %s 242' % (f(462 + k * 8), f(470 + k * 8), f(462 + k * 8)), stroke='#FFFFFF', sw=2, extra='opacity=".5"'))
    for k, x in enumerate((222, 262, 302)):
        sc.add(path('M%s 306 L%s 306 L%s 278 L%s 278 Z' % (f(x - 17), f(x + 17), f(x + 12), f(x - 12)), fill='#F4EFE6'), ell(x, 278, 12, 3.4, '#E2D6C2'))
    sc.add(circ(262, 312, 5, '#E5484D'), motion(262, 286, 40, 200, 340, '#FFE3A6', 1, 2.4, .85))
    sc.add(card(566, 300, 30, 44, '#F4EFE6', 8, text(0, 6, '★', 16, '#C9A24B')), card(600, 296, 30, 44, '#F4EFE6', 16, back='#7A2E3A'))
    # 앞쪽 소파 손님 (컵 하나를 가리킴)
    sc.add(path('M40 470 Q40 436 72 436 L340 436 Q372 436 372 470 L372 600 L40 600 Z', fill='#8E2E3C'), path('M62 450 L350 450', stroke='#A8404F', sw=4))
    sc.add(audience_back(140, 460, 1.56, SKINS[1], HAIRS[2], 'long', '#E9E4DA', '#FFD08A', chair=False))
    sc.add(audience_back(276, 466, 1.6, SKINS[3], HAIRS[0], 'short', '#3F6B5A', '#FFD08A', chair=False))
    sc.add(arm_to(276 - 26 * 1.6, 466 - 34 * 1.6, 226, 318, '#3F6B5A', SKINS[3], 20, 10, 1))
    sc.add(P(rnd, 650, 660, T(660), 'back', ((-26, -96), (30, -168)), outfit='blazer', top='#2B3A67', hs='pony', hold=cup(30, -170, .7, '#F4EFE6', '#B97A4A')))
    tint(sc, '#FFB04A', .08)
    vignette(sc, .45, '#1A0A02')


# ------------------------------------------------------------------ 14 타임캡슐 사진관
def s14(sc):
    rnd = sc.r
    T = cam(130, 270)
    vp = (400, 130)
    box_room(sc, back='#F3F0FA', side='#E6E1F2', floor='#D7D0E4', ceil='#FAF9FD', by0=6, by1=266, vp=vp, tile='#C3BAD4')
    # 배경지 롤과 스탠드
    sc.add(line(206, 20, 206, 290, '#5C6070', 4), line(594, 20, 594, 290, '#5C6070', 4), rect(196, 16, 408, 12, '#7A7F92', 6))
    sc.add(path('M214 28 L586 28 L586 268 Q586 300 620 306 L180 306 Q214 300 214 268 Z', fill=sc.lin([(0, '#FFD8E6'), (1, '#CFE3FF')])))
    for k in range(11):
        a = k / 10
        x = 230 + a * 340
        y = 54 - 26 * math.sin(a * math.pi)
        sc.add(circ(x, y, 13, ['#FFB3CF', '#FFFFFF', '#B9D7FF', '#FFE3A6'][k % 4]))
    sc.add(ktext(400, 92, '청춘', 34, '#FFFFFF', 900, extra='stroke="#FF8FB7" stroke-width="2" paint-order="stroke"'), text(400, 116, '2026', 16, '#8A7FB8', 900, extra='letter-spacing="6"'))
    # 포즈 취하는 두 사람
    T2 = T(316)
    sc.add(P(rnd, 340, 316, T2, 'front', 'v', outfit='blazer', top='#2B3A67', hs='long', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[1], bottom='skirt'))
    sc.add(P(rnd, 452, 320, T(320), 'front', ((-40, -196), (-18, -110)), outfit='hoodie', top='#7CBF9A', hs='short', face='grin', eyes='open', skin=SKINS[2], hair=HAIRS[0]))
    sc.add(heart(400, 168, .9, '#FF5D8F'))
    # 조명 우산, 플래시
    sc.add(line(686, 300, 686, 120, '#5C6070', 4), path('M640 120 Q686 60 732 120 Z', fill='#FFFFFF', extra='stroke="#C9CDD6" stroke-width="2"'), line(686, 120, 670, 140, '#5C6070', 3))
    sc.glow(686, 118, 90, '#FFFFFF', .7)
    # 왼쪽: 즉석 인화기와 줄에 걸린 사진
    sc.add(line(96, 150, 196, 160, '#8A7F70', 1.6))
    for k in range(4):
        x, y = 110 + k * 24, 152 + k * 2.4
        sc.add(rect(x - 1, y, 2, 6, '#C9A24B'), g(rect(-10, 0, 20, 24, '#FFFFFF', 1) + rect(-8, 2, 16, 15, ['#FFD8E6', '#CFE3FF', '#FFE3A6', '#C9F0D8'][k]) + circ(-2, 9, 3, SKINS[k]) + circ(3, 9, 3, SKINS[k + 1]), 'translate(%s %s) rotate(%s)' % (f(x), f(y + 6), f((k - 1.5) * 5))))
    sc.add(tabletop(70, 220, 300, 336, 8, '#FFFFFF', fh=60, fcol='#E3DDF0'))
    sc.add(rect(110, 282, 60, 34, '#F7A8C4', 6), rect(116, 276, 48, 8, '#3A3A44', 3), rect(124, 252, 32, 26, '#FFFFFF', 2), rect(127, 255, 26, 18, '#CFE3FF'))
    # 오른쪽: 2027 봉인 상자와 엽서 쓰는 학생
    sc.add(P(rnd, 600, 344, T(344), 'side', 'write', outfit='cardigan', top='#C79A3B', hs='pony', face='smile', skin=SKINS[1], hair=HAIRS[2], flip=True, legs=False))
    sc.add(tabletop(520, 740, 318, 360, 10, '#FFFFFF', fh=70, fcol='#E3DDF0'))
    sc.add(rect(636, 278, 88, 56, '#8A5A30', 4), rect(632, 270, 96, 14, '#A36E3E', 4), rect(670, 270, 20, 64, '#E5484D'), text(680, 318, '2027', 16, '#FFF4D6', 900))
    sc.add(rect(656, 268, 36, 4, '#3A2414'))
    sc.add(paper(560, 340, 50, 32, -8, 3, '#FFF8E6'), line(578, 330, 590, 318, '#2A2A30', 2.4))
    # 사진 찍는 부원 (삼각대 카메라)
    tri = line(0, -150, -40, 0, '#3A3A44', 4) + line(0, -150, 40, 0, '#3A3A44', 4) + line(0, -150, 0, 0, '#3A3A44', 3)
    sc.add(g(tri + rect(-30, -192, 60, 40, '#2A2A30', 6) + circ(0, -172, 15, '#4A4A54') + circ(0, -172, 9, '#7CA0C8') + rect(-22, -200, 18, 10, '#2A2A30', 2), 'translate(470 560) scale(1.25)'))
    sc.add(P(rnd, 360, 640, T(640), 'back', ((-12, -150), (40, -160)), outfit='tee', top='#3B4C7A', hs='short', glasses=False))
    sc.add(sparkle(470, 316, 16, '#FFFFFF'), sparkle(496, 296, 7, '#FFFFFF'))


# ------------------------------------------------------------------ 15 인간 vs AI
def s15(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#E6EBF3', side='#D6DDEA', floor='#C2CAD8', ceil='#F4F6FA', by0=6, by1=268, vp=vp, tile='#AEB8C8')
    # 점수판
    sc.add(rect(250, 24, 300, 84, '#141826', 8), text(320, 58, 'HUMAN', 18, '#7CE0B5', 900), text(480, 58, 'AI', 18, '#FF8A8A', 900))
    sc.add(digi(320, 96, '2', 34, '#FFFFFF'), digi(400, 92, ':', 28, '#8A93AA'), digi(480, 96, '3', 34, '#FFFFFF'))
    sc.add(rect(560, 40, 140, 80, '#FFFFFF', 6, 'stroke="#B9C2D2" stroke-width="2"'), text(630, 72, '0.2s', 26, '#3E63C8', 900), text(630, 100, 'REACTION', 11, '#8A93AA', 800, extra='letter-spacing="2"'))
    # 가운데: 물병을 던지는 로봇팔
    sc.add(tabletop(140, 470, 300, 350, 18, '#F2F4F8', fh=70, fcol='#D3DAE6', edge='#FFFFFF'))
    ax, ay = 250, 322
    sc.add(rect(ax - 26, ay - 14, 52, 16, '#3A4256', 4), circ(ax, ay - 18, 14, '#F28C28'))
    sc.add(path('M%s %s L%s %s' % (f(ax), f(ay - 18), f(ax + 30), f(ay - 92)), stroke='#F28C28', sw=18), circ(ax + 30, ay - 92, 11, '#3A4256'))
    sc.add(path('M%s %s L%s %s' % (f(ax + 30), f(ay - 92), f(ax + 92), f(ay - 118)), stroke='#F28C28', sw=14), circ(ax + 92, ay - 118, 8, '#3A4256'))
    sc.add(path('M%s %s l12 -10 M%s %s l14 4' % (f(ax + 96), f(ay - 120), f(ax + 96), f(ay - 116)), stroke='#3A4256', sw=5))
    bt = g(rect(-9, -30, 18, 48, '#9FD8F2', 5, 'opacity=".9"') + rect(-5, -38, 10, 10, '#3E7BFA', 2) + rect(-9, -4, 18, 22, '#5CB8E6', 4, 'opacity=".8"'), 'translate(%s %s) rotate(150)' % (f(ax + 150), f(ay - 168)))
    sc.add(bt, motion(ax + 150, ay - 168, 40, 100, 220, '#7CA0C8', 2, 2.6))
    sc.add(path('M%s %s Q%s %s %s %s' % (f(ax + 104), f(ay - 128), f(ax + 140), f(ay - 200), f(ax + 196), f(ay - 40)), stroke='#7CA0C8', sw=2, extra='stroke-dasharray="5 6"'))
    sc.add(g(rect(-9, -30, 18, 48, '#9FD8F2', 5, 'opacity=".9"') + rect(-5, -38, 10, 10, '#3E7BFA', 2) + rect(-9, -4, 18, 22, '#5CB8E6', 4, 'opacity=".8"'), 'translate(%s %s)' % (f(ax + 196), f(ay - 4))))
    sc.add(star(ax + 222, ay - 36, 8, '#F2B630'))
    # 오른쪽: 가위바위보 로봇 손과 학생
    sc.add(tabletop(470, 720, 306, 352, 12, '#F2F4F8', fh=70, fcol='#D3DAE6', edge='#FFFFFF'))
    rx, ry = 560, 300
    sc.add(rect(rx - 20, ry - 10, 40, 14, '#3A4256', 3), rect(rx - 7, ry - 60, 14, 52, '#9AA3B8', 4))
    sc.add(rect(rx - 20, ry - 96, 40, 40, '#DDE3EE', 8, 'stroke="#9AA3B8" stroke-width="2"'))
    sc.add(g(rect(-5, -46, 10, 44, '#DDE3EE', 5, 'stroke="#9AA3B8" stroke-width="2"'), 'translate(%s %s) rotate(-14)' % (f(rx - 8), f(ry - 92))))
    sc.add(g(rect(-5, -46, 10, 44, '#DDE3EE', 5, 'stroke="#9AA3B8" stroke-width="2"'), 'translate(%s %s) rotate(14)' % (f(rx + 8), f(ry - 92))))
    sc.add(rect(rx + 30, ry - 120, 34, 22, '#2A2F3E', 4), circ(rx + 47, ry - 109, 7, '#5CB8E6'), circ(rx + 58, ry - 116, 2.4, '#7CE0B5'))
    sc.add(line(rx + 47, ry - 98, rx + 47, ry - 30, '#5C6070', 3))
    sc.glow(rx + 47, ry - 109, 30, '#5CB8E6', .4)
    fist = circ(0, 0, 13, SKINS[1]) + path('M-9 -6 L9 -6 M-9 0 L9 0', stroke=shade(SKINS[1], -.2), sw=1.6)
    sc.add(P(rnd, 690, 420, T(420), 'side', ((0, 0), (68, -150)), outfit='hoodie', top='#5B4B8A', hs='short', face='grin', skin=SKINS[1], hair=HAIRS[1], flip=True,
             hold=g(fist, 'translate(68 -150)')))
    sc.add(text(626, 222, 'VS', 22, '#E5484D', 900, extra='font-style="italic"'))
    # 응원하는 친구들
    sc.add(P(rnd, 380, 330, T(330), 'front', 'cheer', outfit='blazer', top='#2B3A67', hs='bob', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[2], legs=False))
    sc.add(P(rnd, 180, 600, T(600), 'back', 'cheerl', outfit='tee', top='#E5484D', hs='short'))
    sc.add(P(rnd, 470, 640, T(640), 'back', 'clap', outfit='cardigan', top='#3F6B5A', hs='long'))


# ------------------------------------------------------------------ 16 부릉부릉 자동차 (예지관 앞)
def s16(sc):
    rnd = sc.r
    sc.add(rect(0, 0, 800, 600, sc.lin([(0, '#7FB6E8'), (.5, '#BFDDF5'), (1, '#EAF4FB')])))
    for (cx, cy, s) in ((130, 46, 1), (660, 30, .8)):
        sc.add(g(circ(0, 0, 22, '#FFFFFF') + circ(24, 4, 18, '#FFFFFF') + circ(-24, 6, 16, '#FFFFFF') + rect(-40, 4, 82, 16, '#FFFFFF', 8), 'translate(%s %s) scale(%s)' % (cx, cy, s), 'opacity=".9"'))
    # 붉은 벽돌 건물
    br = pattern(sc, 36, 18, rect(0, 0, 36, 18, '#A9503A') + line(0, 17.5, 36, 17.5, '#C9876F', 1.4) + line(18, 0, 18, 9, '#C9876F', 1.4) + line(0, 9, 36, 9, '#C9876F', 1.4) + line(0, 9, 0, 18, '#C9876F', 1.4))
    sc.add(rect(0, 70, 800, 222, br))
    sc.add(rect(0, 64, 800, 10, '#8A3E2C'))
    for row in range(2):
        for i in range(9):
            x = 22 + i * 90
            y = 92 + row * 96
            sc.add(rect(x, y, 58, 66, '#F2EEE6', 2), rect(x + 5, y + 5, 48, 56, '#9CC4E2'), line(x + 29, y + 5, x + 29, y + 61, '#F2EEE6', 3), line(x + 5, y + 33, x + 53, y + 33, '#F2EEE6', 3))
    for x in (0, 260, 520):
        sc.add(rect(x + 120, 260, 70, 4, '#6F8F56'))
    sc.add(rect(0, 270, 800, 26, '#7FA35E'))
    for i in range(16):
        sc.add(circ(i * 52 + 20, 272, 18, '#6E9A52'))
    # 도로
    sc.add(rect(0, 296, 800, 304, '#5C6370'))
    sc.add(rect(0, 296, 800, 10, '#C9CDD6'))
    for i in range(8):
        sc.add(rect(i * 120 - 20, 470, 70, 8, '#F4F1E6', 2))
    # 출발 신호등 (불 5개)
    sc.add(rect(136, 120, 8, 200, '#3A3F4A'), rect(60, 112, 170, 46, '#1E222C', 8))
    for i in range(5):
        sc.add(circ(82 + i * 32, 135, 11, '#FF3B3B'))
        sc.glow(82 + i * 32, 135, 26, '#FF3B3B', .45)
    # 반응속도·10초 기록판
    sc.add(rect(590, 140, 150, 74, '#141826', 8), digi(665, 176, '0.214', 28, '#7CE0B5'), text(665, 202, 'REACTION', 11, '#8A93AA', 800, extra='letter-spacing="2"'))
    # 고깔
    for (x, y, s) in ((300, 340, .8), (520, 336, .8), (110, 420, 1.2), (690, 420, 1.2)):
        sc.add(g(poly([(-12, 0), (12, 0), (4, -34), (-4, -34)], '#FF7A2E') + rect(-9, -20, 18, 6, '#FFFFFF') + rect(-16, -2, 32, 5, '#E0601C', 2), 'translate(%s %s) scale(%s)' % (x, y, s)))
    # 직접 만든 전기카트와 헬멧 쓴 운전자
    kx, ky = 400, 418
    kart = (rect(-130, -40, 260, 26, '#2F4E86', 10) + rect(-120, -50, 120, 14, '#3E63C8', 6) + rect(20, -58, 70, 22, '#F2B630', 6) +
            circ(-96, -10, 30, '#22252E') + circ(-96, -10, 13, '#9AA3B8') + circ(96, -10, 30, '#22252E') + circ(96, -10, 13, '#9AA3B8') +
            line(10, -46, 36, -96, '#3A3F4A', 6) + ell(38, -98, 18, 6, '#22252E', 'transform="rotate(-20 38 -98)"') + rect(-60, -86, 40, 46, '#3A3F4A', 8))
    sc.add(ell(kx, ky + 22, 160, 14, '#000000', 'opacity=".18"'))
    drv = person(0, 0, .9, 'side', ((0, 0), (40, -128)), SKINS[1], HAIRS[0], 'short', 'jacket', '#E5484D', 'pants', '#2E3242', legs=False)
    helm = circ(4, -176, 30, '#F4F6FA') + path('M6 -186 Q34 -186 34 -166 L10 -166 Z', fill='#2A3D66') + rect(-28, -178, 18, 6, '#E5484D', 3)
    sc.add(g(kart + g(drv + helm, 'translate(-40 -8)'), 'translate(%s %s)' % (kx, ky)))
    for k in range(4):
        sc.add(line(kx - 170 - k * 18, ky - 60 + k * 16, kx - 230 - k * 30, ky - 60 + k * 16, '#FFFFFF', 4, 'opacity="%s"' % f(.8 - k * .15)))
    # 체크 깃발 든 학생과 구경꾼
    flagc = pattern(sc, 16, 16, rect(0, 0, 8, 8, '#141418') + rect(8, 8, 8, 8, '#141418') + rect(8, 0, 8, 8, '#FFFFFF') + rect(0, 8, 8, 8, '#FFFFFF'))
    flag = line(44, -200, 44, -300, '#3A3F4A', 4) + path('M44 -300 Q80 -312 112 -296 L112 -244 Q80 -258 44 -248 Z', fill=flagc)
    sc.add(P(rnd, 640, 400, 1.15, 'front', ((-34, -96), (44, -204)), outfit='hoodie', top='#2F4E86', hs='pony', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[1], hold=flag))
    sc.add(P(rnd, 230, 340, .78, 'front', 'cheer', outfit='blazer', top='#2B3A67', hs='short', face='grin', skin=SKINS[2]))
    sc.add(P(rnd, 470, 334, .72, 'front', 'clap', outfit='cardigan', top='#C79A3B', hs='bob', face='grin', eyes='happy', skin=SKINS[3]))
    sc.add(P(rnd, 60, 640, 2.0, 'back', ((-30, -96), (36, -168)), outfit='tee', top='#3F6B5A', hs='long', hold=g(rect(-2, -16, 26, 34, '#1E222C', 5) + rect(3, -10, 16, 14, '#7CE0B5', 2), 'translate(36 -170)')))


# ------------------------------------------------------------------ 17 나만의 한정선 공방
def s17(sc):
    rnd = sc.r
    T = cam(120, 300)
    vp = (400, 120)
    box_room(sc, back='#F6F1E6', side='#ECE3D0', floor='#D9CDB4', ceil='#FBF8F1', by0=6, by1=246, vp=vp, tile='#C6B897')
    sc.add(rect(110, 24, 340, 66, '#E3D6BC', 4))
    for i in range(4):
        sc.add(rect(116 + i * 84, 30, 78, 54, '#EFE5D0', 3), circ(150 + i * 84, 78, 3, '#B39B74'))
    sc.add(rect(110, 164, 340, 82, '#E3D6BC'), rect(104, 154, 352, 12, '#C9BB9E', 2), rect(236, 144, 60, 12, '#C9CDD6', 3), path('M266 144 L266 122 Q266 114 276 114', stroke='#9AA3B8', sw=5))
    sc.add(rect(560, 26, 130, 220, '#F4F6F8', 8, 'stroke="#D3DAE6" stroke-width="2"'), line(560, 106, 690, 106, '#D3DAE6', 2), rect(572, 60, 6, 34, '#B9C2D2', 3), rect(572, 126, 6, 50, '#B9C2D2', 3))
    sc.add(rect(470, 40, 76, 56, '#FFFFFF', 3, 'stroke="#E9C9A0" stroke-width="2"'), ktext(508, 64, '한정선', 14, '#C2563A', 900), text(508, 86, '× 5', 14, '#5C6B80', 900))
    glove = '#BFE3FF'
    s_ = .98
    oy = sit(300, s_)
    sc.add(P(rnd, 240, oy, s_, 'front', ((-24, -104), (30, -100)), outfit='apron', top='#E5484D', hs='bun', face='smile', eyes='happy', skin=SKINS[0], hair=HAIRS[1], legs=False, cuff=glove))
    spoon = line(30, -118, 4, -86, '#C9CDD6', 3) + ell(2, -82, 8, 5, '#FFFFFF')
    sc.add(P(rnd, 400, oy, s_, 'front', ((-16, -100), (30, -118)), outfit='apron', top='#3E7BFA', hs='short', face='o', skin=SKINS[2], hair=HAIRS[0], legs=False, cuff=glove, hold=spoon))
    box = rect(-62, -146, 124, 42, '#C2563A', 5) + rect(-56, -141, 112, 32, '#FFF4E8', 3) + ''.join(ell(-44 + k * 22, -122, 9, 7, '#FFFFFF') + ell(-44 + k * 22, -127, 7, 4, '#FFFDF6') + circ(-44 + k * 22, -130, 3.6, ['#E5484D', '#7CBF5A', '#3E4A8A', '#F2B630', '#E5484D'][k]) for k in range(5))
    sc.add(P(rnd, 568, oy, s_, 'front', ((-48, -124), (48, -124)), outfit='apron', top='#7CBF9A', hs='pony', face='grin', eyes='happy', skin=SKINS[1], hair=HAIRS[2], legs=False, cuff=glove, hold=box))
    sc.add(sparkle(640, 250, 10, '#F2B630'), sparkle(498, 240, 7, '#F2B630'))
    sc.add(tabletop(100, 700, 300, 396, 40, '#FFFFFF', fh=60, fcol='#F1E7D6', edge='#F4ECDD'))
    for k in range(5):
        x = 170 + k * 34
        sc.add(ell(x, 364, 15, 7, '#EFE7DA'), ell(x, 361, 15, 7, '#FFFFFF'))
        if k < 2:
            sc.add(ell(x, 357, 9, 4, '#FFFDF6'), circ(x, 354, 4, '#E5484D'))
    sc.add(ell(400, 352, 40, 13, '#C9D6E2'), ell(400, 349, 33, 9, '#FFFFFF'), ell(392, 346, 10, 3, '#F4F7FA'))
    sc.add(ell(512, 360, 36, 12, '#F2C4D0'), ell(512, 357, 30, 8, '#FFE3EE'))
    for k in range(7):
        sc.add(path('M%s %s q6 -11 12 0 q-6 11 -12 0' % (f(490 + (k % 4) * 12), f(354 + (k // 4) * 6)), fill='#E5484D'))
    sc.add(ell(610, 352, 32, 10, '#D9E8C9'), circ(598, 349, 7, '#7CBF5A'), circ(614, 351, 7, '#7CBF5A'), circ(606, 343, 4.4, '#3E4A8A'), circ(622, 345, 4.4, '#3E4A8A'), circ(590, 344, 4.4, '#F2B630'))
    sc.add(P(rnd, 90, 680, T(680), 'back', ((-24, -110), (30, -120)), outfit='hoodie', top='#5B4B8A', hs='long', cuff=glove))


# ------------------------------------------------------------------ 18 창문 너머 맨해튼
def s18(sc):
    rnd = sc.r
    T = cam(140, 260)
    vp = (400, 140)
    box_room(sc, back='#232741', side='#1C2036', floor='#1A1D30', ceil='#15182A', by0=6, by1=272, vp=vp, tiles=False, base='#0F1120')
    x0, y0, x1, y1 = 150, 26, 650, 270
    sc.add(rect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20, '#0E0F18', 8))
    cp = clip(sc, rect(x0, y0, x1 - x0, y1 - y0, '#000'))
    m = rect(x0, y0, x1 - x0, y1 - y0, sc.lin([(0, '#2B2E78'), (.55, '#C46A8E'), (1, '#FFB27A')]))
    # 원근 빌딩 숲 (창문처럼 보이는 화면)
    vx, vy = 400, 210
    for side in (-1, 1):
        for k in range(5):
            near = 1 - k * .18
            xa = vx + side * (40 + k * 26)
            xb = vx + side * (250 - k * 22) * 1.2
            top = 60 + k * 26
            col = shade('#2C2A55', -.1 * k)
            pts = [(xa, top + 20), (xb, top - 30 * near), (xb, 300), (xa, 300)]
            m += poly(pts, col)
            for r_ in range(6):
                for c_ in range(3):
                    t1 = (c_ + .3) / 3.4
                    wx = xa + (xb - xa) * t1
                    wy = top + 34 + r_ * 26 - 30 * near * t1 + r_ * 2
                    if rnd.random() < .55:
                        m += rect(wx - 3, wy, 6 + 4 * near, 8, '#FFD98A', 1, 'opacity=".8"')
    m += poly([(vx - 30, 300), (vx + 30, 300), (vx + 6, vy), (vx - 6, vy)], '#3A3560')
    # 손목 장치에서 나간 줄
    m += path('M386 186 Q450 110 560 76', stroke='#FFFFFF', sw=3)
    m += circ(560, 76, 6, '#FFFFFF')
    for k in range(6):
        a = -1.1 + k * .42
        m += line(560, 76, 560 + 14 * math.cos(a), 76 + 14 * math.sin(a), '#FFFFFF', 1.6)
    for k in range(9):
        yy = rnd.uniform(y0 + 10, y1 - 10)
        m += line(x0, yy, x0 + rnd.uniform(40, 120), yy, '#FFFFFF', 1.2, 'opacity=".25"')
    sc.add(g(m, extra='clip-path="%s"' % cp))
    # 웹캠 (머리 추적)
    sc.add(rect(380, 10, 40, 18, '#1A1C26', 4), circ(400, 19, 6, '#5CB8E6'), circ(412, 15, 2, '#7CE0B5'))
    sc.glow(400, 19, 26, '#5CB8E6', .4)
    # 플레이어: 몸을 기울이고 손목 장치를 내뻗음
    dev = rect(32, -226, 20, 12, '#E5484D', 4) + circ(42, -220, 3, '#FFFFFF')
    sc.add(g(P(rnd, 0, 0, T(560), 'back', ((-40, -120), (42, -228)), outfit='hoodie', top='#2F4E86', hs='short', rim='#FFB27A', hold=dev), 'translate(370 560) rotate(-8)'))
    sc.add(path('M386 186 Q400 160 412 140', stroke='#FFFFFF', sw=3))
    # 머리 추적 표시
    sc.add(rect(282, 228, 100, 100, 'none', 0, 'stroke="#7CE0B5" stroke-width="2.4" stroke-dasharray="10 7"'))
    # 구경하는 친구들
    sc.add(P(rnd, 130, 430, T(430), 'front', 'cheer', outfit='cardigan', top='#C79A3B', hs='bob', face='grin', eyes='happy', skin=SKINS[0], rim='#FFB27A'))
    sc.add(P(rnd, 680, 440, T(440), 'front', ((-14, -160), (14, -160)), outfit='blazer', top='#3B4C7A', hs='side', face='o', skin=SKINS[2]))
    sc.add(rect(0, 0, 800, 600, sc.rad([(0, '#FFB27A', .12), (1, '#FFB27A', 0)], .5, .3, .6)))
    vignette(sc, .5, '#05060C')


# ------------------------------------------------------------------ 19 수학 추리 게임실
def s19(sc):
    rnd = sc.r
    T = cam(110, 320)
    vp = (400, 110)
    box_room(sc, back='#2E3550', side='#262C44', floor='#232840', ceil='#1C2034', by0=6, by1=250, vp=vp, tiles=False, base='#151826')
    sc.add(rect(150, 40, 150, 100, '#F4EAD2', 3), text(225, 70, 'RULES', 16, '#7A4E2A', 900))
    for k in range(4):
        sc.add(line(170, 86 + k * 14, 280 - (k % 2) * 30, 86 + k * 14, '#B8A88A', 2))
    sc.add(rect(500, 36, 170, 110, '#1E2338', 4, 'stroke="#4C5578" stroke-width="2"'))
    for k, sym in enumerate(('♛', '☾', '⚔', '◆')):
        sc.add(rect(512 + k * 40, 52, 34, 46, '#F4EAD2', 3), text(529 + k * 40, 84, sym, 20, ['#C9A24B', '#5C6BC0', '#B3203A', '#3F6B5A'][k]))
    sc.add(text(585, 128, '? ? ?', 18, '#E2B8FF', 900))
    lamp(sc, 400, 70, '#FFD98A', 22, 1)
    # 둥글게 모인 책상
    cx, cy, rx, ry = 400, 360, 250, 80
    # 뒤쪽 플레이어 (앞모습)
    back_p = [(250, 'v', 'closed', 'short', '#3F6B5A', 'flat'), (400, 'face', 'closed', 'long', '#8C3B4A', 'smile'), (550, 'cards', 'open', 'bob', '#2F4E86', 'flat')]
    for (x, pose, eyes, hs, top, face) in back_p:
        yy = cy - ry * math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2))
        s_ = T(yy + 40)
        hold = ''
        if pose == 'cards':
            hold = ''.join(card(-6 + i * 7, -124, 16, 22, '#F4EAD2', -20 + i * 14, back='#5C6BC0') for i in range(3))
        sc.add(P(rnd, x, sit(yy, s_), s_, 'front', pose if pose != 'v' else ((-14, -158), (14, -158)), outfit=rnd.choice(['hoodie', 'blazer', 'cardigan']), top=top, hs=hs, eyes=eyes, face=face, legs=False, hold=hold))
    # 사회자 (뒤 가운데, 대본 들고 서 있음)
    sc.add(P(rnd, 680, 300, T(300), 'front', ((-18, -118), (26, -150)), outfit='vest', hs='side', face='grin', skin=SKINS[0], hair=HAIRS[1],
             hold=g(rect(10, -170, 30, 40, '#FFFFFF', 2) + line(15, -160, 34, -160, '#9AA3B8', 1.6) + line(15, -152, 30, -152, '#9AA3B8', 1.6), '')))
    sc.add(path('M%s %s A%s %s 0 1 0 %s %s A%s %s 0 1 0 %s %s Z' % (f(cx - rx), f(cy), f(rx), f(ry), f(cx + rx), f(cy), f(rx), f(ry), f(cx - rx), f(cy)), fill='#6E4A30'))
    sc.add(path('M%s %s A%s %s 0 1 0 %s %s A%s %s 0 1 0 %s %s Z' % (f(cx - rx + 26), f(cy), f(rx - 26), f(ry - 12), f(cx + rx - 26), f(cy), f(rx - 26), f(ry - 12), f(cx - rx + 26), f(cy)), fill='#2D6B4E'))
    sc.add(path('M%s %s A%s %s 0 0 0 %s %s L%s %s A%s %s 0 0 1 %s %s Z' % (f(cx - rx), f(cy), f(rx), f(ry), f(cx + rx), f(cy), f(cx + rx), f(cy + 30), f(rx), f(ry), f(cx - rx), f(cy + 30)), fill='#4A301E'))
    sc.glow(400, 340, 200, '#FFD98A', .22)
    # 탁자 위 카드
    for k, (x, y, r) in enumerate(((330, 356, -14), (360, 364, -4), (400, 350, 6), (440, 362, 14), (470, 352, 22))):
        if k == 2:
            sc.add(card(x, y, 26, 36, '#F4EAD2', r, text(0, 6, '♛', 16, '#C9A24B')))
        else:
            sc.add(card(x, y, 26, 36, '#F4EAD2', r, back='#5C6BC0'))
    sc.add(chip_stack(286, 380, 3, '#C9A24B', 18), chip_stack(520, 382, 2, '#C9A24B', 18))
    # 앞쪽: 손가락으로 지목하는 플레이어, 카드를 든 플레이어
    sc.add(P(rnd, 180, 640, T(640), 'back', ((-28, -96), (80, -186)), outfit='hoodie', top='#5B4B8A', hs='pony', rim='#FFD98A'))
    sc.add(P(rnd, 600, 650, T(650), 'back', ((-12, -130), (14, -134)), outfit='blazer', top='#2B3A67', hs='short', rim='#FFD98A',
             hold=''.join(card(-8 + i * 8, -150, 22, 30, '#F4EAD2', -18 + i * 12, back='#B3203A') for i in range(3))))
    sc.add(text(330, 250, '!', 40, '#FFD98A', 900))
    vignette(sc, .55, '#05060C')


# ------------------------------------------------------------------ 20 Lingua Sandwich
def s20(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#F5EFE2', side='#EAE1CD', floor='#D6C8AA', ceil='#FBF8F0', by0=6, by1=266, vp=vp, tile='#C4B48F')
    # 읽을 수 없는 메뉴판
    sc.add(rect(170, 20, 460, 150, '#26302C', 6, 'stroke="#8A6A44" stroke-width="5"'))
    sc.add(text(400, 46, 'MENU', 16, '#FFD98A', 900, extra='letter-spacing="6"'))
    rows = [('ψωμί · τυρί', 'Greek'), ('хлеб · сыр', 'Cyrillic'), ('/ˈtʃiːz/ /hæm/', 'IPA')]
    for k, (t, _) in enumerate(rows):
        sc.add(text(200, 76 + k * 28, t, 18, '#F4F1E6', 700, 'start', "'Times New Roman',serif"), line(436, 70 + k * 28, 470, 70 + k * 28, '#8A938E', 1.4, 'stroke-dasharray="2 4"'), text(600, 76 + k * 28, '?', 18, '#FFD98A', 900, 'end'))
    for k in range(6):
        bx_ = 200 + k * 26
        for i in range(2):
            for j in range(3):
                if (k * 7 + i * 3 + j) % 3:
                    sc.add(circ(bx_ + i * 7, 148 + j * 7, 2.4, '#F4F1E6'))
    sc.add(text(600, 162, '?', 18, '#FFD98A', 900, 'end'))
    # 카운터 뒤 직원 (샌드위치 만들기)
    cap = path('M-24 -190 Q0 -214 24 -190 Z', fill='#3F6B5A') + rect(-26, -192, 52, 6, '#2F5546', 3)
    sand = g(path('M-30 -4 Q0 -18 30 -4 L30 2 L-30 2 Z', fill='#E3B266') + rect(-32, 2, 64, 5, '#7CBF5A', 2) + rect(-30, 7, 60, 5, '#E5484D', 2) + rect(-30, 12, 60, 5, '#F2C94C', 2) + rect(-30, 17, 60, 7, '#E3B266', 3), 'translate(0 -128)')
    sc.add(P(rnd, 470, 320, T(320), 'front', 'hold', outfit='apron', top='#3F6B5A', hs='short', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[1], hold=cap + sand))
    sc.add(P(rnd, 620, 316, T(316), 'front', ((-30, -96), (30, -150)), outfit='apron', top='#3F6B5A', hs='pony', face='o', skin=SKINS[1], hair=HAIRS[2],
             hold=cap + g(rect(-6, -20, 12, 30, '#7CBF5A', 4) + rect(-4, -26, 8, 8, '#FFFFFF', 2) + ktext(0, 2, 'W', 9, '#FFFFFF', 900), 'translate(30 -150) rotate(-20)')))
    # 카운터와 재료통
    sc.add(tabletop(120, 700, 304, 360, 20, '#E9E2D2', fh=110, fcol='#8A5A34', edge='#FFFFFF'))
    for k, (c, n) in enumerate((('#7CBF5A', 'lettuce'), ('#E5484D', 'tomato'), ('#F2C94C', 'cheese'), ('#F2A2BC', 'ham'), ('#E3B266', 'bread'))):
        x = 200 + k * 92
        sc.add(rect(x - 34, 310, 68, 26, '#C9CDD6', 3), rect(x - 30, 312, 60, 20, c, 3))
        for i in range(5):
            sc.add(circ(x - 22 + i * 11, 318 + (i % 2) * 6, 4, shade(c, .25)))
    for x in range(140, 700, 70):
        sc.add(rect(x, 376, 56, 84, '#7A4E2A', 3))
    # 손님: 돋보기와 메모
    mag = g(circ(0, 0, 18, '#DDF1FF', 'opacity=".55" stroke="#2A2A30" stroke-width="5"') + line(12, 14, 30, 34, '#2A2A30', 7), '')
    sc.add(P(rnd, 250, 600, T(600), 'back', ((-30, -120), (40, -216)), outfit='hoodie', top='#5B4B8A', hs='bob', hold=g(mag, 'translate(36 -230)')))
    sc.add(P(rnd, 560, 640, T(640), 'back', ((-14, -130), (20, -136)), outfit='blazer', top='#2B3A67', hs='short', hold=paper(4, -150, 46, 34, -6, 3, '#FFF8E6')))
    sc.add(g(circ(0, 0, 22, '#FFFFFF') + text(0, 9, '?', 26, '#3E63C8', 900) + poly([(-8, 16), (6, 18), (-14, 30)], '#FFFFFF'), 'translate(320 300)'))


# ------------------------------------------------------------------ 21 동물의 왕국 (무릎 꿇고 밀기)
def s21(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#EEF3E2', side='#E0E8CF', floor='#CFD6B8', ceil='#F7FAF1', by0=6, by1=264, vp=vp, tile='#B9C29C')
    # 정글 장식
    for i in range(18):
        x = 96 + i * 35
        sc.add(g(path('M0 0 Q14 18 0 44 Q-14 18 0 0 Z', fill=['#3F8A4E', '#5FAE5C', '#2E7044'][i % 3]) + line(0, 2, 0, 40, '#2A5E38', 1.4), 'translate(%s 6) rotate(%s)' % (f(x), f(rnd.uniform(-18, 18)))))
    sc.add(path('M90 30 Q400 70 710 30', stroke='#6B4A2A', sw=4))
    sc.add(rect(270, 60, 260, 56, '#F2C94C', 10, 'stroke="#C9A24B" stroke-width="3"'), ktext(400, 98, '동물의 왕국', 28, '#5A3A1A', 900))
    sc.add(g(circ(0, 0, 26, '#E9A23B') + circ(0, 0, 18, '#F2C94C') + circ(-6, -4, 2.6, '#3A2414') + circ(6, -4, 2.6, '#3A2414') + path('M-4 6 Q0 9 4 6', stroke='#3A2414', sw=2), 'translate(150 160)'))
    for (x, y, r) in ((640, 150, 22), (600, 210, 14)):
        sc.add(g(path('M0 -30 Q30 -10 0 30 Q-30 -10 0 -30 Z', fill='#5FAE5C') + line(0, -26, 0, 26, '#2E7044', 2), 'translate(%s %s) rotate(30) scale(%s)' % (x, y, r / 22)))
    # 매트
    sc.add(poly([(200, 330), (600, 330), (680, 440), (120, 440)], '#3E7BFA'), poly([(214, 338), (586, 338), (660, 432), (140, 432)], '#5C9BE0'))
    sc.add(line(400, 338, 400, 432, '#FFFFFF', 3, 'opacity=".7"'))
    # 심판
    sc.add(P(rnd, 400, 330, T(330), 'front', ((-60, -170), (60, -170)), outfit='tee', top='#141418', hs='short', face='o', skin=SKINS[0], hair=HAIRS[0],
             hold=g(rect(-3, -150, 10, 6, '#C9CDD6', 2) + line(0, -146, -10, -128, '#E5484D', 1.4), '') + rect(-20, -136, 40, 4, '#FFFFFF')))
    # 무릎 꿇고 손바닥 밀기
    s_ = T(410)
    sc.add(kneeler(rnd, 320, 410, s_, False, (58, -132), outfit='hoodie', top='#E5484D', hs='short', face='grin', skin=SKINS[1], hair=HAIRS[1], bcol='#2E3242'))
    sc.add(kneeler(rnd, 480, 410, s_, True, (58, -132), outfit='hoodie', top='#3E7BFA', hs='pony', face='grin', skin=SKINS[0], hair=HAIRS[2], bcol='#2E3242'))
    sc.add(star(400, 284, 12, '#FFE3A6'), motion(400, 290, 26, 200, 340, '#FFFFFF', 1, 2.6, .9))
    # 금화 초콜릿
    sc.add(tabletop(600, 760, 300, 336, 10, '#FFFFFF', fh=60, fcol='#E8E2CC'))
    sc.add(ell(680, 316, 40, 12, '#C9A24B'), ell(680, 312, 34, 9, '#E8C46A'))
    for k in range(7):
        sc.add(circ(660 + (k % 4) * 12, 304 + (k // 4) * 8, 7, '#F2C94C', 'stroke="#C9A24B" stroke-width="1.6"'))
    # 응원하는 친구들
    sc.add(P(rnd, 160, 420, T(420), 'front', 'cheer', outfit='cardigan', top='#E5484D', hs='bob', face='grin', eyes='happy', skin=SKINS[2]))
    sc.add(P(rnd, 640, 430, T(430), 'front', 'cheerl', outfit='blazer', top='#3E7BFA', hs='side', face='grin', skin=SKINS[3]))
    sc.add(P(rnd, 54, 640, T(640), 'back', 'up', outfit='hoodie', top='#C79A3B', hs='short'))
    sc.add(P(rnd, 752, 650, T(650), 'back', 'clap', outfit='tee', top='#3F6B5A', hs='long'))


# ------------------------------------------------------------------ 23 고잉고잉 (포커)
def s23(sc):
    rnd = sc.r
    T = cam(100, 250)
    vp = (400, 100)
    box_room(sc, back='#123A3A', side='#0F3030', floor='#1A2228', ceil='#0C2626', by0=4, by1=236, vp=vp, tiles=False, base='#081A1A')
    sc.add(rect(90, 150, 620, 4, '#C9A24B'))
    # 순위표
    sc.add(rect(500, 22, 190, 118, '#0A1F1F', 6, 'stroke="#C9A24B" stroke-width="3"'), text(595, 46, 'RANKING', 15, '#FFD36B', 900, extra='letter-spacing="3"'))
    for k, (n, v) in enumerate((('♛', '1,250'), ('2', '980'), ('3', '740'))):
        sc.add(text(522, 74 + k * 24, n, 15, '#FFD36B' if k == 0 else '#B8C4C4', 900, 'start'), rect(546, 64 + k * 24, 70, 12, '#1E3A3A', 6), text(676, 75 + k * 24, v, 14, '#FFFFFF', 900, 'end'))
    sc.add(text(220, 70, '♠ ♥ ♦ ♣', 30, '#C9A24B', 900, extra='opacity=".8"'))
    lamp(sc, 400, 60, '#FFE6A8', 26, 1)
    sc.add(poly([(380, 66), (420, 66), (700, 420), (100, 420)], sc.lin([(0, '#FFE6A8', .18), (1, '#FFE6A8', 0)])))
    # 뒤쪽 플레이어들 (선글라스 포커페이스 등)
    cx, cy, rx, ry = 400, 360, 300, 96
    shades = g(rect(-22, -183, 18, 10, '#141418', 4) + rect(4, -183, 18, 10, '#141418', 4) + line(-4, -179, 4, -179, '#141418', 2), '')
    ps_ = [(210, 'flat', 'blazer', '#2B3A67', 'short', shades, ((-16, -112), (16, -112))), (400, 'smile', 'vest', '#141418', 'side', '', ((-20, -110), (30, -114))), (590, 'grin', 'hoodie', '#8C3B4A', 'long', '', 'clap')]
    for (x, face, outfit, top, hs, extra, pose) in ps_:
        yy = cy - ry * math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2))
        s_ = T(yy + 30)
        hold = extra
        if x == 210:
            hold += ''.join(card(-4 + i * 9, -118, 18, 26, '#FFFFFF', -10 + i * 20, back='#B3203A') for i in range(2))
        sc.add(P(rnd, x, sit(yy, s_), s_, 'front', pose, outfit=outfit, top=top, hs=hs, face=face, eyes='open' if x != 590 else 'happy', legs=False, hold=hold))
    # 타원 포커 테이블
    sc.add(ell(cx, cy + 10, rx + 10, ry + 12, '#2A1A10'))
    sc.add(ell(cx, cy, rx, ry, '#5A3420'), ell(cx, cy, rx - 22, ry - 14, '#1E7A4C'))
    sc.add(ell(cx, cy, rx - 70, ry - 38, 'none', 'stroke="#E9CF8A" stroke-width="2" opacity=".6"'))
    for k, (rk, su, cl) in enumerate((('A', '♠', '#141418'), ('K', '♥', '#C62D3C'), ('Q', '♦', '#C62D3C'), ('J', '♣', '#141418'), ('10', '♠', '#141418'))):
        sc.add(card(318 + k * 41, 350, 34, 46, '#FFFFFF', 0, text(0, -1, rk, 15, cl) + text(0, 15, su, 13, cl)))
    for k in range(6):
        sc.add(chip_stack(360 + (k % 3) * 40, 398 + (k // 3) * 12, rnd.randint(3, 7), ['#E5484D', '#3E7BFA', '#F2B630', '#141418'][k % 4], 24))
    sc.add(sparkle(470, 384, 9, '#FFF6D6'))
    # 올인! 칩을 미는 손 (앞쪽)
    s1 = 1.7
    sc.add(audience_back(250, 512, s1, SKINS[1], HAIRS[1], 'short', '#3B4C7A', '#FFE6A8', chair=False))
    sc.add(arm_to(250 + 24 * s1, 512 - 34 * s1, 330, 424, '#3B4C7A', SKINS[1], 20, 8, -1), arm_to(250 - 24 * s1, 512 - 34 * s1, 270, 432, '#3B4C7A', SKINS[1], 20, 8, 1))
    for k in range(4):
        sc.add(chip_stack(282 + k * 16, 430 - (k % 2) * 8, 5 + k, ['#F2B630', '#E5484D', '#3E7BFA', '#141418'][k], 22))
    sc.add(text(250, 334, 'ALL IN', 20, '#FFD36B', 900, extra='font-style="italic" stroke="#5A3A10" stroke-width="3" paint-order="stroke"'))
    sc.add(audience_back(600, 574, 1.74, SKINS[4], HAIRS[3], 'bob', '#E9E4DA', '#FFE6A8', chair=False))
    vignette(sc, .5, '#020808')


# ------------------------------------------------------------------ 24 기상곡 노래방
def s24(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#241A44', side='#1D1538', floor='#1A1430', ceil='#150F2A', by0=6, by1=270, vp=vp, tiles=False, base='#0F0A20')
    # 미러볼 빛줄기
    for k, (ang, col) in enumerate(((-150, '#FF5D8F'), (-120, '#5EC8FF'), (-60, '#FFD25E'), (-30, '#7CE0B5'), (-95, '#B48CFF'))):
        a = math.radians(-ang)
        sc.add(poly([(400, 30), (400 + 700 * math.cos(a) - 40, 30 + 700 * math.sin(a)), (400 + 700 * math.cos(a) + 40, 30 + 700 * math.sin(a))], sc.lin([(0, col, .35), (1, col, 0)], .5, 0, .5, 1)))
    sc.add(line(400, 0, 400, 14, '#9AA3B8', 2), circ(400, 30, 17, '#C9CDD6'))
    for i in range(4):
        for j in range(4):
            sc.add(rect(388 + i * 6, 18 + j * 6, 5, 5, ['#FFFFFF', '#B9C2D2'][(i + j) % 2]))
    # 노래방 화면 (가사 막대)
    x0, y0, x1, y1 = 190, 60, 610, 250
    sc.add(rect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20, '#0B0818', 8))
    sc.add(rect(x0, y0, x1 - x0, y1 - y0, sc.lin([(0, '#FF9A6B'), (.5, '#FFC78A'), (1, '#8E7CC3')])))
    sc.add(circ(400, 190, 60, '#FFE7A8'), rect(x0, 190, x1 - x0, 60, sc.lin([(0, '#6E5AA8'), (1, '#3B2E6B')])))
    for k in range(5):
        sc.add(line(400 + (k - 2) * 50, 150, 400 + (k - 2) * 90, 120, '#FFE7A8', 3, 'opacity=".6"'))
    sc.add(rect(x0 + 30, 196, 360, 18, '#FFFFFF', 9, 'opacity=".9"'), rect(x0 + 30, 196, 220, 18, '#3E7BFA', 9))
    sc.add(rect(x0 + 60, 222, 300, 14, '#FFFFFF', 7, 'opacity=".75"'))
    for k in range(4):
        sc.add(note(x0 + 40 + k * 110, 100 + (k % 2) * 20, .9, '#FFFFFF'))
    sc.add(text(x0 + 16, y0 + 22, '♪ 98', 14, '#FFFFFF', 900, 'start'))
    # 투표함 (해 뜨는 아이콘 = 기상곡)
    sc.add(rect(626, 250, 90, 70, '#F4F1E6', 6), rect(646, 246, 50, 8, '#3A3046', 3), path('M646 300 A25 25 0 0 1 696 300 Z', fill='#FFB13B'))
    for k in range(5):
        a = math.pi + k * math.pi / 4
        sc.add(line(671 + 30 * math.cos(a), 300 + 30 * math.sin(a), 671 + 38 * math.cos(a), 300 + 38 * math.sin(a), '#FFB13B', 3))
    sc.add(line(640, 304, 702, 304, '#3E7BFA', 3), rect(650, 232, 22, 28, '#FFFFFF', 2, 'transform="rotate(-12 661 246)"'))
    # 가수 둘
    mic = g(rect(4, -172, 9, 22, '#2A2A30', 3) + circ(8.5, -178, 9, '#C9CDD6'), '')
    sc.add(P(rnd, 330, 420, T(420), 'front', 'mic', outfit='hoodie', top='#FF5D8F', hs='long', face='sing', eyes='closed', skin=SKINS[0], hair=HAIRS[1], hold=mic))
    sc.add(P(rnd, 470, 426, T(426), 'front', ((-44, -226), (8, -160)), outfit='blazer', top='#2B3A67', hs='short', face='sing', eyes='happy', skin=SKINS[2], hair=HAIRS[0], hold=mic))
    for (x, y, c) in ((270, 230, '#FFD25E'), (520, 220, '#7CE0B5'), (560, 260, '#FF8FB7')):
        sc.add(note(x, y, 1.2, c))
    # 응원봉, 탬버린
    tamb = g(circ(0, 0, 18, 'none', 'stroke="#E5484D" stroke-width="6"') + ''.join(circ(18 * math.cos(k * 1.05), 18 * math.sin(k * 1.05), 4, '#F2C94C') for k in range(6)), '')
    sc.add(P(rnd, 130, 470, T(470), 'front', ((-34, -96), (44, -216)), outfit='cardigan', top='#7CBF9A', hs='pony', face='grin', eyes='happy', skin=SKINS[1], hold=g(tamb, 'translate(44 -230)')))
    stick = lambda c: line(0, 0, 0, -50, c, 8) + line(0, 0, 0, -50, '#FFFFFF', 3)
    sc.add(P(rnd, 230, 640, T(640), 'back', ((-40, -230), (36, -100)), outfit='hoodie', top='#3B4C7A', hs='bob', rim='#FF8FB7', hold=g(stick('#5EC8FF'), 'translate(-40 -232) rotate(-20)')))
    sc.add(P(rnd, 600, 640, T(640), 'back', ((-34, -100), (44, -230)), outfit='tee', top='#5B4B8A', hs='short', rim='#FF8FB7', hold=g(stick('#FF5D8F'), 'translate(44 -232) rotate(20)')))
    sc.glow(400, 160, 260, '#FF9A6B', .14)
    vignette(sc, .45, '#05030F')


SCENES = {13: s13, 14: s14, 15: s15, 16: s16, 17: s17, 18: s18, 19: s19, 20: s20, 21: s21, 23: s23, 24: s24}
