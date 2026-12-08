"""4타임 배정표(학번이나 이름)를 로그인용 교번 CSV로 바꿔요.

내 4타임은 학교 계정(교번@sshs.hs.kr)으로 로그인해서 보기 때문에, 배정표에 교번이 있어야 해요.
배정표에 학번(2105 같은 4자리)이나 이름만 있으면, 학번·이름·교번 명단으로 교번을 찾아 붙여요.
만든 CSV를 me-tools/upload.html 에 올리면 돼요.

명단과 배정표는 공개 저장소에 올리면 안 돼요. 둘 다 저장소 폴더 밖에 두고 쓰세요.
만든 CSV에는 교번과 활동만 들어가요. 이름과 학번은 들어가지 않아요.

실행 (저장소 폴더에서):
    python -I me-tools/match_roster.py 저장소밖/명단.xlsx 저장소밖/배정표.xlsx
    → 배정표 옆에 "배정표_업로드용.csv" 가 생겨요.

명단: 첫 줄 제목이 학번, 이름, 교번 (순서는 상관없어요). 엑셀이나 CSV.
배정표: 활동 열과 함께 학번 열이나 이름 열이 있으면 돼요. 둘 다 있으면 서로 맞는지도 확인해요.
        교번 열이 이미 있으면 그대로 써요. 엑셀이나 CSV.
"""
import csv
import os
import re
import sys

ACTS = [  # (활동 칸에 들어 있는 말, 업로드 CSV에 쓸 이름)  upload.html 의 ACTS 와 같아요
    ('대학전쟁', '대학전쟁'),
    ('런닝맨', '런닝맨'),
    ('신서유기', '신서유기'),
    ('영화', '영화관'),
    ('남궁준', '남궁준 부스'),
    ('오락실', '남궁준 부스'),
]
SID = re.compile(r'[1-3][1-9](0[1-9]|[1-9][0-9])')   # 학번: 학년, 반, 번호 두 자리
KB = re.compile(r'2[0-9]{4}')                        # 교번: 입학 연도 두 자리 + 세 자리
NAME = re.compile(r'[가-힣][가-힣 ]{1,9}')


def cell(v):
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v).strip()


def norm(v):
    return re.sub(r'\s', '', v)


def read_rows(path):
    if path.lower().endswith(('.xlsx', '.xlsm')):
        import openpyxl
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        ws = wb.worksheets[0]  # 첫 번째 시트만 읽어요
        rows = [[cell(c) for c in r] for r in ws.iter_rows(values_only=True)]
    else:
        # 한국어 엑셀의 "CSV (쉼표로 분리)"는 cp949, "CSV UTF-8"과 구글 시트는 utf-8 이에요
        for enc in ('utf-8-sig', 'cp949'):
            try:
                with open(path, encoding=enc, newline='') as f:
                    rows = [[c.strip() for c in r] for r in csv.reader(f)]
                break
            except UnicodeDecodeError:
                continue
        else:
            sys.exit(f'{path} 글자를 읽지 못했어요. 엑셀에서 "CSV UTF-8"로 다시 저장해 주세요.')
    return [r for r in rows if any(r)]


def act_name(text):
    found = {name for word, name in ACTS if word in (text or '')}
    return found.pop() if len(found) == 1 else None


def best_col(rows, test, skip=()):
    n = max(len(r) for r in rows)
    score = [0 if i in skip else sum(1 for r in rows if i < len(r) and test(r[i])) for i in range(n)]
    m = max(score)
    return (score.index(m), m) if m else (None, 0)


def outside_repo(path):
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    try:
        return os.path.commonpath([repo, os.path.abspath(path)]) != repo
    except ValueError:  # 다른 드라이브
        return True


def load_roster(path):
    rows = read_rows(path)
    head = [norm(c) for c in rows[0]]
    if all(h in head for h in ('학번', '이름', '교번')):
        si, ni, ki = head.index('학번'), head.index('이름'), head.index('교번')
        body = rows[1:]
    else:
        si, _ = best_col(rows, lambda c: SID.fullmatch(norm(c)) is not None)
        ki, _ = best_col(rows, lambda c: KB.fullmatch(norm(c)) is not None, skip=(si,))
        ni, _ = best_col(rows, lambda c: NAME.fullmatch(c) is not None, skip=(si, ki))
        if None in (si, ki, ni):
            sys.exit('명단에서 학번, 이름, 교번 열을 찾지 못했어요. 첫 줄 제목을 학번, 이름, 교번으로 해 주세요.')
        body = rows
    by_sid, by_name, kbs = {}, {}, set()
    for r in body:
        g = lambda i: norm(r[i]) if i < len(r) else ''
        sid, name, kb = g(si), g(ni), g(ki)
        if not KB.fullmatch(kb):
            continue
        kbs.add(kb)
        if SID.fullmatch(sid):
            by_sid[sid] = (name, kb)
        if name:
            by_name.setdefault(name, []).append((sid, kb))
    if not by_sid:
        sys.exit('명단에 학번과 교번이 같이 있는 줄이 없어요.')
    return by_sid, by_name, kbs


