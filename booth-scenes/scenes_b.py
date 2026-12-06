# 부스 체험 장면 2
import math
from scenelib import *
from props import *


def cam(vpy, c):
    return lambda yf: max(.2, (yf - vpy) / c)


# ------------------------------------------------------------------ 3 빠스(PASS) 혹은 Fail
def s03(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#E8F1EC', side='#D9E6DF', floor='#C5D2CC', ceil='#F5F8F6', by0=8, by1=280, vp=vp, tile='#B2C1BA')
    sidewin(sc, True, '#BFE0F2', vp=vp, by0=8, by1=280)
    # 벽: 세포 포스터, O/X 퀴즈판, DNA 포스터
    sc.add(rect(118, 46, 120, 130, '#FFFFFF', 4, 'stroke="#C8D4CE" stroke-width="2"'))
    sc.add(ell(178, 112, 46, 40, '#CFEFD9'), ell(178, 112, 46, 40, 'none', 'stroke="#5FBF86" stroke-width="3"'), circ(172, 108, 13, '#8E7CC3'), ell(200, 128, 10, 5, '#F2A65A'), ell(158, 132, 8, 4, '#F2A65A'), circ(196, 96, 4, '#5FBF86'))
    sc.add(rect(300, 34, 200, 128, '#FDFDFB', 6, 'stroke="#BFC9C4" stroke-width="3"'))
    sc.add(text(400, 70, 'QUIZ', 24, '#2E3A36', 900, extra='letter-spacing="3"'))
    sc.add(circ(355, 116, 26, 'none', 'stroke="#3E7BFA" stroke-width="9"'))
    sc.add(path('M424 92 L468 140 M468 92 L424 140', stroke='#E5484D', sw=9))
    sc.add(rect(566, 40, 96, 150, '#FFFFFF', 4, 'stroke="#C8D4CE" stroke-width="2"'))
    for k in range(9):
        y = 54 + k * 15
        dx = 24 * math.sin(k * .8)
        sc.add(line(614 - dx, y, 614 + dx, y, '#9AA8C4', 2.2), circ(614 - dx, y, 4, '#E5484D'), circ(614 + dx, y, 4, '#3E7BFA'))
    # 진행자 (PASS 판을 듦) - 실험대 뒤
    paddle = line(44, -200, 44, -248, '#7A5A3A', 5) + circ(44, -282, 40, '#2EBE6A') + circ(44, -282, 33, 'none', 'stroke="#FFFFFF" stroke-width="3"') + text(44, -274, 'PASS', 22, '#FFFFFF', 900)
    sc.add(P(rnd, 470, 312, T(312), 'front', ((-30, -96), (44, -204)), outfit='labcoat', top='#E9E4DA', hs='short', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[2], hold=paddle))
    sc.add(P(rnd, 600, 306, T(306), 'front', ((-14, -112), (14, -112)), outfit='apron', top='#3F6B5A', hs='bun', face='smile', skin=SKINS[3], hair=HAIRS[0],
             hold=g(ell(0, -110, 26, 8, '#FFFFFF') + ell(0, -113, 18, 5, '#E8A23A'), '')))
    # 검은 실험대
    sc.add(tabletop(180, 640, 300, 350, 26, '#2B3038', fh=74, fcol='#F2F4F3', edge='#454C57'))
    for xx in range(200, 640, 110):
        sc.add(rect(xx, 358, 100, 60, '#E4E9E7', 3), circ(xx + 50, 372, 3, '#9AA4A0'))
    # 빠스 접시
    sc.add(ell(352, 330, 70, 16, '#FFFFFF'), ell(352, 328, 58, 12, '#F4EFE6'))
    for k in range(9):
        px, py = 316 + (k % 5) * 17 + rnd.uniform(-3, 3), 322 + (k // 5) * 8 + rnd.uniform(-2, 2)
        sc.add(poly([(px - 9, py + 4), (px - 6, py - 6), (px + 7, py - 7), (px + 10, py + 3), (px + 2, py + 8)], '#E39A2E'), path('M%s %s L%s %s' % (f(px - 4), f(py - 3), f(px + 4), f(py - 4)), stroke='#FFE3A0', sw=2))
    for k in range(3):
        sc.add(path('M%s 300 Q%s 286 %s 272' % (f(330 + k * 20), f(338 + k * 20), f(330 + k * 20)), stroke='#FFFFFF', sw=2.4, extra='opacity=".6"'))
    sc.add(rect(458, 318, 48, 30, '#FFFFFF', 3), line(464, 326, 498, 326, '#9AA3B8', 1.6), line(464, 334, 490, 334, '#9AA3B8', 1.6))
    # 젓가락으로 빠스를 들어 올리는 학생 (설탕 실)
    hx, hy = 300, 176
    sc.add(P(rnd, 226, 440, T(440), 'side', ((0, 0), ((hx - 226) / T(440) - 4, (hy - 440) / T(440) + 6)), outfit='hoodie', top='#D8763C', hs='bob', face='o', eyes='open', skin=SKINS[1], hair=HAIRS[1]))
    sc.add(line(hx - 6, hy + 8, hx + 18, hy - 22, '#C49A6C', 2.4), line(hx - 2, hy + 10, hx + 22, hy - 18, '#C49A6C', 2.4))
    sc.add(poly([(hx + 10, hy - 26), (hx + 26, hy - 30), (hx + 32, hy - 16), (hx + 20, hy - 8), (hx + 8, hy - 14)], '#E39A2E'), path('M%s %s L%s %s' % (f(hx + 14), f(hy - 24), f(hx + 26), f(hy - 26)), stroke='#FFE3A0', sw=2.4))
    for k in range(7):
        x0 = hx + 12 + k * 3
        x1 = 330 + k * 7
        sc.add(path('M%s %s Q%s %s %s %s' % (f(x0), f(hy - 10), f((x0 + x1) / 2 + rnd.uniform(-14, 14)), f((hy + 322) / 2), f(x1), f(322)), stroke='#FFD27A', sw=1.1 + (k % 2) * .5, extra='opacity=".85"'))
    sc.add(sparkle(hx + 30, hy + 40, 7, '#FFF6D6'), sparkle(hx + 52, hy + 92, 5, '#FFF6D6'), sparkle(hx + 18, hy + 120, 4, '#FFF6D6'))
    # 앞쪽 친구들
    sc.add(P(rnd, 560, 612, T(612), 'back', 'cheer', outfit='blazer', top='#2B3A67', hs='short'))
    sc.add(P(rnd, 92, 600, T(600), 'back', 'clap', outfit='cardigan', top='#8C3B4A', hs='long'))


# ------------------------------------------------------------------ 4 한 판만 하고 가요
def s04(sc):
    rnd = sc.r
    T = cam(140, 250)
    vp = (400, 140)
    box_room(sc, back='#FFF3E0', side='#F6E3C8', floor='#D7C3A3', ceil='#FFF8EE', by0=8, by1=282, vp=vp, tile='#C4AD88')
    # 줄무늬 차양
    for i in range(14):
        x = 90 + i * 620 / 14
        sc.add(rect(x, 8, 620 / 14 + .5, 34, '#E5484D' if i % 2 == 0 else '#FFFFFF'))
        sc.add(path('M%s 42 Q%s 58 %s 42 Z' % (f(x), f(x + 310 / 14), f(x + 620 / 14)), fill='#E5484D' if i % 2 == 0 else '#FFFFFF'))
    sc.add(rect(90, 6, 620, 4, '#C2343F'))
    # 풍선 벽
    sc.add(rect(196, 66, 300, 196, '#2E3B6E', 8), rect(204, 74, 284, 180, '#3A4A86', 6))
    cols = ['#FF5D8F', '#FFD25E', '#5EC8FF', '#7CE0B5', '#B48CFF', '#FF8A4C']
    popped = {(1, 2), (3, 1), (2, 4)}
    for j in range(4):
        for i in range(6):
            x, y = 230 + i * 47, 98 + j * 44
            if (j, i) in popped:
                sc.add(star(x, y + 2, 13, '#FFE9A8', 'opacity=".9"'))
                continue
            c = cols[(i + j * 2) % 6]
            sc.add(ell(x, y, 16, 19, c), poly([(x - 3, y + 19), (x + 3, y + 19), (x, y + 24)], shade(c, -.2)), ell(x - 5, y - 7, 4, 6, '#FFFFFF', 'opacity=".55"'))
    for (dx, dy) in ((276, 142), (418, 186), (372, 100)):
        sc.add(line(dx, dy, dx + 16, dy + 6, '#2A2A30', 2.4), poly([(dx + 16, dy + 6), (dx + 26, dy + 2), (dx + 24, dy + 12)], '#FF5D8F'))
    # 날아가는 다트와 터지는 풍선
    sc.add(star(371, 184, 26, '#FFF2B8'), star(371, 184, 14, '#FFFFFF'))
    for k in range(6):
        a = k * math.pi / 3 + .3
        sc.add(line(371 + 22 * math.cos(a), 184 + 22 * math.sin(a), 371 + 36 * math.cos(a), 184 + 36 * math.sin(a), '#FFD25E', 3))
    sc.add(line(330, 214, 352, 200, '#2A2A30', 2.6), poly([(352, 200), (362, 190), (360, 202)], '#5EC8FF'))
    sc.add(path('M300 238 Q314 224 328 216', stroke='#FFFFFF', sw=2.4, extra='stroke-dasharray="4 5"'))
    # 오른쪽 상품 선반 (인형, 과자)
    sc.add(rect(540, 70, 150, 200, '#B07A48', 4))
    for k in range(3):
        y = 132 + k * 64
        sc.add(rect(540, y, 150, 8, '#8A5A30'))
    for k, (x, y) in enumerate([(566, 130), (614, 130), (662, 130), (566, 194), (614, 194), (662, 194)]):
        if k % 3 == 1:
            sc.add(bunny(x, y - 14, .9))
        else:
            sc.add(bear(x, y - 14, .9, ['#C8946A', '#E8B4C8', '#9CC8E8'][k % 3]))
    for k in range(4):
        sc.add(rect(552 + k * 34, 220, 26, 36, ['#FF5D8F', '#FFD25E', '#5EC8FF', '#7CE0B5'][k], 3), rect(552 + k * 34, 220, 26, 6, '#FFFFFF', 2, 'opacity=".5"'))
    # 왼쪽: 롤러 볼러 경사로
    sc.add(poly([(96, 290), (176, 290), (210, 420), (40, 420)], '#3E7BFA'), poly([(106, 296), (166, 296), (190, 410), (60, 410)], '#6FA7FF'))
    for r_, y_ in ((22, 316), (14, 316)):
        sc.add(ell(136, y_, r_, r_ * .4, 'none', 'stroke="#FFFFFF" stroke-width="3"'))
    sc.add(ell(136, 316, 6, 2.6, '#22264A'), circ(128, 380, 11, '#FFD25E'), circ(124, 376, 3.5, '#FFFFFF', 'opacity=".7"'))
    # 사람들
    sc.add(P(rnd, 620, 330, T(330), 'front', 'hold', outfit='apron', top='#E5484D', hs='pony', face='grin', eyes='happy', skin=SKINS[0],
             hold=bear(0, -100, 1.5, '#C8946A')))
    sc.add(P(rnd, 200, 470, T(470), 'side', ((0, 0), (40, -214)), outfit='hoodie', top='#7CBF9A', hs='short', face='grin', skin=SKINS[2]))
    dart = g(line(0, 0, 18, -8, '#2A2A30', 3) + poly([(-2, 0), (-10, 6), (-8, -4)], '#FFD25E'), 'translate(56 -232) rotate(-30)')
    sc.add(P(rnd, 360, 520, T(520), 'back', ((-30, -96), (52, -226)), outfit='blazer', top='#2B3A67', hs='long', hold=dart))
    sc.add(P(rnd, 610, 640, T(640), 'back', 'clap', outfit='cardigan', top='#C79A3B', hs='bob'))


# ------------------------------------------------------------------ 5 수학 퍼즐 방탈출 (쉬움·중간·어려움)
def s05(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#DCEBF5', side='#CBDDEA', floor='#B5C8D6', ceil='#EEF5FA', by0=8, by1=270, vp=vp, tile='#A2B6C6')
    for i in range(16):
        x, y = rnd.uniform(96, 700), rnd.uniform(14, 60)
        sc.add(sparkle(x, y, rnd.uniform(3, 7), '#FFFFFF', 'opacity=".8"'))
    # 세 개의 문
    for k, (x0, n, col) in enumerate(((128, 1, '#7CC8F0'), (334, 2, '#5C9BE0'), (540, 3, '#3E63C8'))):
        sc.add(rect(x0 - 8, 66, 148, 206, '#F4F8FB', 4), rect(x0, 74, 132, 198, col, 3))
        sc.add(rect(x0 + 12, 86, 108, 70, shade(col, .18), 3), rect(x0 + 12, 168, 108, 90, shade(col, .1), 3))
        sc.add(circ(x0 + 112, 182, 6, '#F2C230'))
        sc.add(rect(x0 + 20, 38, 92, 24, '#FFFFFF', 12))
        for i in range(n):
            sc.add(star(x0 + 66 + (i - (n - 1) / 2) * 22, 50, 9, '#F2B630'))
        lk = g(rect(-10, -4, 20, 16, '#C9A24B', 3) + path('M-6 -4 L-6 -10 A6 6 0 0 1 6 -10 L6 -4', stroke='#9AA0AE', sw=3), 'translate(%s 200)' % f(x0 + 112))
        sc.add(lk)
    # 타이머
    sc.add(rect(352, 14, 96, 20, '#10161F', 4), digi(400, 30, '09:41', 17, '#FF5A6A'))
    sc.glow(400, 24, 50, '#FF5A6A', .25)
    # 탁자, 자물쇠 상자, 퍼즐지
    sc.add(P(rnd, 470, 296, T(296), 'front', 'chin', outfit='hoodie', top='#5B4B8A', hs='bob', face='flat', eyes='open', skin=SKINS[1], hair=HAIRS[0]))
    sc.add(tabletop(200, 620, 300, 360, 24, '#E9EEF2', fh=56, fcol='#C2CDD6', edge='#FFFFFF'))
    sc.add(rect(364, 286, 84, 48, '#8A5A30', 5), rect(364, 278, 84, 14, '#A36E3E', 5), rect(398, 300, 16, 16, '#C9A24B', 3))
    sc.add(path('M402 300 L402 293 A4 4 0 0 1 410 293 L410 300', stroke='#9AA0AE', sw=2.4))
    sc.add(rect(394, 316, 24, 10, '#22262E', 2), digi(406, 324, '3 1 4', 8, '#7CE0B5'))
    sc.add(paper(280, 330, 70, 46, -8, 0), paper(530, 332, 66, 44, 6, 0))
    for i in range(4):
        for j in range(3):
            sc.add(rect(256 + i * 12, 316 + j * 12, 11, 11, 'none', 0, 'stroke="#5C6B80" stroke-width="1" transform="rotate(-8 280 330)"'))
    sc.add(text(280, 336, '?', 14, '#E5484D', 900, extra='transform="rotate(-8 280 330)"'))
    sc.add(text(530, 338, 'Σ', 16, '#3E63C8', 900, extra='transform="rotate(6 530 332)"'))
    sc.add(circ(560, 312, 12, 'none', 'stroke="#2A2A30" stroke-width="4"'), line(568, 320, 584, 334, '#2A2A30', 5))
    # 학생들
    sc.add(P(rnd, 236, 430, T(430), 'side', 'write', outfit='blazer', top='#2B3A67', hs='side', face='smile', skin=SKINS[0], hair=HAIRS[1], legs=True))
    sc.add(P(rnd, 600, 600, T(600), 'back', ((-30, -90), (-6, -232)), outfit='hoodie', top='#3F6B5A', hs='pony'))
    sc.add(P(rnd, 128, 620, T(620), 'back', 'point', outfit='cardigan', top='#C79A3B', hs='short'))
    tint(sc, '#BFE4FF', .08)


# ------------------------------------------------------------------ 6 타로앤티
def s06(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#3B2A5C', side='#30224D', floor='#2A2040', ceil='#241B38', by0=6, by1=270, vp=vp, tiles=False, base='#1A1230')
    # 커튼과 별 장식
    for i in range(9):
        x = 96 + i * 68
        sc.add(path('M%s 6 Q%s 140 %s 270 L%s 270 Q%s 140 %s 6 Z' % (f(x), f(x + 10), f(x), f(x + 60), f(x + 50), f(x + 60)), fill='#46336B' if i % 2 else '#402F63'))
    fairy_lights(sc, 96, 20, 704, 24, 26, 22)
    for (x, y, r) in ((170, 90, 10), (620, 70, 12), (540, 150, 7), (240, 160, 6), (690, 180, 8)):
        sc.add(star(x, y, r, '#FFE3A6', 'opacity=".85"'))
    sc.add(path('M120 60 A34 34 0 1 0 156 104 A26 26 0 1 1 120 60 Z', fill='#FFE3A6', extra='opacity=".9"'))
    # 점술가 (망토)
    sc.add(P(rnd, 400, 322, T(322), 'front', ((-40, -96), (40, -96)), outfit='cloak', top='#6B3FA0', hs='long', face='smile', eyes='closed', skin=SKINS[0], hair=HAIRS[0]))
    # 둥근 탁자, 수정구, 카드 세 장
    sc.add(round_table(400, 318, 220, 58, '#5A2E7A', 140, '#6E3C92'))
    sc.add(path('M180 318 Q400 420 620 318', stroke='#E9CF8A', sw=3, extra='opacity=".6"'))
    sc.glow(400, 268, 110, '#B8F0FF', .45)
    sc.add(ell(400, 302, 30, 8, '#2A1E3A'), circ(400, 270, 32, sc.rad([(0, '#F2FDFF'), (.6, '#9FD8F2'), (1, '#5A7FD0')], .4, .35, .7)), ell(390, 258, 10, 6, '#FFFFFF', 'opacity=".7"'))
    syms = [('☀', '#F2B630'), ('☾', '#8E9CF0'), ('★', '#E5484D')]
    for k, (sx, rot) in enumerate(((302, -8), (400, 0), (498, 8))):
        y = 344 if k != 1 else 352
        lift = -10 if k == 1 else 0
        sc.add(card(sx, y + lift, 46, 66, '#FFF7E6', rot, rect(-17, -27, 34, 54, 'none', 3, 'stroke="#C9A24B" stroke-width="1.6"') + text(0, 8, syms[k][0], 24, syms[k][1])))
    sc.add(sparkle(424, 316, 7, '#FFF2C2'), sparkle(380, 312, 5, '#FFF2C2'))
    # 촛불
    for cx in (226, 574):
        sc.add(rect(cx - 7, 296, 14, 26, '#FFF3E0', 2), path('M%s 296 Q%s 282 %s 274 Q%s 284 %s 296 Z' % (f(cx - 4), f(cx - 5), f(cx), f(cx + 5), f(cx + 4)), fill='#FFC24A'))
        sc.glow(cx, 284, 40, '#FFC24A', .45)
    # 밀크티
    sc.add(g(rect(-13, -36, 26, 38, '#E9D2B4', 4) + rect(-13, -36, 26, 8, '#FFFFFF', 3, 'opacity=".5"') + circ(-5, -6, 3, '#3A2418') + circ(4, -10, 3, '#3A2418') + circ(0, -2, 3, '#3A2418') + line(4, -36, 10, -56, '#E5484D', 3.4), 'translate(610 338)'))
    # 손님들 (앞쪽, 몸을 기울여 카드를 봄)
    sc.add(g(audience_back(0, 0, 1.6, SKINS[2], HAIRS[1], 'long', '#E9E4DA', '#FFD9A8', chair=False), 'translate(250 500) rotate(8)'))
    sc.add(g(audience_back(0, 0, 1.66, SKINS[4], HAIRS[3], 'short', '#3B4C7A', '#FFD9A8', chair=False), 'translate(556 512) rotate(-6)'))
    sc.add(arm_to(556 - 30, 512 - 50, 612, 330, '#3B4C7A', SKINS[4], 18, 10, -1))
    vignette(sc, .5, '#0E0820')


# ------------------------------------------------------------------ 8 AI 연애 시뮬레이터
def s08(sc):
    rnd = sc.r
    T = cam(140, 260)
    vp = (400, 140)
    box_room(sc, back='#F3EAF2', side='#E8DBE7', floor='#D2C4D2', ceil='#FBF6FA', by0=8, by1=278, vp=vp, tile='#BFAFC0')
    fairy_lights(sc, 92, 16, 708, 18, 16, 18, ('#FFB3D1', '#FFE3A6', '#FFFFFF'))
    # 큰 화면: 연애 게임
    x0, y0, x1, y1 = 196, 40, 604, 262
    sc.add(rect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20, '#22232C', 10))
    cp = clip(sc, rect(x0, y0, x1 - x0, y1 - y0, '#000'))
    m = rect(x0, y0, x1 - x0, y1 - y0, sc.lin([(0, '#FFD3E6'), (1, '#FFF2DA')]))
    for i in range(12):
        m += circ(rnd.uniform(x0, x1), rnd.uniform(y0, y1 - 60), rnd.uniform(3, 7), '#FFFFFF', 'opacity=".55"')
    for i in range(5):
        m += heart(rnd.uniform(x0 + 20, x1 - 20), rnd.uniform(y0 + 20, y1 - 80), rnd.uniform(.5, .9), '#FF8FB7', 'opacity=".6"')
    m += rect(x0, y0 + 128, x1 - x0, 94, '#F7C6D9', extra='opacity=".5"')
    # 화면 속 캐릭터 (평범한 학생 일러스트)
    m += person(400, 316, .9, 'front', ((-24, -98), (30, -150)), SKINS[0], '#6B3A2A', 'long', 'blazer', '#2F4E86', 'skirt', '#2B3A67', face='smile', eyes='happy', legs=False)
    m += heart(470, 112, 1.2, '#FF5D8F')
    m += rect(x0 + 16, y1 - 62, x1 - x0 - 32, 50, '#FFFFFF', 10, 'opacity=".93"')
    m += rect(x0 + 28, y1 - 72, 84, 18, '#FF5D8F', 9) + text(x0 + 70, y1 - 59, 'AI', 12, '#FFFFFF', 900)
    m += rect(x0 + 32, y1 - 44, 220, 5, '#B9A3B3', 2.5) + rect(x0 + 32, y1 - 32, 160, 5, '#B9A3B3', 2.5)
    m += rect(x1 - 130, y1 - 50, 104, 14, '#FFE3EE', 7, 'stroke="#FF8FB7" stroke-width="1.4"') + rect(x1 - 130, y1 - 31, 104, 14, '#FFE3EE', 7, 'stroke="#FF8FB7" stroke-width="1.4"')
    # 호감도
    m += rect(x0 + 16, y0 + 14, 150, 20, '#FFFFFF', 10, 'opacity=".9"') + heart(x0 + 30, y0 + 23, .55, '#FF3D7F') + rect(x0 + 44, y0 + 20, 112, 8, '#FFD3E6', 4) + rect(x0 + 44, y0 + 20, 82, 8, '#FF3D7F', 4)
    sc.add(g(m, extra='clip-path="%s"' % cp))
    sc.add(rect(380, y1 + 10, 40, 20, '#22232C'), rect(340, y1 + 26, 120, 8, '#22232C', 4))
    # 로봇 축구 (오른쪽 작은 경기장)
    sc.add(tabletop(612, 770, 290, 330, 14, '#3FAF6A', fh=40, fcol='#2B7A4A', edge='#FFFFFF'))
    sc.add(line(691, 292, 691, 330, '#FFFFFF', 1.6), ell(691, 311, 14, 5, 'none', 'stroke="#FFFFFF" stroke-width="1.6"'))
    for (rx, col) in ((652, '#E5484D'), (730, '#3E7BFA')):
        sc.add(rect(rx - 10, 298, 20, 14, col, 4), circ(rx - 6, 314, 3.4, '#22232C'), circ(rx + 6, 314, 3.4, '#22232C'), rect(rx - 5, 300, 10, 4, '#FFFFFF', 2))
    sc.add(circ(700, 312, 4.4, '#FFFFFF'))
    # 두 사람 한 팀: 마이크로 말하기, 응원
    sc.add(P(rnd, 316, 560, T(560), 'back', 'mic', outfit='hoodie', top='#5B4B8A', hs='short', hold=g(rect(4, -172, 9, 22, '#2A2A30', 3) + circ(8.5, -178, 9, '#3A3A44'), '')))
    sc.add(P(rnd, 500, 574, T(574), 'back', 'cheerl', outfit='cardigan', top='#FF8FB7', hs='long'))
    for i, (hx, hy) in enumerate(((356, 300), (300, 270), (380, 250))):
        sc.add(heart(hx, hy, .5 + i * .15, '#FF5D8F', 'opacity=".85"'))


# ------------------------------------------------------------------ 9 메이드 수학 카페
def s09(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#FFF0F3', side='#F8E1E7', floor='#E7CFC9', ceil='#FFF7F8', by0=8, by1=250, vp=vp, tiles=False)
    ck = pattern(sc, 44, 44, rect(0, 0, 44, 44, '#E9D3CC') + rect(0, 0, 22, 22, '#D9BDB4') + rect(22, 22, 22, 22, '#D9BDB4'))
    sc.add(poly([(0, 285), (90, 250), (710, 250), (800, 285), (800, 600), (0, 600)], ck))
    bunting(sc, 96, 18, 704, 18, 14, ('#FF8FB7', '#FFFFFF', '#FFD25E', '#9CC8F0'), 14, 18)
    fairy_lights(sc, 96, 46, 704, 46, 10, 18)
    blackboard(sc, 262, 70, 276, 128, '#2E3B36', '#C9A27A')
    sc.add(chalk(400, 98, 'MENU', 20, '#FFD6E4'))
    sc.add(chalk(318, 136, 'π', 28, '#FFFFFF'), chalk(400, 138, '∫ dx', 20, '#FFFFFF'), chalk(482, 136, '√', 28, '#FFFFFF'))
    sc.add(chalk(318, 180, 'pie', 13, '#FFE3A6'), chalk(400, 180, 'latte', 13, '#FFE3A6'), chalk(482, 180, 'tea', 13, '#FFE3A6'))
    sc.add(heart(520, 188, .6, '#FF8FB7'))
    sc.add(rect(124, 96, 76, 96, '#FFFFFF', 4, 'stroke="#F2C4D0" stroke-width="3"'), text(162, 140, 'Q', 28, '#FF5D8F', 900), text(162, 172, '?!', 17, '#5C6B80', 900))
    sc.add(rect(600, 92, 80, 96, '#FFFFFF', 4, 'stroke="#F2C4D0" stroke-width="3"'))
    for i in range(3):
        for j in range(3):
            sc.add(rect(613 + i * 19, 108 + j * 19, 17, 17, '#FDE7EE' if (i + j) % 2 else '#FFFFFF', 2, 'stroke="#F2C4D0" stroke-width="1"'))
    sc.add(text(641, 131, '4', 12, '#5C6B80', 900), text(622, 150, '9', 12, '#5C6B80', 900), text(660, 169, '2', 12, '#5C6B80', 900))
    # 뒤쪽 메이드: 퀴즈 카드
    band = path('M-24 -190 Q0 -206 24 -190', stroke='#FFFFFF', sw=5) + path('M-14 -198 L-20 -210 L-6 -204 Z', fill='#FFFFFF') + path('M14 -198 L20 -210 L6 -204 Z', fill='#FFFFFF')
    sc.add(P(rnd, 660, 292, T(292), 'front', 'cards', outfit='maid', top='#2A2A35', bottom='skirt', bcol='#2A2A35', hs='pony', face='smile', skin=SKINS[1], hair=HAIRS[0],
             hold=band + card(0, -122, 30, 40, '#FFFFFF', -6, text(0, 6, '∑', 18, '#FF5D8F', 900))))
    # 손님 테이블: 퍼즐 푸는 두 사람
    s_ = .92
    sc.add(P(rnd, 236, sit(318, s_), s_, 'front', 'write', outfit='blazer', top='#2B3A67', hs='short', face='o', skin=SKINS[0], hair=HAIRS[1], legs=False))
    sc.add(P(rnd, 380, sit(318, s_), s_, 'front', ((-22, -104), (10, -150)), outfit='hoodie', top='#C79A3B', hs='bob', face='grin', eyes='happy', skin=SKINS[3], hair=HAIRS[2], legs=False,
             hold=g(circ(10, -152, 9, '#E9B97A') + circ(7, -154, 1.6, '#7A4E2A') + circ(13, -150, 1.6, '#7A4E2A'), '')))
    sc.add(tabletop(140, 470, 318, 382, 22, '#FFFFFF', fh=74, fcol='#F7D9E3'))
    for x in range(146, 470, 15):
        sc.add(circ(x, 456, 6.5, '#FFFFFF'))
    sc.add(paper(300, 354, 66, 40, -6, 0, '#FFFFFF'))
    for i in range(4):
        for j in range(2):
            sc.add(rect(278 + i * 11, 342 + j * 11, 10, 10, 'none', 0, 'stroke="#C98BA0" stroke-width="1" transform="rotate(-6 300 354)"'))
    sc.add(cup(200, 362, 1.0, '#FFFFFF', '#C98B5A'), cup(424, 364, 1.0, '#FFE3EE', '#F2A2BC'), ell(354, 372, 26, 7, '#FFFFFF', 'stroke="#F2C4D0" stroke-width="1.4"'))
    for k in range(3):
        sc.add(g(circ(0, 0, 9, '#E9B97A') + circ(-3, -2, 1.6, '#7A4E2A') + circ(3, 2, 1.6, '#7A4E2A'), 'translate(%s %s)' % (344 + k * 10, 366 - (k % 2) * 4)))
    # 쟁반을 든 메이드
    tray = ell(48, -128, 32, 8, '#C9CDD6') + cup(34, -131, .64, '#FFFFFF', '#C98B5A', False) + cup(60, -133, .64, '#FFE3EE', '#F2A2BC', False)
    sc.add(P(rnd, 540, 470, T(470), 'front', 'tray', outfit='maid', top='#2A2A35', bottom='skirt', bcol='#2A2A35', hs='long', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[3], hold=band + tray))
    sc.add(heart(500, 232, .8, '#FF8FB7'), heart(478, 210, .5, '#FFB3D1'))


# ------------------------------------------------------------------ 10 네틱스라빈스31 (아이스크림, 어는점 내림)
def s10(sc):
    rnd = sc.r
    T = cam(120, 300)
    vp = (400, 120)
    box_room(sc, back='#EAF4FA', side='#DCEAF3', floor='#C9D8E2', ceil='#F6FAFC', by0=6, by1=246, vp=vp, tile='#B4C6D2')
    sidewin(sc, True, '#C4E2F5', vp=vp, by0=6, by1=246)
    # 어는점 그래프 포스터
    sc.add(rect(120, 26, 176, 124, '#FFFFFF', 6, 'stroke="#B9CBD8" stroke-width="2"'))
    sc.add(line(140, 40, 140, 134, '#5C6B80', 2), line(140, 134, 282, 134, '#5C6B80', 2))
    sc.add(path('M144 48 L184 76 L236 76 L276 118', stroke='#3E7BFA', sw=3), path('M144 48 L184 104 L236 104 L276 128', stroke='#E5484D', sw=3, extra='stroke-dasharray="6 4"'))
    sc.add(text(256, 68, '0°C', 12, '#3E7BFA', 800), text(214, 98, '−21°C', 12, '#E5484D', 800))
    # 아이스크림 포스터
    sc.add(rect(510, 26, 176, 124, '#FFFFFF', 6, 'stroke="#B9CBD8" stroke-width="2"'))
    for i in range(4):
        for j in range(2):
            cx_, cy_ = 540 + i * 39, 58 + j * 52
            c = ['#FFC2D6', '#FFF1B8', '#C9F0D8', '#D9C8FF', '#FFD9B0', '#BFE3FF', '#F7B2B2', '#EAD7C3'][i + j * 4]
            sc.add(poly([(cx_ - 10, cy_ + 2), (cx_ + 10, cy_ + 2), (cx_, cy_ + 24)], '#E3B57A'), circ(cx_, cy_ - 4, 12, c))
    # 탁자 뒤 세 사람
    s_ = 1.0
    oy = sit(296, s_)
    bag = g(rect(-30, -24, 60, 50, '#DDF1FF', 8, 'opacity=".92"') + rect(-30, -24, 60, 8, '#3E7BFA', 4) + ''.join(rect(-22 + (i % 4) * 12, -10 + (i // 4) * 12, 9, 9, '#FFFFFF', 2) for i in range(8)) + rect(-12, -2, 24, 20, '#FFF4DA', 6), 'translate(62 -176) rotate(-12)')
    sc.add(P(rnd, 240, oy, s_, 'front', ((-30, -100), (58, -168)), outfit='tee', top='#3E7BFA', hs='short', face='grin', eyes='happy', skin=SKINS[0], hair=HAIRS[1], legs=False, cuff='#BFE3FF', hold=bag))
    sc.add(motion(302, 232, 44, 190, 250, '#7CB8E8', 2, 3), motion(302, 232, 44, -50, 10, '#7CB8E8', 2, 3))
    spoon = line(10, -154, 22, -128, '#C9CDD6', 3) + ell(8, -158, 6, 4, '#FFC2D6')
    sc.add(P(rnd, 404, oy, s_, 'front', ((-24, -100), (10, -150)), outfit='hoodie', top='#7CBF9A', hs='bob', face='grin', eyes='happy', skin=SKINS[1], hair=HAIRS[2], legs=False, hold=spoon))
    sc.add(sparkle(446, 214, 8, '#FFD25E'), sparkle(462, 238, 5, '#FFD25E'))
    thermo = line(38, -196, 38, -262, '#E9EEF2', 7) + line(38, -200, 38, -236, '#E5484D', 3) + circ(38, -196, 5, '#E5484D')
    sc.add(P(rnd, 566, oy, s_, 'front', ((-30, -100), (38, -196)), outfit='labcoat', top='#E9E4DA', hs='pony', face='o', skin=SKINS[3], hair=HAIRS[0], legs=False, hold=thermo))
    sc.add(tabletop(110, 690, 296, 380, 34, '#FFFFFF', fh=66, fcol='#E3EDF3', edge='#D3E0EA'))
    # 두 그릇과 온도계
    for k, (cx_, t, col) in enumerate(((210, '0°C', '#3E7BFA'), (600, '−12°C', '#E5484D'))):
        sc.add(ell(cx_, 344, 46, 13, '#C9DCEA'), path('M%s 344 Q%s 390 %s 344 Z' % (f(cx_ - 46), f(cx_), f(cx_ + 46)), fill='#B4CCDC'))
        for i in range(6):
            sc.add(rect(cx_ - 32 + i * 11, 334 + (i % 2) * 3, 10, 10, '#FFFFFF', 2, 'opacity=".95"'))
        sc.add(line(cx_ + 14, 340, cx_ + 26, 290, '#E9EEF2', 6), line(cx_ + 14, 340, cx_ + 22, 304, col, 3), circ(cx_ + 14, 340, 5, col))
        sc.add(rect(cx_ - 30, 304, 60, 20, '#FFFFFF', 10, 'stroke="%s" stroke-width="2"' % col), text(cx_, 319, t, 12, col, 900))
    # 소금통, 아이스크림 컵
    sc.add(rect(296, 316, 34, 44, '#FFFFFF', 6, 'stroke="#C9D6E2" stroke-width="2"'), rect(296, 316, 34, 10, '#3E7BFA', 5), text(313, 348, 'NaCl', 10, '#3E63C8', 900))
    for k, (x, c1, c2) in enumerate(((388, '#FFC2D6', '#FFF1B8'), (444, '#C9F0D8', '#D9C8FF'), (500, '#FFD9B0', '#FFC2D6'))):
        sc.add(path('M%s 344 L%s 344 L%s 368 L%s 368 Z' % (f(x - 16), f(x + 16), f(x + 11), f(x - 11)), fill='#FFFFFF'), circ(x - 6, 338, 11, c1), circ(x + 7, 337, 11, c2))
    # 앞쪽
    sc.add(P(rnd, 40, 700, T(700), 'back', ((-22, -130), (30, -150)), outfit='cardigan', top='#C79A3B', hs='long'))


# ------------------------------------------------------------------ 11 캐리커처
def s11(sc):
    rnd = sc.r
    T = cam(130, 270)
    vp = (400, 130)
    box_room(sc, back='#F4EEE2', side='#E8DFCC', floor='#D2C3A6', ceil='#FAF7F0', by0=8, by1=270, vp=vp, tile='#BFAE8E')
    # 벽의 견본 캐리커처들
    for k, (x, y, rot) in enumerate(((120, 54, -4), (210, 60, 3), (560, 56, -3), (646, 64, 4), (604, 150, 2))):
        sc.add(g(rect(-36, -40, 72, 84, '#FFFFFF', 3, 'stroke="#D9CFBD" stroke-width="2"') + circ(0, -6, 24, SKINS[k % 6]) + path('M-24 -10 Q0 -40 24 -10 Q14 -24 0 -24 Q-14 -24 -24 -10 Z', fill=HAIRS[k % 6]) +
                 circ(-8, -4, 3.4, '#2A2024') + circ(8, -4, 3.4, '#2A2024') + path('M-10 8 Q0 18 10 8', stroke='#7A3E44', sw=2.4) + rect(-10, 18, 20, 18, TOPS[k * 2 % 12], 4), 'translate(%s %s) rotate(%s)' % (x + 36, y + 40, rot)))
    # 의자에 앉아 포즈를 취한 손님
    sx, sy = 270, 372
    s_ = T(sy)
    sc.add(rect(sx - 30, sy - 70, 60, 10, '#8A5A30', 3), rect(sx - 26, sy - 60, 5, 60, '#6F4A28'), rect(sx + 21, sy - 60, 5, 60, '#6F4A28'))
    model = person(sx, sy - 40, s_, 'front', ((-34, -96), (40, -196)), SKINS[1], HAIRS[1], 'pony', 'hoodie', '#7C9BFF', 'pants', '#2E3242', face='grin', eyes='happy', legs=False)
    sc.add(model, rect(sx - 26 * s_, sy - 40 - 84 * s_, 22 * s_, 60 * s_, '#2E3242', 6), rect(sx + 4 * s_, sy - 40 - 84 * s_, 22 * s_, 60 * s_, '#2E3242', 6))
    # 이젤과 그림 (큰 머리 캐리커처)
    ex, ey = 520, 150
    sc.add(line(ex - 60, 380, ex - 20, ey - 20, '#8A5A30', 7), line(ex + 70, 380, ex + 30, ey - 20, '#8A5A30', 7), line(ex + 6, 380, ex + 6, ey, '#7A4E2A', 6))
    sc.add(g(rect(-74, -86, 148, 176, '#FFFFFF', 3, 'stroke="#D9CFBD" stroke-width="2"') +
             path('M-50 -16 C-54 -86 54 -86 50 -16 C48 26 -48 26 -50 -16 Z', fill=SKINS[1]) + path('M-52 -18 C-56 -90 56 -90 52 -18 Q30 -60 0 -56 Q-30 -60 -52 -18 Z', fill=HAIRS[1]) + ell(50, 10, 10, 24, HAIRS[1]) +
             circ(-18, -16, 9, '#FFFFFF', 'stroke="#2A2024" stroke-width="2"') + circ(18, -16, 9, '#FFFFFF', 'stroke="#2A2024" stroke-width="2"') + circ(-16, -15, 4, '#2A2024') + circ(20, -15, 4, '#2A2024') +
             path('M-22 8 Q0 34 22 8 Z', fill='#7A2E3A') + ell(-34, 2, 8, 4, '#FF8FA3', 'opacity=".6"') + ell(34, 2, 8, 4, '#FF8FA3', 'opacity=".6"') + rect(-14, 28, 28, 34, '#7C9BFF', 6) + path('M14 40 L36 10', stroke='#7C9BFF', sw=8) + path('M32 4 L36 -10 M38 4 L44 -8', stroke=SKINS[1], sw=4),
             'translate(%s %s) rotate(-3)' % (ex + 4, ey + 70)))
    # 그리는 사람 (옆모습) + 펜
    pen = line(0, 0, 0, 0, '#000')
    sc.add(P(rnd, 680, 430, T(430), 'side', ((0, 0), (70, -150)), outfit='apron', top='#3F6B5A', hs='bun', face='smile', skin=SKINS[0], hair=HAIRS[0], flip=True))
    sc.add(line(600, 252, 588, 240, '#2A2A30', 3))
    # 구경하는 친구들
    sc.add(P(rnd, 400, 560, T(560), 'back', ((-20, -150), (30, -96)), outfit='blazer', top='#2B3A67', hs='short'))
    sc.add(P(rnd, 150, 590, T(590), 'back', 'clap', outfit='cardigan', top='#C79A3B', hs='long'))


# ------------------------------------------------------------------ 12 화학 연구소 방탈출 + 카페
def s12(sc):
    rnd = sc.r
    T = cam(130, 280)
    vp = (400, 130)
    box_room(sc, back='#26304A', side='#1E263D', floor='#1A2034', ceil='#161B2C', by0=6, by1=272, vp=vp, tiles=False, base='#10141F')
    # 주기율표 포스터
    px0, py0 = 120, 40
    sc.add(rect(px0 - 6, py0 - 6, 232, 128, '#E9EEF5', 4))
    pal = ['#FF8A8A', '#FFC46B', '#FFE08A', '#9BE3A8', '#8EC8FF', '#B9A3FF', '#F2A2D0']
    for i in range(18):
        for j in range(7):
            if j == 0 and 0 < i < 17:
                continue
            if j in (1, 2) and 1 < i < 12:
                continue
            sc.add(rect(px0 + i * 12.2, py0 + j * 16, 11, 14.5, pal[(i + j) % 7], 1.5))
    # 실종된 연구원 포스터
    sc.add(rect(372, 44, 86, 110, '#F4EAD2', 3), text(415, 64, 'MISSING', 12, '#B3203A', 900), circ(415, 96, 18, '#B8AE9A'), path('M391 140 Q415 108 439 140 Z', fill='#B8AE9A'), text(415, 148, '?', 10, '#5C5446', 900))
    # 잠긴 약품장
    sc.add(rect(520, 40, 170, 230, '#3B4A66', 4), rect(530, 50, 72, 210, '#2B3550', 3), rect(608, 50, 72, 210, '#2B3550', 3))
    for k in range(3):
        y = 100 + k * 60
        sc.add(rect(530, y, 150, 4, '#4C5D80'))
        for i in range(4):
            sc.add(flask(548 + i * 36, y - 2, .36, ['#7CE0B5', '#FF8FB7', '#8EC8FF', '#FFD25E'][(i + k) % 4]))
    sc.add(path('M596 150 L614 150', stroke='#C9CDD6', sw=5), rect(596, 152, 22, 18, '#C9A24B', 3), path('M600 152 L600 145 A7 7 0 0 1 614 145 L614 152', stroke='#C9CDD6', sw=3))
    hz = pattern(sc, 22, 22, rect(0, 0, 11, 22, '#F2C230') + rect(11, 0, 11, 22, '#1B1B1F'), 'rotate(45)')
    sc.add(poly([(500, 216), (710, 168), (710, 184), (500, 232)], hz))
    # UV 손전등이 드러낸 숨은 글자
    sc.glow(300, 210, 110, '#B26BFF', .35)
    for (x, y, t) in ((262, 196, 'Na'), (312, 222, 'Cl'), (348, 190, 'H₂O')):
        sc.add(text(x, y, t, 22, '#E2B8FF', 900, extra='opacity=".95"'))
    sc.add(text(300, 252, '→ 3', 18, '#E2B8FF', 900))
    # 실험대 + 빛나는 플라스크 + 카페 음료
    sc.add(tabletop(150, 650, 300, 356, 24, '#2E3A52', fh=60, fcol='#26304A', edge='#5C6E92'))
    for (x, c, s) in ((214, '#7CE0B5', .7), (252, '#FF8FB7', .55), (600, '#8EC8FF', .65)):
        sc.add(flask(x, 330, s, c, True))
    sc.add(g(rect(-14, -40, 28, 42, '#E9F3F8', 4, 'opacity=".9"') + rect(-14, -24, 28, 26, '#C98B5A', 3) + rect(-14, -40, 28, 6, '#FFFFFF', 2) + line(6, -40, 12, -60, '#7CE0B5', 3), 'translate(548 340)'))
    # 실험복 + 고글 학생들
    gog = rect(-20, -184, 40, 14, '#9FD8F2', 6, 'opacity=".85" stroke="#2A2A30" stroke-width="2.4"')
    uv = g(rect(-4, -14, 8, 22, '#3A3046', 2) + rect(-6, -20, 12, 8, '#5A4A72', 2) + rect(-5, -22, 10, 3, '#E2B8FF'), 'translate(52 -186) rotate(-60)')
    sc.add(P(rnd, 160, 470, T(470), 'side', ((0, 0), (52, -186)), outfit='labcoat', top='#E9E4DA', hs='short', face='o', skin=SKINS[0], hair=HAIRS[1], hold=uv))
    beam(sc, 214, 312, 300, 214, 50, '#C77DFF', .45)
    sc.add(P(rnd, 470, 600, T(600), 'back', ((-26, -96), (34, -150)), outfit='labcoat', top='#E9E4DA', hs='pony'))
    sc.add(P(rnd, 640, 596, T(596), 'back', 'point', outfit='labcoat', top='#E9E4DA', hs='bob', hold=''))
    vignette(sc, .5, '#05060C')


SCENES = {3: s03, 4: s04, 5: s05, 6: s06, 8: s08, 9: s09, 10: s10, 11: s11, 12: s12}
