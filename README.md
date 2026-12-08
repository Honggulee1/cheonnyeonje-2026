# 청춘 · 2026 서울과학고 천년제

제38회 천년제(2026년 12월 29일)의 부스 지도, 로드뷰, 공연 순서 사이트예요.

사이트 주소: https://honggulee1.github.io/cheonnyeonje-2026/

| 파일 | 내용 |
| --- | --- |
| `index.html` | 사이트 전체 (HTML·CSS·JS 한 파일) |
| `img/booth-01.svg` … `img/booth-24.svg` | 부스 체험 장면 그림 |
| `campus.jpg` | 아래쪽 배경 그림 |
| `booth-scenes/` | 부스 그림을 만드는 파이썬 스크립트 |
| `me.js`, `me.css` | 내 4타임: 학교 계정으로 로그인하면 내 4타임 활동과 장소를 보여 줘요 |
| `me-config.js` | 내 4타임 로그인 설정 (Firebase 값, 공개돼도 괜찮아요) |
| `me-tools/upload.html` | 4타임 배정표(CSV)를 올리는 페이지 |
| `firestore.rules` | Firestore 보안 규칙 (공연 진행, 내 4타임) |

## 4타임 배정 올리기

학생은 학교 마이크로소프트 계정(@sshs.hs.kr)으로 로그인해야 자기 배정을 볼 수 있어요. 다른 사람 배정은 볼 수 없어요 (`firestore.rules`의 `me4`).
한 번 로그인하면 그 기기에서는 다음부터 자동으로 로그인돼요.

1. 배정표를 CSV로 저장해요. 학교 계정 번호(25091 같은 5자리)나 학교 이메일 열과 활동 열이 있으면 돼요.
   학년·반·번호(2209 같은 4자리)로는 로그인한 사람과 맞출 수 없어요.
2. 사이트 주소 뒤에 `me-tools/upload.html`을 붙여 열고, admins에 등록된 학교 계정으로 로그인해요.
3. CSV를 골라 확인한 뒤 올려요. 명단 파일은 브라우저 안에서만 읽어요. 이름은 올라가지 않아요.

명단 파일(`.csv`, `.xlsx`)은 절대 저장소에 올리지 않아요. 천년제가 끝나면 같은 페이지의 "올린 배정 모두 지우기"로 지워요.
장소나 모이는 시간이 정해지면 `me.js` 맨 위 `ACTS`를 고쳐요. 주소 끝에 `?me=demo#me`를 붙이면 로그인 없이 가짜 배정으로 화면을 미리 볼 수 있어요 (`me-tools/upload.html?demo`도 같아요).

## 부스 그림 다시 만들기

```
cd booth-scenes
python make_scenes.py 출력폴더
```

출력 폴더에 `booth-XX.svg`와 미리보기 `sheet.html`이 생겨요. 확인한 뒤 SVG만 `img/`에 복사하세요.

지도 바닥의 건물 윤곽은 © OpenStreetMap contributors 데이터를 썼어요.