def main():
    if len(sys.argv) not in (3, 4):
        print(__doc__)
        sys.exit(2)
    roster_p, assign_p = sys.argv[1], sys.argv[2]
    out_p = sys.argv[3] if len(sys.argv) == 4 else os.path.splitext(assign_p)[0] + '_업로드용.csv'
    for p in (roster_p, assign_p, out_p):
        if not outside_repo(p):
            sys.exit(f'{p} 가 저장소 폴더 안에 있어요. 실수로 올라가지 않게 저장소 밖에서 써 주세요.')

    by_sid, by_name, kbs = load_roster(roster_p)
    rows = read_rows(assign_p)
    if not rows:
        sys.exit('배정표가 비어 있어요.')

    ai, an = best_col(rows, lambda c: act_name(c) is not None)
    if not an:
        sys.exit('배정표에서 활동 열을 찾지 못했어요. 대학전쟁, 런닝맨, 신서유기, 영화관, 남궁준 부스 중 하나가 들어 있어야 해요.')
    si, sn = best_col(rows, lambda c: SID.fullmatch(norm(c)) is not None, skip=(ai,))
    ki, kn = best_col(rows, lambda c: KB.fullmatch(norm(c)) is not None, skip=(ai, si))
    ni, nn = best_col(rows, lambda c: norm(c) in by_name, skip=(ai, si, ki))
    if not (sn or kn or nn):
        sys.exit('배정표에서 학번, 교번, 이름 열을 하나도 찾지 못했어요.')

    out, seen, problems, by_name_only = {}, {}, [], 0
    for line, r in enumerate(rows, 1):
        g = lambda i: norm(r[i]) if i is not None and i < len(r) else ''
        sid, kb, name, act = g(si), g(ki), g(ni), act_name(r[ai] if ai < len(r) else '')
        if line == 1 and not act and not SID.fullmatch(sid) and not KB.fullmatch(kb):
            continue  # 제목 줄
        if not act:
            problems.append(f'{line}번째 줄: 활동을 알 수 없어요 ({(r[ai] if ai < len(r) else "").strip() or "빈칸"})')
            continue
        who = None
        if KB.fullmatch(kb):
            if kb not in kbs:
                problems.append(f'{line}번째 줄: 교번 {kb}가 명단에 없어요')
                continue
            who = kb
        elif SID.fullmatch(sid):
            if sid not in by_sid:
                problems.append(f'{line}번째 줄: 학번 {sid}가 명단에 없어요 (교번이 없는 학생일 수 있어요)')
                continue
            rname, who = by_sid[sid]
            if name and name != rname:
                problems.append(f'{line}번째 줄: 학번 {sid}의 이름이 명단과 달라요. 학번이나 이름을 확인해 주세요')
                continue
        elif name:
            c = by_name.get(name, [])
            if len(c) != 1:
                problems.append(f'{line}번째 줄: ' + ('이름이 명단에 없어요' if not c else f'같은 이름이 {len(c)}명이라 학번이 있어야 해요'))
                continue
            who = c[0][1]
            by_name_only += 1
        else:
            problems.append(f'{line}번째 줄: 학번, 교번, 이름이 비어 있어요')
            continue
        if who in seen:
            problems.append(f'{line}번째 줄: {seen[who]}번째 줄과 같은 학생이에요')
            continue
        seen[who] = line
        out[who] = act

    if problems:
        print('고칠 곳이 있어서 만들지 않았어요:')
        for p in problems:
            print('  ' + p)
        sys.exit(1)

    with open(out_p, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['교번', '활동'])
        for kb in sorted(out):
            w.writerow([kb, out[kb]])

    counts = {}
    for a in out.values():
        counts[a] = counts.get(a, 0) + 1
    print(f'{len(out)}명을 {out_p} 에 썼어요. (명단 {len(kbs)}명 중 배정 없는 학생 {len(kbs - set(out))}명)')
    if by_name_only:
        print(f'  이름만으로 찾은 학생 {by_name_only}명')
    for a in dict.fromkeys(n for _, n in ACTS):
        print(f'  {a}: {counts.get(a, 0)}명')
    print('이 파일을 me-tools/upload.html 에 올리면 돼요.')


if __name__ == '__main__':
    main()
