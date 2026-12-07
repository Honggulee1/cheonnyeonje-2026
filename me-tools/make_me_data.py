"""4타임 배정표(CSV)로 사이트의 me-data.js 를 만들어요.

명단 파일은 공개 저장소에 올리면 안 돼요. 저장소 폴더 밖에 두고 쓰세요.
me-data.js 에는 학번과 이름이 들어가지 않아요. 학번을 해시로 바꾼 값과 활동만 들어가요.
(학번은 경우의 수가 적어서, 마음먹으면 학번별 배정을 되찾을 수 있어요. 이름은 들어가지 않아요.)

학번은 4자리예요: 학년 1자리, 반 1자리, 번호 2자리 (2학년 1반 5번 → 2105).

CSV 모양: 첫 줄은 제목이어도 되고, 학번이 있는 열과 활동이 있는 열이 있으면 돼요.
    학번,활동
    2105,런닝맨
    2312,영화관
학년, 반, 번호가 따로 있어도 돼요. 이때는 첫 줄 제목이 꼭 "학년", "반", "번호"여야 해요.
    학년,반,번호,활동
    2,1,5,런닝맨

활동 칸에는 대학전쟁, 런닝맨, 신서유기, 영화관, 남궁준 부스(오락실) 중 하나가 들어 있으면 돼요.
이름 같은 다른 열이 있어도 괜찮아요. 결과에는 들어가지 않아요.

실행 (저장소 폴더에서):
    python -I me-tools/make_me_data.py 저장소밖/배정표.csv me-data.js
"""
import csv
import hashlib
import json
import os
import re
import sys

SALT = 'cny2026-4t'  # me-data.js 와 me.js 가 같은 값을 써요. 바꾸면 둘 다 바뀌어요.

ACTS = [  # (활동 칸에 들어 있는 말, 코드)  me.js 의 ACTS 와 같아요
    ('대학전쟁', 'war'),
    ('런닝맨', 'run'),
    ('신서유기', 'sin'),
    ('영화', 'movie'),
    ('남궁준', 'arcade'),
    ('오락실', 'arcade'),
]


SID_RE = re.compile(r'[1-3][1-9](0[1-9]|[1-9][0-9])')  # me.js 의 valid() 와 같아요


def norm(v):
    return re.sub(r'[\s-]', '', v or '')


def is_sid(v):
    return SID_RE.fullmatch(v) is not None


def key(sid):
    return hashlib.sha256((SALT + ':' + sid).encode('utf-8')).hexdigest()[:12]


def act_code(text):
    found = {code for word, code in ACTS if word in (text or '')}
    return found.pop() if len(found) == 1 else None


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    src, out = sys.argv[1], sys.argv[2]
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if os.path.commonpath([repo, os.path.abspath(src)]) == repo:
        sys.exit('명단 파일이 저장소 폴더 안에 있어요. 실수로 올라가지 않게 저장소 밖으로 옮긴 뒤 다시 실행해 주세요.')

    # 한국어 엑셀의 "CSV (쉼표로 분리)"는 cp949, "CSV UTF-8"과 구글 시트는 utf-8 이에요. 둘 다 읽어요.
    for enc in ('utf-8-sig', 'cp949'):
        try:
            with open(src, encoding=enc, newline='') as f:
                rows = [r for r in csv.reader(f) if any(c.strip() for c in r)]
            break
        except UnicodeDecodeError:
            continue
    else:
        sys.exit('CSV 글자를 읽지 못했어요. 엑셀에서 "CSV UTF-8"로 다시 저장해 주세요.')
    if not rows:
        sys.exit('CSV가 비어 있어요.')

    # 활동 열: 활동 이름이 가장 많이 맞는 열
    ncol = max(len(r) for r in rows)
    def score(test):
        return [sum(1 for r in rows if i < len(r) and test(r[i])) for i in range(ncol)]
    act_s = score(lambda c: act_code(c) is not None)
    ai = act_s.index(max(act_s))
    if max(act_s) == 0:
        sys.exit('활동 열을 찾지 못했어요. CSV 모양을 확인해 주세요.')

    # 학번: 제목 줄에 학년·반·번호가 따로 있으면 합치고, 아니면 학번 4자리가 가장 많은 열
    head = [norm(c) for c in rows[0]]
    if all(h in head for h in ('학년', '반', '번호')):
        gi, ci, ni = head.index('학년'), head.index('반'), head.index('번호')
        def get_sid(r):
            try:
                g, c, num = (int(norm(r[i])) for i in (gi, ci, ni))
            except (ValueError, IndexError):
                return ''
            return f'{g}{c}{num:02d}'
    else:
        sid_s = score(lambda c: is_sid(norm(c)))
        si = sid_s.index(max(sid_s))
        if max(sid_s) == 0 or si == ai:
            sys.exit('학번 열을 찾지 못했어요. 학번은 2105처럼 4자리예요. CSV 모양을 확인해 주세요.')
        def get_sid(r):
            return norm(r[si]) if si < len(r) else ''

    out_map, seen, problems = {}, {}, []
    for n, r in enumerate(rows, 1):
        sid = get_sid(r)
        if not is_sid(sid):
            if n == 1:
                continue  # 제목 줄
            problems.append(f'{n}번째 줄: 학번이 4자리 (학년, 반, 번호 두 자리) 모양이 아니에요')
            continue
        code = act_code(r[ai] if ai < len(r) else '')
        if not code:
            problems.append(f'{n}번째 줄: 활동을 알 수 없어요 ({(r[ai] if ai < len(r) else "").strip() or "빈칸"})')
            continue
        if sid in seen:
            problems.append(f'{n}번째 줄: 학번이 {seen[sid]}번째 줄과 겹쳐요')
            continue
        seen[sid] = n
        k = key(sid)
        if k in out_map:
            problems.append(f'{n}번째 줄: 해시가 겹쳐요. 정보부에 알려 주세요')
            continue
        out_map[k] = code

    if problems:
        print('고칠 곳이 있어서 만들지 않았어요:')
        for p in problems:
            print('  ' + p)
        sys.exit(1)

    body = json.dumps(dict(sorted(out_map.items())), ensure_ascii=False, separators=(',', ':'))
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* 4타임 배정 데이터예요. 손으로 고치지 말고 me-tools/make_me_data.py 로 만들어요.\n'
                '   학번과 이름은 넣지 않아요. 학번을 해시로 바꾼 값과 활동 코드만 들어가요. */\n'
                'window.ME_DATA = {\n'
                f'  salt: {json.dumps(SALT)},\n'
                f'  map: {body}\n'
                '};\n')
    counts = {}
    for code in out_map.values():
        counts[code] = counts.get(code, 0) + 1
    print(f'{len(out_map)}명을 {out} 에 썼어요.')
    names = {'war': '대학전쟁', 'run': '런닝맨', 'sin': '신서유기 게임 모음', 'movie': '영화관', 'arcade': '남궁준 부스'}
    for code in names:
        print(f'  {names[code]}: {counts.get(code, 0)}명')


if __name__ == '__main__':
    main()
